import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { App } from "./App";
import { I18nProvider } from "./i18n/I18nProvider";
import { CATALOGUES } from "./i18n/messages";

function renderApp() {
  return render(
    <I18nProvider>
      <App />
    </I18nProvider>,
  );
}

describe("language selection", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = "";
  });

  it("starts in English with the English radio selected", () => {
    renderApp();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(CATALOGUES.en.appTitle);
    expect(screen.getByRole("button", { name: CATALOGUES.en.sendReport })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "English" }).getAttribute("aria-checked")).toBe("true");
    expect(document.documentElement.lang).toBe("en");
  });

  it("offers each language in its own script", () => {
    renderApp();
    const names = screen.getAllByRole("radio").map((radio) => radio.textContent);
    expect(names).toEqual(["English", "ಕನ್ನಡ", "हिन्दी"]);
  });

  it("switches the whole UI to Kannada, then Hindi, and updates <html lang>", () => {
    renderApp();

    fireEvent.click(screen.getByRole("radio", { name: "ಕನ್ನಡ" }));
    expect(screen.getByRole("button", { name: CATALOGUES.kn.sendReport })).toBeTruthy();
    expect(screen.getByRole("radiogroup").getAttribute("aria-label")).toBe(CATALOGUES.kn.languageLabel);
    expect(document.documentElement.lang).toBe("kn");

    fireEvent.click(screen.getByRole("radio", { name: "हिन्दी" }));
    expect(screen.getByRole("button", { name: CATALOGUES.hi.sendReport })).toBeTruthy();
    expect(document.documentElement.lang).toBe("hi");
  });

  it("fills in the progress numbers in every language", () => {
    renderApp();
    expect(screen.getByText("Sending 1 of 3")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "ಕನ್ನಡ" }));
    expect(screen.getByText("3 ರಲ್ಲಿ 1 ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ")).toBeTruthy();
  });

  it("remembers the choice for next time", () => {
    const first = renderApp();
    fireEvent.click(screen.getByRole("radio", { name: "हिन्दी" }));
    expect(localStorage.getItem("sahayak.language")).toBe("hi");
    first.unmount();

    renderApp();
    expect(screen.getByRole("button", { name: CATALOGUES.hi.sendReport })).toBeTruthy();
  });

  it("falls back to English when the stored value is not a language we have", () => {
    localStorage.setItem("sahayak.language", "klingon");
    renderApp();
    expect(screen.getByRole("button", { name: CATALOGUES.en.sendReport })).toBeTruthy();
  });

  it("keeps exactly one saffron primary button in every language", () => {
    const { container } = renderApp();
    for (const name of ["ಕನ್ನಡ", "हिन्दी", "English"]) {
      fireEvent.click(screen.getByRole("radio", { name }));
      expect(container.querySelectorAll(".sh-btn-primary")).toHaveLength(1);
    }
  });
});
