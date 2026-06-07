import { useState } from "react";
import { ModuleTitle, GlassPanel, Badge } from "../../components/shared/Ui.jsx";
import MetricCard from "../../components/shared/MetricCard.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import { money } from "../../utils/finance.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function AdminReminders() {
  const { students } = useFinanceData();
  const { pushToast } = useToast();
  const [generating, setGenerating] = useState(false);
  const pending = students.filter((s) => s.due > 0);

  const generateAll = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 1200));
    pushToast(`AI reminders generated for ${pending.length} students`, "success");
    pushToast("Email sent successfully to pending students", "email");
    pushToast("SMS delivered successfully", "sms");
    setGenerating(false);
  };

  return (
    <>
      <ModuleTitle label="Fee Reminders" title="AI-powered fee reminder automation" />
      <section className="metrics-grid">
        <MetricCard label="Pending Students" value={pending.length} detail="Require reminders" tone="yellow" />
        <MetricCard label="Overdue" value={students.filter((s) => s.feeStatus === "overdue").length} detail="Critical accounts" tone="red" />
        <MetricCard label="Sent Today" value={12} detail="Email + SMS + in-app" tone="cyan" />
      </section>
      <div className="tool-row">
        <button className={`glow-btn ${generating ? "btn-loading" : ""}`} onClick={generateAll} disabled={generating}>
          {generating ? "Generating..." : "Generate All AI Reminders"}
        </button>
      </div>
      <GlassPanel title="Pending Fee Queue">
        <div className="stack-list">
          {pending.slice(0, 15).map((s) => (
            <div className="mini-row" key={s.studentId}>
              <span><b>{s.name}</b><small>{s.rollNumber} · {money(s.due)} due · Due soon</small></span>
              <Badge status={s.feeStatus}>{s.feeStatus}</Badge>
            </div>
          ))}
        </div>
      </GlassPanel>
    </>
  );
}
