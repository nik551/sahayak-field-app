import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "./Button";

describe("Button", () => {
  it("renders a secondary 32px button by default", () => {
    render(<Button>Next</Button>);
    const button = screen.getByRole("button", { name: "Next" });
    expect(button.className).toBe("sh-btn");
  });

  it("maps variants and size to the design-system classes", () => {
    render(
      <Button variant="primary" size="lg">
        Send report
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Send report" });
    expect(button.classList.contains("sh-btn-primary")).toBe(true);
    expect(button.classList.contains("sh-btn-lg")).toBe(true);
  });

  it("is type=button so it never submits a form by accident", () => {
    render(<Button>Add photo</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("button");
  });

  it("shows the keyboard shortcut without polluting the accessible name", () => {
    render(<Button kbd="J">Next</Button>);
    const button = screen.getByRole("button", { name: "Next" }); // not "Next J"
    expect(button.getAttribute("aria-keyshortcuts")).toBe("J");
    const cap = screen.getByText("J", { ignore: "" });
    expect(cap.tagName).toBe("KBD");
    expect(cap.getAttribute("aria-hidden")).toBe("true");
  });

  it("forwards a ref so callers can move focus", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Go</Button>);
    ref.current?.focus();
    expect(document.activeElement).toBe(screen.getByRole("button"));
  });

  it("calls onClick, but not when disabled", () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Go</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} disabled>
        Go
      </Button>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
