export const SORT_FIELDS = ['first_name', 'last_name', 'age', 'nationality'] as const;
export type SortField = (typeof SORT_FIELDS)[number];
export type SortDirection = 'asc' | 'desc';

export interface DirectoryQuery {
  search: string;
  nationalities: string[];
  hobbies: string[];
  sort: SortField;
  direction: SortDirection;
  page: number;
  limit: number;
}

export interface UserRecord {
  id: number;
  avatar: string;
  first_name: string;
  last_name: string;
  age: number;
  nationality: string;
  hobbies: string[];
}

export interface FacetValue {
  value: string;
  count: number;
}