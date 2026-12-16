"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { Dictionary } from "@/dictionaries/en";
import { fill, localizeDigits, type Locale } from "@/lib/i18n";
import type { SignupPlan } from "@/components/signup-form";

interface PlanSelectProps {
  plans: SignupPlan[];
  value: string;
  onChange: (code: string) => void;
  invalid?: boolean;
  lang: Locale;
  t: Dictionary["signup"]["form"];
}

// A styled listbox in place of the native <select>: keyboard (arrows, Enter, Esc) and screen-reader friendly.
export default function PlanSelect({ plans, value, onChange, invalid, lang, t }: PlanSelectProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selectedIndex = plans.findIndex((p) => p.code === value);
  const selected = plans[selectedIndex];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const num = (n: number) => localizeDigits(n.toLocaleString("en-US"), lang);
  const price = (p: SignupPlan) => `৳${num(p.monthly)}${t.planPerMonth}`;
  const orders = (p: SignupPlan) =>
    p.freeOrdersPerMonth === null ? t.planOrdersUnlimited : fill(t.planOrders, { n: num(p.freeOrdersPerMonth) });

  const toggle = () => {
    setActive(Math.max(selectedIndex, 0));
    setOpen((o) => !o);
  };
  const pick = (code: string) => {
    onChange(code);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return toggle();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + plans.length) % plans.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) return toggle();
      if (plans[active]) pick(plans[active].code);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-invalid={invalid}
        onClick={toggle}
        onKeyDown={onKeyDown}
        className={`flex w-full items-center gap-3 rounded-xl border bg-white px-4 py-2.5 text-left transition-colors hover:border-neutral-300 focus:outline-none focus:ring-2 ${
          invalid
            ? "border-red-300 focus:border-red-500 focus:ring-red-500/15"
            : open
              ? "border-brand ring-2 ring-brand/20"
              : "border-neutral-200 focus:border-brand focus:ring-brand/20"
        }`}
      >
        {selected ? (
          <>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-deep">{selected.name}</span>
                {selected.popular && (
                  <span className="shrink-0 rounded-full bg-mint-wash px-2 py-0.5 text-xs font-medium text-mint-ink">
                    {t.planPopular}
                  </span>
                )}
              </span>
              <span className="mt-0.5 block truncate text-xs text-neutral-500">{orders(selected)}</span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-deep">{price(selected)}</span>
          </>
        ) : (
          <span className="flex-1 text-sm text-neutral-400">{t.planLabel}</span>
        )}
        <ChevronDown
          size={18}
          className={`shrink-0 text-neutral-400 transition-transform ${open ? "rotate-180 text-brand" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 z-30 mt-2 max-h-72 overflow-auto rounded-2xl border border-neutral-200/80 bg-white p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.18)]"
        >
          {plans.map((p, i) => {
            const isSelected = p.code === value;
            return (
              <li
                key={p.code}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => pick(p.code)}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${
                  i === active ? "bg-neutral-50" : ""
                } ${isSelected ? "!bg-mint-wash" : ""}`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                    isSelected ? "bg-brand text-white" : "border border-neutral-300 text-transparent"
                  }`}
                >
                  <Check size={12} strokeWidth={3} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-deep">{p.name}</span>
                    {p.popular && (
                      <span className="shrink-0 rounded-full bg-mint-wash px-2 py-0.5 text-xs font-medium text-mint-ink">
                        {t.planPopular}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    {orders(p)} · {fill(t.planTrial, { n: localizeDigits(String(p.trialDays), lang) })}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-deep">{price(p)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
