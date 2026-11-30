import { describe, expect, it } from "vitest";

import { interpolate } from "./interpolate";
import { CATALOGUES, LANGUAGES, type Language } from "./messages";

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

describe("message catalogues", () => {
  const keys = Object.keys(CATALOGUES.en);

  it.each(LANGUAGES.filter((language) => language !== "en"))("%s has exactly the keys English has", (language) => {
    expect(Object.keys(CATALOGUES[language]).sort()).toEqual([...keys].sort());
  });

  it.each(LANGUAGES)("%s has no empty strings", (language: Language) => {
    for (const [key, text] of Object.entries(CATALOGUES[language])) {
      expect(text.trim(), `${language}.${key}`).not.toBe("");
    }
  });

  it("every translation keeps the same {placeholders} as English", () => {
    for (const language of LANGUAGES) {
      for (const [key, text] of Object.entries(CATALOGUES[language])) {
        const english = CATALOGUES.en[key as keyof typeof CATALOGUES.en];
        expect(placeholders(text), `${language}.${key}`).toEqual(placeholders(english));
      }
    }
  });

  it("uses no technical words English-side (copy rule)", () => {
    for (const text of Object.values(CATALOGUES.en)) {
      expect(text).not.toMatch(/\b(sync|queue|upload)/i);
    }
  });
});

describe("interpolate", () => {
  it("fills placeholders", () => {
    expect(interpolate("Sending {current} of {total}", { current: 1, total: 3 })).toBe("Sending 1 of 3");
  });

  it("leaves a placeholder visible when its value is missing", () => {
    expect(interpolate("Sending {current} of {total}", { current: 1 })).toBe("Sending 1 of {total}");
  });

  it("returns text without placeholders unchanged", () => {
    expect(interpolate("Saved on phone")).toBe("Saved on phone");
  });
});
