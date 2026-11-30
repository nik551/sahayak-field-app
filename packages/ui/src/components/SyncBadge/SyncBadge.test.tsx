import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SyncBadge } from "./SyncBadge";

describe("SyncBadge", () => {
  it.each([
    ["queued", "sh-sync-queued"],
    ["sending", "sh-sync-sending"],
    ["sent", "sh-sync-synced"],
  ] as const)("shows its sentence with %s styling", (state, className) => {
    render(<SyncBadge state={state} label="Some sentence" />);
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("Some sentence"); // colour is never the only signal
    expect(status.querySelector(`.${className}`)).not.toBeNull();
  });

  it("never hard-codes copy: it shows whatever label it is given", () => {
    render(<SyncBadge state="queued" label="ಫೋನ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ" />);
    expect(screen.getByRole("status").textContent).toBe("ಫೋನ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ");
  });

  it("shows the time in the mono font with tabular figures", () => {
    render(<SyncBadge state="sent" label="Sent" time="18:53" />);
    expect(screen.getByRole("status").textContent).toBe("Sent · 18:53");
    const time = screen.getByText("18:53");
    expect(time.classList.contains("font-mono")).toBe(true);
    expect(time.classList.contains("tabular-nums")).toBe(true);
  });

  it("marks the colour dot as decoration for screen readers", () => {
    const { container } = render(<SyncBadge state="queued" label="Saved on phone" />);
    expect(container.querySelector("i")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("is a tappable retry button when failed, with the label as its name", () => {
    const onRetry = vi.fn();
    render(<SyncBadge state="failed" label="Couldn't send · retry" onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Couldn't send · retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("keeps ONE live region across states, so a failed send is announced", () => {
    const { rerender } = render(<SyncBadge state="sending" label="Sending" />);
    const region = screen.getByRole("status");
    rerender(<SyncBadge state="failed" label="Couldn't send · retry" onRetry={() => undefined} />);
    expect(screen.getByRole("status")).toBe(region); // same DOM node: never unmounted
    expect(region.textContent).toBe("Couldn't send · retry");
    expect(region.querySelector("button")).not.toBeNull();
  });

  it("is not a button in states that cannot be retried", () => {
    render(<SyncBadge state="sent" label="Sent" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
