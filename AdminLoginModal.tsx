import React, { useState } from 'react';
import { Lock, X, ShieldCheck } from 'lucide-react';
import { Language } from '../types';
import { BrandLogo } from './BrandLogo';

interface AdminLoginModalProps {
  isOpen: boolean;
  lang: Language;
  defaultEmail: string;
  onClose: () => void;
  onLogin: (email: string, passcode: string) => Promise<boolean>;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  lang,
  defaultEmail,
  onClose,
  onLogin,
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const ok = await onLogin(email, passcode);
    setSubmitting(false);
    if (ok) {
      setPasscode('');
      onClose();
    } else {
      setError(
        lang === 'hi'
          ? 'गलत ईमेल या एडमिन पिन। कृपया पुनः प्रयास करें।'
          : 'Invalid admin email or passcode. Please try again.'
      );
    }
  };

  const handleQuickDemo = async () => {
    setEmail(defaultEmail);
    setPasscode('2026');
    setSubmitting(true);
    const ok = await onLogin(defaultEmail, '2026');
    setSubmitting(false);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="bg-[#0B1F3A] px-6 py-5 flex items-center justify-between text-white">
          <BrandLogo variant="light" size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                {lang === 'hi' ? 'सुरक्षित एडमिन लॉगिन' : 'Authorized Admin Sign In'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'hi'
                  ? 'ग्राहक, प्रोजेक्ट, बिलिंग और मज़दूरी प्रबंधन खोलें'
                  : 'Unlock full business operations, ledgers, labour & inventory'}
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {lang === 'hi' ? 'एडमिन ईमेल' : 'Admin Email'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {lang === 'hi' ? 'एडमिन पिन / पासकोड' : 'Admin Passcode / PIN'}
            </label>
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter passcode (Default: 2026)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
            />
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 flex items-center justify-between gap-3">
            <div>
              <span className="font-semibold text-[#0B1F3A]">Demo Access:</span>{' '}
              <span className="font-mono">{defaultEmail}</span> · PIN{' '}
              <span className="font-mono font-semibold">2026</span>
            </div>
            <button
              type="button"
              onClick={handleQuickDemo}
              className="rounded-lg bg-[#D4AF37]/20 px-2.5 py-1.5 font-semibold text-[#0B1F3A] hover:bg-[#D4AF37]/35 whitespace-nowrap cursor-pointer"
            >
              Quick Fill
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#0B1F3A] py-3 text-sm font-bold text-white hover:bg-[#132F56] transition-colors flex items-center justify-center gap-2 min-h-[44px] cursor-pointer disabled:opacity-60"
          >
            <Lock className="w-4 h-4 text-[#E5C158]" />
            <span>
              {submitting
                ? 'Verifying...'
                : lang === 'hi'
                ? 'एडमिन पैनल खोलें'
                : 'Sign In to Admin Console'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
