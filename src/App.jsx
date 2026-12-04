import { Suspense, lazy, useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

import OnSpotLogo from "./components/OnSpotLogo";
import NerdlyPage from "./pages/NerdlyPage";
import LandingPage from "./pages/LandingPage";
import { resolveRoute } from "./utils/navigation";
import {
  playClickSound,
  playSurpriseSound,
  unlockAudio
} from "./utils/sounds";

const ExplorerPage = lazy(() => import("./pages/ExplorerPage"));

function getCurrentRoute() {
  if (typeof window === "undefined") {
    return { page: "landing", citySlug: null };
  }
  return resolveRoute(window.location.pathname, window.location.search);
}

function ExplorerLoadingShell() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        background: "#eef0f2",
        color: "#111111"
      }}
    >
      <div style={{ display: "grid", justifyItems: "center", gap: "10px" }}>
        <OnSpotLogo />
        <span style={{ fontSize: "0.88rem", color: "#52525b" }}>
          Opening map...
        </span>
      </div>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState(getCurrentRoute);

  useEffect(() => {
    function syncRoute() {
      setRoute(getCurrentRoute());
    }

    window.addEventListener("popstate", syncRoute);
    window.addEventListener("onspot:navigate", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("onspot:navigate", syncRoute);
    };
  }, []);

  useEffect(() => {
    function triggerSoundForTarget(target) {
      if (!target || target.disabled) {
        return;
      }
      if (target.classList.contains("surprise-btn")) {
        playSurpriseSound();
        return;
      }
      playClickSound();
    }

    function handlePointerDown(event) {
      if (event.button && event.button !== 0) {
        return;
      }
      const target = event.target?.closest?.("button, a[href]");
      if (target) {
        triggerSoundForTarget(target);
        return;
      }
      unlockAudio();
    }

    function handleKeyboardClick(event) {
      // Only fire on keyboard activation (detail === 0); pointer taps already fired on pointerdown.
      if (event.detail !== 0) {
        return;
      }
      const target = event.target?.closest?.("button, a[href]");
      triggerSoundForTarget(target);
    }

    document.addEventListener("pointerdown", handlePointerDown, {
      capture: true,
      passive: true
    });
    document.addEventListener("click", handleKeyboardClick, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("click", handleKeyboardClick, true);
    };
  }, []);

  return (
    <>
      {route.page === "landing" && <LandingPage />}

      {route.page === "nerdly" && <NerdlyPage />}

      {route.page === "explorer" && (
        <Suspense fallback={<ExplorerLoadingShell />}>
          <ExplorerPage
            initialCitySlug={route.citySlug}
            initialSpotSlug={route.spotSlug}
          />
        </Suspense>
      )}

      <Analytics />
      <SpeedInsights
        route={
          route.page === "landing"
            ? "/"
            : route.page === "nerdly"
              ? "/nerdly"
              : route.citySlug
                ? "/[city]"
                : "/explore"
        }
      />
    </>
  );
}
