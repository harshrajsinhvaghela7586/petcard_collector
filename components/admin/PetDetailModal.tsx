"use client";
import { useEffect, useState } from "react";
import type { AdminPetDetail, AdminSlot } from "@/lib/types";
import { request, errorText } from "@/lib/api";
import { fmtDate, speciesIcon, cap } from "@/lib/format";

function Grid({ title, slots }: { title: string; slots: AdminSlot[] }) {
  return (
    <div>
      <h4 className="mb-2 font-bold">{title}</h4>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {slots.map((s) => (
          <div key={s.slot}>
            <div className="aspect-square overflow-hidden rounded-lg bg-stone-100">
              {s.photo ? (
                <a href={s.photo.url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.photo.thumbUrl} alt={s.label} className="h-full w-full object-cover" />
                </a>
              ) : <div className="flex h-full items-center justify-center text-xs text-stone-400">Missing</div>}
            </div>
            <div className="mt-1 text-xs font-semibold">{s.label}</div>
            {s.photo && <div className="text-[11px] text-stone-500">Uploaded {fmtDate(s.photo.uploadedAt)}{s.photo.takenAt ? ` · taken ${fmtDate(s.photo.takenAt)}` : ""}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PetDetailModal({ id, token, onClose, onChanged, onAuthFail }: { id: string; token: string; onClose: () => void; onChanged: () => void; onAuthFail: () => void }) {
  const [pet, setPet] = useState<AdminPetDetail | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    request<{ pet: AdminPetDetail }>(`/api/admin/pets/${id}`, { token }).then((r) => setPet(r.pet)).catch((e) => { if (e?.status === 401) onAuthFail(); else setError(errorText(e)); });
  }, [id, token, onAuthFail]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  async function unlock() {
    setBusy(true); setError("");
    try { const r = await request<{ pet: AdminPetDetail }>(`/api/admin/pets/${id}/unlock`, { method: "POST", token }); setPet(r.pet); onChanged(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }

  const canUnlock = pet && (pet.part2State === "needs_part1" || pet.part2State === "locked");
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-8" onClick={onClose}>
      <div className="card w-full max-w-3xl p-4 sm:p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="mb-4 flex items-start justify-between gap-3">
          {pet ? (
            <div>
              <h3 className="text-xl font-bold">{speciesIcon(pet.species)} {cap(pet.species)} · {pet.breedLabel}</h3>
              <p className="text-sm text-stone-600">Owner: <b>{pet.owner.name}</b> · {pet.owner.mobile} · added {fmtDate(pet.createdAt)}</p>
              <p className="text-sm text-stone-600">Part 1: {pet.part1Count}/4 · Part 2: {pet.part2Count}/4 · {pet.part2UnlockAt ? `Part 2 opens ${fmtDate(pet.part2UnlockAt)}` : ""}{pet.adminUnlocked ? " (unlocked by admin)" : ""}</p>
            </div>
          ) : <div className="text-stone-500">{error || "Loading…"}</div>}
          <button className="btn btn-ghost !px-3 !py-1" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {pet && (
          <div className="space-y-6">
            <Grid title="Part 1 · Registration" slots={pet.part1} />
            <Grid title="Part 2 · Scan" slots={pet.part2} />
            {canUnlock && <button className="btn btn-primary" disabled={busy} onClick={unlock}>{busy ? "Unlocking…" : "Unlock Part 2 now"}</button>}
          </div>
        )}
        {error && pet && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}
