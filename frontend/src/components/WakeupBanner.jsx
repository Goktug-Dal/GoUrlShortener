import { useEffect, useState } from "react";
import { shortUrlFor } from "../api";

export function RenderWakeupBanner({ isWaking, initialSeconds = 60 }) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (!isWaking) {
      setSecondsLeft(initialSeconds);
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : initialSeconds));
    }, 1000);

    return () => clearInterval(timer);
  }, [isWaking, initialSeconds]);

  if (!isWaking) return null;

  const progress = Math.max(
    0,
    Math.min(1, (initialSeconds - secondsLeft) / initialSeconds)
  );

  return (
    <div className="wakeup-banner" role="status" aria-live="polite">
      <div className="wakeup-top">
        <div className="wakeup-copy">
          <span className="wakeup-pulse" aria-hidden="true" />
          <div>
            <p className="wakeup-title">Waiting for Render to wake up</p>
            <p className="wakeup-text">
              Free-tier servers spin down after inactivity. Please wait{" "}
              <span className="wakeup-timer">{secondsLeft}s</span>. The app will
              connect automatically once the backend is ready.
            </p>
          </div>
        </div>
      </div>

      <div className="wakeup-track" aria-hidden="true">
        <div
          className="wakeup-bar"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}

export default function WakeupBanner({ initialSeconds = 60 }) {
  const [isWaking, setIsWaking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let controller = null;

    const showTimer = setTimeout(() => {
      if (!cancelled) setIsWaking(true);
    }, 1000);

    const poll = async () => {
      while (!cancelled) {
        controller = new AbortController();
        const reqTimeout = setTimeout(() => controller.abort(), 8000);
        try {
          const res = await fetch(shortUrlFor("health"), {
            signal: controller.signal,
            cache: "no-store",
          });
          clearTimeout(reqTimeout);
          if (res.ok) {
            clearTimeout(showTimer);
            if (!cancelled) setIsWaking(false);
            return;
          }
        } catch {
          clearTimeout(reqTimeout);
        }

        if (cancelled) return;
        setIsWaking(true);
        await new Promise((r) => setTimeout(r, 3000));
      }
    };

    poll();

    return () => {
      cancelled = true;
      clearTimeout(showTimer);
      controller?.abort();
    };
  }, []);

  return (
    <RenderWakeupBanner isWaking={isWaking} initialSeconds={initialSeconds} />
  );
}