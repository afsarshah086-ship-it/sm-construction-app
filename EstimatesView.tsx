import React, { useMemo, useState } from 'react';
import {
  Calculator,
  FileDown,
  MessageCircle,
  Plus,
  Save,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  AppState,
  Estimate,
  EstimateMaterialItem,
  Language,
  PROJECT_TYPES,
  ProjectType,
} from '../types';
import { formatINR, PROJECT_TYPE_HI, TRANSLATIONS } from '../i18n';
import { generateQuotationPDF } from '../utils/pdfGenerator';
import { getQuotationWhatsAppUrl } from '../utils/whatsapp';

interface EstimatesViewProps {
  state: AppState;
  lang: Language;
  onSaveEstimate: (payload: Omit<Estimate, 'id' | 'quoteNumber' | 'createdAt'>) => Estimate;
  onDeleteEstimate: (id: string) => void;
}

const DEFAULT_MATERIALS: EstimateMaterialItem[] = [
  { id: 'm1', name: 'Cement (OPC/PPC 50kg)', unit: 'Bags', quantity: 400, rate: 395 },
  { id: 'm2', name: 'TMT Steel Bar (Fe 550D)', unit: 'Kg', quantity: 3500, rate: 68 },
  { id: 'm3', name: 'River Sand (Banas)', unit: 'Cu.Ft', quantity: 1800, rate: 55 },
  { id: 'm4', name: 'First Class Red Bricks', unit: 'Nos', quantity: 20000, rate: 7.5 },
  { id: 'm5', name: 'Aggregate / Gitti (20mm)', unit: 'Cu.Ft', quantity: 1350, rate: 42 },
];

