import { useEffect, useState } from "react";
import { shortUrlFor } from "../api";

export function RenderWakeupBanner({ isWaking, onRetry, initialSeconds = 60 }) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (!isWaking) {
      setSecondsLeft(initialSeconds);
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isWaking, initialSeconds]);

  if (!isWaking) return null;

  const progress = Math.max(0, Math.min(1, (initialSeconds - secondsLeft) / initialSeconds));
  const timedOut = secondsLeft === 0;

  return (
    <div className="wakeup-banner" role="status" aria-live="polite">
      <div className="wakeup-top">
        <div className="wakeup-copy">
          {!timedOut && <span className="wakeup-pulse" aria-hidden="true" />}
          <div>
            <p className="wakeup-title">
              {timedOut
                ? "Render is still starting up"
                : "Waiting for Render to wake up"}
            </p>
            <p className="wakeup-text">
              {timedOut ? (
                "The free-tier backend is taking a bit longer than 60 seconds. Click retry to check again."
              ) : (
                <>
                  Free-tier servers spin down after inactivity. Please wait{" "}
                  <span className="wakeup-timer">{secondsLeft}s</span>. The app will
                  connect automatically once the backend is ready.
                </>
              )}
            </p>
          </div>
        </div>

        {timedOut && onRetry && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSecondsLeft(initialSeconds);
              onRetry();
            }}
          >
            Retry
          </button>
        )}
      </div>

      {!timedOut && (
        <div className="wakeup-track" aria-hidden="true">
          <div
            className="wakeup-bar"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      )}
    </div>
  );
}

export default function WakeupBanner({ initialSeconds = 60 }) {
  const [isWaking, setIsWaking] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const deadline = Date.now() + initialSeconds * 1000;
    let controller = null;

    const showTimer = setTimeout(() => {
      if (!cancelled) setIsWaking(true);
    }, 1000);

    const poll = async () => {
      while (!cancelled && Date.now() < deadline) {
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
  }, [attempt, initialSeconds]);

  return (
    <RenderWakeupBanner
      isWaking={isWaking}
      onRetry={() => setAttempt((a) => a + 1)}
      initialSeconds={initialSeconds}
    />
  );
}