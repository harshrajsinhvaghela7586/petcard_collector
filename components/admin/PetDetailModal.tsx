"use client";
import { useEffect, useRef, useState } from "react";
import type { AdminPetDetail, AdminSlot } from "@/lib/types";
import { request, errorText } from "@/lib/api";
import { fmtDate, cap } from "@/lib/format";
import { Notice, Spinner, SpeciesBadge, Unlock, X } from "@/components/ui";

function Grid({ title, count, slots }: { title: string; count: number; slots: AdminSlot[] }) {
  return (
    <div>
      <h4 className="mb-2.5 flex items-center gap-2 font-display text-base">{title} <span className="chip bg-stone-100 text-stone-600">{count}/4</span></h4>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {slots.map((s) => (
          <div key={s.slot}>
            <div className="aspect-square overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
              {s.photo ? (
                <a href={s.photo.url} target="_blank" rel="noreferrer" aria-label={`Open full photo: ${s.label}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.photo.thumbUrl} alt={s.label} className="h-full w-full object-cover transition duration-300 hover:scale-105" />
                </a>
              ) : <div className="flex h-full items-center justify-center text-xs font-semibold text-stone-400">Missing</div>}
            </div>
            <div className="mt-1.5 text-xs font-bold">{s.label}</div>
            {s.photo && <div className="text-[11px] text-ink-faint">Uploaded {fmtDate(s.photo.uploadedAt)}{s.photo.takenAt ? ` · taken ${fmtDate(s.photo.takenAt)}` : ""}</div>}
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
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    request<{ pet: AdminPetDetail }>(`/api/admin/pets/${id}`, { token }).then((r) => setPet(r.pet)).catch((e) => { if (e?.status === 401) onAuthFail(); else setError(errorText(e)); });
  }, [id, token, onAuthFail]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    closeBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", h); document.body.style.overflow = prev; };
  }, [onClose]);

  async function unlock() {
    setBusy(true); setError("");
    try { const r = await request<{ pet: AdminPetDetail }>(`/api/admin/pets/${id}/unlock`, { method: "POST", token }); setPet(r.pet); onChanged(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  }

  const canUnlock = pet && (pet.part2State === "needs_part1" || pet.part2State === "locked");
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-stone-900/55 p-3 backdrop-blur-[2px] animate-fade sm:p-8" onClick={onClose}>
      <div className="card w-full max-w-3xl animate-pop p-4 sm:p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Pet details">
        <div className="mb-5 flex items-start justify-between gap-3">
          {pet ? (
            <div className="flex items-start gap-3.5">
              <SpeciesBadge species={pet.species} size={48} />
              <div>
                <h3 className="text-xl">{cap(pet.species)} · {pet.breedLabel}</h3>
                <p className="mt-0.5 text-sm text-ink-muted">Owner: <b className="text-ink">{pet.owner.name}</b> · {pet.owner.mobile}</p>
                <p className="text-xs text-ink-faint">Added {fmtDate(pet.createdAt)}{pet.part2UnlockAt ? ` · Part 2 opens ${fmtDate(pet.part2UnlockAt)}` : ""}{pet.adminUnlocked ? " · unlocked by admin" : ""}</p>
              </div>
            </div>
          ) : error ? <Notice>{error}</Notice> : <div className="flex items-center gap-2 text-ink-muted"><Spinner /> Loading…</div>}
          <button ref={closeBtn} className="btn btn-ghost !min-h-[40px] !px-2.5" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {pet && (
          <div className="space-y-6">
            <Grid title="Part 1 · Registration" count={pet.part1Count} slots={pet.part1} />
            <Grid title="Part 2 · Scan" count={pet.part2Count} slots={pet.part2} />
            {canUnlock && <button className="btn btn-primary" disabled={busy} onClick={unlock}>{busy ? <><Spinner /> Unlocking…</> : <><Unlock size={16} /> Unlock Part 2 now</>}</button>}
          </div>
        )}
        {error && pet && <div className="mt-4"><Notice>{error}</Notice></div>}
      </div>
    </div>
  );
}
