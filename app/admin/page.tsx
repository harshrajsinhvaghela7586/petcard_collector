"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminPetRow, AdminUserRow, Page, Species, Summary } from "@/lib/types";
import { API_URL, ApiFail, isAbort, request, errorText } from "@/lib/api";
import { adminToken } from "@/lib/adminAuth";
import { useDebouncedCommit } from "@/lib/useDebouncedCommit";
import { cap, fmtDate, speciesIcon } from "@/lib/format";
import PetDetailModal from "@/components/admin/PetDetailModal";

type Tab = "pets" | "users";
const PET_STATUS = [["", "All statuses"], ["p1_incomplete", "Part 1 incomplete"], ["p2_locked", "Waiting for Part 2"], ["p2_open", "Part 2 open"], ["complete", "Complete"]];
const USER_STATUS = [["", "All users"], ["no_pets", "No pets yet"], ["has_incomplete", "Has incomplete pet"], ["all_complete", "All complete"]];
const PET_SORT = [["newest", "Newest"], ["oldest", "Oldest"], ["owner", "Owner A-Z"], ["breed", "Breed A-Z"], ["progress", "Most progress"]];
const USER_SORT = [["newest", "Newest"], ["oldest", "Oldest"], ["name", "Name A-Z"]];

const stateLabel: Record<string, string> = { needs_part1: "Part 1 incomplete", locked: "Waiting for Part 2", open: "Part 2 open", complete: "Complete" };
const stateColor: Record<string, string> = { needs_part1: "bg-stone-200 text-stone-700", locked: "bg-amber-100 text-amber-800", open: "bg-blue-100 text-blue-800", complete: "bg-green-100 text-green-800" };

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
  const search = useDebouncedCommit(3000);
  const [data, setData] = useState<Page<AdminPetRow | AdminUserRow> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openPet, setOpenPet] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [onlyComplete, setOnlyComplete] = useState(true);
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
      .then((r) => { setData(r); setLoading(false); })
      .catch((e) => { if (isAbort(e)) return; setLoading(false); if (!authFail(e)) setError(errorText(e)); });
    return () => ctl.abort();
  }, [tab, species, breed, status, sort, page, search.committed, token, reload, authFail]);

  const breedOptions = useMemo(() => (summary?.breeds ?? []).filter((b) => !species || b.species === species), [summary, species]);

  async function download() {
    setDownloading(true); setError("");
    try {
      const r = await request<{ path: string }>("/api/admin/export-link", { method: "POST", token, json: { onlyComplete } });
      window.location.href = API_URL + r.path;
    } catch (e) { if (!authFail(e)) setError(errorText(e)); } finally { setTimeout(() => setDownloading(false), 2500); }
  }

  const statuses = tab === "pets" ? PET_STATUS : USER_STATUS;
  const sorts = tab === "pets" ? PET_SORT : USER_SORT;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-brand">🐾 PetCard · Photo collection</h1>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-stone-600"><input type="checkbox" checked={onlyComplete} onChange={(e) => setOnlyComplete(e.target.checked)} /> Only fully complete pets</label>
          <button className="btn btn-primary" onClick={download} disabled={downloading}>{downloading ? "Preparing…" : "⬇ Download ZIP"}</button>
          <button className="btn btn-ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      {summary && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {[["People filled", summary.contributors], ["Pets", summary.pets], ["Part 1 done", summary.part1Complete], ["Fully complete", summary.complete], ["Photos", summary.photos]].map(([l, v]) => (
              <div key={l as string} className="card p-3"><div className="text-2xl font-extrabold">{v}</div><div className="text-xs text-stone-500">{l}</div></div>
            ))}
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {(Object.keys(summary.bySpecies) as Species[]).map((s) => {
              const x = summary.bySpecies[s];
              const pct = Math.min(100, Math.round((x.complete / x.target) * 100));
              return (
                <div key={s} className="card p-3">
                  <div className="flex justify-between text-sm font-semibold"><span>{speciesIcon(s)} {cap(s)}</span><span>{x.complete}/{x.target} complete</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200"><div className="h-full bg-brand" style={{ width: `${pct}%` }} /></div>
                  <div className="mt-1 text-xs text-stone-500">{x.total} registered · {x.part1Complete} finished Part 1 · target {x.target} pets</div>
                </div>
              );
            })}
          </div>
          <button className="mt-3 text-xs text-stone-500 underline" onClick={() => setShowBreeds((v) => !v)}>{showBreeds ? "Hide" : "Show"} breed-wise counts</button>
          {showBreeds && (
            <div className="card mt-2 max-h-64 overflow-auto p-3 text-sm">
              {summary.breeds.length === 0 ? "No pets yet." : summary.breeds.map((b) => <div key={b.species + b.breed} className="flex justify-between border-b border-stone-100 py-1"><span>{speciesIcon(b.species)} {b.breed}</span><span>{b.complete}/{b.total} complete</span></div>)}
            </div>
          )}
        </>
      )}

      <div className="mt-6 flex gap-1 border-b border-stone-200">
        {(["pets", "users"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${tab === t ? "border-brand text-brand" : "border-transparent text-stone-500"}`}>{t === "pets" ? "Pets" : "Users"}</button>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex gap-2">
          <input className="input" placeholder={tab === "pets" ? "Search owner, mobile, breed…" : "Search name, mobile, breed…"} value={search.input} onChange={(e) => search.setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search.commitNow()} aria-label="Search" />
          <button className="btn btn-ghost" onClick={search.commitNow}>Search</button>
          {search.input && <button className="btn btn-ghost" onClick={search.reset}>Clear</button>}
        </div>
        <p className="text-xs text-stone-500">{search.pending ? "Searching in 3 seconds after you stop typing… (or press Enter)" : "Results update 3 seconds after you stop typing, or press Enter."}</p>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <select className="input !py-2 !text-sm" value={species} onChange={(e) => setSpecies(e.target.value as Species | "")} aria-label="Species"><option value="">All species</option><option value="dog">Dog</option><option value="cat">Cat</option><option value="rabbit">Rabbit</option></select>
          {tab === "pets" ? (
            <select className="input !py-2 !text-sm" value={breed} onChange={(e) => setBreed(e.target.value)} aria-label="Breed"><option value="">All breeds</option>{breedOptions.map((b) => <option key={b.species + b.breed} value={b.breed}>{b.breed}</option>)}</select>
          ) : <div />}
          <select className="input !py-2 !text-sm" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">{statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <select className="input !py-2 !text-sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">{sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </div>
      </div>

      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className={`mt-4 ${loading ? "opacity-60" : ""}`}>
        {data && data.items.length === 0 && <p className="card p-6 text-center text-stone-500">Nothing found.</p>}
        {tab === "pets" && (
          <div className="grid gap-3 md:grid-cols-2">
            {(data?.items as AdminPetRow[] | undefined)?.map((p) => (
              <button key={p.id} onClick={() => setOpenPet(p.id)} className="card flex gap-3 p-3 text-left hover:border-brand">
                <div className="grid w-24 shrink-0 grid-cols-2 gap-1">
                  {[...p.part1Thumbs, ...p.part2Thumbs].slice(0, 4).map((t, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={t.thumbUrl} alt="" className="aspect-square rounded object-cover" />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{speciesIcon(p.species)} {p.breedLabel}</div>
                  <div className="truncate text-sm text-stone-600">{p.owner.name} · {p.owner.mobile}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${stateColor[p.part2State]}`}>{stateLabel[p.part2State]}</span>
                    <span className="text-stone-500">P1 {p.part1Count}/4 · P2 {p.part2Count}/4</span>
                  </div>
                  {p.part2State === "locked" && <div className="mt-1 text-xs text-stone-500">Opens {fmtDate(p.part2UnlockAt)}</div>}
                </div>
              </button>
            ))}
          </div>
        )}
        {tab === "users" && (
          <div className="card divide-y divide-stone-100">
            {(data?.items as AdminUserRow[] | undefined)?.map((u) => (
              <div key={u.id} className="p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div><b>{u.name}</b> <span className="text-sm text-stone-500">{u.mobile}</span></div>
                  <div className="text-xs text-stone-500">Joined {fmtDate(u.joinedAt)} · {u.petCount} pet{u.petCount === 1 ? "" : "s"}</div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {u.pets.length === 0 && <span className="text-xs text-stone-400">No pets added yet</span>}
                  {u.pets.map((p) => (
                    <button key={p.id} onClick={() => setOpenPet(p.id)} className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs hover:border-brand">
                      {speciesIcon(p.species)} {p.breedLabel} · P1 {p.part1Count}/4 · P2 {p.part2Count}/4 {p.complete ? "✓" : ""}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button className="btn btn-ghost !py-1.5" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
          <span>Page {data.page} of {data.pages} · {data.total} total</span>
          <button className="btn btn-ghost !py-1.5" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      )}
      {data && data.pages <= 1 && data.total > 0 && <p className="mt-4 text-center text-xs text-stone-500">{data.total} total</p>}

      {openPet && <PetDetailModal id={openPet} token={token} onClose={() => setOpenPet(null)} onChanged={() => setReload((n) => n + 1)} onAuthFail={logout} />}
    </main>
  );
}
