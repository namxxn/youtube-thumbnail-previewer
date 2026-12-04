const ISO_DURATION = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/;

// contentDetails.duration arrives as ISO 8601, e.g. "PT1H2M3S" or "PT45S".
export function parseIsoDuration(value: string): number {
  const match = ISO_DURATION.exec(value);
  if (!match) {
    return 0;
  }
  const [, days, hours, minutes, seconds] = match;
  return (
    Number(days ?? 0) * 86400 +
    Number(hours ?? 0) * 3600 +
    Number(minutes ?? 0) * 60 +
    Number(seconds ?? 0)
  );
}

const CLOCK_DURATION = /^(?:(\d+):)?(?:(\d+):)?(\d+)$/;

// Parses a duration typed the way YouTube shows it: "SS", "M:SS" or "H:MM:SS".
// Returns null for anything else, a zero length, or a minutes/seconds field over 59.
export function parseClockDuration(value: string): number | null {
  const match = CLOCK_DURATION.exec(value.trim());
  if (!match) {
    return null;
  }
  const parts = match
    .slice(1)
    .filter((part) => part !== undefined)
    .map(Number);
  const [seconds, minutes = 0, hours = 0] = parts.reverse();
  if (parts.length > 1 && seconds > 59) {
    return null;
  }
  if (parts.length > 2 && minutes > 59) {
    return null;
  }
  const total = hours * 3600 + minutes * 60 + seconds;
  return total > 0 ? total : null;
}
