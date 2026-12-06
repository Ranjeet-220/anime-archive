"use client";

import { Fragment, useEffect, useId, useRef } from "react";
import { Keyboard, Search, X } from "lucide-react";
import { SHORTCUT_GROUPS } from "@/lib/shortcuts";

export interface ShortcutsHelpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenCommandPalette?: () => void;
}

/** Modal dialog listing global keyboard shortcuts and navigation chords. */
export function ShortcutsHelpDialog({
  open,
  onOpenChange,
  onOpenCommandPalette,
}: ShortcutsHelpDialogProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-ink/80 backdrop-blur-md transition-opacity duration-200"
        onClick={() => onOpenChange(false)}
        aria-hidden
      />

      <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-charcoal-2/95 shadow-2xl shadow-black/90 backdrop-blur-xl ring-1 ring-white/10">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-crimson-500 to-transparent" />

        <div className="flex items-center justify-between border-b border-line/80 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Keyboard className="h-4 w-4 text-crimson-400" aria-hidden />
            <h2
              id={titleId}
              className="font-display text-xs font-bold uppercase tracking-[0.2em] text-paper"
            >
              KEYBOARD SHORTCUTS
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close shortcuts dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted hover:border-line-2 hover:bg-charcoal hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-400 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5 sm:px-6">
          {SHORTCUT_GROUPS.map((group) => (
            <section key={group.id} aria-labelledby={`shortcut-group-${group.id}`}>
              <h3
                id={`shortcut-group-${group.id}`}
                className="mb-2.5 font-display text-[11px] uppercase tracking-[0.2em] text-crimson-400"
              >
                {group.label}
              </h3>
              <ul className="divide-y divide-line/60 overflow-hidden rounded-xl border border-line bg-charcoal/60">
                {group.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs"
                  >
                    <span className="text-paper-2">{item.description}</span>
                    <span className="flex shrink-0 items-center gap-1">
                      {item.keys.map((key, idx) => (
                        <Fragment key={`${item.id}-${key}-${idx}`}>
                          {idx > 0 && item.chord ? (
                            <span className="text-[10px] text-faint">then</span>
                          ) : null}
                          <kbd className="inline-flex min-w-6 items-center justify-center rounded border border-line-2 bg-charcoal-2 px-1.5 py-0.5 font-mono text-[11px] text-paper">
                            {key}
                          </kbd>
                        </Fragment>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/80 bg-ink-2/90 px-4 py-3 text-[11px] text-muted sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-line-2 bg-charcoal px-1.5 py-0.5 font-mono text-[10px]">
                ?
              </kbd>
              toggle
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-line-2 bg-charcoal px-1.5 py-0.5 font-mono text-[10px]">
                ESC
              </kbd>
              dismiss
            </span>
          </div>
          {onOpenCommandPalette ? (
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onOpenCommandPalette();
              }}
              className="inline-flex items-center gap-1.5 rounded border border-line-2 bg-charcoal px-2.5 py-1 font-display text-[11px] uppercase tracking-wider text-paper transition-colors hover:border-crimson-500 hover:text-crimson-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-400 cursor-pointer"
            >
              <Search className="h-3 w-3" aria-hidden />
              Open command palette
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
