import { INSTITUTION } from "../../config/institution.js";
import React from "react";
export default function InstitutionLogo({ compact = false, className = "" }) {
  return (
    <div className={`institution-logo ${compact ? "compact" : ""} ${className}`.trim()}>
      <img src={INSTITUTION.logoSrc} alt={`${INSTITUTION.name} logo`} className="institution-logo__img" />
      {!compact && (
        <div className="institution-logo__text">
          <strong>{INSTITUTION.name}</strong>
          <span>{INSTITUTION.subtitle}</span>
          <small>{INSTITUTION.systemTitle}</small>
        </div>
      )}
    </div>
  );
}
