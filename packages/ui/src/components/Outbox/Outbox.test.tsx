import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Outbox, type OutboxItem } from "./Outbox";

const item = (overrides: Partial<OutboxItem> = {}): OutboxItem => ({
  id: "a",
  status: "queued",
  title: "Report 18:53",
  statusLabel: "Saved on phone",
  meta: "0:11 · 42 KB",
  ...overrides,
});

describe("Outbox", () => {
  it("is a named list with one row per report", () => {
    render(<Outbox aria-label="Reports on this phone" items={[item({ id: "a" }), item({ id: "b", title: "Report 18:40" })]} />);
    expect(screen.getByRole("list", { name: "Reports on this phone" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("shows the title and the size and length", () => {
    render(<Outbox aria-label="x" items={[item()]} />);
    const row = screen.getByRole("listitem");
    expect(row.textContent).toContain("Report 18:53");
    expect(row.textContent).toContain("0:11 · 42 KB");
  });

  it("gives screen readers the status in words, not just the dot's colour", () => {
    render(<Outbox aria-label="x" items={[item({ statusLabel: "Saved on phone" })]} />);
    expect(screen.getByText(/Saved on phone/).classList.contains("sr-only")).toBe(true);
  });

  it.each([
    ["queued", "bg-faint"],
    ["sending", "bg-saffron"],
    ["sent", "bg-resolved"],
    ["failed", "bg-critical"],
  ] as const)("colours a %s report's dot with the %s token", (status, token) => {
    const { container } = render(<Outbox aria-label="x" items={[item({ status })]} />);
    const dot = container.querySelector(".sh-sw");
    expect(dot?.classList.contains(token)).toBe(true);
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
  });

  it("renders an empty list without crashing (the screen shows its own empty message)", () => {
    render(<Outbox aria-label="x" items={[]} />);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
