import { Button } from "@sahayak/ui";
import { Camera } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

interface PhotoPickerProps {
  photo: File | null;
  onChange: (photo: File | null) => void;
  addLabel: string;
  removeLabel: string;
  /** Describes the thumbnail to screen readers, in the UI language. */
  altText: string;
}

/** "Add photo": on a phone the file input opens the rear camera; on a laptop it opens a file picker. */
export function PhotoPicker({ photo, onChange, addLabel, removeLabel, altText }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // An object URL holds the photo in memory until it is revoked, so revoke when the photo changes or goes away.
  useEffect(() => {
    if (!photo) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.files?.[0] ?? null);
    event.target.value = ""; // lets the worker pick the same photo again after removing it
  }

  return (
    <div className="flex items-center gap-3">
      {/* sr-only (not display:none) keeps the input in the DOM for the browser; the Button below is the control. */}
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleChange}
      />
      {photo && previewUrl ? (
        <>
          <img src={previewUrl} alt={altText} className="h-12 w-12 rounded-md border border-line object-cover" />
          <Button size="lg" variant="ghost" onClick={() => onChange(null)}>
            {removeLabel}
          </Button>
        </>
      ) : (
        <Button size="lg" onClick={() => input.current?.click()}>
          <Camera className="size-6" strokeWidth={1.75} aria-hidden="true" />
          {addLabel}
        </Button>
      )}
    </div>
  );
}
