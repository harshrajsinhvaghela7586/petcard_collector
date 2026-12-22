import type { ReactNode, SVGProps } from "react";
import type { Species } from "@/lib/types";

/* Small inline SVG icon set (stroke icons, 24px grid) so the UI never relies on emoji. */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 20): SVGProps<SVGSVGElement> => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true });

export const Paw = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} fill="currentColor" stroke="none" {...p}>
    <circle cx="6.5" cy="10" r="2" /><circle cx="10" cy="5.5" r="2" /><circle cx="14" cy="5.5" r="2" /><circle cx="17.5" cy="10" r="2" />
    <path d="M12 12.5c-3 0-5.5 2.7-5.5 5 0 1.7 1.4 2.5 3 2.5 1 0 1.6-.4 2.5-.4s1.5.4 2.5.4c1.6 0 3-.8 3-2.5 0-2.3-2.5-5-5.5-5z" />
  </svg>
);
export const Camera = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="M14.5 4h-5L8 6H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3z" /><circle cx="12" cy="13" r="3.5" /></svg>);
export const Check = ({ size, ...p }: IconProps) => (<svg {...base(size)} strokeWidth={2.6} {...p}><path d="M20 6 9 17l-5-5" /></svg>);
export const X = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="M18 6 6 18M6 6l12 12" /></svg>);
export const Plus = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const Trash = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" /></svg>);
export const Swap = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="M17 3l4 4-4 4M21 7H8a4 4 0 0 0-4 4M7 21l-4-4 4-4M3 17h13a4 4 0 0 0 4-4" /></svg>);
export const Download = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>);
export const Search = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
export const Lock = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>);
export const Unlock = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 7.5-2" /></svg>);
export const Calendar = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>);
export const Users = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8" /></svg>);
export const Image = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="m21 16-5-5-9 9" /></svg>);
export const Logout = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>);
export const ChevronLeft = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="m15 18-6-6 6-6" /></svg>);
export const ChevronRight = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="m9 18 6-6-6-6" /></svg>);
export const Spark = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></svg>);
export const Layers = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" /></svg>);
export const Alert = ({ size, ...p }: IconProps) => (<svg {...base(size)} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.01" /></svg>);

export function Logo({ sub }: { tone?: "brand" | "light"; sub?: string }) {
  return (
    <div className="flex items-center gap-2.5 sm:gap-3" aria-label="PetCard">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon-head.png" alt="" width={512} height={512} className="h-11 w-11 sm:h-12 sm:w-12" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/wordmark.png" alt="PetCard" width={792} height={124} className="h-5 w-auto sm:h-6" />
      {sub && <span className="hidden border-l border-stone-300 pl-3 text-[11px] font-extrabold uppercase leading-tight tracking-wider text-ink-faint sm:block">{sub}</span>}
    </div>
  );
}

export function LogoStacked({ className = "h-40" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-stacked.png" alt="PetCard, world's first AI-enabled pet ID" width={792} height={960} className={`w-auto ${className}`} />;
}

/* Full-page loader: the PetCard dog head, gently pulsing. */
export function BootLoader() {
  return (
    <div className="grid place-items-center py-24" role="status" aria-label="Loading">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon-head.png" alt="" width={96} height={96} className="h-24 w-24 animate-pulse" />
    </div>
  );
}

const speciesTone: Record<Species, string> = { dog: "bg-amber-100 text-amber-800", cat: "bg-violet-100 text-violet-800", rabbit: "bg-rose-100 text-rose-800" };
export function SpeciesBadge({ species, size = 40 }: { species: Species; size?: number }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-2xl ${speciesTone[species]}`} style={{ width: size, height: size }} title={species}>
      <Paw size={Math.round(size * 0.55)} />
    </span>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return <span className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} role="status" aria-label="Loading" />;
}

export function ProgressRing({ value, max, size = 52, label }: { value: number; max: number; size?: number; label?: string }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const pct = max ? Math.min(1, value / max) : 0;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={label ?? `${value} of ${max}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E7E5E4" strokeWidth="5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={pct >= 1 ? "#15803D" : "#C2410C"} strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset .5s ease" }} />
      </svg>
      <span className="absolute text-xs font-extrabold">{value}/{max}</span>
    </div>
  );
}

export function Notice({ tone = "error", children }: { tone?: "error" | "info" | "warn"; children: ReactNode }) {
  const t = { error: "border-red-200 bg-red-50 text-red-800", info: "border-sky-200 bg-sky-50 text-sky-900", warn: "border-amber-200 bg-amber-50 text-amber-900" }[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold ${t}`}>
      <Alert size={18} className="mt-0.5 shrink-0" /> <span>{children}</span>
    </p>
  );
}

/* Centered confirm dialog; replaces window.alert/confirm. */
export function ConfirmDialog({ title, body, confirmLabel, busy, onConfirm, onCancel }: { title: string; body: string; confirmLabel: string; busy?: boolean; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-stone-900/50 p-4 animate-fade" onClick={onCancel}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="cd-title" className="card w-full max-w-sm animate-pop p-5" onClick={(e) => e.stopPropagation()}>
        <h3 id="cd-title" className="text-lg">{title}</h3>
        <p className="mt-1.5 text-sm text-ink-muted">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="btn btn-primary btn-danger-solid" onClick={onConfirm} disabled={busy}>{busy ? "Removing…" : confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
