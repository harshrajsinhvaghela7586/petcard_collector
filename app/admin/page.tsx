"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminPetRow, AdminUserRow, Page, Species, Summary } from "@/lib/types";
import { API_URL, ApiFail, isAbort, request, errorText } from "@/lib/api";
import { adminToken } from "@/lib/adminAuth";
import { useDebouncedCommit } from "@/lib/useDebouncedCommit";
import { cap, fmtDate } from "@/lib/format";
import PetDetailModal from "@/components/admin/PetDetailModal";
import { Check, ChevronLeft, ChevronRight, Download, Image as ImageIcon, Layers, Logo, Logout, Notice, Paw, Search, Spinner, SpeciesBadge, Users, X } from "@/components/ui";

type Tab = "pets" | "users";
const PET_STATUS = [["", "All statuses"], ["p1_incomplete", "Part 1 incomplete"], ["p2_locked", "Waiting for Part 2"], ["p2_open", "Part 2 open"], ["complete", "Complete"]];
const USER_STATUS = [["", "All users"], ["no_pets", "No pets yet"], ["has_incomplete", "Has incomplete pet"], ["all_complete", "All complete"]];
const PET_SORT = [["newest", "Newest"], ["oldest", "Oldest"], ["owner", "Owner A-Z"], ["breed", "Breed A-Z"], ["progress", "Most progress"]];
const USER_SORT = [["newest", "Newest"], ["oldest", "Oldest"], ["name", "Name A-Z"]];

const stateLabel: Record<string, string> = { needs_part1: "Part 1 incomplete", locked: "Waiting for Part 2", open: "Part 2 open", complete: "Complete" };
const stateColor: Record<string, string> = { needs_part1: "bg-stone-100 text-stone-700", locked: "bg-amber-100 text-amber-800", open: "bg-sky-100 text-sky-800", complete: "bg-green-100 text-green-800" };

function StatusChip({ state }: { state: string }) {
  return <span className={`chip whitespace-nowrap ${stateColor[state]}`}>{state === "complete" && <Check size={12} />}{stateLabel[state]}</span>;
}

function Dots({ done, total = 4 }: { done: number; total?: number }) {
  return <span className="inline-flex gap-1" aria-label={`${done} of ${total}`}>{Array.from({ length: total }, (_, i) => <span key={i} className={`h-2 w-2 rounded-full ${i < done ? "bg-brand" : "bg-stone-200"}`} />)}</span>;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = adminToken.get();
    if (!t) router.replace("/admin/login"); else { setToken(t); setReady(true); }
  }, [router]);

  const logout = useCallback(() => { adminToken.clear(); router.replace("/admin/login"); }, [router]);
  if (!ready || !token) return null;
  return <Dashboard token={token} logout={logout} />;
}

