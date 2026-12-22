"use client";
import { useState } from "react";
import type { AppConfig, PetView, Species } from "@/lib/types";
import { request, errorText } from "@/lib/api";
import { cap } from "@/lib/format";
import { Notice, Spinner, SpeciesBadge } from "@/components/ui";

export default function AddPetForm({ config, token, onAdded, onCancel }: { config: AppConfig; token: string; onAdded: (p: PetView) => void; onCancel?: () => void }) {
  const [species, setSpecies] = useState<Species | "">("");
  const [breed, setBreed] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isOther = breed === config.other;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await request<{ pet: PetView }>("/api/pets", { method: "POST", token, json: { species, breed, breedNote: isOther ? note : "" } });
      onAdded(r.pet);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card animate-rise space-y-5 p-5 sm:p-6">
      <div>
        <h2 className="text-2xl">Add a pet</h2>
        <p className="mt-1 text-sm text-ink-muted">Tell us who we&apos;re photographing. You&apos;ll upload the photos next.</p>
      </div>

      <fieldset>
        <legend className="label">Species</legend>
        <div className="grid grid-cols-3 gap-2.5">
          {config.species.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={species === s}
              onClick={() => { setSpecies(s); setBreed(""); setNote(""); }}
              className={`flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-sm font-bold transition duration-200 ${species === s ? "border-brand bg-brand-soft text-brand-dark shadow-sm" : "border-stone-200 bg-white text-ink-muted hover:border-stone-300"}`}
            >
              <SpeciesBadge species={s} size={40} /> {cap(s)}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="label">Breed</span>
        <select className="input" required disabled={!species} value={breed} onChange={(e) => setBreed(e.target.value)}>
          <option value="">{species ? "Select breed…" : "Choose species first"}</option>
          {species && config.breeds[species].map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </label>
      {isOther && (
        <label className="block animate-rise">
          <span className="label">Type the breed</span>
          <input className="input" required minLength={2} maxLength={60} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Indian Spitz, or “mixed” if not sure" />
        </label>
      )}
      {error && <Notice>{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary flex-1 sm:flex-none" disabled={busy || !species || !breed}>{busy ? <><Spinner /> Adding…</> : "Add pet & upload photos"}</button>
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
