import type { User } from '../types';

export function UserCard({ user }: { user: User }) {
  return (
    <article className="flex min-h-[106px] gap-[18px] rounded-[3px] border border-panel-line bg-white p-[14px] shadow-[0_3px_12px_#28322608] max-[760px]:gap-3">
      <img src={user.avatar} alt="" className="size-[78px] shrink-0 rounded-[2px] object-cover saturate-[.75] max-[760px]:size-16" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-[10px]">
          <h3 className="mt-px mb-1 font-display text-[17px] font-semibold text-ink max-[760px]:text-[15px]">{user.first_name} {user.last_name}</h3>
          <span className="text-xs text-muted">{user.age}</span>
        </div>
        <p className="m-0 text-xs text-muted">{user.nationality}</p>
        <div className="mt-[17px] flex flex-wrap gap-[6px] max-[760px]:mt-[13px]">
          {user.hobbies.slice(0, 2).map((hobby) => <span key={hobby} className="rounded-[2px] bg-chip px-[7px] py-1 text-[10px] font-medium text-muted-deep">{hobby}</span>)}
          {user.hobbies.length > 2 && <strong className="rounded-[2px] bg-accent-soft px-[7px] py-1 text-[10px] font-medium text-accent">+{user.hobbies.length - 2}</strong>}
        </div>
      </div>
    </article>
  );
}

export function CardSkeleton() {
  return (
    <article className="flex min-h-[106px] gap-[18px] rounded-[3px] border border-panel-line bg-white p-[14px] shadow-[0_3px_12px_#28322608] max-[760px]:gap-3">
      <i className="block size-[78px] shrink-0 animate-pulse bg-chip" />
      <div className="flex-1">
        <i className="mt-[5px] mb-[15px] block h-[13px] w-[45%] animate-pulse bg-chip" />
        <i className="mt-0 block h-[9px] w-[28%] animate-pulse bg-chip" />
        <i className="mt-[18px] block h-[17px] w-[60%] animate-pulse bg-chip" />
      </div>
    </article>
  );
}
