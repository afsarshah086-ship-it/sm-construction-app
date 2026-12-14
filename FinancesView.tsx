import React, { useMemo, useState } from 'react';
import {
  FileDown,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  AppState,
  FinancialTransaction,
  Language,
  TransactionCategory,
  TransactionType,
} from '../types';
import { formatINR, TRANSLATIONS } from '../i18n';
import { generateMonthlyReportPDF } from '../utils/pdfGenerator';

interface FinancesViewProps {
  state: AppState;
  lang: Language;
  onAddTransaction: (payload: Omit<FinancialTransaction, 'id' | 'createdAt'>) => void;
  onDeleteTransaction: (id: string) => void;
}

const INCOME_CATEGORIES: TransactionCategory[] = [
  'Advance Payment',
  'Milestone Payment',
  'Final Payment',
];

const EXPENSE_CATEGORIES: TransactionCategory[] = [
  'Daily Expense',
  'Labour Payment',
  'Material Purchase',
  'Equipment & Misc',
];

export const FinancesView: React.FC<FinancesViewProps> = ({
  state,
  lang,
  onAddTransaction,
  onDeleteTransaction,
}) => {
  const t = TRANSLATIONS[lang];
  const [subTab, setSubTab] = useState<'ledger' | 'project-pnl' | 'monthly'>('ledger');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [modalOpen, setModalOpen] = useState(false);

  // Transaction form
  const [txType, setTxType] = useState<TransactionType>('income');
  const [category, setCategory] = useState<TransactionCategory>('Advance Payment');
  const [projectId, setProjectId] = useState(state.projects[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque'>('UPI');
  const [description, setDescription] = useState('');

  const openModal = (initialType: TransactionType) => {
    setTxType(initialType);
    setCategory(initialType === 'income' ? 'Advance Payment' : 'Daily Expense');
    setProjectId(state.projects[0]?.id || '');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return;
    const proj = state.projects.find((p) => p.id === projectId);
    onAddTransaction({
      date,
      type: txType,
      category,
      projectId: projectId || undefined,
      customerId: proj?.customerId,
      amount: num,
      paymentMode,
      description: description.trim() || `${category}${proj ? ` — ${proj.name}` : ''}`,
    });
    setModalOpen(false);
  };

  const totals = useMemo(() => {
    const income = state.transactions
      .filter((tx) => tx.type === 'income')
      .reduce((s, tx) => s + tx.amount, 0);
    const expense = state.transactions
      .filter((tx) => tx.type === 'expense')
      .reduce((s, tx) => s + tx.amount, 0);
    const pending = state.projects.reduce((sum, p) => {
      const paid = state.transactions
        .filter((tx) => tx.type === 'income' && tx.projectId === p.id)
        .reduce((s, tx) => s + tx.amount, 0);
      return sum + Math.max(0, p.contractAmount - paid);
    }, 0);
    return { income, expense, net: income - expense, pending };
  }, [state.transactions, state.projects]);

  const filteredTx = useMemo(() => {
    return state.transactions
      .filter((tx) => (typeFilter === 'all' ? true : tx.type === typeFilter))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.transactions, typeFilter]);

  const projectPnlList = useMemo(() => {
    return state.projects.map((p) => {
      const inc = state.transactions
        .filter((tx) => tx.type === 'income' && tx.projectId === p.id)
        .reduce((s, tx) => s + tx.amount, 0);
      const exp = state.transactions
        .filter((tx) => tx.type === 'expense' && tx.projectId === p.id)
        .reduce((s, tx) => s + tx.amount, 0);
      const pending = Math.max(0, p.contractAmount - inc);
      const customer = state.customers.find((c) => c.id === p.customerId);
      return {
        project: p,
        customerName: customer?.name || '-',
        income: inc,
        expense: exp,
        pnl: inc - exp,
        pending,
      };
    });
  }, [state.projects, state.transactions, state.customers]);

  const monthlyTx = useMemo(() => {
    return state.transactions
      .filter((tx) => tx.date.startsWith(selectedMonth))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.transactions, selectedMonth]);

  const monthlyStats = useMemo(() => {
    const inc = monthlyTx.filter((tx) => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
    const exp = monthlyTx.filter((tx) => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);
    const byCategory: Record<string, number> = {};
    monthlyTx.forEach((tx) => {
      byCategory[tx.category] = (byCategory[tx.category] || 0) + tx.amount;
    });
    return { inc, exp, pnl: inc - exp, byCategory };
  }, [monthlyTx]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{t.nav.finances}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === 'hi'
              ? 'ग्राहक भुगतान, बकाया, दैनिक खर्च, प्रोजेक्ट लाभ-हानि और मासिक रिपोर्ट'
              : 'Record customer advances, pending receivables, daily site expenses, and monthly P&L statements.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openModal('income')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 min-h-[42px] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'hi' ? 'भुगतान दर्ज करें' : 'Record Payment'}</span>
          </button>
          <button
            type="button"
            onClick={() => openModal('expense')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#132F56] min-h-[42px] cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#E5C158]" />
            <span>{lang === 'hi' ? 'खर्च जोड़ें' : 'Add Expense'}</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">{t.kpi.totalIncome}</p>
          <p className="mt-1.5 text-xl font-bold font-mono tabular-nums text-emerald-700">
            {formatINR(totals.income)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">{t.kpi.totalExpenses}</p>
          <p className="mt-1.5 text-xl font-bold font-mono tabular-nums text-rose-700">
            {formatINR(totals.expense)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">{t.kpi.pendingPayments}</p>
          <p className="mt-1.5 text-xl font-bold font-mono tabular-nums text-amber-700">
            {formatINR(totals.pending)}
          </p>
        </div>
        <div className="bg-[#0B1F3A] text-white rounded-xl p-4">
          <p className="text-xs text-slate-300">{lang === 'hi' ? 'कुल शुद्ध लाभ' : 'Overall Net P&L'}</p>
          <p className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#E5C158]">
            {totals.net >= 0 ? '+' : ''}
            {formatINR(totals.net)}
          </p>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setSubTab('ledger')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            subTab === 'ledger' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600'
          }`}
        >
          {lang === 'hi' ? 'लेन-देन खाता' : 'Income & Expense Ledger'}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('project-pnl')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            subTab === 'project-pnl' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600'
          }`}
        >
          {lang === 'hi' ? 'प्रोजेक्ट लाभ / हानि' : 'Project-Wise P&L & Pending'}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('monthly')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            subTab === 'monthly' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600'
          }`}
        >
          {lang === 'hi' ? 'मासिक रिपोर्ट' : 'Monthly Financial Reports'}
        </button>
      </div>

      {subTab === 'ledger' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {(['all', 'income', 'expense'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTypeFilter(tf)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    typeFilter === tf
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">{filteredTx.length} entries</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">{t.common.date}</th>
                  <th className="py-3 px-4 font-semibold">Category & Description</th>
                  <th className="py-3 px-4 font-semibold hidden md:table-cell">Project</th>
                  <th className="py-3 px-4 font-semibold hidden sm:table-cell">Mode</th>
                  <th className="py-3 px-4 font-semibold text-right">{t.common.amount}</th>
                  <th className="py-3 px-4 font-semibold text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTx.map((tx) => {
                  const proj = state.projects.find((p) => p.id === tx.projectId);
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {tx.date}
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-xs font-bold text-[#0B1F3A]">{tx.category}</p>
                        <p className="text-xs text-slate-600 line-clamp-1">{tx.description}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 hidden md:table-cell">
                        {proj?.name || 'General'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 hidden sm:table-cell">
                        {tx.paymentMode}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                          tx.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {tx.type === 'income' ? (
                          <TrendingUp className="w-3.5 h-3.5 inline mr-1" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5 inline mr-1" />
                        )}
                        {tx.type === 'income' ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'project-pnl' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Project</th>
                  <th className="py-3 px-4 font-semibold text-right">Contract</th>
                  <th className="py-3 px-4 font-semibold text-right">Received</th>
                  <th className="py-3 px-4 font-semibold text-right">Pending Due</th>
                  <th className="py-3 px-4 font-semibold text-right">Expenses</th>
                  <th className="py-3 px-4 font-semibold text-right">Net P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projectPnlList.map((row) => (
                  <tr key={row.project.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-[#0B1F3A]">{row.project.name}</p>
                      <p className="text-xs text-slate-500">{row.customerName}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {formatINR(row.project.contractAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                      {formatINR(row.income)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-700 font-semibold">
                      {formatINR(row.pending)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-rose-700">
                      {formatINR(row.expense)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums font-bold ${
                        row.pnl >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {row.pnl >= 0 ? '+' : ''}
                      {formatINR(row.pnl)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'monthly' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-[#0B1F3A]">Select Month:</label>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                generateMonthlyReportPDF(
                  selectedMonth,
                  monthlyTx,
                  state.projects,
                  state.settings
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#132F56] cursor-pointer"
            >
              <FileDown className="w-4 h-4 text-[#E5C158]" />
              <span>{lang === 'hi' ? 'मासिक PDF रिपोर्ट डाउनलोड करें' : 'Download Monthly PDF Report'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
              <p className="text-xs text-slate-500">Monthly Income</p>
              <p className="text-xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
                {formatINR(monthlyStats.inc)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
              <p className="text-xs text-slate-500">Monthly Expenses</p>
              <p className="text-xl font-bold font-mono tabular-nums text-rose-700 mt-1">
                {formatINR(monthlyStats.exp)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 bg-[#0B1F3A] text-white">
              <p className="text-xs text-slate-300">Monthly Net P&L</p>
              <p className="text-xl font-bold font-mono tabular-nums text-[#E5C158] mt-1">
                {monthlyStats.pnl >= 0 ? '+' : ''}
                {formatINR(monthlyStats.pnl)}
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-500 mb-3">
              Category Breakdown ({selectedMonth})
            </h4>
            {Object.keys(monthlyStats.byCategory).length === 0 ? (
              <p className="text-sm text-slate-500">No transactions recorded in {selectedMonth}.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.entries(monthlyStats.byCategory).map(([cat, val]) => (
                  <div
                    key={cat}
                    className="border border-slate-200 rounded-xl p-3.5 flex items-center justify-between"
                  >
                    <span className="text-xs font-semibold text-[#0B1F3A]">{cat}</span>
                    <span className="font-mono font-bold text-sm tabular-nums text-slate-800">
                      {formatINR(val)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Transaction Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">
                {txType === 'income' ? 'Record Customer Payment' : 'Record Site Expense'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setTxType('income');
                    setCategory('Advance Payment');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    txType === 'income' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                  }`}
                >
                  Income / Payment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTxType('expense');
                    setCategory('Daily Expense');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    txType === 'expense' ? 'bg-[#0B1F3A] text-white' : 'text-slate-600'
                  }`}
                >
                  Expense / Payout
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {(txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">General Business</option>
                    {state.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) =>
                      setPaymentMode(e.target.value as 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque')
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Notes
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Second slab advance or cement unloading"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0B1F3A] text-xs font-semibold text-white hover:bg-[#132F56] cursor-pointer"
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
