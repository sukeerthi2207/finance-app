import { INSTITUTION } from "../../config/institution.js";

export default function AppFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="app-footer">
      <p>
        © {year} {INSTITUTION.systemTitle}. {INSTITUTION.subtitle}. All rights reserved.
      </p>
      <small>{INSTITUTION.shortName} — Secure institutional finance automation</small>
    </footer>
  );
}
