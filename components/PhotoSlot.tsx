"use client";
import { useRef, useState } from "react";
import type { PhotoView } from "@/lib/types";
import { preparePhoto } from "@/lib/image";
import { errorText } from "@/lib/api";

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
      <div className="relative aspect-square overflow-hidden rounded-xl border-2 border-dashed border-stone-300 bg-stone-100 data-[filled=true]:border-solid data-[filled=true]:border-green-500" data-filled={!!photo && !local}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={label} className="h-full w-full object-cover" />
        ) : (
          <button type="button" disabled={off} onClick={() => input.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-1 px-2 text-center text-stone-500 hover:bg-brand-soft disabled:opacity-50" aria-label={`Add ${label}`}>
            <span className="text-3xl leading-none">📷</span>
            <span className="text-xs">{hint}</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-sm font-semibold text-white">
            {busy === "upload" ? "Uploading…" : "Removing…"}
          </div>
        )}
        {photo && !busy && <span className="absolute left-2 top-2 rounded-full bg-green-600 px-2 py-0.5 text-[11px] font-bold text-white">✓ Saved</span>}
      </div>
      <div className="text-sm font-semibold">{label}</div>
      {photo ? (
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost flex-1 !px-2 !py-1.5 !text-xs" disabled={off} onClick={() => input.current?.click()}>Replace</button>
          <button type="button" className="btn btn-ghost flex-1 !px-2 !py-1.5 !text-xs !text-red-600" disabled={off} onClick={remove}>Remove</button>
        </div>
      ) : (
        <button type="button" className="btn btn-primary !py-1.5 !text-xs" disabled={off} onClick={() => input.current?.click()}>Choose / Take photo</button>
      )}
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      <input ref={input} type="file" accept="image/*,.heic,.heif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}
