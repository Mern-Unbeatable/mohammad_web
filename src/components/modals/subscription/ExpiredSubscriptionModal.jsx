import { useEffect, useId, useRef } from "react";
import { CalendarOff, Check, Lock, Sparkles, X } from "lucide-react";
import { useBodyScrollLock } from "@/shared/hooks/useBodyScrollLock";

const FREE_ACCESS = [
  "Your public profile",
  "Community Wall and posts",
  "Contacts and connections",
  "Messaging",
  "Blog access",
];

const RESTRICTED_ACCESS = ["Marketplace", "Recruitment", "Surplus"];

/**
 * Post-login notice for members whose subscription/trial has expired.
 * Free community access remains; renew is optional via the pricing page.
 */
const ExpiredSubscriptionModal = ({
  open,
  onExploreCommunity,
  onRenewSubscription,
  onClose,
}) => {
  const titleId = useId();
  const descId = useId();
  const primaryRef = useRef(null);
  const dialogRef = useRef(null);
  const backdropMouseDownRef = useRef(false);
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return undefined;

    primaryRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleBackdropMouseDown = (event) => {
    backdropMouseDownRef.current = event.target === event.currentTarget;
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && backdropMouseDownRef.current) {
      onClose?.();
    }
    backdropMouseDownRef.current = false;
  };

  return (
    <div
      className="fixed inset-0 z-[210] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-md"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        ref={dialogRef}
        className="relative flex max-h-[min(92vh,760px)] w-full max-w-[520px] flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_32px_80px_-16px_rgba(15,23,42,0.35)] ring-1 ring-black/5"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        {/* Decorative top accent */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0EA5E9] via-[#2563EB] to-[#7C3AED]"
          aria-hidden="true"
        />

        {/* Hero header */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#F0F9FF] via-white to-[#F5F3FF] px-6 pb-5 pt-7 sm:px-8 sm:pt-8">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#7C3AED]/10 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -left-12 top-10 h-32 w-32 rounded-full bg-[#0EA5E9]/10 blur-2xl"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-2 text-[#64748B] transition-colors hover:bg-white/80 hover:text-[#334155] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            aria-label="Close dialog"
          >
            <X className="h-4.5 w-4.5" />
          </button>

          <div className="relative flex items-start gap-4">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-black/5"
              aria-hidden="true"
            >
              <CalendarOff className="h-5.5 w-5.5 text-[#B45309]" />
            </span>
            <div className="min-w-0 flex-1 pr-8">
              <p className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#B45309]">
                <Sparkles className="h-3 w-3" />
                Account update
              </p>
              <h2
                id={titleId}
                className="text-[19px] font-semibold leading-tight tracking-tight text-deep-blue sm:text-[21px]"
              >
                Your subscription has expired
              </h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#64748B]">
                Good news — your free community access is still active.
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div
          id={descId}
          className="overflow-y-auto px-6 py-5 sm:px-8"
        >
          <p className="text-[14px] leading-relaxed text-[#475467]">
            Premium tools are paused for now, but everything that connects you
            to the LabUnity community stays open. Renew anytime to pick up where
            you left off.
          </p>

          {/* Comparison cards */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <section
              aria-label="Included with your free account"
              className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-b from-emerald-50/80 to-white p-4"
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white"
                  aria-hidden="true"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <p className="text-[12px] font-semibold uppercase tracking-wide text-emerald-700">
                  You keep
                </p>
              </div>
              <ul className="mt-3 space-y-2 text-[13px] text-[#334155]">
                {FREE_ACCESS.map((item) => (
                  <li key={item} className="flex items-start gap-2 leading-snug">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-label="Requires an active subscription"
              className="relative overflow-hidden rounded-2xl border border-amber-100 bg-gradient-to-b from-amber-50/80 to-white p-4"
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white"
                  aria-hidden="true"
                >
                  <Lock className="h-3 w-3" strokeWidth={2.5} />
                </span>
                <p className="text-[12px] font-semibold uppercase tracking-wide text-amber-700">
                  Needs renewal
                </p>
              </div>
              <ul className="mt-3 space-y-2 text-[13px] text-[#334155]">
                {RESTRICTED_ACCESS.map((item) => (
                  <li key={item} className="flex items-start gap-2 leading-snug">
                    <Lock
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11.5px] leading-relaxed text-[#64748B]">
                Renewing restores access instantly.
              </p>
            </section>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-[#FAFBFC] px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <button
            type="button"
            onClick={onRenewSubscription}
            className="order-2 border border-primary text-primary rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-white hover:text-deep-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:order-1"
          >
            Renew subscription
          </button>
          <button
            ref={primaryRef}
            type="button"
            onClick={onExploreCommunity}
            className="order-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#2563EB] px-5 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/20 transition-all hover:shadow-lg hover:shadow-blue-500/30 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:order-2"
          >
            Explore free community
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpiredSubscriptionModal;