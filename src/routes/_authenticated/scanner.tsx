import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { createReading } from "@/lib/palmistry.functions";
import { Shell } from "@/components/Shell";
import { toast } from "sonner";
import { Camera, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/scanner")({
  component: ScannerPage,
});

function ScannerPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const create = useServerFn(createReading);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 1280 } },
          audio: false,
        });
        if (cancelled) { stream.getTracks().forEach((tr) => tr.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      } catch {
        setErr(t("scanner.camera_error"));
      }
    }
    start();
    return () => { cancelled = true; streamRef.current?.getTracks().forEach((tr) => tr.stop()); };
  }, [t]);

  async function capture() {
    if (busy) return;
    const video = videoRef.current;
    if (!video) return;
    setBusy(true);
    try {
      const w = video.videoWidth, h = video.videoHeight;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(video, 0, 0, w, h);
      const blob: Blob = await new Promise((res) =>
        c.toBlob((b) => res(b!), "image/jpeg", 0.88)!,
      );

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");
      const path = `${user.id}/${Date.now()}.jpg`;
      const { error: upErr } = await supabase.storage.from("palm-scans")
        .upload(path, blob, { contentType: "image/jpeg" });
      if (upErr) throw upErr;

      const { id } = await create({ data: { storage_path: path } });
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      navigate({ to: "/results/$id", params: { id } });
    } catch (e: any) {
      toast.error(e.message ?? t("scanner.capture_failed"));
      setBusy(false);
    }
  }

  return (
    <Shell>
      <header className="pt-6 pb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground break-words">{t("scanner.step")}</p>
          <h1 className="font-display text-2xl gold-text break-words">{t("scanner.title")}</h1>
        </div>
        <button onClick={() => navigate({ to: "/horoscope" })}
          className="size-9 rounded-full grid place-items-center bg-black/40 border border-white/10 shrink-0">
          <X className="size-4" />
        </button>
      </header>

      <div className="relative rounded-3xl overflow-hidden bg-black aspect-[3/4] border border-white/10">
        {err ? (
          <div className="absolute inset-0 grid place-items-center text-center p-6">
            <div>
              <Camera className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">{err}</p>
            </div>
          </div>
        ) : (
          <video ref={videoRef} playsInline muted className="absolute inset-0 size-full object-cover" />
        )}

        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-black/55" style={{
            WebkitMaskImage: "radial-gradient(60% 70% at 50% 48%, transparent 55%, black 70%)",
            maskImage: "radial-gradient(60% 70% at 50% 48%, transparent 55%, black 70%)",
          }} />
          <svg viewBox="0 0 200 240" className="absolute inset-0 m-auto w-2/3 h-auto opacity-80 animate-float"
               fill="none" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"
               style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,0.7)) drop-shadow(0 0 16px rgba(212,175,55,0.5))" }}>
            <path d="M60 230 Q55 170 60 130 Q40 120 36 95 Q34 80 46 78 Q56 78 60 95 L60 75 Q60 50 72 50 Q82 50 82 75 L82 95 Q82 60 96 55 Q108 55 108 80 L108 100 Q110 60 124 60 Q136 60 134 90 L132 110 Q138 80 150 86 Q162 92 156 118 Q150 150 140 175 Q135 200 140 230 Z" />
          </svg>
          <div className="absolute top-3 inset-x-3 flex items-center justify-center">
            <span className="text-[10px] uppercase tracking-[0.3em] text-white/70 bg-black/40 rounded-full px-3 py-1 border border-white/10 text-center max-w-full break-words">
              {t("scanner.position")}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center gap-3">
        <button onClick={capture} disabled={!!err || busy}
          aria-label="Capture"
          className="relative size-20 rounded-full disabled:opacity-50">
          <span className="absolute inset-0 rounded-full border-2 border-[color:var(--gold)]/60" />
          <span className="absolute inset-2 rounded-full btn-gold" />
        </button>
        <p className="text-xs text-muted-foreground">{busy ? t("scanner.capturing") : t("scanner.tap")}</p>
      </div>
    </Shell>
  );
}
