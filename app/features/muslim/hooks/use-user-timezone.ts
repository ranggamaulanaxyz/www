import { useEffect, useState } from "react";
import { useDeskData } from "~/features/desk/hooks/use-data";

export function resolveTimeZone(timeZone?: string): string {
  if (timeZone) {
    try {
      // Throws when the IANA timezone is invalid.
      new Intl.DateTimeFormat("en-US", { timeZone });
      return timeZone;
    } catch {
      // Fall back to the browser timezone below.
    }
  }

  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function useUserTimeZone(): string {
  const deskData = useDeskData();
  const [timeZone, setTimeZone] = useState("");

  useEffect(() => {
    deskData?.userPromise
      .then((user) => {
        const timeZone = resolveTimeZone(user?.timeZone);
        setTimeZone(timeZone);
      })
      .catch(() => {
        const timeZone = resolveTimeZone();
        setTimeZone(timeZone);
      });
  }, [deskData?.userPromise]);

  return timeZone;
}
