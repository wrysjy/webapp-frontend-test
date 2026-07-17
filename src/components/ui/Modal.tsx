"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ModalProps = {
  open: boolean;
  title: string;
  children?: ReactNode;
  onClose: () => void;
  /** Rendered in the footer; defaults to a single close button. */
  actions?: ReactNode;
  tone?: "default" | "success" | "error";
};

const toneStyles = {
  default: { icon: "ℹ️", ring: "bg-brand-soft text-brand-strong" },
  success: { icon: "✓", ring: "bg-brand-soft text-brand-strong" },
  error: { icon: "!", ring: "bg-danger-soft text-danger" },
} as const;

export function Modal({
  open,
  title,
  children,
  onClose,
  actions,
  tone = "default",
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    // Move focus into the dialog so keyboard users land in the right place.
    dialogRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const { icon, ring } = toneStyles[tone];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl outline-none"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${ring}`}
          >
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="modal-title" className="text-lg font-semibold">
              {title}
            </h2>
            {children && (
              <div className="mt-2 text-sm text-muted">{children}</div>
            )}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">{actions}</div>
      </div>
    </div>
  );
}
