import React, { useMemo } from 'react';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  IndianRupee,
  TrendingDown,
  TrendingUp,
  Users,
  AlertTriangle,
} from 'lucide-react';
import { AppState, Language, NavTab } from '../types';
import { formatINR, STATUS_HI, TRANSLATIONS } from '../i18n';

interface DashboardViewProps {
  state: AppState;
  lang: Language;
  onNavigate: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  lang,
  onNavigate,
}) => {
  const t = TRANSLATIONS[lang];

  const stats = useMemo(() => {
    const activeProjects = state.projects.filter(
      (p) => p.status === 'In Progress' || p.status === 'Planning'
    ).length;
    const completedProjects = state.projects.filter((p) => p.status === 'Completed').length;
    const totalCustomers = state.customers.length;

    const totalIncome = state.transactions
      .filter((tx) => tx.type === 'income')
      .reduce((s, tx) => s + tx.amount, 0);

    const totalExpenses = state.transactions
      .filter((tx) => tx.type === 'expense')
      .reduce((s, tx) => s + tx.amount, 0);

    // Pending payments across all active/completed projects
    const pendingPayments = state.projects.reduce((sum, proj) => {
      const received = state.transactions
        .filter((tx) => tx.type === 'income' && tx.projectId === proj.id)
        .reduce((s, tx) => s + tx.amount, 0);
      return sum + Math.max(0, proj.contractAmount - received);
    }, 0);

    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthlyIncome = state.transactions
      .filter((tx) => tx.type === 'income' && tx.date.startsWith(currentMonthKey))
      .reduce((s, tx) => s + tx.amount, 0);
    const monthlyExpense = state.transactions
      .filter((tx) => tx.type === 'expense' && tx.date.startsWith(currentMonthKey))
      .reduce((s, tx) => s + tx.amount, 0);
    const monthlyProfit = monthlyIncome - monthlyExpense;

    // Build 6-month chart series
    const monthlySeries: Array<{
      key: string;
      label: string;
      income: number;
      expense: number;
    }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short' });
      const inc = state.transactions
        .filter((tx) => tx.type === 'income' && tx.date.startsWith(key))
        .reduce((s, tx) => s + tx.amount, 0);
      const exp = state.transactions
        .filter((tx) => tx.type === 'expense' && tx.date.startsWith(key))
        .reduce((s, tx) => s + tx.amount, 0);
      monthlySeries.push({ key, label, income: inc, expense: exp });
    }

    const lowStockMaterials = state.materials.filter((m) => m.stockQty <= m.minAlertQty);
    const newEnquiries = state.enquiries.filter((e) => e.status === 'New').length;

    return {
      activeProjects,
      completedProjects,
      totalCustomers,
      totalIncome,
      totalExpenses,
      pendingPayments,
      monthlyIncome,
      monthlyExpense,
      monthlyProfit,
      monthlySeries,
      lowStockMaterials,
      newEnquiries,
    };
  }, [state]);

  const maxChartVal = Math.max(
    100000,
    ...stats.monthlySeries.flatMap((m) => [m.income, m.expense])
  );

  const projectPendingList = useMemo(() => {
    return state.projects
      .map((p) => {
        const paid = state.transactions
          .filter((tx) => tx.type === 'income' && tx.projectId === p.id)
          .reduce((s, tx) => s + tx.amount, 0);
        const pending = Math.max(0, p.contractAmount - paid);
        const customer = state.customers.find((c) => c.id === p.customerId);
        return { project: p, paid, pending, customerName: customer?.name || 'Client' };
      })
      .filter((item) => item.pending > 0)
      .sort((a, b) => b.pending - a.pending)
      .slice(0, 4);
  }, [state.projects, state.transactions, state.customers]);

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            {t.nav.dashboard}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === 'hi'
              ? 'SM CONSTRUCTION व्यवसाय का संपूर्ण वित्तीय और साइट सारांश'
              : 'Real-time overview of active construction sites, cash flow, and pending collections.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('estimates')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100 min-h-[40px] cursor-pointer"
          >
            <span>{lang === 'hi' ? 'नया कोटेशन बनाएं' : 'Create Quotation'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132F56] min-h-[40px] cursor-pointer"
          >
            <span>{lang === 'hi' ? '+ नया प्रोजेक्ट' : '+ New Project'}</span>
          </button>
        </div>
      </div>

      {/* 7 KPI Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#0B1F3A]/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.kpi.activeProjects}</span>
            <Building2 className="w-4 h-4 text-[#0B1F3A]" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A]">
            {stats.activeProjects}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#0B1F3A]/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.kpi.completedProjects}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {stats.completedProjects}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('customers')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#0B1F3A]/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.kpi.totalCustomers}</span>
            <Users className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A]">
            {stats.totalCustomers}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('finances')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#0B1F3A]/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.kpi.totalIncome}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-lg sm:text-xl font-bold font-mono tabular-nums text-emerald-700 truncate">
            {formatINR(stats.totalIncome)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('finances')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#0B1F3A]/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.kpi.pendingPayments}</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-2 text-lg sm:text-xl font-bold font-mono tabular-nums text-amber-700 truncate">
            {formatINR(stats.pendingPayments)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('finances')}
          className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#0B1F3A]/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{t.kpi.totalExpenses}</span>
            <TrendingDown className="w-4 h-4 text-rose-600" />
          </div>
          <p className="mt-2 text-lg sm:text-xl font-bold font-mono tabular-nums text-rose-700 truncate">
            {formatINR(stats.totalExpenses)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('finances')}
          className="col-span-2 md:col-span-2 xl:col-span-1 text-left bg-[#0B1F3A] text-white rounded-xl p-4 hover:bg-[#132F56] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-300 text-xs font-medium">
            <span>{t.kpi.monthlyProfit}</span>
            <IndianRupee className="w-4 h-4 text-[#E5C158]" />
          </div>
          <p
            className={`mt-2 text-lg sm:text-xl font-bold font-mono tabular-nums truncate ${
              stats.monthlyProfit >= 0 ? 'text-[#E5C158]' : 'text-rose-300'
            }`}
          >
            {stats.monthlyProfit >= 0 ? '+' : ''}
            {formatINR(stats.monthlyProfit)}
          </p>
        </button>
      </div>

      {/* Main Analytics Row: 6-Month Cashflow Chart + Pending Receivables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Income vs Expense Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                {lang === 'hi' ? 'मासिक आय बनाम खर्च (6 महीने)' : '6-Month Income vs Expenses'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'hi'
                  ? `इस माह: आय ${formatINR(stats.monthlyIncome)} · खर्च ${formatINR(stats.monthlyExpense)}`
                  : `This month: Income ${formatINR(stats.monthlyIncome)} · Expense ${formatINR(stats.monthlyExpense)}`}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-3 rounded-xs bg-[#0B1F3A] inline-block" />
                {lang === 'hi' ? 'आय' : 'Income'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-3 rounded-xs bg-[#D4AF37] inline-block" />
                {lang === 'hi' ? 'खर्च' : 'Expense'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-52 pt-4 border-b border-slate-200">
            {stats.monthlySeries.map((m) => {
              const incH = Math.max(4, Math.round((m.income / maxChartVal) * 100));
              const expH = Math.max(4, Math.round((m.expense / maxChartVal) * 100));
              return (
                <div key={m.key} className="flex flex-col items-center h-full justify-end group">
                  <div className="w-full flex items-end justify-center gap-1.5 h-40">
                    <div
                      title={`Income: ${formatINR(m.income)}`}
                      style={{ height: `${m.income === 0 ? 3 : incH}%` }}
                      className="w-4 sm:w-6 bg-[#0B1F3A] rounded-t-md transition-all"
                    />
                    <div
                      title={`Expense: ${formatINR(m.expense)}`}
                      style={{ height: `${m.expense === 0 ? 3 : expH}%` }}
                      className="w-4 sm:w-6 bg-[#D4AF37] rounded-t-md transition-all"
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-600 mt-2">{m.label}</span>
                  <span className="text-[10px] font-mono tabular-nums text-slate-400 hidden sm:block">
                    {m.income > 0 ? `${Math.round(m.income / 1000)}k` : '0'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pending Payments & Alerts */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                {lang === 'hi' ? 'प्रोजेक्ट अनुसार बकाया भुगतान' : 'Pending Client Payments'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('finances')}
                className="text-xs font-semibold text-[#0B1F3A] hover:text-[#B59024] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{lang === 'hi' ? 'सभी देखें' : 'Ledger'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {projectPendingList.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                {lang === 'hi' ? 'सभी प्रोजेक्ट्स का भुगतान पूरा है!' : 'All project contracts are fully settled!'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {projectPendingList.map(({ project, paid, pending, customerName }) => {
                  const pct = Math.min(100, Math.round((paid / Math.max(1, project.contractAmount)) * 100));
                  return (
                    <div key={project.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                            {project.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {customerName} · {pct}% paid
                          </p>
                        </div>
                        <span className="text-sm font-bold font-mono tabular-nums text-amber-700 shrink-0">
                          {formatINR(pending)}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#D4AF37] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Alerts footer inside card */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="text-[#0B1F3A] font-semibold hover:underline cursor-pointer"
            >
              {stats.newEnquiries} {lang === 'hi' ? 'नई ग्राहक पूछताछ' : 'New Customer Enquiries'}
            </button>
            {stats.lowStockMaterials.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('materials')}
                className="inline-flex items-center gap-1 text-amber-700 font-semibold hover:underline cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {stats.lowStockMaterials.length}{' '}
                  {lang === 'hi' ? 'मटेरियल कम स्टॉक में' : 'Low Stock Alerts'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Active Projects Progress Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            {lang === 'hi' ? 'प्रमुख प्रोजेक्ट्स की स्थिति' : 'Project Execution Snapshot'}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-xs font-semibold text-[#0B1F3A] hover:text-[#B59024] cursor-pointer"
          >
            {lang === 'hi' ? 'प्रोजेक्ट मैनेज करें →' : 'Manage Projects →'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">{t.common.project}</th>
                <th className="py-3 px-4 font-semibold hidden sm:table-cell">{t.common.customer}</th>
                <th className="py-3 px-4 font-semibold">{t.common.status}</th>
                <th className="py-3 px-4 font-semibold text-right">{lang === 'hi' ? 'प्रगति' : 'Progress'}</th>
                <th className="py-3 px-4 font-semibold text-right">{lang === 'hi' ? 'अनुबंध राशि' : 'Contract'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.projects.slice(0, 5).map((proj) => {
                const cust = state.customers.find((c) => c.id === proj.customerId);
                return (
                  <tr
                    key={proj.id}
                    onClick={() => onNavigate('projects')}
                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0B1F3A]">{proj.name}</p>
                      <p className="text-xs text-slate-500">{proj.type}</p>
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell text-slate-600">
                      {cust?.name || '-'}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium">
                      <span
                        className={
                          proj.status === 'Completed'
                            ? 'text-emerald-700'
                            : proj.status === 'In Progress'
                            ? 'text-[#0B1F3A]'
                            : proj.status === 'On Hold'
                            ? 'text-amber-700'
                            : 'text-slate-600'
                        }
                      >
                        {lang === 'hi' ? STATUS_HI[proj.status] : proj.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-[#0B1F3A]">
                      {proj.progressPercent}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0B1F3A]">
                      {formatINR(proj.contractAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
