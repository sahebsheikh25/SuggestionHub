"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface DropdownOption {
  value: string;
  label: string;
}

interface ReviewSelectDropdownProps {
  id: string;
  label: string;
  placeholder: string;
  options: readonly DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  required?: boolean;
}

/**
 * Accessible custom dropdown for dark-theme modals.
 * Ensures every option renders as a distinct, touch-friendly row on all browsers
 * (avoiding inconsistent OS native `<select>` / `<option>` dark-mode styling or concatenation).
 */
export function ReviewSelectDropdown({
  id,
  label,
  placeholder,
  options,
  value,
  onChange,
  disabled = false,
  error,
  required = false,
}: ReviewSelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value) || null;

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [open]);

  const toggleOpen = () => {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const idx = options.findIndex((opt) => opt.value === value);
        setActiveIndex(idx >= 0 ? idx : 0);
      }
      return next;
    });
  };

  const handleSelect = (optValue: string) => {
    onChange(optValue);
    setOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        const idx = options.findIndex((opt) => opt.value === value);
        setActiveIndex(idx >= 0 ? idx : 0);
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        const idx = options.findIndex((opt) => opt.value === value);
        setActiveIndex(idx >= 0 ? idx : options.length - 1);
      } else {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!open) {
        toggleOpen();
      } else if (activeIndex >= 0 && options[activeIndex]) {
        handleSelect(options[activeIndex].value);
      }
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#E2E8F0]"
      >
        {label} {required && <span className="text-[#FFAA45]">*</span>}
      </label>

      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        disabled={disabled}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        className={cn(
          "flex min-h-[46px] w-full touch-manipulation items-center justify-between gap-2 rounded-xl border bg-[#050914] px-3.5 py-2.5 text-left text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50",
          open
            ? "border-[#20D9FF] ring-2 ring-[#20D9FF]/30"
            : error
              ? "border-rose-400/70 focus:border-rose-400 focus:ring-rose-400/30"
              : "border-slate-600/80 hover:border-cyan-neon/60 focus:border-cyan-neon focus:ring-cyan-neon/30"
        )}
      >
        <span
          className={cn(
            "truncate font-medium",
            selectedOption ? "text-[#F5F7FF]" : "text-slate-400"
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#20D9FF] transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 right-0 z-30 mt-2 max-h-60 overflow-y-auto rounded-xl border border-cyan-neon/40 bg-[#081024] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.85)]"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isActive = idx === activeIndex;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(opt.value)}
                  className={cn(
                    "flex min-h-[42px] w-full touch-manipulation items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors",
                    isSelected
                      ? "bg-[#20D9FF]/15 text-[#20D9FF]"
                      : isActive
                        ? "bg-white/10 text-white"
                        : "text-[#E2E8F0] hover:bg-white/10 hover:text-white"
                  )}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-[#20D9FF]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {error && <p className="mt-1 text-xs text-rose-300">{error}</p>}
    </div>
  );
}
