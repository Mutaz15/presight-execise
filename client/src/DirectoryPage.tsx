import { useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { FacetGroup } from './components/FacetGroup';
import { CardSkeleton, UserCard } from './components/UserCard';
import { useDebouncedValue } from './useDebouncedValue';
import { useDirectory } from './useDirectory';
import { readQueryState, syncQueryString, toggleValue } from './urlState';
import type { QueryState, SortDirection, SortField } from './types';

const SEARCH_DEBOUNCE_MS = 300;

export function DirectoryPage() {
  const [state, setState] = useState<QueryState>(readQueryState);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const debouncedSearch = useDebouncedValue(state.search, SEARCH_DEBOUNCE_MS);
  // Filters and sorting apply immediately; only free-text search is debounced.
  const query = useMemo<QueryState>(
    () => ({ ...state, search: debouncedSearch }),
    [state.nationalities, state.hobbies, state.sort, state.direction, debouncedSearch],
  );
  const directory = useDirectory(query);
  const { users, total, hobbies, nationalities, loading, loadingMore, error, loadMore } = directory;
  const rowVirtualizer = useVirtualizer({ count: users.length, getScrollElement: () => scrollRef.current, estimateSize: () => 132, overscan: 6 });
  const activeCount = state.nationalities.length + state.hobbies.length;

  useEffect(() => {
    syncQueryString(state);
  }, [state]);

  const updateState = (update: (current: QueryState) => QueryState) => setState(update);
  const resetFilters = () => updateState((current) => ({ ...current, nationalities: [], hobbies: [] }));

  return (
    <main className="min-h-screen bg-canvas px-[5vw] pb-14 font-sans text-ink [background-image:radial-gradient(circle_at_84%_8%,#dfe8d9_0%,transparent_28%)] max-[760px]:px-[18px] max-[760px]:pb-9">
      <header className="mx-auto flex max-w-[1240px] items-center justify-between border-b border-line py-[25px] text-[13px]">
        <div className="flex items-center gap-[10px] font-bold tracking-[0.02em]">
          <span className="grid size-[27px] place-items-center rounded-full bg-accent font-display text-canvas">P</span>
          <span>People / Directory</span>
        </div>
        <div className="text-muted max-[760px]:hidden">A considered view of everyone in the network</div>
      </header>

      <section className="mx-auto flex max-w-[1240px] items-end justify-between px-0 pt-[72px] pb-12 max-[760px]:pt-12 max-[760px]:pb-[34px]">
        <div>
          <p className="mb-3 text-[11px] font-bold tracking-[0.15em] text-accent">THE NETWORK</p>
          <h1 className="m-0 font-display text-[clamp(42px,6vw,76px)] font-bold leading-[.95] tracking-[-0.03em] max-[760px]:text-[47px]">Find your people.</h1>
          <p className="mt-[22px] text-base text-muted-deep">Search a living directory of curious minds, makers, and collaborators.</p>
        </div>
        <div className="flex flex-col text-right text-muted max-[760px]:hidden">
          <strong className="font-display text-[40px] font-semibold text-ink">{total.toLocaleString()}</strong>
          <span className="text-xs">people in view</span>
        </div>
      </section>

      <div className="mx-auto flex max-w-[1240px] gap-3 pb-6 max-[760px]:flex-wrap">
        <label className="flex min-h-[52px] flex-1 items-center gap-[14px] rounded-[3px] border border-card-line bg-white px-[18px] shadow-[0_4px_18px_#28322609] max-[760px]:min-w-full">
          <span aria-hidden="true" className="font-display text-[22px] font-bold text-accent">/</span>
          <input
            className="w-full border-0 bg-transparent text-ink outline-none placeholder:text-faint"
            value={state.search}
            onChange={(event) => updateState((current) => ({ ...current, search: event.target.value }))}
            placeholder="Search by first or last name"
          />
        </label>
        <button
          className="hidden min-h-[52px] cursor-pointer rounded-[3px] border border-card-line bg-white px-[17px] text-ink max-[760px]:block"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
        >
          Filters{activeCount > 0 && <b className="ml-2 rounded-full bg-accent px-1.5 py-0.5 text-[11px] text-white">{activeCount}</b>}
        </button>
        <label className="flex min-h-[52px] items-center gap-2 rounded-[3px] border border-card-line bg-white px-[13px] text-xs text-muted max-[760px]:flex-1 max-[760px]:justify-center">
          <span>Sort</span>
          <select
            className="border-0 bg-transparent font-semibold text-ink outline-none"
            value={`${state.sort}:${state.direction}`}
            onChange={(event) => {
              const [sort, direction] = event.target.value.split(':') as [SortField, SortDirection];
              updateState((current) => ({ ...current, sort, direction }));
            }}
          >
            <option value="first_name:asc">First name A-Z</option>
            <option value="first_name:desc">First name Z-A</option>
            <option value="last_name:asc">Last name A-Z</option>
            <option value="age:asc">Age ascending</option>
            <option value="age:desc">Age descending</option>
            <option value="nationality:asc">Nationality A-Z</option>
          </select>
        </label>
      </div>

      <div className="mx-auto grid max-w-[1240px] grid-cols-[258px_minmax(0,1fr)] gap-[42px] max-[760px]:block">
        <aside className={`pt-[22px] ${filtersOpen ? '' : 'max-[760px]:hidden'}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="mb-3 text-[11px] font-bold tracking-[0.15em] text-accent">NARROW BY</p>
              <h2 className="m-0 font-display text-[25px] font-semibold">Filters</h2>
            </div>
            <button className="cursor-pointer border-0 bg-transparent text-xs text-accent disabled:cursor-default disabled:text-[#aab1ab]" onClick={resetFilters} disabled={!activeCount}>Clear all</button>
          </div>
          <FacetGroup
            title="Hobbies"
            facets={hobbies}
            selected={state.hobbies}
            onToggle={(value) => updateState((current) => ({ ...current, hobbies: toggleValue(current.hobbies, value) }))}
          />
          <FacetGroup
            title="Nationalities"
            facets={nationalities}
            selected={state.nationalities}
            onToggle={(value) => updateState((current) => ({ ...current, nationalities: toggleValue(current.nationalities, value) }))}
          />
        </aside>

        <section className="relative min-w-0">
          <div className="min-[761px]:absolute min-[761px]:inset-0 min-[761px]:flex min-[761px]:flex-col">
            <div className="flex min-h-[78px] items-center justify-between">
              <div>
                <p className="mb-[7px] text-[11px] font-bold tracking-[0.15em] text-accent">DIRECTORY RESULTS</p>
                <h2 className="m-0 font-display text-[25px] font-semibold max-[760px]:text-[21px]">{loading ? 'Loading people' : `${total.toLocaleString()} people`}</h2>
              </div>
              {activeCount > 0 && (
                <div className="flex flex-wrap justify-end gap-[5px] max-[760px]:max-w-[55%]">
                  {[...state.hobbies, ...state.nationalities].map((value) => (
                    <button
                      key={value}
                      className="cursor-pointer rounded-[2px] border-0 bg-accent-chip px-2 py-[6px] text-[11px] text-accent-dark"
                      onClick={() => updateState((current) => ({
                        ...current,
                        hobbies: current.hobbies.filter((item) => item !== value),
                        nationalities: current.nationalities.filter((item) => item !== value),
                      }))}
                    >
                      {value} x
                    </button>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="flex min-h-[330px] flex-col items-center justify-center gap-[9px] border-t border-line text-center text-muted min-[761px]:min-h-0 min-[761px]:flex-1">
                <strong className="font-display text-[18px] font-semibold text-ink">Could not load the directory.</strong>
                <button className="cursor-pointer border-0 bg-transparent text-accent" onClick={() => updateState((current) => ({ ...current }))}>Try again</button>
              </div>
            )}

            {!error && !loading && !users.length && (
              <div className="flex min-h-[330px] flex-col items-center justify-center gap-[9px] border-t border-line text-center text-muted min-[761px]:min-h-0 min-[761px]:flex-1">
                <strong className="font-display text-[18px] font-semibold text-ink">No one matches this view.</strong>
                <span>Try removing a filter or searching for another name.</span>
              </div>
            )}

            {!error && (loading || users.length > 0) && (
              <div
                ref={scrollRef}
                className="user-scroller h-[65dvh] min-h-0 overflow-auto border-t border-line min-[761px]:h-auto min-[761px]:flex-1"
                onScroll={(event) => {
                  const element = event.currentTarget;
                  if (element.scrollHeight - element.scrollTop - element.clientHeight < 480) void loadMore();
                }}
              >
                <div className="relative w-full" style={{ height: `${rowVirtualizer.getTotalSize()}px` }}>
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => (
                    <div
                      className="absolute inset-x-0 top-0 w-full px-0 py-3"
                      key={virtualRow.key}
                      data-index={virtualRow.index}
                      ref={rowVirtualizer.measureElement}
                      style={{ transform: `translateY(${virtualRow.start}px)` }}
                    >
                      {loading && !users.length ? <CardSkeleton /> : <UserCard user={users[virtualRow.index]} />}
                    </div>
                  ))}
                </div>
                {loadingMore && <div className="p-[18px] text-center text-xs text-muted">Loading more people...</div>}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
