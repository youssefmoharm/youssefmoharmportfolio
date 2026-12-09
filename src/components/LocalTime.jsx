import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Cairo",
});

export default function LocalTime({ className = "" }) {
  const [now, setNow] = useState(() => fmt.format(new Date()));

  useEffect(() => {
    const id = setInterval(() => setNow(fmt.format(new Date())), 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className={`tabular-nums ${className}`}>
      {now} <span className="opacity-60">EET</span>
    </span>
  );
}