export const EstimatesView: React.FC<EstimatesViewProps> = ({
  state,
  lang,
  onSaveEstimate,
  onDeleteEstimate,
}) => {
  const t = TRANSLATIONS[lang];

  const [customerName, setCustomerName] = useState(state.customers[0]?.name || '');
  const [customerPhone, setCustomerPhone] = useState(state.customers[0]?.phone || '');
  const [siteAddress, setSiteAddress] = useState(state.customers[0]?.address || '');
  const [projectType, setProjectType] = useState<ProjectType>('Complete house construction');
  const [calculationMode, setCalculationMode] = useState<'sqft' | 'rft' | 'detailed'>('sqft');

  const [areaSqFt, setAreaSqFt] = useState(1200);
  const [ratePerSqFt, setRatePerSqFt] = useState(1600);
  const [runningFeet, setRunningFeet] = useState(120);
  const [ratePerRft, setRatePerRft] = useState(1450);

  const [materials, setMaterials] = useState<EstimateMaterialItem[]>(DEFAULT_MATERIALS);
  const [labourCost, setLabourCost] = useState(320000);
  const [otherCharges, setOtherCharges] = useState(45000);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState(
    'Includes RCC structure, masonry, plastering, and electrical/plumbing rough-in.'
  );

  // Auto-calculate thumb-rule construction quantities based on Sq.Ft
  const applySqFtThumbRules = () => {
    const area = Math.max(100, areaSqFt);
    setMaterials([
      { id: 'm1', name: 'Cement (OPC/PPC 50kg)', unit: 'Bags', quantity: Math.round(area * 0.4), rate: 395 },
      { id: 'm2', name: 'TMT Steel Bar (Fe 550D)', unit: 'Kg', quantity: Math.round(area * 3.5), rate: 68 },
      { id: 'm3', name: 'River Sand (Banas)', unit: 'Cu.Ft', quantity: Math.round(area * 1.8), rate: 55 },
      { id: 'm4', name: 'First Class Red Bricks', unit: 'Nos', quantity: Math.round(area * 18), rate: 7.5 },
      { id: 'm5', name: 'Aggregate / Gitti (20mm)', unit: 'Cu.Ft', quantity: Math.round(area * 1.3), rate: 42 },
    ]);
    setLabourCost(Math.round(area * 310));
    setOtherCharges(Math.round(area * 45));
  };

  const materialSubtotal = useMemo(
    () => materials.reduce((sum, m) => sum + Math.round(m.quantity * m.rate), 0),
    [materials]
  );

  const packageSubtotal =
    calculationMode === 'sqft'
      ? Math.round(areaSqFt * ratePerSqFt)
      : calculationMode === 'rft'
      ? Math.round(runningFeet * ratePerRft)
      : 0;

  const totalAmount = useMemo(() => {
    if (calculationMode === 'detailed') {
      return Math.max(0, materialSubtotal + labourCost + otherCharges - discount);
    }
    // For Sq.Ft or RFT package mode, total is package rate + optional extras - discount
    return Math.max(0, packageSubtotal + otherCharges - discount);
  }, [calculationMode, materialSubtotal, labourCost, otherCharges, discount, packageSubtotal]);

  const updateMaterialRow = (
    id: string,
    field: 'name' | 'unit' | 'quantity' | 'rate',
    val: string
  ) => {
    setMaterials((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              [field]: field === 'quantity' || field === 'rate' ? Number(val) || 0 : val,
            }
          : m
      )
    );
  };

  const addMaterialRow = () => {
    setMaterials((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, name: 'Tiles / Finishing Material', unit: 'Sq.Ft', quantity: 100, rate: 65 },
    ]);
  };

  const removeMaterialRow = (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  const buildCurrentEstimatePayload = (): Omit<Estimate, 'id' | 'quoteNumber' | 'createdAt'> => ({
    customerName: customerName.trim() || 'Walk-in Client',
    customerPhone: customerPhone.trim(),
    siteAddress: siteAddress.trim(),
    projectType,
    calculationMode,
    areaSqFt: calculationMode === 'sqft' ? areaSqFt : 0,
    ratePerSqFt: calculationMode === 'sqft' ? ratePerSqFt : 0,
    runningFeet: calculationMode === 'rft' ? runningFeet : 0,
    ratePerRft: calculationMode === 'rft' ? ratePerRft : 0,
    labourCost: calculationMode === 'detailed' ? labourCost : 0,
    materials: calculationMode === 'detailed' ? materials : [],
    otherCharges,
    discount,
    totalAmount,
    notes,
  });

  const handleSaveQuotation = () => {
    onSaveEstimate(buildCurrentEstimatePayload());
  };

  const handleDownloadPreviewPdf = () => {
    const previewEst: Estimate = {
      ...buildCurrentEstimatePayload(),
      id: 'preview',
      quoteNumber: `SM-Q-${new Date().getFullYear()}-DRAFT`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    generateQuotationPDF(previewEst, state.settings);
  };

  const previewWhatsAppUrl = getQuotationWhatsAppUrl(
    {
      ...buildCurrentEstimatePayload(),
      id: 'preview',
      quoteNumber: `SM-Q-${new Date().getFullYear()}-NEW`,
      createdAt: new Date().toISOString().split('T')[0],
    },
    state.settings.companyName
  );

  const selectExistingCustomer = (custId: string) => {
    const c = state.customers.find((item) => item.id === custId);
    if (!c) return;
    setCustomerName(c.name);
    setCustomerPhone(c.phone);
    setSiteAddress(c.address);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{t.nav.estimates}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === 'hi'
              ? 'वर्ग फुट (Sq.Ft), रनिंग फुट (RFT) और मटेरियल + लेबर कोटेशन PDF व WhatsApp पर भेजें'
              : 'Calculate Sq.Ft, Running Feet (RFT), and itemized Material + Labour estimates with PDF & WhatsApp sharing.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calculator Builder */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
          {/* Calculation Mode Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setCalculationMode('sqft')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                calculationMode === 'sqft'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {lang === 'hi' ? 'वर्ग फुट (Sq.Ft)' : 'By Square Feet (Sq.Ft)'}
            </button>
            <button
              type="button"
              onClick={() => setCalculationMode('rft')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                calculationMode === 'rft'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {lang === 'hi' ? 'रनिंग फुट (RFT)' : 'By Running Feet (RFT)'}
            </button>
            <button
              type="button"
              onClick={() => setCalculationMode('detailed')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                calculationMode === 'detailed'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {lang === 'hi' ? 'मटेरियल + लेबर BOQ' : 'Material & Labour BOQ'}
            </button>
          </div>

          {/* Client & Scope Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quick Select Existing Client
              </label>
              <select
                onChange={(e) => selectExistingCustomer(e.target.value)}
                defaultValue=""
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0B1F3A] focus:outline-none"
              >
                <option value="" disabled>
                  Choose saved customer...
                </option>
                {state.customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Work Scope / Project Type
              </label>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as ProjectType)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0B1F3A] focus:outline-none"
              >
                {PROJECT_TYPES.map((pt) => (
                  <option key={pt} value={pt}>
                    {lang === 'hi' ? PROJECT_TYPE_HI[pt] : pt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client Name *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#0B1F3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client Mobile (for WhatsApp)
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Site Address
              </label>
              <input
                type="text"
                value={siteAddress}
                onChange={(e) => setSiteAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#0B1F3A] focus:outline-none"
              />
            </div>
          </div>

          {/* Mode-Specific Inputs */}
          {calculationMode === 'sqft' && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Built-up Area (Sq.Ft)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={areaSqFt}
                    onChange={(e) => setAreaSqFt(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rate per Sq.Ft (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={ratePerSqFt}
                    onChange={(e) => setRatePerSqFt(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600">
                  Base Area Value:{' '}
                  <strong className="font-mono text-[#0B1F3A] tabular-nums">
                    {formatINR(areaSqFt * ratePerSqFt)}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    applySqFtThumbRules();
                    setCalculationMode('detailed');
                  }}
                  className="inline-flex items-center gap-1.5 text-[#0B1F3A] font-semibold hover:text-[#B59024] cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Break down into Cement/Steel/Sand/Labour BOQ →</span>
                </button>
              </div>
            </div>
          )}

          {calculationMode === 'rft' && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Running Feet Length (RFT)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={runningFeet}
                    onChange={(e) => setRunningFeet(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rate per Running Foot (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={ratePerRft}
                    onChange={(e) => setRatePerRft(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600">
                Running Feet Subtotal:{' '}
                <strong className="font-mono text-[#0B1F3A] tabular-nums">
                  {formatINR(runningFeet * ratePerRft)}
                </strong>{' '}
                (Ideal for boundary walls, balcony railings, staircases, chhajja)
              </p>
            </div>
          )}

          {calculationMode === 'detailed' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0B1F3A]">
                  Cement, Steel, Sand, Bricks & Materials
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={applySqFtThumbRules}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-200 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Auto-fill for {areaSqFt} Sq.Ft</span>
                  </button>
                  <button
                    type="button"
                    onClick={addMaterialRow}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F3A] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#132F56] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {materials.map((m) => (
                  <div
                    key={m.id}
                    className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200"
                  >
                    <input
                      type="text"
                      value={m.name}
                      onChange={(e) => updateMaterialRow(m.id, 'name', e.target.value)}
                      className="col-span-12 sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      placeholder="Material name"
                    />
                    <input
                      type="number"
                      min={0}
                      value={m.quantity}
                      onChange={(e) => updateMaterialRow(m.id, 'quantity', e.target.value)}
                      className="col-span-4 sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                      placeholder="Qty"
                    />
                    <input
                      type="text"
                      value={m.unit}
                      onChange={(e) => updateMaterialRow(m.id, 'unit', e.target.value)}
                      className="col-span-3 sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      placeholder="Unit"
                    />
                    <input
                      type="number"
                      min={0}
                      value={m.rate}
                      onChange={(e) => updateMaterialRow(m.id, 'rate', e.target.value)}
                      className="col-span-4 sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                      placeholder="Rate"
                    />
                    <div className="col-span-1 sm:col-span-2 flex items-center justify-end gap-1">
                      <span className="hidden sm:inline text-xs font-mono font-semibold text-[#0B1F3A] tabular-nums">
                        {formatINR(m.quantity * m.rate)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeMaterialRow(m.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Labour & Contractor Charges (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={labourCost}
                  onChange={(e) => setLabourCost(Number(e.target.value) || 0)}
                  className="w-full sm:w-64 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Extra Charges, Discount, Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Supervision / Shuttering / Misc Charges (₹)
              </label>
              <input
                type="number"
                min={0}
                value={otherCharges}
                onChange={(e) => setOtherCharges(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Discount (₹)
              </label>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quotation Terms / Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0B1F3A] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Live Quotation Summary & Actions */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#E5C158]">
                {lang === 'hi' ? 'अनुमानित कोटेशन' : 'QUOTATION SUMMARY'}
              </span>
              <Calculator className="w-4 h-4 text-[#E5C158]" />
            </div>

            <div className="space-y-2.5 text-xs text-slate-300 border-y border-white/10 py-4">
              {calculationMode === 'detailed' ? (
                <>
                  <div className="flex justify-between">
                    <span>Materials Subtotal</span>
                    <span className="font-mono text-white tabular-nums">{formatINR(materialSubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Labour Cost</span>
                    <span className="font-mono text-white tabular-nums">{formatINR(labourCost)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between">
                  <span>
                    {calculationMode === 'sqft'
                      ? `${areaSqFt} Sq.Ft × ${formatINR(ratePerSqFt)}`
                      : `${runningFeet} RFT × ${formatINR(ratePerRft)}`}
                  </span>
                  <span className="font-mono text-white tabular-nums">{formatINR(packageSubtotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Other Charges</span>
                <span className="font-mono text-white tabular-nums">{formatINR(otherCharges)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-300">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">- {formatINR(discount)}</span>
                </div>
              )}
            </div>

            <div>
              <p className="text-xs text-slate-300">{lang === 'hi' ? 'कुल अनुमानित राशि' : 'Total Estimated Quote'}</p>
              <p className="text-3xl font-extrabold font-mono text-[#E5C158] tabular-nums mt-1">
                {formatINR(totalAmount)}
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleSaveQuotation}
                className="w-full rounded-xl bg-[#D4AF37] py-3 text-sm font-bold text-[#0B1F3A] hover:bg-[#E5C158] flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{lang === 'hi' ? 'कोटेशन सेव करें' : 'Save Quotation Record'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPreviewPdf}
                  className="rounded-xl bg-white/10 hover:bg-white/20 py-2.5 text-xs font-semibold text-white flex items-center justify-center gap-1.5 min-h-[44px] cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-[#E5C158]" />
                  <span>PDF Quote</span>
                </button>
                <a
                  href={previewWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-xs font-semibold text-white flex items-center justify-center gap-1.5 min-h-[44px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Saved Quotations */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A] mb-3">
              {lang === 'hi' ? 'सेव किए गए कोटेशन' : 'Saved Quotations'} ({state.estimates.length})
            </h3>
            {state.estimates.length === 0 ? (
              <p className="text-xs text-slate-500">No saved quotations yet.</p>
            ) : (
              <div className="space-y-3">
                {state.estimates.map((est) => (
                  <div
                    key={est.id}
                    className="border border-slate-200 rounded-xl p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-mono text-slate-500">{est.quoteNumber}</p>
                        <p className="text-sm font-bold text-[#0B1F3A]">{est.customerName}</p>
                        <p className="text-xs text-slate-500">{est.projectType}</p>
                      </div>
                      <span className="font-mono font-bold text-sm text-[#0B1F3A] tabular-nums">
                        {formatINR(est.totalAmount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => generateQuotationPDF(est, state.settings)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] hover:text-[#B59024] cursor-pointer"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                        <a
                          href={getQuotationWhatsAppUrl(est, state.settings.companyName)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteEstimate(est.id)}
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Delete quote"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
