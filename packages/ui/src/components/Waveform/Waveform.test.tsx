import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Waveform } from "./Waveform";

describe("Waveform", () => {
  it("draws one bar per level, between 10px (silence) and 40px (loud)", () => {
    const { container } = render(<Waveform levels={[0, 0.5, 1]} />);
    const heights = [...container.querySelectorAll("i")].map((bar) => (bar as HTMLElement).style.height);
    expect(heights).toEqual(["10px", "25px", "40px"]);
  });

  it("clamps out-of-range values", () => {
    const { container } = render(<Waveform levels={[-3, 9]} />);
    const heights = [...container.querySelectorAll("i")].map((bar) => (bar as HTMLElement).style.height);
    expect(heights).toEqual(["10px", "40px"]);
  });

  it("is hidden from screen readers (decorative)", () => {
    const { container } = render(<Waveform levels={[0.2]} />);
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  });
});
