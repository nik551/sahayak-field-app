import { useEffect, useState } from "react";

/**
 * A temporary URL for a Blob (a photo or a recording) so <img> and <audio> can show it.
 * The URL keeps the Blob in memory until it is revoked, so it is revoked when the Blob changes or goes away.
 */
export function useObjectUrl(blob: Blob | null): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);

  return url;
}
