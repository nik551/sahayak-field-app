import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { App } from "./App";
import { I18nProvider } from "./i18n/I18nProvider";
import { CATALOGUES } from "./i18n/messages";
import { installBrowserFakes, type BrowserFakes } from "./test/browserFakes";

function renderApp() {
  return render(
    <I18nProvider>
      <App />
    </I18nProvider>,
  );
}

describe("language selection", () => {
  let fakes: BrowserFakes;
  beforeEach(() => {
    fakes = installBrowserFakes();
    localStorage.clear();
    document.documentElement.lang = "";
  });
  afterEach(() => fakes.uninstall());

  it("starts in English with the English radio selected", () => {
    renderApp();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(CATALOGUES.en.appTitle);
    expect(screen.getByRole("button", { name: CATALOGUES.en.holdToRecordLabel })).toBeTruthy();
    expect(screen.getByText(CATALOGUES.en.holdToRecord)).toBeTruthy();
    expect(screen.getByRole("radio", { name: "English" }).getAttribute("aria-checked")).toBe("true");
    expect(document.documentElement.lang).toBe("en");
  });

  it("offers each language in its own script", () => {
    renderApp();
    const names = screen.getAllByRole("radio").map((radio) => radio.textContent);
    expect(names).toEqual(["English", "ಕನ್ನಡ", "हिन्दी", "മലയാളം"]);
  });

  it("switches the whole screen to Malayalam", () => {
    renderApp();
    fireEvent.click(screen.getByRole("radio", { name: "മലയാളം" }));
    expect(screen.getByRole("button", { name: CATALOGUES.ml.holdToRecordLabel })).toBeTruthy();
    expect(screen.getByText(CATALOGUES.ml.holdToRecord)).toBeTruthy();
    expect(screen.getByRole("radiogroup").getAttribute("aria-label")).toBe(CATALOGUES.ml.languageLabel);
    expect(document.documentElement.lang).toBe("ml");
  });

  it("switches the whole screen to Kannada, then Hindi, and updates <html lang>", () => {
    renderApp();

    fireEvent.click(screen.getByRole("radio", { name: "ಕನ್ನಡ" }));
    expect(screen.getByRole("button", { name: CATALOGUES.kn.holdToRecordLabel })).toBeTruthy();
    expect(screen.getByText(CATALOGUES.kn.holdToRecord)).toBeTruthy();
    expect(screen.getByText(CATALOGUES.kn.idleHint)).toBeTruthy();
    expect(screen.getByRole("radiogroup").getAttribute("aria-label")).toBe(CATALOGUES.kn.languageLabel);
    expect(document.documentElement.lang).toBe("kn");

    fireEvent.click(screen.getByRole("radio", { name: "हिन्दी" }));
    expect(screen.getByRole("button", { name: CATALOGUES.hi.holdToRecordLabel })).toBeTruthy();
    expect(document.documentElement.lang).toBe("hi");
  });

  it("shows error messages in the selected language", async () => {
    fakes.getUserMedia.mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));
    renderApp();
    fireEvent.click(screen.getByRole("radio", { name: "हिन्दी" }));
    await act(async () => {
      fireEvent.pointerDown(screen.getByRole("button", { name: CATALOGUES.hi.holdToRecordLabel }), { pointerId: 1, clientX: 100 });
    });
    expect(screen.getByRole("alert").textContent).toBe(CATALOGUES.hi.micDenied);
  });

  it("remembers the choice for next time", () => {
    const first = renderApp();
    fireEvent.click(screen.getByRole("radio", { name: "हिन्दी" }));
    expect(localStorage.getItem("sahayak.language")).toBe("hi");
    first.unmount();

    renderApp();
    expect(screen.getByRole("button", { name: CATALOGUES.hi.holdToRecordLabel })).toBeTruthy();
  });

  it("falls back to English when the stored value is not a language we have", () => {
    localStorage.setItem("sahayak.language", "klingon");
    renderApp();
    expect(screen.getByRole("button", { name: CATALOGUES.en.holdToRecordLabel })).toBeTruthy();
  });

  it("keeps exactly one saffron record disc, in every language", () => {
    const { container } = renderApp();
    for (const name of ["ಕನ್ನಡ", "हिन्दी", "മലയാളം", "English"]) {
      fireEvent.click(screen.getByRole("radio", { name }));
      expect(container.querySelectorAll(".sh-rec")).toHaveLength(1);
      expect(container.querySelectorAll(".sh-btn-primary")).toHaveLength(0); // the disc is the one main action
    }
  });
});
