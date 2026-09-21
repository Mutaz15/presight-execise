import type { Facet } from '../types';

interface FacetGroupProps {
  title: string;
  facets: Facet[];
  selected: string[];
  onToggle: (value: string) => void;
}

export function FacetGroup({ title, facets, selected, onToggle }: FacetGroupProps) {
  return (
    <section className="border-b border-line px-0 pt-[29px] pb-2">
      <div className="flex items-center justify-between">
        <h3 className="m-0 text-[13px]">{title}</h3>
        <span className="text-[11px] text-faint">Top 20</span>
      </div>
      {facets.length ? facets.map((facet) => (
        <label className="flex cursor-pointer items-center gap-[9px] px-0 py-[9px] text-[13px] text-[#58635c]" key={facet.value}>
          <input type="checkbox" className="accent-[#d45c3d]" checked={selected.includes(facet.value)} onChange={() => onToggle(facet.value)} />
          <span>{facet.value}</span>
          <em className="ml-auto text-[11px] not-italic text-faint">{facet.count}</em>
        </label>
      )) : <p className="text-xs text-faint">No matching values</p>}
    </section>
  );
}
