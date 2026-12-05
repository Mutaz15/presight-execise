import type { QueryState, SortField } from './types';

const DEFAULT_QUERY_STATE: QueryState = {
  search: '',
  nationalities: [],
  hobbies: [],
  sort: 'first_name',
  direction: 'asc',
};

export function readQueryState(): QueryState {
  const params = new URLSearchParams(window.location.search);
  const sort = params.get('sort');
  return {
    search: params.get('search') ?? '',
    nationalities: params.getAll('nationality'),
    hobbies: params.getAll('hobby'),
    sort: isSortField(sort) ? sort : DEFAULT_QUERY_STATE.sort,
    direction: params.get('direction') === 'desc' ? 'desc' : 'asc',
  };
}

export function buildQueryString(state: QueryState, page = 1) {
  const params = new URLSearchParams();
  const search = state.search.trim().replace(/\s+/g, ' ');
  if (search) params.set('search', search);
  state.nationalities.forEach((value) => params.append('nationality', value));
  state.hobbies.forEach((value) => params.append('hobby', value));
  params.set('sort', state.sort);
  params.set('direction', state.direction);
  params.set('page', String(page));
  params.set('limit', '24');
  return params.toString();
}

export function syncQueryString(state: QueryState) {
  const params = new URLSearchParams(buildQueryString(state));
  params.delete('page');
  params.delete('limit');
  window.history.replaceState(null, '', `${window.location.pathname}?${params}`);
}

export function toggleValue(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function isSortField(value: string | null): value is SortField {
  return value === 'first_name' || value === 'last_name' || value === 'age' || value === 'nationality';
}
