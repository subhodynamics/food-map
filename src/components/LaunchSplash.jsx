import { useEffect, useRef, useState } from "react";

import "./LaunchSplash.css";
import { OnSpotMark } from "./OnSpotLogo";
import {
  isSoundEnabled,
  playOpenerSound,
  playRevealSound,
  unlockAudio
} from "../utils/sounds";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export default function LaunchSplash({ onComplete }) {
  const [phase, setPhase] = useState(() =>
    prefersReducedMotion() ? "done" : "playing"
  );
  const hasPlayedIntroRef = useRef(false);
  const hasAttemptedAutoPlayRef = useRef(false);
  const exitTimerRef = useRef(null);

  useEffect(() => {
    if (
      phase !== "playing" ||
      hasPlayedIntroRef.current ||
      hasAttemptedAutoPlayRef.current
    ) {
      return undefined;
    }

    hasAttemptedAutoPlayRef.current = true;

    playOpenerSound().then(played => {
      if (played) {
        hasPlayedIntroRef.current = true;
      }
    });

    return undefined;
  }, [phase]);

  useEffect(() => {
    if (phase === "done") {
      onComplete?.();
      return undefined;
    }

    if (phase === "playing") {
      exitTimerRef.current = window.setTimeout(() => {
        setPhase("exiting");
      }, 1250);
      return () => window.clearTimeout(exitTimerRef.current);
    }

    playRevealSound();
    onComplete?.();
    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 480);

    return () => window.clearTimeout(doneTimer);
  }, [phase, onComplete]);

  function handleOpenerTap() {
    if (phase !== "playing") {
      return;
    }

    unlockAudio();

    if (!hasPlayedIntroRef.current && isSoundEnabled()) {
      hasPlayedIntroRef.current = true;
      playOpenerSound();

      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = window.setTimeout(() => {
        setPhase("exiting");
      }, 540);
      return;
    }

    window.clearTimeout(exitTimerRef.current);
    setPhase("exiting");
  }

  if (phase === "done") {
    return null;
  }

  const isExiting = phase === "exiting";

  return (
    <div
      className={`opener-stage ${isExiting ? "opener-stage--exiting" : ""}`}
      onClick={handleOpenerTap}
      aria-hidden="true"
    >
      <div className="opener-sheet">
        <div className="opener-grid" />
        <div className="opener-crosshair opener-crosshair--h" />
        <div className="opener-crosshair opener-crosshair--v" />

        <div className="opener-rings">
          <span className="opener-ring opener-ring--inner" />
          <span className="opener-ring opener-ring--outer" />
        </div>

        <div className="opener-center">
          <div className="opener-pin-drop">
            <div className="opener-pin-icon">
              <OnSpotMark size={52} />
            </div>
            <span className="opener-pin-shadow" />
          </div>

          <div className="opener-title-mask">
            <span className="opener-title">OnSpot</span>
          </div>

          <div className="opener-tagline-mask">
            <p className="opener-tagline">Discover the spots locals quietly love.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
