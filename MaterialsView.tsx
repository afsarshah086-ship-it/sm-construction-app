import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  PackagePlus,
  Phone,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AppState, Language, MaterialEntry, MaterialItem } from '../types';
import { formatINR, TRANSLATIONS } from '../i18n';

interface MaterialsViewProps {
  state: AppState;
  lang: Language;
  onAddMaterial: (payload: Omit<MaterialItem, 'id' | 'lastUpdated'>) => void;
  onDeleteMaterial: (id: string) => void;
  onRecordEntry: (payload: Omit<MaterialEntry, 'id' | 'totalCost'>, alsoRecordExpense?: boolean) => void;
}

export const MaterialsView: React.FC<MaterialsViewProps> = ({
  state,
  lang,
  onAddMaterial,
  onDeleteMaterial,
  onRecordEntry,
}) => {
  const t = TRANSLATIONS[lang];
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [entryModal, setEntryModal] = useState<{
    material: MaterialItem;
    type: 'purchase' | 'usage';
  } | null>(null);

  // New material fields
  const [mName, setMName] = useState('');
  const [mUnit, setMUnit] = useState('Bags');
  const [mStock, setMStock] = useState('50');
  const [mAlert, setMAlert] = useState('25');
  const [mRate, setMRate] = useState('400');
  const [mSupplier, setMSupplier] = useState('');
  const [mPhone, setMPhone] = useState('');

  // Purchase / Usage entry fields
  const [eQty, setEQty] = useState('');
  const [eRate, setERate] = useState('');
  const [eProjectId, setEProjectId] = useState(state.projects[0]?.id || '');
  const [eSupplier, setESupplier] = useState('');
  const [eNotes, setENotes] = useState('');

  const totalInventoryValue = state.materials.reduce(
    (sum, m) => sum + Math.round(m.stockQty * m.unitRate),
    0
  );

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim()) return;
    onAddMaterial({
      name: mName.trim(),
      unit: mUnit.trim() || 'Units',
      stockQty: Number(mStock) || 0,
      minAlertQty: Number(mAlert) || 10,
      unitRate: Number(mRate) || 0,
      supplierName: mSupplier.trim() || 'Local Supplier',
      supplierPhone: mPhone.trim(),
    });
    setMName('');
    setAddModalOpen(false);
  };

  const openEntry = (material: MaterialItem, type: 'purchase' | 'usage') => {
    setEntryModal({ material, type });
    setEQty('');
    setERate(String(material.unitRate));
    setESupplier(material.supplierName);
    setEProjectId(state.projects[0]?.id || '');
    setENotes('');
  };

  const handleEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryModal) return;
    const qty = Number(eQty);
    if (!qty || qty <= 0) return;

    onRecordEntry(
      {
        materialId: entryModal.material.id,
        entryType: entryModal.type,
        quantity: qty,
        unitRate: Number(eRate) || entryModal.material.unitRate,
        projectId: entryModal.type === 'usage' ? eProjectId || undefined : undefined,
        supplierName: entryModal.type === 'purchase' ? eSupplier.trim() : undefined,
        date: new Date().toISOString().split('T')[0],
        notes: eNotes.trim() || (entryModal.type === 'purchase' ? 'Stock purchased' : 'Issued to site'),
      },
      true
    );
    setEntryModal(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{t.nav.materials}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === 'hi'
              ? 'सीमेंट, सरिया, रेत, ईंट स्टॉक, सप्लायर विवरण और प्रोजेक्ट अनुसार खपत'
              : 'Monitor material stock levels, supplier rates, purchase bills, and per-project usage.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132F56] min-h-[44px] cursor-pointer"
        >
          <PackagePlus className="w-4 h-4 text-[#E5C158]" />
          <span>{lang === 'hi' ? 'नया मटेरियल जोड़ें' : 'Add Material'}</span>
        </button>
      </div>

      {/* Inventory Valuation Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Tracked Materials</p>
          <p className="text-2xl font-bold font-mono text-[#0B1F3A] mt-1 tabular-nums">
            {state.materials.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Low Stock Alerts</p>
          <p className="text-2xl font-bold font-mono text-amber-700 mt-1 tabular-nums">
            {state.materials.filter((m) => m.stockQty <= m.minAlertQty).length}
          </p>
        </div>
        <div className="bg-[#0B1F3A] text-white rounded-xl p-4">
          <p className="text-xs text-slate-300">Current Stock Value</p>
          <p className="text-2xl font-bold font-mono text-[#E5C158] mt-1 tabular-nums">
            {formatINR(totalInventoryValue)}
          </p>
        </div>
      </div>

      {/* Material Stock Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.materials.map((m) => {
          const isLow = m.stockQty <= m.minAlertQty;
          return (
            <div
              key={m.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#0B1F3A]">{m.name}</h3>
                    <p className="text-xs text-slate-500">
                      Rate: <span className="font-mono">{formatINR(m.unitRate)}/{m.unit}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMaterial(m.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-2xl font-extrabold font-mono text-[#0B1F3A] tabular-nums">
                      {m.stockQty.toLocaleString('en-IN')}
                    </span>{' '}
                    <span className="text-xs font-semibold text-slate-500">{m.unit}</span>
                  </div>
                  {isLow && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Low Stock</span>
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-500 flex items-center justify-between">
                  <span className="truncate">{m.supplierName}</span>
                  {m.supplierPhone && (
                    <a
                      href={`tel:${m.supplierPhone}`}
                      className="inline-flex items-center gap-1 text-[#0B1F3A] font-semibold hover:underline shrink-0"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEntry(m, 'purchase')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 min-h-[40px] cursor-pointer"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'खरीदें (+)' : 'Purchase (+)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEntry(m, 'usage')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 border border-slate-200 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-slate-200 min-h-[40px] cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'साइट पर भेजें' : 'Use on Site'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Purchase & Project Usage Log */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display font-bold text-base text-[#0B1F3A]">
            {lang === 'hi' ? 'खरीद एवं प्रोजेक्ट उपयोग इतिहास' : 'Material Purchase & Project Usage Log'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Material</th>
                <th className="py-3 px-4 font-semibold">Project / Supplier</th>
                <th className="py-3 px-4 font-semibold text-right">Qty</th>
                <th className="py-3 px-4 font-semibold text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.materialEntries.map((me) => {
                const mat = state.materials.find((m) => m.id === me.materialId);
                const proj = state.projects.find((p) => p.id === me.projectId);
                return (
                  <tr key={me.id}>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">{me.date}</td>
                    <td className="py-3 px-4 text-xs font-bold">
                      <span
                        className={
                          me.entryType === 'purchase' ? 'text-emerald-700' : 'text-[#0B1F3A]'
                        }
                      >
                        {me.entryType === 'purchase' ? 'Purchase (+)' : 'Site Usage (-)'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0B1F3A]">{mat?.name || 'Item'}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {me.entryType === 'usage' ? proj?.name || 'Site' : me.supplierName || 'Supplier'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {me.quantity} {mat?.unit}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#0B1F3A] tabular-nums">
                      {formatINR(me.totalCost)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Material Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Add Construction Material</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddMaterial} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Material Name *
                </label>
                <input
                  type="text"
                  required
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                  placeholder="e.g. ACC Cement 50kg"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unit *</label>
                  <input
                    type="text"
                    required
                    value={mUnit}
                    onChange={(e) => setMUnit(e.target.value)}
                    placeholder="Bags / Kg / Cu.Ft / Nos"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rate per Unit (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={mRate}
                    onChange={(e) => setMRate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Opening Stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={mStock}
                    onChange={(e) => setMStock(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Low Stock Alert At
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={mAlert}
                    onChange={(e) => setMAlert(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Supplier Name
                  </label>
                  <input
                    type="text"
                    value={mSupplier}
                    onChange={(e) => setMSupplier(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Supplier Phone
                  </label>
                  <input
                    type="tel"
                    value={mPhone}
                    onChange={(e) => setMPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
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

      {/* Purchase or Usage Entry Modal */}
      {entryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">
                {entryModal.type === 'purchase' ? 'Purchase Stock: ' : 'Issue to Project: '}
                {entryModal.material.name}
              </h3>
              <button
                type="button"
                onClick={() => setEntryModal(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEntrySubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Quantity ({entryModal.material.unit}) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={entryModal.type === 'usage' ? entryModal.material.stockQty : undefined}
                    value={eQty}
                    onChange={(e) => setEQty(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rate (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={eRate}
                    onChange={(e) => setERate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              {entryModal.type === 'usage' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Project *
                  </label>
                  <select
                    value={eProjectId}
                    onChange={(e) => setEProjectId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {state.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Supplier Name
                  </label>
                  <input
                    type="text"
                    value={eSupplier}
                    onChange={(e) => setESupplier(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                <input
                  type="text"
                  value={eNotes}
                  onChange={(e) => setENotes(e.target.value)}
                  placeholder="Challan number or site work details"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#0B1F3A] py-2.5 text-sm font-bold text-white hover:bg-[#132F56] cursor-pointer"
              >
                {entryModal.type === 'purchase'
                  ? 'Add Stock & Record Expense'
                  : 'Issue Stock to Project'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
