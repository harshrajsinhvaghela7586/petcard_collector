"use client";
import { useCallback, useEffect, useState } from "react";
import type { AppConfig, Contributor, PetView } from "@/lib/types";
import { ApiFail, request, errorText } from "@/lib/api";
import PetCard from "@/components/PetCard";
import AddPetForm from "@/components/AddPetForm";
import { BootLoader, Calendar, Camera, ConfirmDialog, Logo, Logout, Notice, Plus, Spinner } from "@/components/ui";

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
  const [removing, setRemoving] = useState<string | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);
  const [notice, setNotice] = useState("");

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
  const confirmRemove = async () => {
    if (!token || !removing) return;
    setRemoveBusy(true);
    try { await request(`/api/pets/${removing}`, { method: "DELETE", token }); setPets((l) => l.filter((p) => p.id !== removing)); setNotice(""); }
    catch (e) { setNotice(errorText(e)); }
    finally { setRemoveBusy(false); setRemoving(null); }
  };

  if (booting) return <Shell><BootLoader /></Shell>;
  if (fatal || !config) {
    return (
      <Shell>
        <div className="card mx-auto max-w-md space-y-4 p-6 text-center">
          <Notice>{fatal || "Could not load. Please try again."}</Notice>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Try again</button>
        </div>
      </Shell>
    );
  }

  if (!token || !me) {
    return (
      <Shell>
        <div className="relative grid items-start gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon-head.png" alt="" aria-hidden className="pointer-events-none absolute -right-24 -top-16 hidden h-[28rem] w-[28rem] opacity-[0.06] lg:block" />
          <Intro config={config} />
          <StartForm onDone={(t, c, p) => { store.set(t); setToken(t); setMe(c); setPets(p); }} />
        </div>
      </Shell>
    );
  }

  const showForm = adding || pets.length === 0;
  return (
    <Shell right={<button className="btn btn-ghost btn-sm" onClick={logout}><Logout size={15} /> Not you?</button>}>
      <div className="mb-6 animate-rise">
        <p className="text-sm font-bold text-ink-muted">Welcome back</p>
        <h1 className="text-3xl">{me.name}</h1>
      </div>
      {notice && <div className="mb-4"><Notice>{notice}</Notice></div>}
      <div className="space-y-6">
        {pets.map((p, i) => <PetCard key={p.id} pet={p} index={i} config={config} token={token} onChange={replacePet} onRemovePet={setRemoving} />)}
        {showForm ? (
          <AddPetForm config={config} token={token} onCancel={pets.length ? () => setAdding(false) : undefined} onAdded={(p) => { setPets((l) => [...l, p]); setAdding(false); }} />
        ) : pets.length < config.maxPets ? (
          <button className="flex min-h-[64px] w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-stone-300 bg-white/60 text-sm font-bold text-ink-muted transition hover:border-brand hover:bg-brand-soft hover:text-brand" onClick={() => setAdding(true)}>
            <Plus size={18} /> Add another pet
          </button>
        ) : null}
      </div>
      <p className="mt-10 text-center text-xs text-ink-faint">Photos are only used to test and improve PetCard pet recognition.</p>
      {removing && <ConfirmDialog title="Remove this pet?" body="This pet has no photos yet, so nothing is lost. You can add it again anytime." confirmLabel="Remove pet" busy={removeBusy} onConfirm={confirmRemove} onCancel={() => setRemoving(null)} />}
    </Shell>
  );
}

function Shell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-10 pt-5 sm:px-6 sm:pt-8">
      <header className="mb-8 flex items-center justify-between"><Logo />{right}</header>
      {children}
    </main>
  );
}

function Intro({ config }: { config: AppConfig }) {
  const steps = [
    { icon: <Camera size={20} />, title: "Today", text: "Upload 4 clear photos: front, left, right and full body." },
    { icon: <Calendar size={20} />, title: `After ${config.part2DelayDays} days`, text: "Come back to this same link and upload 4 more photos of the same pet." },
  ];
  return (
    <section className="animate-rise">
      <span className="chip bg-brand-tint text-brand-dark">About 3 minutes · 2 parts</span>
      <h1 className="mt-3 text-4xl leading-[1.1] sm:text-5xl">Help us teach PetCard to <span className="text-brand">recognise your pet</span></h1>
      <p className="mt-4 max-w-xl text-lg text-ink-muted">Share a few photos of your dog, cat or rabbit. They are only used to test and improve pet recognition.</p>
      <ol className="mt-6 space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="card flex items-start gap-3.5 p-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">{s.icon}</span>
            <span><b className="block font-display text-base">{i + 1}. {s.title}</b><span className="text-sm text-ink-muted">{s.text}</span></span>
          </li>
        ))}
      </ol>
    </section>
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
    <form onSubmit={submit} className="card animate-rise space-y-5 p-5 shadow-lift sm:p-6" style={{ animationDelay: "80ms" }}>
      <div>
        <h2 className="text-2xl">Let&apos;s get started</h2>
        <p className="mt-1 text-sm text-ink-muted">New here or coming back for Part 2? Enter the same details.</p>
      </div>
      <label className="block">
        <span className="label">Your name</span>
        <input className="input" required minLength={2} maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block">
        <span className="label">Mobile number</span>
        <input className="input" required inputMode="tel" autoComplete="tel" placeholder="10-digit number" value={mobile} onChange={(e) => setMobile(e.target.value)} />
        <span className="mt-1.5 block text-xs text-ink-faint">Use the same number when you come back for Part 2.</span>
      </label>
      {error && <Notice>{error}</Notice>}
      <button className="btn btn-primary w-full !py-3 text-base" disabled={busy}>{busy ? <><Spinner /> Please wait…</> : "Continue"}</button>
    </form>
  );
}