function Dashboard({ token, logout }: { token: string; logout: () => void }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [tab, setTab] = useState<Tab>("pets");
  const [species, setSpecies] = useState<"" | Species>("");
  const [breed, setBreed] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const search = useDebouncedCommit(600);
  const [result, setResult] = useState<{ tab: Tab; page: Page<AdminPetRow | AdminUserRow> } | null>(null);
  // rows from the other tab (shown for one frame while switching) must never be rendered as this tab's rows
  const data = result && result.tab === tab ? result.page : null;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openPet, setOpenPet] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [onlyComplete, setOnlyComplete] = useState(true);
  const [layout, setLayout] = useState<"by_user" | "by_species">("by_user");
  const [downloading, setDownloading] = useState(false);
  const [showBreeds, setShowBreeds] = useState(false);

  const authFail = useCallback((e: unknown) => { if (e instanceof ApiFail && e.status === 401) { logout(); return true; } return false; }, [logout]);

  useEffect(() => {
    request<Summary>("/api/admin/summary", { token }).then(setSummary).catch((e) => { if (!authFail(e)) setError(errorText(e)); });
  }, [token, reload, authFail]);

  // any filter change goes back to page 1
  useEffect(() => { setPage(1); }, [tab, species, breed, status, sort, search.committed]);
  useEffect(() => { setBreed(""); }, [species]);
  useEffect(() => { setStatus(""); setSort("newest"); }, [tab]);

  // the ONLY place the list is fetched: runs when committed search / filters / page change (never per keystroke)
  useEffect(() => {
    const ctl = new AbortController();
    const qs = new URLSearchParams({ page: String(page), limit: "20", sort });
    if (species) qs.set("species", species);
    if (breed) qs.set("breed", breed);
    if (status) qs.set("status", status);
    if (search.committed) qs.set("search", search.committed);
    setLoading(true); setError("");
    request<Page<AdminPetRow | AdminUserRow>>(`/api/admin/${tab}?${qs}`, { token, signal: ctl.signal })
      .then((r) => { setResult({ tab, page: r }); setLoading(false); })
      .catch((e) => { if (isAbort(e)) return; setLoading(false); if (!authFail(e)) setError(errorText(e)); });
    return () => ctl.abort();
  }, [tab, species, breed, status, sort, page, search.committed, token, reload, authFail]);

  const breedOptions = useMemo(() => (summary?.breeds ?? []).filter((b) => !species || b.species === species), [summary, species]);

  async function download() {
    setDownloading(true); setError("");
    try {
      const r = await request<{ path: string }>("/api/admin/export-link", { method: "POST", token, json: { onlyComplete, layout } });
      window.location.href = API_URL + r.path;
    } catch (e) { if (!authFail(e)) setError(errorText(e)); } finally { setTimeout(() => setDownloading(false), 2500); }
  }

  const statuses = tab === "pets" ? PET_STATUS : USER_STATUS;
  const sorts = tab === "pets" ? PET_SORT : USER_SORT;
  const kpis: { label: string; value: number; icon: React.ReactNode; tone: string }[] = summary ? [
    { label: "People filled", value: summary.contributors, icon: <Users size={18} />, tone: "bg-sky-100 text-sky-700" },
    { label: "Pets", value: summary.pets, icon: <Paw size={18} />, tone: "bg-brand-tint text-brand-dark" },
    { label: "Part 1 done", value: summary.part1Complete, icon: <Layers size={18} />, tone: "bg-amber-100 text-amber-800" },
    { label: "Fully complete", value: summary.complete, icon: <Check size={18} />, tone: "bg-green-100 text-green-800" },
    { label: "Photos", value: summary.photos, icon: <ImageIcon size={18} />, tone: "bg-violet-100 text-violet-800" },
  ] : [];
  const petRows = (data?.items ?? []) as AdminPetRow[];
  const userRows = (data?.items ?? []) as AdminUserRow[];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo sub="Photo collection · Admin" />
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ink-muted"><input type="checkbox" className="h-4 w-4 accent-[#C2410C]" checked={onlyComplete} onChange={(e) => setOnlyComplete(e.target.checked)} /> Only fully complete pets</label>
            <select className="input !min-h-[40px] !w-auto !py-1.5 !text-xs !font-bold" value={layout} onChange={(e) => setLayout(e.target.value as "by_user" | "by_species")} aria-label="ZIP folder layout">
              <option value="by_user">ZIP: one folder per user</option>
              <option value="by_species">ZIP: by species (AI eval)</option>
            </select>
            <button className="btn btn-primary btn-sm" onClick={download} disabled={downloading}>{downloading ? <><Spinner className="!h-4 !w-4" /> Preparing…</> : <><Download size={15} /> Download ZIP</>}</button>
            <button className="btn btn-ghost btn-sm" onClick={logout}><Logout size={15} /> Log out</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {summary ? (
          <section className="animate-rise space-y-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {kpis.map((k) => (
                <div key={k.label} className="card flex items-center gap-3 p-4">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${k.tone}`}>{k.icon}</span>
                  <div><div className="font-display text-2xl leading-none">{k.value}</div><div className="mt-1 text-xs font-bold text-ink-muted">{k.label}</div></div>
                </div>
              ))}
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {(Object.keys(summary.bySpecies) as Species[]).map((s) => {
                const x = summary.bySpecies[s];
                const pct = x.target ? Math.min(100, Math.round((x.complete / x.target) * 100)) : 0;
                return (
                  <div key={s} className="card p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2.5 font-display text-base"><SpeciesBadge species={s} size={34} /> {cap(s)}</span>
                      <span className="text-sm font-extrabold">{x.complete}<span className="text-ink-faint">/{x.target}</span></span>
                    </div>
                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-stone-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${cap(s)} target progress`}><div className="h-full rounded-full bg-gradient-to-r from-brand-bright to-brand transition-all duration-500" style={{ width: `${pct}%` }} /></div>
                    <div className="mt-2 text-xs text-ink-faint">{x.total} registered · {x.part1Complete} finished Part 1 · target {x.target} pets</div>
                  </div>
                );
              })}
            </div>
            <button className="text-xs font-bold text-brand underline-offset-2 hover:underline" onClick={() => setShowBreeds((v) => !v)} aria-expanded={showBreeds}>{showBreeds ? "Hide" : "Show"} breed-wise counts</button>
            {showBreeds && (
              <div className="card max-h-72 overflow-auto p-2 text-sm animate-fade">
                {summary.breeds.length === 0 ? <p className="p-3 text-ink-muted">No pets yet.</p> : summary.breeds.map((b) => <div key={b.species + b.breed} className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-stone-50"><span className="flex items-center gap-2"><SpeciesBadge species={b.species} size={24} /> {b.breed}</span><span className="font-bold">{b.complete}<span className="text-ink-faint">/{b.total} complete</span></span></div>)}
              </div>
            )}
          </section>
        ) : !error && <div className="grid place-items-center py-10 text-brand"><Spinner className="h-7 w-7" /></div>}

        <div className="mt-8 inline-flex rounded-2xl bg-stone-200/70 p-1" role="tablist">
          {(["pets", "users"] as Tab[]).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-[40px] cursor-pointer rounded-xl px-5 text-sm font-bold transition ${tab === t ? "bg-white text-brand shadow-sm" : "text-ink-muted hover:text-ink"}`}>{t === "pets" ? "Pets" : "Users"}</button>
          ))}
        </div>

        <div className="card mt-4 space-y-3 p-3 sm:p-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input className="input !pl-10 !pr-10" placeholder={tab === "pets" ? "Search owner, mobile, breed…" : "Search name, mobile, breed…"} value={search.input} onChange={(e) => search.setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search.commitNow()} aria-label="Search" />
              {search.input && <button className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700" onClick={search.reset} aria-label="Clear search"><X size={16} /></button>}
            </div>
            <button className="btn btn-primary" onClick={search.commitNow}>Search</button>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <select className="input !text-sm" value={species} onChange={(e) => setSpecies(e.target.value as Species | "")} aria-label="Species"><option value="">All species</option><option value="dog">Dog</option><option value="cat">Cat</option><option value="rabbit">Rabbit</option></select>
            {tab === "pets" ? (
              <select className="input !text-sm" value={breed} onChange={(e) => setBreed(e.target.value)} aria-label="Breed"><option value="">All breeds</option>{breedOptions.map((b) => <option key={b.species + b.breed} value={b.breed}>{b.breed}</option>)}</select>
            ) : <div className="hidden md:block" />}
            <select className="input !text-sm" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">{statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            <select className="input !text-sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">{sorts.map(([v, l]) => <option key={v} value={v}>Sort: {l}</option>)}</select>
          </div>
          <p className="text-xs text-ink-faint" aria-live="polite">{search.pending ? "Searching as you pause typing… (or press Enter)" : data ? `${data.total} ${tab === "pets" ? "pet" : "user"}${data.total === 1 ? "" : "s"} found` : ""}</p>
        </div>

        {error && <div className="mt-4"><Notice>{error}</Notice></div>}

        <div className={`mt-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {data && data.items.length === 0 && (
            <div className="card grid place-items-center gap-2 p-10 text-center text-ink-muted"><Search size={28} className="text-stone-300" /><b>Nothing found</b><span className="text-sm">Try a different search or clear the filters.</span></div>
          )}

          {tab === "pets" && petRows.length > 0 && (
            <>
              {/* desktop: data table */}
              <div className="card hidden overflow-hidden md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50 text-xs font-extrabold uppercase tracking-wider text-ink-faint">
                    <tr><th className="px-4 py-3">Pet</th><th className="px-4 py-3">Owner</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Part 1</th><th className="px-4 py-3">Part 2</th><th className="px-4 py-3">Added</th></tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {petRows.map((p) => (
                      <tr key={p.id} tabIndex={0} role="button" onClick={() => setOpenPet(p.id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpenPet(p.id))} className="cursor-pointer transition hover:bg-brand-soft/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex -space-x-3">
                              {[...p.part1Thumbs, ...p.part2Thumbs].slice(0, 3).map((t, i) => (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img key={i} src={t.thumbUrl} alt="" className="h-11 w-11 rounded-xl border-2 border-white object-cover shadow-sm" />
                              ))}
                              {p.part1Thumbs.length + p.part2Thumbs.length === 0 && <SpeciesBadge species={p.species} size={44} />}
                            </div>
                            <div className="min-w-0"><div className="truncate font-bold">{p.breedLabel}</div><div className="text-xs text-ink-faint">{cap(p.species)}</div></div>
                          </div>
                        </td>
                        <td className="px-4 py-3"><div className="font-bold">{p.owner.name}</div><div className="text-xs text-ink-faint">{p.owner.mobile}</div></td>
                        <td className="px-4 py-3"><StatusChip state={p.part2State} />{p.part2State === "locked" && <div className="mt-1 text-xs text-ink-faint">Opens {fmtDate(p.part2UnlockAt)}</div>}</td>
                        <td className="px-4 py-3"><Dots done={p.part1Count} /><span className="ml-2 text-xs font-bold text-ink-muted">{p.part1Count}/4</span></td>
                        <td className="px-4 py-3"><Dots done={p.part2Count} /><span className="ml-2 text-xs font-bold text-ink-muted">{p.part2Count}/4</span></td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-ink-muted">{fmtDate(p.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* mobile: cards */}
              <div className="grid gap-3 md:hidden">
                {petRows.map((p) => (
                  <button key={p.id} onClick={() => setOpenPet(p.id)} className="card flex cursor-pointer gap-3 p-3 text-left transition hover:border-brand/50">
                    <div className="grid w-20 shrink-0 grid-cols-2 gap-1">
                      {[...p.part1Thumbs, ...p.part2Thumbs].slice(0, 4).map((t, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={i} src={t.thumbUrl} alt="" className="aspect-square rounded-lg object-cover" />
                      ))}
                      {p.part1Thumbs.length + p.part2Thumbs.length === 0 && <div className="col-span-2"><SpeciesBadge species={p.species} size={80} /></div>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold">{p.breedLabel} <span className="text-xs font-semibold text-ink-faint">· {cap(p.species)}</span></div>
                      <div className="truncate text-sm text-ink-muted">{p.owner.name} · {p.owner.mobile}</div>
                      <div className="mt-1.5"><StatusChip state={p.part2State} /></div>
                      <div className="mt-1.5 flex items-center gap-3 text-xs font-bold text-ink-muted"><span>P1 <Dots done={p.part1Count} /></span><span>P2 <Dots done={p.part2Count} /></span></div>
                      {p.part2State === "locked" && <div className="mt-1 text-xs text-ink-faint">Opens {fmtDate(p.part2UnlockAt)}</div>}
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === "users" && userRows.length > 0 && (
            <div className="card divide-y divide-stone-100">
              {userRows.map((u) => (
                <div key={u.id} className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div><b className="text-base">{u.name}</b> <span className="text-sm text-ink-muted">{u.mobile}</span>{u.allComplete && <span className="chip ml-2 bg-green-100 text-green-800"><Check size={12} /> All complete</span>}</div>
                    <div className="text-xs text-ink-faint">Joined {fmtDate(u.joinedAt)} · {u.petCount} pet{u.petCount === 1 ? "" : "s"}</div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {u.pets.length === 0 && <span className="text-xs text-ink-faint">No pets added yet</span>}
                    {u.pets.map((p) => (
                      <button key={p.id} onClick={() => setOpenPet(p.id)} className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-full border border-stone-200 bg-stone-50 py-1 pl-1.5 pr-3 text-xs font-bold transition hover:border-brand/60 hover:bg-brand-soft">
                        <SpeciesBadge species={p.species} size={24} /> {p.breedLabel} · P1 {p.part1Count}/4 · P2 {p.part2Count}/4 {p.complete && <Check size={13} className="text-sage" />}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {data && data.pages > 1 && (
          <nav className="mt-5 flex items-center justify-center gap-3 text-sm font-bold" aria-label="Pagination">
            <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={15} /> Prev</button>
            <span className="text-ink-muted">Page {data.page} of {data.pages} · {data.total} total</span>
            <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next <ChevronRight size={15} /></button>
          </nav>
        )}
      </main>

      {openPet && <PetDetailModal id={openPet} token={token} onClose={() => setOpenPet(null)} onChanged={() => setReload((n) => n + 1)} onAuthFail={logout} />}
    </div>
  );
}
