"use client";
import type { AppConfig, PetView } from "@/lib/types";
import { request } from "@/lib/api";
import { fmtDate, speciesIcon, cap } from "@/lib/format";
import PhotoSlot from "./PhotoSlot";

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

  return (
    <section className="card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 bg-brand-soft px-4 py-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-brand-dark">Pet {index + 1}</div>
          <div className="text-lg font-bold">{speciesIcon(pet.species)} {cap(pet.species)} · {breed}</div>
        </div>
        <div className="flex items-center gap-2">
          {pet.complete ? <span className="rounded-full bg-green-600 px-3 py-1 text-xs font-bold text-white">All done 🎉</span> : <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-600">Part 1: {pet.part1Count}/4 · Part 2: {pet.part2Count}/4</span>}
          {pet.part1Count + pet.part2Count === 0 && (
            <button className="text-xs text-stone-500 underline" onClick={() => onRemovePet(pet.id)}>Wrong pet? Remove</button>
          )}
        </div>
      </header>

      <div className="space-y-6 p-4">
        <div>
          <h3 className="font-bold">Part 1 · Registration photos <span className="font-normal text-stone-500">(do this now)</span></h3>
          <p className="mb-3 text-sm text-stone-600">Take 4 clear photos in good light, no flash, only your pet in the picture. You can remove a photo and add another one anytime.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {config.parts[1].map((s) => (
              <PhotoSlot key={s.slot} label={s.label} hint={s.hint} photo={photoFor(1, s.slot)} onUpload={upload(1, s.slot)} onRemove={remove(1, s.slot)} />
            ))}
          </div>
        </div>

        <div className={`rounded-xl border p-4 ${part2Open ? "border-brand bg-brand-soft/60" : "border-stone-200 bg-stone-50"}`}>
          <h3 className="font-bold">📅 Part 2 · Scan area <span className="font-normal text-stone-500">(after 1 week)</span></h3>
          {pet.part2State === "needs_part1" && (
            <p className="mt-1 text-sm text-stone-600">Finish the 4 photos above first. After that, come back to this same link <b>after {config.part2DelayDays} days</b> and upload <b>4 more photos like these</b> of the same pet.</p>
          )}
          {pet.part2State === "locked" && (
            <div className="mt-1 space-y-2 text-sm text-stone-700">
              {!pet.part1Complete && <p className="rounded-lg bg-amber-50 px-3 py-2 font-semibold text-amber-800">One Part 1 photo is missing. Please add it above.</p>}
              <p>{pet.part1Complete ? "Part 1 is done, thank you! 🙏 " : ""}Please come back <b>after 1 week</b> and upload <b>4 more photos like these</b> of the same pet.</p>
              <p className="rounded-lg bg-white px-3 py-2 font-semibold">Opens on {fmtDate(pet.part2UnlockAt, true)}</p>
              <p className="text-xs text-stone-500">Open this same page and enter the same name and mobile number to continue.</p>
            </div>
          )}
          {part2Open && (
            <div className="mt-2">
              <p className="mb-3 text-sm text-stone-700">It has been a week. Please upload <b>4 new photos</b> like Part 1: clear, good light, only your pet. New pictures, not the earlier ones.</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
