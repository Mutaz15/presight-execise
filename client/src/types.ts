export type SortField = 'first_name' | 'last_name' | 'age' | 'nationality';
export type SortDirection = 'asc' | 'desc';

export interface QueryState {
  search: string;
  nationalities: string[];
  hobbies: string[];
  sort: SortField;
  direction: SortDirection;
}

export interface User {
  id: number;
  avatar: string;
  first_name: string;
  last_name: string;
  age: number;
  nationality: string;
  hobbies: string[];
}

export interface Facet {
  value: string;
  count: number;
}

export interface UserResponse {
  users: User[];
  total: number;
  hasMore: boolean;
}
