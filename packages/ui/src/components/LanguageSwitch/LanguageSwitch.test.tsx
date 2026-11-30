import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LanguageSwitch, type LanguageOption } from "./LanguageSwitch";

type Code = "en" | "kn" | "hi";
const OPTIONS: readonly LanguageOption<Code>[] = [
  { value: "en", label: "English", lang: "en" },
  { value: "kn", label: "ಕನ್ನಡ", lang: "kn" },
  { value: "hi", label: "हिन्दी", lang: "hi" },
];

function setup(value: Code = "en") {
  const onChange = vi.fn();
  render(<LanguageSwitch options={OPTIONS} value={value} onChange={onChange} aria-label="Language" />);
  return { onChange };
}

describe("LanguageSwitch", () => {
  it("is a named radio group with each language in its own script", () => {
    setup();
    expect(screen.getByRole("radiogroup", { name: "Language" })).toBeTruthy();
    expect(screen.getAllByRole("radio").map((radio) => radio.textContent)).toEqual(["English", "ಕನ್ನಡ", "हिन्दी"]);
  });

  it("marks the selected language and sets lang on each option for fonts and screen readers", () => {
    setup("kn");
    expect(screen.getByRole("radio", { name: "ಕನ್ನಡ" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "English" }).getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("radio", { name: "हिन्दी" }).getAttribute("lang")).toBe("hi");
  });

  it("has a single tab stop: only the selected radio is tabbable", () => {
    setup("kn");
    const tabIndexes = screen.getAllByRole("radio").map((radio) => radio.getAttribute("tabindex"));
    expect(tabIndexes).toEqual(["-1", "0", "-1"]);
  });

  it("calls onChange when a language is clicked", () => {
    const { onChange } = setup();
    fireEvent.click(screen.getByRole("radio", { name: "हिन्दी" }));
    expect(onChange).toHaveBeenCalledWith("hi");
  });

  it("moves with the arrow keys, wrapping at both ends, and moves focus with it", () => {
    const { onChange } = setup("en");
    const english = screen.getByRole("radio", { name: "English" });

    fireEvent.keyDown(english, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("kn");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "ಕನ್ನಡ" }));

    fireEvent.keyDown(english, { key: "ArrowLeft" }); // wraps from the first to the last
    expect(onChange).toHaveBeenLastCalledWith("hi");
  });

  it("ignores other keys", () => {
    const { onChange } = setup();
    fireEvent.keyDown(screen.getByRole("radio", { name: "English" }), { key: "a" });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps a 48px touch target on every option", () => {
    setup();
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio.classList.contains("min-h-12")).toBe(true);
    }
  });
});
