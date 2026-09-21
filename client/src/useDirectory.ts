import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchFacets, fetchUsers } from './api';
import type { Facet, QueryState, User } from './types';

export function useDirectory(query: QueryState) {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [hobbies, setHobbies] = useState<Facet[]>([]);
  const [nationalities, setNationalities] = useState<Facet[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const hobbyOrderRef = useRef<Facet[]>([]);
  const nationalityOrderRef = useRef<Facet[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setPage(1);
    setUsers([]);

    Promise.all([fetchUsers(query, 1, controller.signal), fetchFacets(query, controller.signal)])
      .then(([result, facets]) => {
        hobbyOrderRef.current = keepStableOrder(hobbyOrderRef.current, facets.hobbies);
        nationalityOrderRef.current = keepStableOrder(nationalityOrderRef.current, facets.nationalities);
        setUsers(result.users);
        setTotal(result.total);
        setHasMore(result.hasMore);
        setHobbies(hobbyOrderRef.current);
        setNationalities(nationalityOrderRef.current);
        setLoading(false);
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError(requestError instanceof Error ? requestError.message : 'Something went wrong.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [query]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore || loading) return;
    setLoadingMore(true);
    try {
      const result = await fetchUsers(query, page + 1, new AbortController().signal);
      setUsers((current) => [...current, ...result.users.filter((user) => !current.some((existing) => existing.id === user.id))]);
      setPage((current) => current + 1);
      setHasMore(result.hasMore);
    } catch {
      setError('More people could not be loaded.');
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loading, loadingMore, page, query]);

  return { users, total, hasMore, hobbies, nationalities, loading, loadingMore, error, loadMore };
}

// Preserves each facet's prior list position across refetches; only newly-seen values are appended.
function keepStableOrder(previous: Facet[], next: Facet[]): Facet[] {
  const previousIndex = new Map(previous.map((facet, index) => [facet.value, index]));
  return [...next].sort((a, b) => {
    const aIndex = previousIndex.get(a.value);
    const bIndex = previousIndex.get(b.value);
    if (aIndex !== undefined && bIndex !== undefined) return aIndex - bIndex;
    if (aIndex !== undefined) return -1;
    if (bIndex !== undefined) return 1;
    return 0;
  });
}
