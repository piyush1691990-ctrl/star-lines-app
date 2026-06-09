import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

export function ProPaywall({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="border-[color:var(--gold)]/30 bg-black/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl gold-text flex items-center gap-2">
            <Sparkles className="size-5 text-[color:var(--gold)]" />
            {t("audio.pro_title")}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground pt-1">
            {t("audio.pro_body")}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-col gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-gold rounded-full w-full py-3 text-sm uppercase tracking-[0.2em] font-semibold"
          >
            {t("audio.pro_cta")}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest"
          >
            {t("audio.pro_cancel")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
