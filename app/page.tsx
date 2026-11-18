"use client";
import { useCallback, useEffect, useState } from "react";
import type { AppConfig, Contributor, PetView } from "@/lib/types";
import { ApiFail, request, errorText } from "@/lib/api";
import PetCard from "@/components/PetCard";
import AddPetForm from "@/components/AddPetForm";

const KEY = "petcard_collect_token";
const store = {
  get: () => { try { return localStorage.getItem(KEY); } catch { return null; } },
  set: (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* private mode */ } },
  clear: () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } },
};

export default function Home() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<Contributor | null>(null);
  const [pets, setPets] = useState<PetView[]>([]);
  const [booting, setBooting] = useState(true);
  const [fatal, setFatal] = useState("");
  const [adding, setAdding] = useState(false);

  const logout = useCallback(() => { store.clear(); setToken(null); setMe(null); setPets([]); }, []);

  useEffect(() => {
    (async () => {
      try {
        setConfig(await request<AppConfig>("/api/config"));
        const t = store.get();
        if (t) {
          try {
            const r = await request<{ contributor: Contributor; pets: PetView[] }>("/api/me", { token: t });
            setToken(t); setMe(r.contributor); setPets(r.pets);
          } catch (e) {
            if (e instanceof ApiFail && e.status === 401) store.clear(); else throw e;
          }
        }
      } catch (e) {
        setFatal(errorText(e));
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  const replacePet = (p: PetView) => setPets((list) => list.map((x) => (x.id === p.id ? p : x)));
  const removePet = async (id: string) => {
    if (!token) return;
    try { await request(`/api/pets/${id}`, { method: "DELETE", token }); setPets((l) => l.filter((p) => p.id !== id)); } catch (e) { alert(errorText(e)); }
  };

  if (booting) return <Shell><p className="py-20 text-center text-stone-500">Loading…</p></Shell>;
  if (fatal || !config) return <Shell><p className="card p-6 text-center text-red-600">{fatal || "Could not load."}</p></Shell>;

  if (!token || !me) {
    return (
      <Shell>
        <Intro config={config} />
        <StartForm onDone={(t, c, p) => { store.set(t); setToken(t); setMe(c); setPets(p); }} />
      </Shell>
    );
  }

  const showForm = adding || pets.length === 0;
  return (
    <Shell>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-sm text-stone-500">Hello,</div>
          <div className="text-xl font-bold">{me.name} 👋</div>
        </div>
        <button className="btn btn-ghost !py-1.5 !text-xs" onClick={logout}>Not you? Switch</button>
      </div>
      <div className="space-y-5">
        {pets.map((p, i) => <PetCard key={p.id} pet={p} index={i} config={config} token={token} onChange={replacePet} onRemovePet={removePet} />)}
        {showForm ? (
          <AddPetForm config={config} token={token} onCancel={pets.length ? () => setAdding(false) : undefined} onAdded={(p) => { setPets((l) => [...l, p]); setAdding(false); }} />
        ) : pets.length < config.maxPets ? (
          <button className="btn btn-ghost w-full" onClick={() => setAdding(true)}>+ Add another pet</button>
        ) : null}
      </div>
      <p className="mt-8 text-center text-xs text-stone-400">Photos are only used to test and improve PetCard pet recognition.</p>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-6 sm:py-10">
      <div className="mb-6 flex items-center gap-2 text-lg font-extrabold text-brand"><span>🐾</span> PetCard</div>
      {children}
    </main>
  );
}

function Intro({ config }: { config: AppConfig }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Help us test PetCard pet recognition</h1>
      <p className="mt-2 text-stone-600">Share a few photos of your dog, cat or rabbit. It takes about 3 minutes, in two parts:</p>
      <ol className="mt-3 space-y-2 text-sm">
        <li className="card flex gap-3 p-3"><b className="text-brand">1</b><span><b>Today:</b> upload 4 clear photos (front, left, right, full body).</span></li>
        <li className="card flex gap-3 p-3"><b className="text-brand">2</b><span><b>After {config.part2DelayDays} days:</b> come back to this same link and upload 4 more photos of the same pet.</span></li>
      </ol>
    </div>
  );
}

function StartForm({ onDone }: { onDone: (t: string, c: Contributor, p: PetView[]) => void }) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const r = await request<{ token: string; contributor: Contributor; pets: PetView[] }>("/api/start", { method: "POST", json: { name, mobile } });
      onDone(r.token, r.contributor, r.pets);
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-4">
      <h2 className="text-lg font-bold">Your details</h2>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Your name</span>
        <input className="input" required minLength={2} maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Mobile number</span>
        <input className="input" required inputMode="tel" autoComplete="tel" placeholder="10-digit number" value={mobile} onChange={(e) => setMobile(e.target.value)} />
        <span className="mt-1 block text-xs text-stone-500">Use the same number when you come back for Part 2.</span>
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : "Continue"}</button>
    </form>
  );
}
