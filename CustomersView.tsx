import React, { useMemo, useState } from 'react';
import {
  Edit2,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { AppState, Customer, Language } from '../types';
import { formatINR, TRANSLATIONS } from '../i18n';
import { getWhatsAppUrl } from '../utils/whatsapp';

interface CustomersViewProps {
  state: AppState;
  lang: Language;
  onAddCustomer: (payload: Omit<Customer, 'id' | 'createdAt'>) => void;
  onUpdateCustomer: (id: string, updates: Partial<Customer>) => void;
  onDeleteCustomer: (id: string) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  state,
  lang,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
}) => {
  const t = TRANSLATIONS[lang];
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.customers;
    return state.customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.address.toLowerCase().includes(q)
    );
  }, [state.customers, search]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email || '');
    setAddress(c.address);
    setNotes(c.notes || '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    if (editing) {
      onUpdateCustomer(editing.id, {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim(),
        notes: notes.trim() || undefined,
      });
    } else {
      onAddCustomer({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim(),
        notes: notes.trim() || undefined,
      });
    }
    setModalOpen(false);
  };

  const selectedCustomer = state.customers.find((c) => c.id === selectedCustomerId) || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{t.nav.customers}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === 'hi'
              ? 'ग्राहक विवरण, जुड़े प्रोजेक्ट्स और सीधा WhatsApp / कॉल संपर्क'
              : 'Manage client profiles, project history, enquiries, and one-tap WhatsApp or phone outreach.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132F56] min-h-[44px] cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#E5C158]" />
          <span>{lang === 'hi' ? 'नया ग्राहक जोड़ें' : 'Add Customer'}</span>
        </button>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.common.search}
          className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
        />
      </div>

      {/* Customer Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          {t.common.noData}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((cust) => {
            const custProjects = state.projects.filter((p) => p.customerId === cust.id);
            const totalContract = custProjects.reduce((s, p) => s + p.contractAmount, 0);
            const custEnquiries = state.enquiries.filter(
              (e) =>
                e.customerId === cust.id ||
                e.phone.replace(/\D/g, '') === cust.phone.replace(/\D/g, '')
            );

            return (
              <div
                key={cust.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-base text-[#0B1F3A]">
                        {cust.name}
                      </h3>
                      <p className="text-xs font-mono text-slate-500 mt-0.5">{cust.phone}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(cust)}
                        title="Edit Customer"
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0B1F3A] min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {confirmDeleteId === cust.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCustomer(cust.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(cust.id)}
                          title="Delete Customer"
                          className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{cust.address || 'Address not provided'}</span>
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      {custProjects.length} {lang === 'hi' ? 'प्रोजेक्ट्स' : 'Projects'} ·{' '}
                      {custEnquiries.length} {lang === 'hi' ? 'पूछताछ' : 'Enquiries'}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[#0B1F3A]">
                      {formatINR(totalContract)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <a
                    href={`tel:${cust.phone}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100 min-h-[40px]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{t.common.call}</span>
                  </a>
                  <a
                    href={getWhatsAppUrl(
                      cust.phone,
                      `Namaste ${cust.name}, connecting from SM CONSTRUCTION regarding your project.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700 min-h-[40px]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{t.common.whatsapp}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomerId(cust.id)}
                    className="px-3 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-200 min-h-[40px] cursor-pointer"
                  >
                    {lang === 'hi' ? 'विवरण' : 'History'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customer History Drawer/Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg">{selectedCustomer.name}</h3>
                <p className="text-xs text-slate-300">
                  {selectedCustomer.phone} · {selectedCustomer.address}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="p-2 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {selectedCustomer.notes && (
                <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                  {selectedCustomer.notes}
                </p>
              )}

              <div>
                <h4 className="text-xs font-bold text-slate-500 mb-2.5">
                  {lang === 'hi' ? 'ग्राहक के प्रोजेक्ट्स' : 'Linked Projects'}
                </h4>
                {state.projects.filter((p) => p.customerId === selectedCustomer.id).length === 0 ? (
                  <p className="text-sm text-slate-500">No projects assigned yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {state.projects
                      .filter((p) => p.customerId === selectedCustomer.id)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="border border-slate-200 rounded-xl p-3.5 flex items-center justify-between"
                        >
                          <div>
                            <p className="font-semibold text-sm text-[#0B1F3A]">{p.name}</p>
                            <p className="text-xs text-slate-500">
                              {p.type} · {p.status} ({p.progressPercent}%)
                            </p>
                          </div>
                          <span className="font-mono font-bold text-sm text-[#0B1F3A] tabular-nums">
                            {formatINR(p.contractAmount)}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 mb-2.5">
                  {lang === 'hi' ? 'पूछताछ इतिहास' : 'Enquiry History'}
                </h4>
                {state.enquiries.filter(
                  (e) =>
                    e.customerId === selectedCustomer.id ||
                    e.phone.replace(/\D/g, '') === selectedCustomer.phone.replace(/\D/g, '')
                ).length === 0 ? (
                  <p className="text-sm text-slate-500">No enquiries recorded.</p>
                ) : (
                  <div className="space-y-2">
                    {state.enquiries
                      .filter(
                        (e) =>
                          e.customerId === selectedCustomer.id ||
                          e.phone.replace(/\D/g, '') === selectedCustomer.phone.replace(/\D/g, '')
                      )
                      .map((e) => (
                        <div key={e.id} className="border border-slate-200 rounded-xl p-3 text-xs">
                          <div className="flex justify-between font-semibold text-[#0B1F3A]">
                            <span>{e.projectType}</span>
                            <span>{e.createdAt}</span>
                          </div>
                          <p className="text-slate-600 mt-1">{e.message}</p>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">
                {editing
                  ? lang === 'hi'
                    ? 'ग्राहक विवरण बदलें'
                    : 'Edit Customer'
                  : lang === 'hi'
                  ? 'नया ग्राहक जोड़ें'
                  : 'Add New Customer'}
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
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-xs font-semibold text-white hover:bg-[#132F56] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#E5C158]" />
                  <span>{t.common.save}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
