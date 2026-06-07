import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { ModuleTitle, GlassPanel } from "../../components/shared/Ui.jsx";
import MetricCard from "../../components/shared/MetricCard.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import { money } from "../../utils/finance.js";

export default function AdminAnalytics() {
  const { adminStats, overview, students } = useFinanceData();
  const branchData = Object.values(students.reduce((acc, s) => {
    acc[s.branch] ||= { name: s.branch, students: 0, revenue: 0, pending: 0 };
    acc[s.branch].students += 1;
    acc[s.branch].revenue += s.paid || 0;
    acc[s.branch].pending += s.due || 0;
    return acc;
  }, {}));

  return (
    <>
      <ModuleTitle label="Analytics" title="Institutional finance analytics & trends" />
      <section className="metrics-grid">
        <MetricCard label="Collection Rate" value={`${Math.round((adminStats.totalRevenue / Math.max(adminStats.totalRevenue + adminStats.pendingFees, 1)) * 100)}%`} detail="Overall efficiency" tone="cyan" />
        <MetricCard label="Avg Attendance" value={`${Math.round(students.reduce((s, st) => s + st.attendance, 0) / students.length)}%`} detail="All branches" />
        <MetricCard label="Scholarships" value={adminStats.scholarshipStudents} detail="Active beneficiaries" tone="yellow" />
      </section>
      <section className="dashboard-grid">
        <GlassPanel title="Revenue Trend" wide>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={overview.revenueByMonth}>
              <CartesianGrid stroke="rgba(11,31,77,.08)" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(v) => money(v)} />
              <Area dataKey="revenue" stroke="#0B1F4D" fill="#153A7A33" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassPanel>
        <GlassPanel title="Branch-wise Summary">
          <div className="stack-list">
            {branchData.map((b) => (
              <div className="mini-row" key={b.name}>
                <span><b>{b.name}</b><small>{b.students} students</small></span>
                <span>{money(b.revenue)} collected · {money(b.pending)} pending</span>
              </div>
            ))}
          </div>
        </GlassPanel>
      </section>
    </>
  );
}
