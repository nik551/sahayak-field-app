import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { installBrowserFakes, type BrowserFakes } from "../../test/browserFakes";
import { PhotoPicker } from "./PhotoPicker";

function Harness() {
  const [photo, setPhoto] = useState<File | null>(null);
  return <PhotoPicker photo={photo} onChange={setPhoto} addLabel="Add photo" removeLabel="Remove photo" altText="Photo of the problem" />;
}

function choosePhoto(container: HTMLElement) {
  const input = container.querySelector("input[type=file]") as HTMLInputElement;
  const file = new File(["jpeg-bytes"], "drain.jpg", { type: "image/jpeg" });
  fireEvent.change(input, { target: { files: [file] } });
  return { input, file };
}

describe("PhotoPicker", () => {
  let fakes: BrowserFakes;
  beforeEach(() => {
    fakes = installBrowserFakes();
  });
  afterEach(() => fakes.uninstall());

  it("opens the camera on a phone: an image-only input with capture=environment", () => {
    const { container } = render(<Harness />);
    const input = container.querySelector("input[type=file]");
    expect(input?.getAttribute("accept")).toBe("image/*");
    expect(input?.getAttribute("capture")).toBe("environment");
  });

  it("offers one Add photo button and no thumbnail at first", () => {
    render(<Harness />);
    expect(screen.getByRole("button", { name: "Add photo" })).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("shows a thumbnail with alt text once a photo is chosen, and offers to remove it", () => {
    const { container } = render(<Harness />);
    choosePhoto(container);
    expect(screen.getByRole("img", { name: "Photo of the problem" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remove photo" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Add photo" })).toBeNull();
  });

  it("removes the photo and frees its memory", () => {
    const { container } = render(<Harness />);
    choosePhoto(container);
    fireEvent.click(screen.getByRole("button", { name: "Remove photo" }));
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("button", { name: "Add photo" })).toBeTruthy();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:fake-url");
  });

  it("resets the input so the same photo can be picked again", () => {
    const { container } = render(<Harness />);
    const { input } = choosePhoto(container);
    expect(input.value).toBe("");
  });
});
