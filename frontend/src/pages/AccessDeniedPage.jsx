import React from "react";
import { INSTITUTION } from "../config/institution.js";
import InstitutionLogo from "../components/layout/InstitutionLogo.jsx";

export default function AccessDeniedPage() {
  return (
    <section className="module-hero">
      <InstitutionLogo compact />
      <div>
        <p className="eyebrow">{INSTITUTION.subtitle}</p>
        <h1>Access restricted</h1>
        <p>Only authorized finance administrators at {INSTITUTION.name} can access this module. Contact the accounts office for elevated access.</p>
      </div>
    </section>
  );
}
