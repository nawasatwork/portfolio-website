"use client";

import { useEffect, useState } from "react";

/**
 * Live clock in my timezone, so a recruiter abroad can see what time it is here.
 *
 * The time is read ONLY inside useEffect. With Next.js `cacheComponents`,
 * reading the current time during render is an error, because the server
 * would bake a stale time into the prerendered HTML. So the server renders a
 * placeholder ("--:--") and the browser fills in the real time after hydration.
 */
export default function LocalTime({ timeZone }) {
  const [time, setTime] = useState(null);

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, [timeZone]);

  return <time className="tabular-nums">{time ?? "--:--"}</time>;
}
