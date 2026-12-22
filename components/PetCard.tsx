"use client";
import type { AppConfig, PetView } from "@/lib/types";
import { request } from "@/lib/api";
import { fmtDate, cap } from "@/lib/format";
import PhotoSlot from "./PhotoSlot";
import { Calendar, Check, Lock, Notice, ProgressRing, SpeciesBadge, Trash } from "@/components/ui";

type Props = { pet: PetView; config: AppConfig; token: string; index: number; onChange: (p: PetView) => void; onRemovePet: (id: string) => void };

export default function PetCard({ pet, config, token, index, onChange, onRemovePet }: Props) {
  const photoFor = (part: 1 | 2, slot: number) => (part === 1 ? pet.part1 : pet.part2).find((p) => p.slot === slot) ?? null;

  const upload = (part: 1 | 2, slot: number) => async (blob: Blob, takenAt?: string) => {
    const form = new FormData();
    form.append("photo", blob, "photo.jpg");
    if (takenAt) form.append("takenAt", takenAt);
    const r = await request<{ pet: PetView }>(`/api/pets/${pet.id}/photos/${part}/${slot}`, { method: "PUT", token, form });
    onChange(r.pet);
  };
  const remove = (part: 1 | 2, slot: number) => async () => {
    const r = await request<{ pet: PetView }>(`/api/pets/${pet.id}/photos/${part}/${slot}`, { method: "DELETE", token });
    onChange(r.pet);
  };

  const breed = pet.breed === config.other ? pet.breedNote : pet.breed;
  const part2Open = pet.part2State === "open" || pet.part2State === "complete";
  const total = pet.part1Count + pet.part2Count;

  return (
    <section className="card animate-rise overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 bg-gradient-to-r from-brand-soft to-white px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3.5">
          <SpeciesBadge species={pet.species} size={48} />
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand-dark">Pet {index + 1}</div>
            <h2 className="text-xl">{cap(pet.species)} · {breed}</h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {pet.complete ? (
            <span className="chip bg-sage text-white !px-3 !py-1.5"><Check size={14} /> All done, thank you!</span>
          ) : (
            <div className="flex items-center gap-2.5">
              <ProgressRing value={total} max={8} label={`${total} of 8 photos uploaded`} />
              <span className="hidden text-xs font-bold text-ink-muted sm:block">Part 1: {pet.part1Count}/4<br />Part 2: {pet.part2Count}/4</span>
            </div>
          )}
          {total === 0 && (
            <button className="btn btn-danger btn-sm" onClick={() => onRemovePet(pet.id)}><Trash size={14} /> Wrong pet?</button>
          )}
        </div>
      </header>

      <div className="space-y-6 p-4 sm:p-6">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="chip bg-brand text-white">Part 1</span>
            <h3 className="text-lg">Registration photos</h3>
            {pet.part1Complete && <Check size={18} className="text-sage" />}
          </div>
          <p className="mb-4 text-sm text-ink-muted">Take 4 clear photos in good light, no flash, only your pet in the picture. You can remove a photo and add another one anytime.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {config.parts[1].map((s) => (
              <PhotoSlot key={s.slot} label={s.label} hint={s.hint} photo={photoFor(1, s.slot)} onUpload={upload(1, s.slot)} onRemove={remove(1, s.slot)} />
            ))}
          </div>
        </div>

        <div className={`rounded-2xl border p-4 sm:p-5 ${part2Open ? "border-brand/40 bg-brand-soft/60" : "border-stone-200 bg-stone-50"}`}>
          <div className="flex items-center gap-2">
            <span className={`chip ${part2Open ? "bg-brand text-white" : "bg-stone-200 text-stone-700"}`}>{part2Open ? <Calendar size={13} /> : <Lock size={13} />} Part 2</span>
            <h3 className="text-lg">Scan photos <span className="font-sans text-sm font-semibold text-ink-faint">(after {config.part2DelayDays} days)</span></h3>
          </div>
          {pet.part2State === "needs_part1" && (
            <p className="mt-2 text-sm text-ink-muted">Finish the 4 photos above first. After that, come back to this same link <b>after {config.part2DelayDays} days</b> and upload <b>4 more photos like these</b> of the same pet.</p>
          )}
          {pet.part2State === "locked" && (
            <div className="mt-3 space-y-3 text-sm text-ink-muted">
              {!pet.part1Complete && <Notice tone="warn">One Part 1 photo is missing. Please add it above.</Notice>}
              <p>{pet.part1Complete ? "Part 1 is done, thank you! " : ""}Please come back <b>after {config.part2DelayDays} days</b> and upload <b>4 more photos like these</b> of the same pet.</p>
              <p className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 font-bold text-ink shadow-sm"><Calendar size={16} className="text-brand" /> Opens on {fmtDate(pet.part2UnlockAt, true)}</p>
              <p className="text-xs text-ink-faint">Open this same page and enter the same name and mobile number to continue.</p>
            </div>
          )}
          {part2Open && (
            <div className="mt-3">
              <p className="mb-4 text-sm text-ink-muted">It has been a while. Please upload <b>4 new photos</b> like Part 1: clear, good light, only your pet. New pictures, not the earlier ones.</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {config.parts[2].map((s) => (
                  <PhotoSlot key={s.slot} label={s.label} hint={s.hint} photo={photoFor(2, s.slot)} onUpload={upload(2, s.slot)} onRemove={remove(2, s.slot)} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
