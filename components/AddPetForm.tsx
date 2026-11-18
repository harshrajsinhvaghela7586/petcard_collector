"use client";
import { useState } from "react";
import type { AppConfig, PetView, Species } from "@/lib/types";
import { request, errorText } from "@/lib/api";
import { cap } from "@/lib/format";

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
    <form onSubmit={submit} className="card space-y-4 p-4">
      <h2 className="text-lg font-bold">Add a pet</h2>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Species</span>
        <select className="input" required value={species} onChange={(e) => { setSpecies(e.target.value as Species); setBreed(""); setNote(""); }}>
          <option value="">Select species…</option>
          {config.species.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Breed</span>
        <select className="input" required disabled={!species} value={breed} onChange={(e) => setBreed(e.target.value)}>
          <option value="">{species ? "Select breed…" : "Choose species first"}</option>
          {species && config.breeds[species].map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </label>
      {isOther && (
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Type the breed</span>
          <input className="input" required minLength={2} maxLength={60} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Indian Spitz, or “mixed” if not sure" />
        </label>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button className="btn btn-primary" disabled={busy || !species || !breed}>{busy ? "Adding…" : "Add pet & upload photos"}</button>
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
