export interface Bar { label: string; value: number; late?: number; onClick?: () => void }

/** Horizontal bars. With `split`, the overdue part of each bar is drawn in red, next to the rest. */
export function Bars({ rows, split }: { rows: Bar[]; split?: boolean }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="empty">Nothing to show for this area.</p>;
  return (
    <>
      {split && <p className="legend"><i className="late" />Overdue<i />Not overdue</p>}
      <ul className="bars">
        {rows.map((r) => {
          const late = r.late ?? 0;
          const tip = `${r.label}: ${r.value.toLocaleString("en-US")}` + (split ? `, ${late.toLocaleString("en-US")} overdue` : "");
          const body = (
            <>
              <span className="name" dir="auto">{r.label}</span>
              <span className="track">
                {late > 0 && <i className="late" style={{ width: `${(late / max) * 100}%` }} />}
                {r.value > late && <i style={{ width: `${((r.value - late) / max) * 100}%` }} />}
                <b>{r.value.toLocaleString("en-US")}</b>
              </span>
            </>
          );
          return <li key={r.label} data-tip={tip}>
            {r.onClick ? <button onClick={r.onClick} aria-label={`${tip}. Show items`}>{body}</button> : <div>{body}</div>}
          </li>;
        })}
      </ul>
    </>
  );
}
