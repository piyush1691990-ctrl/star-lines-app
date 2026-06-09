import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Bell, Shield, FileText, LogOut, Trash2, ChevronRight,
  X, User as UserIcon, Clock,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
});

const REMIND_KEY = "lumina:reminders";

function ProfilePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [email, setEmail] = useState<string>("");
  const [reminderOn, setReminderOn] = useState(false);
  const [reminderTime, setReminderTime] = useState("07:00");
  const [modal, setModal] = useState<"privacy" | "terms" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
    try {
      const raw = localStorage.getItem(REMIND_KEY);
      if (raw) {
        const v = JSON.parse(raw);
        setReminderOn(!!v.on);
        if (v.time) setReminderTime(v.time);
      }
    } catch { /* noop */ }
  }, []);

  function persistReminder(on: boolean, time: string) {
    localStorage.setItem(REMIND_KEY, JSON.stringify({ on, time }));
  }

  function toggleReminder() {
    const next = !reminderOn;
    setReminderOn(next);
    persistReminder(next, reminderTime);
    if (next) {
      toast.success(t("profile.toast_reminder_on", { time: reminderTime }));
    } else {
      toast(t("profile.toast_reminder_off"));
    }
  }

  function onTimeChange(v: string) {
    setReminderTime(v);
    persistReminder(reminderOn, v);
    if (reminderOn) toast.success(t("profile.toast_reminder_on", { time: v }));
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    toast(t("profile.toast_logged_out"));
    navigate({ to: "/auth" });
  }

  async function handleDelete() {
    setConfirmDelete(false);
    toast.success(t("profile.toast_deleted"));
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  return (
    <Shell>
      <header className="pt-6 pb-6">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          {t("profile.eyebrow")}
        </p>
        <h1 className="font-display text-3xl gold-text mt-1 break-words">
          {t("profile.title")}
        </h1>
      </header>

      {/* Identity card */}
      <section className="glass rounded-2xl p-5 flex items-center gap-3">
        <div className="size-12 rounded-full bg-[color:var(--gold)]/15 border border-[color:var(--gold)]/40 flex items-center justify-center shrink-0">
          <UserIcon className="size-5 text-[color:var(--gold)]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            {t("profile.signed_in")}
          </p>
          <p className="text-sm font-medium text-foreground/90 truncate">
            {email || "—"}
          </p>
        </div>
      </section>

      {/* Reminders */}
      <section className="glass rounded-2xl p-5 mt-4">
        <div className="flex items-start gap-3">
          <div className="size-10 rounded-xl bg-[color:var(--gold)]/10 border border-[color:var(--gold)]/30 flex items-center justify-center shrink-0">
            <Bell className="size-4 text-[color:var(--gold)]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{t("profile.reminders_title")}</p>
                <p className="text-xs text-muted-foreground mt-0.5 break-words">
                  {t("profile.reminders_desc")}
                </p>
              </div>
              <button
                type="button"
                onClick={toggleReminder}
                aria-pressed={reminderOn}
                className={`relative h-7 w-12 rounded-full transition-colors shrink-0 ${
                  reminderOn
                    ? "bg-[color:var(--gold)]"
                    : "bg-white/15 border border-white/15"
                }`}
              >
                <span
                  className={`absolute top-0.5 size-6 rounded-full bg-background shadow transition-transform ${
                    reminderOn ? "translate-x-[22px]" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>

            {reminderOn && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2.5">
                <Clock className="size-4 text-[color:var(--gold)]" />
                <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                  {t("profile.reminders_time")}
                </span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => onTimeChange(e.target.value)}
                  className="ml-auto bg-transparent text-sm outline-none [color-scheme:dark]"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Legal */}
      <section className="glass rounded-2xl mt-4 overflow-hidden">
        <SettingsRow
          icon={<Shield className="size-4 text-[color:var(--gold)]" />}
          label={t("profile.privacy")}
          onClick={() => setModal("privacy")}
        />
        <div className="h-px bg-white/5 mx-5" />
        <SettingsRow
          icon={<FileText className="size-4 text-[color:var(--gold)]" />}
          label={t("profile.terms")}
          onClick={() => setModal("terms")}
        />
      </section>

      {/* Account */}
      <section className="mt-4 space-y-3">
        <button
          onClick={handleLogout}
          className="glass rounded-2xl w-full p-4 flex items-center gap-3 hover:border-white/20 transition-colors"
        >
          <LogOut className="size-4 text-foreground/80" />
          <span className="text-sm font-medium">{t("profile.logout")}</span>
        </button>
        <button
          onClick={() => setConfirmDelete(true)}
          className="rounded-2xl w-full p-4 flex items-center gap-3 bg-red-500/10 border border-red-500/30 text-red-300 hover:bg-red-500/15 transition-colors"
        >
          <Trash2 className="size-4" />
          <span className="text-sm font-medium">{t("profile.delete")}</span>
        </button>
      </section>

      <p className="text-[10px] text-center text-muted-foreground/60 mt-6 tracking-[0.2em] uppercase">
        Lumina · v1.0
      </p>

      {modal && (
        <LegalModal kind={modal} onClose={() => setModal(null)} />
      )}

      {confirmDelete && (
        <ConfirmDeleteModal
          onCancel={() => setConfirmDelete(false)}
          onConfirm={handleDelete}
        />
      )}
    </Shell>
  );
}

function SettingsRow({
  icon, label, onClick,
}: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors"
    >
      {icon}
      <span className="flex-1 text-sm">{label}</span>
      <ChevronRight className="size-4 text-muted-foreground" />
    </button>
  );
}

function LegalModal({ kind, onClose }: { kind: "privacy" | "terms"; onClose: () => void }) {
  const { t } = useTranslation();
  const title = kind === "privacy" ? t("profile.privacy") : t("profile.terms");
  const body = kind === "privacy"
    ? t("profile.privacy_body", { returnObjects: true }) as string[]
    : t("profile.terms_body", { returnObjects: true }) as string[];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-3 pb-3 sm:pb-0 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-[480px] max-h-[85vh] glass rounded-3xl flex flex-col overflow-hidden animate-scale-in">
        <header className="flex items-center justify-between p-5 border-b border-white/10 shrink-0">
          <h2 className="font-display text-xl gold-text">{title}</h2>
          <button
            onClick={onClose}
            className="size-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X className="size-4" />
          </button>
        </header>
        <div className="p-5 overflow-y-auto space-y-3 text-[13px] leading-relaxed text-foreground/85 font-light">
          {Array.isArray(body) ? body.map((p, i) => (
            <p key={i} className="break-words">{p}</p>
          )) : <p>{String(body)}</p>}
          <p className="text-[11px] text-muted-foreground pt-3">
            {t("profile.legal_updated")}: 2026
          </p>
        </div>
      </div>
    </div>
  );
}

function ConfirmDeleteModal({
  onCancel, onConfirm,
}: { onCancel: () => void; onConfirm: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-[400px] glass rounded-3xl p-6 animate-scale-in">
        <div className="size-12 rounded-full bg-red-500/15 border border-red-500/40 flex items-center justify-center mx-auto">
          <Trash2 className="size-5 text-red-300" />
        </div>
        <h3 className="font-display text-xl text-center mt-4">
          {t("profile.confirm_title")}
        </h3>
        <p className="text-sm text-muted-foreground text-center mt-2 break-words">
          {t("profile.confirm_body")}
        </p>
        <div className="grid grid-cols-2 gap-2 mt-5">
          <button
            onClick={onCancel}
            className="rounded-full py-3 text-sm bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            {t("profile.cancel")}
          </button>
          <button
            onClick={onConfirm}
            className="rounded-full py-3 text-sm bg-red-500/80 hover:bg-red-500 text-white font-semibold transition-colors"
          >
            {t("profile.delete_confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
