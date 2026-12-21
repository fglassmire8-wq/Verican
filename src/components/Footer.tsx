import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p className="site-footer-mark">Green Vault</p>
        <p>For adults 21+. Green Vault does not sell cannabis. Reviews are user opinions.</p>
        <p>
          Independent review site. Not a store. No cart. New Jersey first — people cannot
          inspect flower before buying at a dispensary.
        </p>
        <p>
          <a className="site-footer-mail" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
        <nav className="site-footer-nav">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
