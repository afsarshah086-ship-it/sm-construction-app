import React, { useState } from 'react';
import {
  Download,
  FileArchive,
  RotateCcw,
  Save,
  Shield,
  Upload,
  X,
} from 'lucide-react';
import { AppSettings, AppState, Language } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  lang: Language;
  state: AppState;
  onClose: () => void;
  onUpdateSettings: (updates: Partial<AppSettings>, newPasscode?: string) => Promise<void>;
  onResetSample: () => Promise<void>;
  onImportBackup: (json: string) => boolean;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  lang,
  state,
  onClose,
  onUpdateSettings,
  onResetSample,
  onImportBackup,
}) => {
  const [companyName, setCompanyName] = useState(state.settings.companyName);
  const [companyPhone, setCompanyPhone] = useState(state.settings.companyPhone);
  const [companyEmail, setCompanyEmail] = useState(state.settings.companyEmail);
  const [companyAddress, setCompanyAddress] = useState(state.settings.companyAddress);
  const [gstNumber, setGstNumber] = useState(state.settings.gstNumber || '');
  const [adminEmail, setAdminEmail] = useState(state.settings.adminEmail);
  const [newPin, setNewPin] = useState('');

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateSettings(
      {
        companyName: companyName.trim() || 'SM CONSTRUCTION',
        companyPhone: companyPhone.trim(),
        companyEmail: companyEmail.trim(),
        companyAddress: companyAddress.trim(),
        gstNumber: gstNumber.trim() || undefined,
        adminEmail: adminEmail.trim(),
      },
      newPin.trim() ? newPin.trim() : undefined
    );
    setNewPin('');
    onClose();
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sm-construction-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (onImportBackup(String(reader.result))) {
        onClose();
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
          <h3 className="font-display font-bold text-base flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#E5C158]" />
            <span>
              {lang === 'hi' ? 'कंपनी सेटिंग्स, सुरक्षा और प्रोजेक्ट ZIP' : 'Company Settings, Security & Project Export'}
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Download Full Project ZIP Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-display font-bold text-sm text-[#0B1F3A]">
                Complete Deployable Project Source ZIP
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Includes React + TypeScript + Vite + PWA configs, PDF engine, and README.
              </p>
            </div>
            <a
              href="/sm-construction-project.zip"
              download="sm-construction-project.zip"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-[#E5C158] shrink-0"
            >
              <FileArchive className="w-4 h-4" />
              <span>Download ZIP</span>
            </a>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={companyPhone}
                  onChange={(e) => setCompanyPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Business Email
                </label>
                <input
                  type="email"
                  value={companyEmail}
                  onChange={(e) => setCompanyEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  GSTIN (Optional)
                </label>
                <input
                  type="text"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Office Address
              </label>
              <input
                type="text"
                value={companyAddress}
                onChange={(e) => setCompanyAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Login Email
                </label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Admin PIN (leave blank to keep)
                </label>
                <input
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="Optional new passcode"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#0B1F3A] py-2.5 text-sm font-bold text-white hover:bg-[#132F56] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#E5C158]" />
              <span>Save Settings</span>
            </button>
          </form>

          {/* Backup & Restore */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Data JSON</span>
              </button>
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Import JSON</span>
                <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
              </label>
            </div>
            <button
              type="button"
              onClick={onResetSample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Sample Data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
