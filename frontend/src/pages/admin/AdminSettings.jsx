import { useEffect, useState } from "react";
import { ModuleTitle, GlassPanel } from "../../components/shared/Ui.jsx";
import InstitutionLogo from "../../components/layout/InstitutionLogo.jsx";
import { INSTITUTION } from "../../config/institution.js";
import api from "../../api/client.js";

export default function AdminSettings() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    api.get("/health").then(({ data }) => setHealth(data)).catch(() => setHealth({ status: "offline" }));
  }, []);

  return (
    <>
      <ModuleTitle label="System Settings" title={`${INSTITUTION.shortName} configuration`} />
      <section className="settings-grid">
        <GlassPanel title="Institution Profile">
          <InstitutionLogo compact />
          <p className="muted">{INSTITUTION.systemTitle}</p>
          <p className="muted">{INSTITUTION.subtitle}</p>
        </GlassPanel>
        <GlassPanel title="API Status">
          <span className={`status-pill ${health?.status === "ok" ? "ok" : "warn"}`}>
            {health?.status === "ok" ? "Backend Connected" : "Demo Mode"}
          </span>
        </GlassPanel>
        <GlassPanel title="MongoDB">
          <span className={`status-pill ${health?.status === "ok" ? "ok" : "warn"}`}>
            {health?.status === "ok" ? "Connected" : "Using local demo data"}
          </span>
        </GlassPanel>
        <GlassPanel title="Security">
          <p className="muted">JWT authentication · bcrypt passwords · role-based portals</p>
        </GlassPanel>
      </section>
    </>
  );
}
