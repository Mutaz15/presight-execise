import { database } from './database.js';
import { SORT_FIELDS, type DirectoryQuery, type FacetValue, type SortDirection, type SortField, type UserRecord } from './types.js';

const AGE_EXPRESSION = `
  CAST(strftime('%Y', @today) AS INTEGER) - CAST(strftime('%Y', date_of_birth) AS INTEGER)
  - CASE
      WHEN substr(date_of_birth, 6, 5) = '02-29'
        AND substr(@today, 6, 5) = '02-28'
        AND strftime('%m-%d', @today, '+1 day') = '03-01' THEN 0
      ELSE substr(@today, 6, 5) < substr(date_of_birth, 6, 5)
    END
`;

function getValues(input: unknown): string[] {
  if (typeof input === 'string') return input.split(',').map((value) => value.trim()).filter(Boolean);
  if (Array.isArray(input)) return input.flatMap((value) => typeof value === 'string' ? value.split(',') : []).map((value) => value.trim()).filter(Boolean);
  return [];
}

function getPositiveInteger(input: unknown, fallback: number, maximum: number) {
  const value = typeof input === 'string' ? Number(input) : NaN;
  if (!Number.isFinite(value) || value < 1) return fallback;
  return Math.min(maximum, Math.floor(value));
}

export function parseQuery(query: Record<string, unknown>): DirectoryQuery {
  const sort = typeof query.sort === 'string' && SORT_FIELDS.includes(query.sort as SortField) ? query.sort as SortField : 'first_name';
  const direction: SortDirection = query.direction === 'desc' ? 'desc' : 'asc';
  const page = getPositiveInteger(query.page, 1, 100_000);
  const limit = getPositiveInteger(query.limit, 24, 50);
  return {
    search: typeof query.search === 'string' ? query.search.trim().replace(/\s+/g, ' ') : '',
    nationalities: getValues(query.nationality),
    hobbies: getValues(query.hobby),
    sort,
    direction,
    page,
    limit,
  };
}

function buildFilter(query: DirectoryQuery) {
  const clauses: string[] = [];
  const params: Record<string, string | number> = {};
  if (query.search) {
    clauses.push("(first_name LIKE @search ESCAPE '\\' OR last_name LIKE @search ESCAPE '\\' OR (first_name || ' ' || last_name) LIKE @search ESCAPE '\\')");
    params.search = `%${query.search.replace(/[\\%_]/g, '\\$&')}%`;
  }
  if (query.nationalities.length) {
    clauses.push(`nationality IN (${query.nationalities.map((_, index) => `@nationality${index}`).join(', ')})`);
    query.nationalities.forEach((value, index) => { params[`nationality${index}`] = value; });
  }
  query.hobbies.forEach((hobby, index) => {
    clauses.push(`EXISTS (
      SELECT 1 FROM user_hobbies uh_filter
      JOIN hobbies h_filter ON h_filter.id = uh_filter.hobby_id
      WHERE uh_filter.user_id = users.id AND h_filter.name = @hobby${index}
    )`);
    params[`hobby${index}`] = hobby;
  });
  return { sql: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params };
}

export function findUsers(query: DirectoryQuery) {
  const filter = buildFilter(query);
  const today = new Date().toISOString().slice(0, 10);
  const offset = (query.page - 1) * query.limit;
  const users = database.prepare(`
    SELECT id, avatar, first_name, last_name, ${AGE_EXPRESSION} AS age, nationality
    FROM users
    ${filter.sql}
    ORDER BY ${query.sort} ${query.direction === 'desc' ? 'DESC' : 'ASC'}, id ASC
    LIMIT @limit OFFSET @offset
  `).all({ ...filter.params, today, limit: query.limit, offset }) as Omit<UserRecord, 'hobbies'>[];
  const total = (database.prepare(`SELECT COUNT(*) AS count FROM users ${filter.sql}`).get(filter.params) as { count: number }).count;
  const hobbiesByUser = database.prepare(`
    SELECT uh.user_id, h.name FROM user_hobbies uh JOIN hobbies h ON h.id = uh.hobby_id
    WHERE uh.user_id IN (${users.map((_, index) => `@user${index}`).join(', ') || 'NULL'}) ORDER BY h.name
  `).all(Object.fromEntries(users.map((user, index) => [`user${index}`, user.id]))) as { user_id: number; name: string }[];
  const hobbyMap = new Map<number, string[]>();
  hobbiesByUser.forEach(({ user_id, name }) => hobbyMap.set(user_id, [...(hobbyMap.get(user_id) ?? []), name]));
  return {
    users: users.map((user) => ({ ...user, hobbies: hobbyMap.get(user.id) ?? [] })),
    total,
    page: query.page,
    limit: query.limit,
    hasMore: offset + users.length < total,
  };
}

export function findFacet(query: DirectoryQuery, type: 'hobbies' | 'nationalities'): FacetValue[] {
  const filter = buildFilter(query);
  const queryText = type === 'hobbies'
    ? `SELECT h.name AS value, COUNT(DISTINCT users.id) AS count FROM users JOIN user_hobbies uh ON uh.user_id = users.id JOIN hobbies h ON h.id = uh.hobby_id ${filter.sql} GROUP BY h.name ORDER BY count DESC, value ASC LIMIT 20`
    : `SELECT nationality AS value, COUNT(*) AS count FROM users ${filter.sql} GROUP BY nationality ORDER BY count DESC, value ASC LIMIT 20`;
  return database.prepare(queryText).all(filter.params) as FacetValue[];
}