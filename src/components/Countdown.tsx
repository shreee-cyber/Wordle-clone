import { useEffect, useState } from "react";
import { getMillisecondsUntilNextDaily } from "../lib/daily";

function formatTime(milliseconds: number): string {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(total / 3600).toString().padStart(2, "0");
  const minutes = Math.floor((total % 3600) / 60).toString().padStart(2, "0");
  const seconds = (total % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export function Countdown() {
  const [remaining, setRemaining] = useState(() => getMillisecondsUntilNextDaily());
  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(getMillisecondsUntilNextDaily()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="countdown" aria-label={`Next daily puzzle in ${formatTime(remaining)}`}>{formatTime(remaining)}</span>;
}
