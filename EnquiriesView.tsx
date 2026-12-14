import React, { useState } from 'react';
import {
  MessageCircle,
  Phone,
  Trash2,
  UserCheck,
  MapPin,
} from 'lucide-react';
import { AppState, CustomerEnquiry, Language } from '../types';
import { TRANSLATIONS } from '../i18n';
import { getWhatsAppUrl } from '../utils/whatsapp';

interface EnquiriesViewProps {
  state: AppState;
  lang: Language;
  onUpdateStatus: (id: string, status: CustomerEnquiry['status']) => void;
  onConvertToCustomer: (enquiry: CustomerEnquiry) => void;
  onDeleteEnquiry: (id: string) => void;
}

export const EnquiriesView: React.FC<EnquiriesViewProps> = ({
  state,
  lang,
  onUpdateStatus,
  onConvertToCustomer,
  onDeleteEnquiry,
}) => {
  const t = TRANSLATIONS[lang];
  const [filter, setFilter] = useState<'All' | CustomerEnquiry['status']>('All');

  const filtered = state.enquiries.filter((e) =>
    filter === 'All' ? true : e.status === filter
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{t.nav.enquiries}</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === 'hi'
            ? 'वेबसाइट से बिना लॉगिन प्राप्त ग्राहक पूछताछ को ग्राहक या प्रोजेक्ट में बदलें'
            : 'Review incoming public enquiries and convert leads directly into your customer directory.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
        {(['All', 'New', 'Contacted', 'Converted', 'Closed'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              filter === st ? 'bg-white text-[#0B1F3A] shadow-xs' : 'text-slate-600'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          {t.common.noData}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((enq) => (
            <div
              key={enq.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#0B1F3A]">
                      {enq.customerName}
                    </h3>
                    <p className="text-xs font-mono text-slate-500">
                      {enq.phone} · {enq.createdAt}
                    </p>
                  </div>
                  <select
                    value={enq.status}
                    onChange={(e) =>
                      onUpdateStatus(enq.id, e.target.value as CustomerEnquiry['status'])
                    }
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#0B1F3A]"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Converted">Converted</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <p className="text-xs font-semibold text-[#B59024]">
                  {enq.projectType}
                  {enq.estimatedAreaSqFt ? ` · ${enq.estimatedAreaSqFt} Sq.Ft` : ''}
                </p>
                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{enq.siteAddress}</span>
                </p>
                <p className="text-xs text-slate-700 bg-slate-50 rounded-lg p-3 border border-slate-100">
                  {enq.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <a
                  href={`tel:${enq.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
                <a
                  href={getWhatsAppUrl(
                    enq.phone,
                    `Namaste ${enq.customerName}, thank you for contacting SM CONSTRUCTION regarding ${enq.projectType}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                {enq.status !== 'Converted' && (
                  <button
                    type="button"
                    onClick={() => onConvertToCustomer(enq)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132F56] cursor-pointer ml-auto"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#E5C158]" />
                    <span>Convert to Customer</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteEnquiry(enq.id)}
                  className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                  title="Delete enquiry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
