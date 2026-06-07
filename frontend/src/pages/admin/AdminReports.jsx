import { useMemo, useState } from "react";
import { Download, Eye, FileSpreadsheet, FileText, Search, Sparkles } from "lucide-react";
import { ModuleTitle, GlassPanel } from "../../components/shared/Ui.jsx";
import MetricCard from "../../components/shared/MetricCard.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import { money, FEE_CATEGORIES, toAmount } from "../../utils/finance.js";
import { INSTITUTION } from "../../config/institution.js";

const safeFileName = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const downloadBlob = (content, fileName, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const csvCell = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

const createPdf = ({ title, reportId, columns, rows, totals }) => {
  const lines = [
    INSTITUTION.name,
    `${title} | Report ID: ${reportId}`,
    `Generated: ${new Date().toLocaleString()}`,
    `Revenue: ${totals.revenue} | Expenses: ${totals.expenses} | Pending: ${totals.pending}`,
    "",
    columns.join(" | "),
    "-".repeat(88),
    ...rows.slice(0, 36).map((row) => columns.map((col) => String(row[col] ?? "")).join(" | ")),
    "",
    "Authorized Signature: ____________________",
    `${INSTITUTION.shortName} Finance Office`
  ];
  const escaped = lines.map((line, index) => `BT /F1 9 Tf 40 ${780 - index * 15} Td (${line.replace(/[()\\]/g, "")}) Tj ET`).join("\n");
  const body = `1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj
4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
5 0 obj << /Length ${escaped.length} >> stream
${escaped}
endstream endobj
xref
0 6
0000000000 65535 f 
trailer << /Root 1 0 R /Size 6 >>
startxref
0
%%EOF`;
  return `%PDF-1.4\n${body}`;
};

export default function AdminReports() {
  const { adminStats, students } = useFinanceData();
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");

  const reports = useMemo(() => ([
    { title: "Fee Collection Report", description: "Collected, pending, and status by student.", type: "fee", cols: ["studentId", "name", "branch", "paid", "due", "feeStatus"] },
    { title: "Expense Audit Report", description: "Institutional operating expense snapshot.", type: "expense", cols: ["category", "amount", "month", "status"] },
    { title: "Scholarship Ledger", description: "Approved and pending scholarship beneficiaries.", type: "scholarship", cols: ["studentId", "name", "branch", "scholarshipType", "scholarshipAmount", "scholarshipStatus"] },
    { title: "Budget Forecast Report", description: "AI budget forecast based on current revenue.", type: "forecast", cols: ["month", "forecastRevenue", "forecastExpense", "surplus"] },
    { title: "Student Payment History", description: "Receipt-wise payment transactions.", type: "payments", cols: ["receiptNo", "studentName", "studentId", "amount", "method", "paidAt"] },
    { title: "Pending Dues Report", description: "Students with outstanding fee balance.", type: "pending", cols: ["studentId", "name", "branch", "year", "due", "feeStatus"] },
    { title: "Monthly Revenue Analytics", description: "Month-wise revenue and collection rate.", type: "monthly", cols: ["month", "revenue", "collection"] },
    { title: "Financial Summary Reports", description: "Overall totals for presentation and audit.", type: "summary", cols: ["metric", "value"] }
  ]), []);

  const rowsFor = (type) => {
    if (type === "pending") return students.filter((s) => toAmount(s.due) > 0);
    if (type === "scholarship") {
      return students.filter((s) => s.scholarship).map((s) => ({
        ...s,
        scholarshipType: s.scholarship?.type,
        scholarshipAmount: money(s.scholarship?.amount),
      }));
    }
    if (type === "payments") {
      return students.flatMap((s) => (s.payments || []).map((p) => ({
        receiptNo: p.receiptNo,
        studentName: s.name,
        studentId: s.studentId,
        amount: money(p.amount),
        method: p.method,
        paidAt: p.paidAt
      })));
    }
    if (type === "expense") {
      return [
        { category: "Bus Operations", amount: money(860000), month: "June 2026", status: "Audited" },
        { category: "Hostel Maintenance", amount: money(1240000), month: "June 2026", status: "Audited" },
        { category: "Library Resources", amount: money(320000), month: "June 2026", status: "Pending Review" },
        { category: "Lab Equipment", amount: money(940000), month: "June 2026", status: "Audited" }
      ];
    }
    if (type === "forecast") {
      return ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month, index) => {
        const forecastRevenue = Math.round(adminStats.totalRevenue * (1.04 + index * 0.018));
        const forecastExpense = Math.round(2800000 * (1 + index * 0.03));
        return { month, forecastRevenue: money(forecastRevenue), forecastExpense: money(forecastExpense), surplus: money(forecastRevenue - forecastExpense) };
      });
    }
    if (type === "monthly") return adminStats.revenueByMonth;
    if (type === "summary") {
      return [
        { metric: "Total Students", value: students.length },
        { metric: "Total Fees Collected", value: money(adminStats.totalRevenue) },
        { metric: "Pending Fees", value: money(adminStats.pendingFees) },
        { metric: "Overdue Students", value: adminStats.overdueStudents },
        { metric: "Scholarship Students", value: students.filter((s) => s.scholarship).length }
      ];
    }
    return students;
  };

  const exportReport = (report, format) => {
    setBusy(`${report.title}-${format}`);
    window.setTimeout(() => {
      const rows = rowsFor(report.type);
      const reportId = `NEC-${Date.now().toString().slice(-8)}`;
      const fileBase = `${safeFileName(report.title)}-${reportId}`;
      const totals = { revenue: money(adminStats.totalRevenue), expenses: money(3360000), pending: money(adminStats.pendingFees) };

      if (format === "csv") {
        const csv = [report.cols.join(","), ...rows.map((row) => report.cols.map((col) => csvCell(row[col])).join(","))].join("\n");
        downloadBlob(csv, `${fileBase}.csv`, "text/csv;charset=utf-8");
      } else if (format === "excel") {
        const tableRows = rows.map((row) => `<tr>${report.cols.map((col) => `<td>${row[col] ?? ""}</td>`).join("")}</tr>`).join("");
        const html = `<table><thead><tr>${report.cols.map((col) => `<th>${col}</th>`).join("")}</tr></thead><tbody>${tableRows}</tbody></table>`;
        downloadBlob(html, `${fileBase}.xls`, "application/vnd.ms-excel");
      } else {
        downloadBlob(createPdf({ title: report.title, reportId, columns: report.cols, rows, totals }), `${fileBase}.pdf`, "application/pdf");
      }

      setBusy("");
      setToast(`${report.title} ${format.toUpperCase()} downloaded successfully.`);
    }, 550);
  };

  const visibleReports = reports.filter((report) => report.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <ModuleTitle label="Institutional Reports" title="Generate & download finance reports" />
      {toast && <div className="toast">{toast}</div>}
      <div className="ai-insight-card">
        <h3><Sparkles size={18} /> AI Report Engine</h3>
        <span>Export live records with report IDs, totals, downloadable files, and audit-ready data.</span>
      </div>

      <section className="metrics-grid">
        <MetricCard label="Total Records" value={students.length} detail="Students in system" tone="cyan" />
        <MetricCard label="Revenue" value={money(adminStats.totalRevenue)} detail="Collected" tone="cyan" />
        <MetricCard label="Pending" value={money(adminStats.pendingFees)} detail="Outstanding" tone="yellow" />
      </section>

      <section className="report-toolbar">
        <label className="search-box">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reports" />
        </label>
      </section>

      <section className="report-grid">
        {visibleReports.map((report) => {
          const rows = rowsFor(report.type);
          return (
            <article className="report-card" key={report.title}>
              <div className="report-icon"><FileText size={22} /></div>
              <div>
                <h3>{report.title}</h3>
                <p>{report.description}</p>
                <small>Generated {new Date().toLocaleString()} - {rows.length} records</small>
              </div>
              <div className="report-actions">
                <button className="tiny-btn ghosty" onClick={() => setPreview({ report, rows })}><Eye size={14} /> Preview</button>
                <button className={`tiny-btn ${busy === `${report.title}-pdf` ? "btn-loading" : ""}`} onClick={() => exportReport(report, "pdf")}><Download size={14} /> PDF</button>
                <button className={`tiny-btn ${busy === `${report.title}-excel` ? "btn-loading" : ""}`} onClick={() => exportReport(report, "excel")}><FileSpreadsheet size={14} /> Excel</button>
                <button className={`tiny-btn ${busy === `${report.title}-csv` ? "btn-loading" : ""}`} onClick={() => exportReport(report, "csv")}><Download size={14} /> CSV</button>
              </div>
            </article>
          );
        })}
      </section>

      <GlassPanel title="Fee Category Summary">
        <div className="fee-summary-row">
          {FEE_CATEGORIES.map(({ key, label }) => (
            <div key={key} className="fee-summary-item">
              <span>{label}</span>
              <strong>{money(adminStats.feeCollections[key]?.collected)}</strong>
              <small>Pending: {money(adminStats.feeCollections[key]?.pending)}</small>
            </div>
          ))}
        </div>
      </GlassPanel>

      {preview && (
        <div className="modal-backdrop" onClick={() => setPreview(null)}>
          <div className="payment-modal glass-panel report-preview" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setPreview(null)}>x</button>
            <h2>{preview.report.title}</h2>
            <p className="muted">{preview.rows.length} records ready for export.</p>
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr>{preview.report.cols.map((col) => <th key={col}>{col}</th>)}</tr></thead>
                <tbody>
                  {preview.rows.slice(0, 8).map((row, index) => (
                    <tr key={`${preview.report.title}-${index}`}>
                      {preview.report.cols.map((col) => <td key={col}>{row[col] ?? "-"}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
