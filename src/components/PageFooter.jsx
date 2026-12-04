import { OnSpotMark } from "./OnSpotLogo";
import { navigateTo } from "../utils/navigation";

export default function PageFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <OnSpotMark size={16} />
          <span>OnSpot · Built by Subho</span>
        </div>

        <nav className="site-footer__links" aria-label="Footer">
          <a href="/explore" onClick={event => navigateTo("/explore", event)}>
            Explore
          </a>
          <a
            href="/explore?add=1"
            onClick={event => navigateTo("/explore?add=1", event)}
          >
            Add a spot
          </a>
          <a href="/nerdly" onClick={event => navigateTo("/nerdly", event)}>
            Nerdly
          </a>
        </nav>
      </div>
    </footer>
  );
}
