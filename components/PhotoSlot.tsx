"use client";
import { useRef, useState } from "react";
import type { PhotoView } from "@/lib/types";
import { preparePhoto } from "@/lib/image";
import { errorText } from "@/lib/api";
import { Camera, Check, Notice, Spinner, Swap, Trash } from "@/components/ui";

type Props = {
  label: string;
  hint: string;
  photo: PhotoView | null;
  disabled?: boolean;
  onUpload: (blob: Blob, takenAt?: string) => Promise<void>;
  onRemove: () => Promise<void>;
};

export default function PhotoSlot({ label, hint, photo, disabled, onUpload, onRemove }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"" | "upload" | "remove">("");
  const [local, setLocal] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy("upload");
    try {
      const { blob, takenAt } = await preparePhoto(file);
      setLocal(URL.createObjectURL(blob)); // instant preview while the upload runs
      await onUpload(blob, takenAt);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy("");
      setLocal((u) => { if (u) URL.revokeObjectURL(u); return null; });
      if (input.current) input.current.value = "";
    }
  }

  async function remove() {
    setError("");
    setBusy("remove");
    try { await onRemove(); } catch (e) { setError(errorText(e)); } finally { setBusy(""); }
  }

  const src = local || photo?.thumbUrl || null;
  const off = disabled || busy !== "";
  return (
    <div className="flex flex-col gap-2">
      <div className={`relative aspect-square overflow-hidden rounded-2xl border-2 transition ${photo && !local ? "border-sage" : "border-dashed border-stone-300 bg-stone-50"}`}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={label} className="h-full w-full object-cover" />
        ) : (
          <button type="button" disabled={off} onClick={() => input.current?.click()} className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 px-2 text-center text-ink-muted transition hover:bg-brand-soft hover:text-brand disabled:cursor-not-allowed disabled:opacity-50" aria-label={`Add ${label}`}>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm"><Camera size={22} /></span>
            <span className="text-[11px] font-semibold leading-snug">{hint}</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-stone-900/55 text-xs font-bold text-white">
            <Spinner />{busy === "upload" ? "Uploading…" : "Removing…"}
          </div>
        )}
        {photo && !busy && <span className="chip absolute left-2 top-2 bg-sage text-white shadow"><Check size={12} /> Saved</span>}
      </div>
      <div className="text-sm font-bold">{label}</div>
      {photo ? (
        <div className="flex flex-col gap-1.5">
          <button type="button" className="btn btn-ghost btn-sm w-full" disabled={off} onClick={() => input.current?.click()}><Swap size={14} /> Replace</button>
          <button type="button" className="btn btn-danger btn-sm w-full" disabled={off} onClick={remove}><Trash size={14} /> Remove</button>
        </div>
      ) : (
        <button type="button" className="btn btn-primary btn-sm" disabled={off} onClick={() => input.current?.click()}>Choose / Take photo</button>
      )}
      {error && <Notice>{error}</Notice>}
      <input ref={input} type="file" accept="image/*,.heic,.heif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}
