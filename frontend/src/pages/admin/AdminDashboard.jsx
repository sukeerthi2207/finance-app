import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";
import MetricCard from "../../components/shared/MetricCard.jsx";
import { Badge, DataTable, GlassPanel } from "../../components/shared/Ui.jsx";
import { ModuleTitle } from "../../components/shared/Ui.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import { INSTITUTION } from "../../config/institution.js";
import { money, FEE_CATEGORIES } from "../../utils/finance.js";
import { Brain, AlertTriangle } from "lucide-react";

const colors = ["#0B1F4D", "#153A7A", "#C41E3A", "#64748B", "#E8ECF4", "#16a34a", "#ca8a04", "#9333ea"];
const chartTooltip = { background: "#fff", border: "1px solid rgba(11,31,77,.12)", borderRadius: 12 };

export default function AdminDashboard() {
  const { adminStats, overview, students, loading } = useFinanceData();

  const feeChart = FEE_CATEGORIES.map(({ key, label }) => ({
    name: label.replace(" Fee", ""),
    collected: adminStats.feeCollections[key]?.collected || 0,
    pending: adminStats.feeCollections[key]?.pending || 0
  }));

  const statusPie = [
    { name: "Paid", value: students.filter((s) => s.feeStatus === "paid").length },
    { name: "Partial", value: students.filter((s) => s.feeStatus === "partial").length },
    { name: "Pending", value: students.filter((s) => s.feeStatus === "pending").length },
    { name: "Overdue", value: students.filter((s) => s.feeStatus === "overdue").length }
  ].filter((d) => d.value > 0);

  if (loading) return <div className="loader-line">Loading admin dashboard...</div>;

  return (
    <>
      <ModuleTitle label={INSTITUTION.subtitle} title="AI-Powered Finance Command Center" />
      <div className="ai-insight-card">
        <h3><Brain size={18} /> AI Finance Insights</h3>
        <p className="muted" style={{ margin: 0 }}>
          {adminStats.overdueStudents} students flagged as high-risk. AI recommends immediate reminder dispatch for overdue accounts.
        </p>
      </div>

      <section className="metrics-grid">
        <MetricCard label="Total Students" value={adminStats.totalStudents} detail="Active enrollment" tone="cyan" />
        <MetricCard label="Total Revenue" value={money(adminStats.totalRevenue)} detail="Collected fees" tone="cyan" />
        <MetricCard label="Pending Fees" value={money(adminStats.pendingFees)} detail="Outstanding balance" tone="yellow" />
        <MetricCard label="Scholarship Students" value={adminStats.scholarshipStudents} detail="Approved / active" tone="yellow" />
        <MetricCard label="Bus Fee Collection" value={money(adminStats.feeCollections.busFee?.collected)} detail={`Pending ${money(adminStats.feeCollections.busFee?.pending)}`} />
        <MetricCard label="Hostel Fee Collection" value={money(adminStats.feeCollections.hostelFee?.collected)} detail={`Pending ${money(adminStats.feeCollections.hostelFee?.pending)}`} />
        <MetricCard label="Building Fee Collection" value={money(adminStats.feeCollections.buildingFee?.collected)} detail={`Pending ${money(adminStats.feeCollections.buildingFee?.pending)}`} />
        <MetricCard label="Tuition Fee Collection" value={money(adminStats.feeCollections.tuitionFee?.collected)} detail={`Pending ${money(adminStats.feeCollections.tuitionFee?.pending)}`} tone="cyan" />
      </section>

      <section className="dashboard-grid">
        <GlassPanel title="Fee Collection by Category" wide>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={feeChart}>
              <CartesianGrid stroke="rgba(11,31,77,.08)" />
              <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" />
              <Tooltip contentStyle={chartTooltip} formatter={(v) => money(v)} />
              <Bar dataKey="collected" fill="#0B1F4D" radius={[6, 6, 0, 0]} name="Collected" />
              <Bar dataKey="pending" fill="#C41E3A" radius={[6, 6, 0, 0]} name="Pending" opacity={0.7} />
            </BarChart>
          </ResponsiveContainer>
        </GlassPanel>
        <GlassPanel title="Fee Status Distribution">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusPie} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3}>
                {statusPie.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
              </Pie>
              <Tooltip contentStyle={chartTooltip} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </GlassPanel>
      </section>

      <section className="dashboard-grid">
        <GlassPanel title="Monthly Revenue Trend" wide>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={overview.revenueByMonth}>
              <CartesianGrid stroke="rgba(11,31,77,.08)" />
              <XAxis dataKey="month" stroke="#64748B" />
              <YAxis stroke="#64748B" />
              <Tooltip contentStyle={chartTooltip} formatter={(v) => money(v)} />
              <Bar dataKey="revenue" fill="#153A7A" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassPanel>
        <GlassPanel title="Notifications">
          <div className="stack-list">
            {overview.notifications.map((n) => (
              <div className={`mini-row ${n.read ? "" : "unread"}`} key={n._id}>
                <span><b>{n.title}</b><small>{n.message}</small></span>
                <Badge status={n.type}>{n.type}</Badge>
              </div>
            ))}
          </div>
        </GlassPanel>
      </section>

      <GlassPanel title="Recent Payments">
        <DataTable headers={["Receipt", "Student", "Branch", "Method", "Date", "Amount"]}>
          {overview.recentPayments.map((p) => (
            <tr key={p._id}>
              <td>{p.receiptNo}</td>
              <td><b>{p.student.name}</b><small>{p.student.studentId}</small></td>
              <td>{p.student.branch}</td>
              <td>{p.method}</td>
              <td>{p.paidAt}</td>
              <td>{money(p.amount)}</td>
            </tr>
          ))}
        </DataTable>
      </GlassPanel>

      <div className="ai-insight-card">
        <h3><AlertTriangle size={18} /> AI Risk Alert</h3>
        <span>{adminStats.overdueStudents} accounts overdue. Collection rate at {Math.round((adminStats.totalRevenue / Math.max(adminStats.totalRevenue + adminStats.pendingFees, 1)) * 100)}%.</span>
      </div>
    </>
  );
}
