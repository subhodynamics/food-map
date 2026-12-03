import { Suspense, lazy, useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";

import LandingPage from "./pages/LandingPage";
import { resolveRoute } from "./utils/navigation";

const ExplorerPage = lazy(() => import("./pages/ExplorerPage"));
const ColophonPage = lazy(() => import("./pages/ColophonPage"));

function getCurrentRoute() {
  if (typeof window === "undefined") {
    return { page: "landing", citySlug: null };
  }
  return resolveRoute(window.location.pathname, window.location.search);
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

  return (
    <>
      {route.page === "landing" && <LandingPage />}

      {route.page === "colophon" && (
        <Suspense fallback={<div className="editorial-page" />}>
          <ColophonPage />
        </Suspense>
      )}

      {route.page === "explorer" && (
        <Suspense fallback={<div className="editorial-page" />}>
          <ExplorerPage initialCitySlug={route.citySlug} />
        </Suspense>
      )}

      <Analytics />
    </>
  );
}
