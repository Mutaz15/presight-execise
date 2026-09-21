import type { Facet, QueryState, UserResponse } from './types';
import { buildQueryString } from './urlState';

export async function fetchUsers(state: QueryState, page: number, signal: AbortSignal) {
  return getJson<UserResponse>(`/api/users?${buildQueryString(state, page)}`, signal);
}

export async function fetchFacets(state: QueryState, signal: AbortSignal) {
  const query = buildQueryString(state);
  const [hobbies, nationalities] = await Promise.all([
    getJson<Facet[]>(`/api/filters/hobbies?${query}`, signal),
    getJson<Facet[]>(`/api/filters/nationalities?${query}`, signal),
  ]);
  return { hobbies, nationalities };
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('The directory could not be loaded.');
  return response.json() as Promise<T>;
}
