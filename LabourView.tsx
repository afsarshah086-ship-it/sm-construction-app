import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  IndianRupee,
  Phone,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AppState,
  AttendanceStatus,
  LabourPayment,
  LabourWorker,
  Language,
} from '../types';
import { formatINR, TRANSLATIONS } from '../i18n';

interface LabourViewProps {
  state: AppState;
  lang: Language;
  onAddWorker: (payload: Omit<LabourWorker, 'id'>) => void;
  onDeleteWorker: (id: string) => void;
  onMarkAttendance: (
    date: string,
    workerId: string,
    status: AttendanceStatus,
    projectId?: string
  ) => void;
  onAddLabourPayment: (payload: Omit<LabourPayment, 'id'>, alsoRecordExpense?: boolean) => void;
}

const ROLES: LabourWorker['role'][] = [
  'Mason (Rajmistri)',
  'Helper (Majdoor)',
  'Steel Fixer',
  'Carpenter',
  'Painter',
  'Electrician',
  'Plumber',
  'Contractor',
];

export const LabourView: React.FC<LabourViewProps> = ({
  state,
  lang,
  onAddWorker,
  onDeleteWorker,
  onMarkAttendance,
  onAddLabourPayment,
}) => {
  const t = TRANSLATIONS[lang];
  const [subTab, setSubTab] = useState<'attendance' | 'directory' | 'payments'>('attendance');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [workerModalOpen, setWorkerModalOpen] = useState(false);
  const [payModalWorker, setPayModalWorker] = useState<LabourWorker | null>(null);

  // Add Worker fields
  const [wName, setWName] = useState('');
  const [wRole, setWRole] = useState<LabourWorker['role']>('Mason (Rajmistri)');
  const [wPhone, setWPhone] = useState('');
  const [wWage, setWWage] = useState('850');
  const [wProjectId, setWProjectId] = useState(state.projects[0]?.id || '');

  // Wage Payout fields
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<'Cash' | 'UPI' | 'Bank Transfer'>('Cash');
  const [payNotes, setPayNotes] = useState('');

  const workerLedger = useMemo(() => {
    return state.workers.map((w) => {
      const earned = state.attendance
        .filter((a) => a.workerId === w.id)
        .reduce((s, a) => s + a.wageEarned, 0);
      const paid = state.labourPayments
        .filter((p) => p.workerId === w.id)
        .reduce((s, p) => s + p.amount, 0);
      const daysPresent = state.attendance.filter(
        (a) => a.workerId === w.id && a.status === 'Present'
      ).length;
      const halfDays = state.attendance.filter(
        (a) => a.workerId === w.id && a.status === 'Half-Day'
      ).length;
      return {
        worker: w,
        earned,
        paid,
        pending: Math.max(0, earned - paid),
        daysEquivalent: daysPresent + halfDays * 0.5,
      };
    });
  }, [state.workers, state.attendance, state.labourPayments]);

  const totalPendingWages = workerLedger.reduce((s, w) => s + w.pending, 0);
  const todayPayroll = state.attendance
    .filter((a) => a.date === attendanceDate)
    .reduce((s, a) => s + a.wageEarned, 0);

  const handleCreateWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wName.trim()) return;
    onAddWorker({
      name: wName.trim(),
      role: wRole,
      phone: wPhone.trim(),
      dailyWage: Number(wWage) || 500,
      assignedProjectId: wProjectId || undefined,
      joinedDate: new Date().toISOString().split('T')[0],
      active: true,
    });
    setWName('');
    setWPhone('');
    setWorkerModalOpen(false);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModalWorker) return;
    const amt = Number(payAmount);
    if (!amt || amt <= 0) return;
    onAddLabourPayment(
      {
        workerId: payModalWorker.id,
        projectId: payModalWorker.assignedProjectId,
        date: new Date().toISOString().split('T')[0],
        amount: amt,
        mode: payMode,
        notes: payNotes.trim() || 'Wage payment',
      },
      true
    );
    setPayModalWorker(null);
    setPayAmount('');
    setPayNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{t.nav.labour}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === 'hi'
              ? 'दैनिक हाज़िरी, प्रतिदिन मज़दूरी, ठेकेदार विवरण और बकाया मज़दूरी हिसाब'
              : 'Mark daily site attendance, track daily wages, and settle pending worker payouts.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setWorkerModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132F56] min-h-[44px] cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#E5C158]" />
          <span>{lang === 'hi' ? 'मज़दूर / ठेकेदार जोड़ें' : 'Add Worker / Contractor'}</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Active Workforce</p>
          <p className="text-2xl font-bold font-mono text-[#0B1F3A] mt-1 tabular-nums">
            {state.workers.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Payroll ({attendanceDate})</p>
          <p className="text-2xl font-bold font-mono text-[#0B1F3A] mt-1 tabular-nums">
            {formatINR(todayPayroll)}
          </p>
        </div>
        <div className="bg-[#0B1F3A] text-white rounded-xl p-4">
          <p className="text-xs text-slate-300">
            {lang === 'hi' ? 'कुल बकाया मज़दूरी' : 'Total Pending Wages'}
          </p>
          <p className="text-2xl font-bold font-mono text-[#E5C158] mt-1 tabular-nums">
            {formatINR(totalPendingWages)}
          </p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setSubTab('attendance')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            subTab === 'attendance' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600'
          }`}
        >
          {lang === 'hi' ? 'दैनिक हाज़िरी' : 'Daily Attendance'}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('directory')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            subTab === 'directory' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600'
          }`}
        >
          {lang === 'hi' ? 'मज़दूरी और बकाया' : 'Wages & Pending'}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('payments')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            subTab === 'payments' ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600'
          }`}
        >
          {lang === 'hi' ? 'भुगतान इतिहास' : 'Payment History'}
        </button>
      </div>

      {subTab === 'attendance' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-[#0B1F3A]">Attendance Date:</label>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-mono"
              />
            </div>
            <span className="text-xs text-slate-500">
              Tap P (Full), H (Half), or A (Absent)
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {state.workers.map((w) => {
              const record = state.attendance.find(
                (a) => a.date === attendanceDate && a.workerId === w.id
              );
              const proj = state.projects.find((p) => p.id === w.assignedProjectId);

              return (
                <div
                  key={w.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-[#0B1F3A]">{w.name}</p>
                    <p className="text-xs text-slate-500">
                      {w.role} · {formatINR(w.dailyWage)}/day · {proj?.name || 'Unassigned'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {(['Present', 'Half-Day', 'Absent'] as AttendanceStatus[]).map((st) => {
                      const active = record?.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            onMarkAttendance(attendanceDate, w.id, st, w.assignedProjectId)
                          }
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold min-h-[42px] transition-colors cursor-pointer ${
                            active
                              ? st === 'Present'
                                ? 'bg-emerald-600 text-white'
                                : st === 'Half-Day'
                                ? 'bg-amber-500 text-white'
                                : 'bg-rose-600 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {st === 'Present' && <Check className="w-3.5 h-3.5 inline mr-1" />}
                          {st === 'Half-Day' && <Clock className="w-3.5 h-3.5 inline mr-1" />}
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'directory' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {workerLedger.map(({ worker, earned, paid, pending, daysEquivalent }) => (
            <div
              key={worker.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#0B1F3A]">
                      {worker.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {worker.role} · {formatINR(worker.dailyWage)}/day
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteWorker(worker.id)}
                    className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    title="Remove worker"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <p className="text-slate-400">Earned ({daysEquivalent}d)</p>
                    <p className="font-mono font-bold text-[#0B1F3A] tabular-nums">
                      {formatINR(earned)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Paid</p>
                    <p className="font-mono font-bold text-emerald-700 tabular-nums">
                      {formatINR(paid)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400">Pending</p>
                    <p className="font-mono font-bold text-amber-700 tabular-nums">
                      {formatINR(pending)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                {worker.phone && (
                  <a
                    href={`tel:${worker.phone}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 min-h-[40px]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPayModalWorker(worker);
                    setPayAmount(String(pending > 0 ? pending : worker.dailyWage));
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3A] py-2 text-xs font-semibold text-white hover:bg-[#132F56] min-h-[40px] cursor-pointer"
                >
                  <IndianRupee className="w-3.5 h-3.5 text-[#E5C158]" />
                  <span>{lang === 'hi' ? 'मज़दूरी भुगतान' : 'Pay Wage'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'payments' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Worker</th>
                  <th className="py-3 px-4 font-semibold">Mode</th>
                  <th className="py-3 px-4 font-semibold">Notes</th>
                  <th className="py-3 px-4 font-semibold text-right">Amount Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.labourPayments.map((lp) => {
                  const w = state.workers.find((item) => item.id === lp.workerId);
                  return (
                    <tr key={lp.id}>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">{lp.date}</td>
                      <td className="py-3 px-4 font-bold text-[#0B1F3A]">{w?.name || 'Worker'}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{lp.mode}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{lp.notes}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700 tabular-nums">
                        {formatINR(lp.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Worker Modal */}
      {workerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Add Worker / Contractor</h3>
              <button
                type="button"
                onClick={() => setWorkerModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateWorker} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={wName}
                  onChange={(e) => setWName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                  <select
                    value={wRole}
                    onChange={(e) => setWRole(e.target.value as LabourWorker['role'])}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Daily Wage (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={wWage}
                    onChange={(e) => setWWage(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={wPhone}
                    onChange={(e) => setWPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assigned Site
                  </label>
                  <select
                    value={wProjectId}
                    onChange={(e) => setWProjectId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">Unassigned</option>
                    {state.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWorkerModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0B1F3A] text-xs font-semibold text-white hover:bg-[#132F56] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#E5C158]" />
                  <span>{t.common.save}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Wage Modal */}
      {payModalWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Pay {payModalWorker.name}</h3>
              <button
                type="button"
                onClick={() => setPayModalWorker(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePaySubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Mode
                </label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value as 'Cash' | 'UPI' | 'Bank Transfer')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="Weekly settlement / Kharchi"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0B1F3A] py-2.5 text-sm font-bold text-white hover:bg-[#132F56] cursor-pointer"
              >
                Confirm Payout (Auto-logs Expense)
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
