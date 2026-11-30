import { useRef, type KeyboardEvent } from "react";

export interface LanguageOption<Value extends string> {
  value: Value;
  /** The language written in its own script, e.g. "ಕನ್ನಡ". Never translate it into the current UI language. */
  label: string;
  /** BCP 47 code for the label ("kn", "hi", "en"), so the right font and screen-reader voice are used. */
  lang: string;
}

export interface LanguageSwitchProps<Value extends string> {
  options: readonly LanguageOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  /** Accessible name for the group, in the current UI language (e.g. "Language"). */
  "aria-label": string;
}

/**
 * Segmented control: a radio group where each language is written in its own script (RecordButton spec).
 * Keyboard: Tab moves into/out of the group; arrow keys move between languages (only the selected one is a tab stop).
 */
export function LanguageSwitch<Value extends string>({
  options,
  value,
  onChange,
  "aria-label": ariaLabel,
}: LanguageSwitchProps<Value>) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) {
      return;
    }
    event.preventDefault();
    const current = options.findIndex((option) => option.value === value);
    const nextIndex = (current + step + options.length) % options.length;
    const next = options[nextIndex];
    if (next) {
      onChange(next.value);
      buttons.current[nextIndex]?.focus();
    }
  }

  return (
    // The handler is on the group because arrow keys bubble up from whichever radio has focus.
    <div role="radiogroup" aria-label={ariaLabel} className="sh-seg" onKeyDown={handleKeyDown}>
      {options.map((option, index) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1} // roving tabindex: one tab stop for the whole group
            lang={option.lang}
            className={`min-h-12 cursor-pointer ${checked ? "on" : ""}`} // 48px: field touch target
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
