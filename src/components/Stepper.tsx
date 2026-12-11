import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { fmtWeight, haptic } from "../lib/format";
import { Close, Minus, Plus } from "./Icons";

interface Props {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  step: number;
  max: number;
  integer?: boolean;
  /** Clearing the field reports null instead of keeping the last number. */
  optional?: boolean;
  children?: ReactNode; // rendered under the value, e.g. a unit toggle
}

const show = (value: number | null) => (value === null ? "" : fmtWeight(value));

/** Big thumb-sized −/+ control with a tappable, typeable value in the middle. */
export function Stepper({ label, value, onChange, step, max, integer, optional, children }: Props) {
  const [text, setText] = useState(show(value));
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!focused) setText(show(value));
  }, [value, focused]);

  const clamp = (n: number) => {
    const bounded = Math.min(max, Math.max(0, n));
    return integer ? Math.round(bounded) : Math.round(bounded * 100) / 100;
  };

  const bump = (dir: 1 | -1) => {
    // Snap to the step grid so 137 → 135 / 140 rather than 132 / 142.
    const current = value ?? 0;
    const snapped = dir > 0 ? Math.floor(current / step) * step + step : Math.ceil(current / step) * step - step;
    onChange(clamp(snapped));
    haptic(8);
  };

  const parse = (raw: string) => Number.parseFloat(raw.replace(",", "."));

  return (
    <div className="stepper">
      <div className="stepper-label">{label}</div>
      <div className="stepper-row">
        <button type="button" className="step-btn" onClick={() => bump(-1)} aria-label={`Decrease ${label}`}>
          <Minus />
        </button>
        <div className="stepper-value">
          <div className={text.length >= 5 ? "stepper-input is-long" : "stepper-input"}>
            <input
              ref={inputRef}
              aria-label={label}
              inputMode={integer ? "numeric" : "decimal"}
              enterKeyHint="done"
              value={text}
              onFocus={(e) => {
                setFocused(true);
                e.target.select();
              }}
              onChange={(e) => {
                const n = parse(e.target.value);
                // Ignore a keystroke that would go past the max (it couldn't be saved): the field keeps its value.
                if (Number.isFinite(n) && n > max) return;
                setText(e.target.value);
                if (optional && e.target.value.trim() === "") return onChange(null);
                if (Number.isFinite(n)) onChange(clamp(n));
              }}
              onBlur={() => setFocused(false)}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
            {optional && value !== null && (
              <button
                type="button"
                className="stepper-clear"
                // Its CSS places it ~30px past the number, measured as at least 3 digits wide (e.g. "999"),
                // so it stays in the same spot for typical weights and reps.
                style={{ "--chars": Math.max(text.length, 3) } as CSSProperties}
                // Keep focus where it is on press, then put the cursor in the empty field so a new number
                // can be typed straight away. Focusing inside the tap is what lets phones open the keyboard.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setText("");
                  onChange(null);
                  haptic(8);
                  inputRef.current?.focus();
                }}
                aria-label={`Clear ${label}`}
              >
                <Close />
              </button>
            )}
          </div>
          {children}
        </div>
        <button type="button" className="step-btn" onClick={() => bump(1)} aria-label={`Increase ${label}`}>
          <Plus />
        </button>
      </div>
    </div>
  );
}
