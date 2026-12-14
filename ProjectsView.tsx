import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Edit2,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
  Camera,
  CheckSquare,
} from 'lucide-react';
import {
  AppState,
  Language,
  PROJECT_TYPES,
  ProgressUpdate,
  Project,
  ProjectStatus,
  ProjectType,
} from '../types';
import { formatINR, PROJECT_TYPE_HI, STATUS_HI, TRANSLATIONS } from '../i18n';

interface ProjectsViewProps {
  state: AppState;
  lang: Language;
  onAddProject: (payload: Omit<Project, 'id' | 'updates' | 'createdAt'>) => void;
  onUpdateProject: (id: string, updates: Partial<Project>) => void;
  onDeleteProject: (id: string) => void;
  onAddProgressUpdate: (projectId: string, update: Omit<ProgressUpdate, 'id'>) => void;
}

const STATUSES: ProjectStatus[] = ['Planning', 'In Progress', 'On Hold', 'Completed'];

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  state,
  lang,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onAddProgressUpdate,
}) => {
  const t = TRANSLATIONS[lang];
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | ProjectType>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Project form fields
  const [name, setName] = useState('');
  const [type, setType] = useState<ProjectType>('Complete house construction');
  const [customerId, setCustomerId] = useState(state.customers[0]?.id || '');
  const [siteAddress, setSiteAddress] = useState('');
  const [contractAmount, setContractAmount] = useState('1500000');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [expectedCompletionDate, setExpectedCompletionDate] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('In Progress');
  const [progressPercent, setProgressPercent] = useState('15');
  const [coverPhotoUrl, setCoverPhotoUrl] = useState('/src/assets/images/project_house_construction_1797233020347.jpg');

  // Progress update form fields
  const [updTitle, setUpdTitle] = useState('');
  const [updNotes, setUpdNotes] = useState('');
  const [updPct, setUpdPct] = useState('50');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.projects.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (typeFilter !== 'All' && p.type !== typeFilter) return false;
      if (!q) return true;
      const cust = state.customers.find((c) => c.id === p.customerId)?.name.toLowerCase() || '';
      return (
        p.name.toLowerCase().includes(q) ||
        p.siteAddress.toLowerCase().includes(q) ||
        cust.includes(q)
      );
    });
  }, [state.projects, state.customers, statusFilter, typeFilter, search]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setType('Complete house construction');
    setCustomerId(state.customers[0]?.id || '');
    setSiteAddress('');
    setContractAmount('1200000');
    const today = new Date().toISOString().split('T')[0];
    setStartDate(today);
    const next3m = new Date();
    next3m.setMonth(next3m.getMonth() + 4);
    setExpectedCompletionDate(next3m.toISOString().split('T')[0]);
    setStatus('Planning');
    setProgressPercent('10');
    setCoverPhotoUrl('/src/assets/images/project_house_construction_1797233020347.jpg');
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setName(p.name);
    setType(p.type);
    setCustomerId(p.customerId);
    setSiteAddress(p.siteAddress);
    setContractAmount(String(p.contractAmount));
    setStartDate(p.startDate);
    setExpectedCompletionDate(p.expectedCompletionDate);
    setStatus(p.status);
    setProgressPercent(String(p.progressPercent));
    setCoverPhotoUrl(p.coverPhotoUrl || '/src/assets/images/project_house_construction_1797233020347.jpg');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !customerId) return;
    const payload = {
      name: name.trim(),
      type,
      customerId,
      siteAddress: siteAddress.trim(),
      contractAmount: Number(contractAmount) || 0,
      startDate,
      expectedCompletionDate: expectedCompletionDate || startDate,
      status,
      progressPercent: Math.min(100, Math.max(0, Number(progressPercent) || 0)),
      coverPhotoUrl,
    };
    if (editing) {
      onUpdateProject(editing.id, payload);
    } else {
      onAddProject(payload);
    }
    setModalOpen(false);
  };

  const activeProject = state.projects.find((p) => p.id === activeProjectId) || null;

  const handleAddUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !updTitle.trim()) return;
    onAddProgressUpdate(activeProject.id, {
      date: new Date().toISOString().split('T')[0],
      title: updTitle.trim(),
      notes: updNotes.trim(),
      progressPercent: Math.min(100, Math.max(0, Number(updPct) || activeProject.progressPercent)),
    });
    setUpdTitle('');
    setUpdNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{t.nav.projects}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === 'hi'
              ? 'संपूर्ण मकान, स्लैब, बालकनी, बाउंड्री वॉल, सीढ़ी, मरम्मत और 3D डिज़ाइन प्रोजेक्ट्स'
              : 'Track residential builds, slab casting, balconies, boundary walls, staircases, renovations, and 3D designs.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132F56] min-h-[44px] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#E5C158]" />
          <span>{lang === 'hi' ? 'नया प्रोजेक्ट जोड़ें' : 'Add Project'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
          {(['All', ...STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-[#0B1F3A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {st === 'All' ? t.common.all : lang === 'hi' ? STATUS_HI[st] : st}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | ProjectType)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#0B1F3A] focus:outline-none"
          >
            <option value="All">{lang === 'hi' ? 'सभी कार्य प्रकार' : 'All Project Types'}</option>
            {PROJECT_TYPES.map((pt) => (
              <option key={pt} value={pt}>
                {lang === 'hi' ? PROJECT_TYPE_HI[pt] : pt}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.search}
              className="w-full sm:w-56 rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs focus:border-[#0B1F3A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Project Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          {t.common.noData}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((proj) => {
            const cust = state.customers.find((c) => c.id === proj.customerId);
            const received = state.transactions
              .filter((tx) => tx.type === 'income' && tx.projectId === proj.id)
              .reduce((s, tx) => s + tx.amount, 0);
            const pending = Math.max(0, proj.contractAmount - received);

            return (
              <div
                key={proj.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-slate-200 overflow-hidden">
                    <img
                      src={proj.coverPhotoUrl || '/src/assets/images/project_house_construction_1797233020347.jpg'}
                      alt={proj.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white flex items-end justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-[#E5C158] font-medium">
                          {lang === 'hi' ? PROJECT_TYPE_HI[proj.type] : proj.type}
                        </p>
                        <h3 className="font-display font-bold text-base leading-tight">
                          {proj.name}
                        </h3>
                      </div>
                      <span className="font-mono text-xs font-bold bg-[#0B1F3A]/90 px-2 py-1 rounded-md">
                        {proj.progressPercent}%
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{cust?.name || 'Customer'}</span>
                      <span
                        className={
                          proj.status === 'Completed'
                            ? 'text-emerald-700 font-semibold'
                            : proj.status === 'In Progress'
                            ? 'text-[#0B1F3A] font-semibold'
                            : 'text-amber-700 font-semibold'
                        }
                      >
                        {lang === 'hi' ? STATUS_HI[proj.status] : proj.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                      <span className="line-clamp-1">{proj.siteAddress}</span>
                    </p>

                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0B1F3A] rounded-full"
                        style={{ width: `${proj.progressPercent}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                      <div>
                        <p className="text-slate-400">{lang === 'hi' ? 'कुल अनुबंध' : 'Contract'}</p>
                        <p className="font-mono font-bold text-[#0B1F3A] tabular-nums">
                          {formatINR(proj.contractAmount)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-400">{lang === 'hi' ? 'बकाया' : 'Pending'}</p>
                        <p className="font-mono font-bold text-amber-700 tabular-nums">
                          {formatINR(pending)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProjectId(proj.id);
                      setUpdPct(String(proj.progressPercent));
                    }}
                    className="text-xs font-bold text-[#0B1F3A] hover:text-[#B59024] min-h-[36px] cursor-pointer"
                  >
                    {lang === 'hi' ? 'प्रगति व फोटो देखें →' : 'Progress & Photos →'}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(proj)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-white hover:text-[#0B1F3A] cursor-pointer"
                      title="Edit project"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === proj.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProject(proj.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-1 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(proj.id)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Detail, Site Photos & Progress Updates Modal */}
      {activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg">{activeProject.name}</h3>
                <p className="text-xs text-[#E5C158]">
                  {activeProject.type} · {activeProject.startDate} → {activeProject.expectedCompletionDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveProjectId(null)}
                className="p-2 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Linked Site Photos */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 flex items-center gap-1.5 mb-3">
                  <Camera className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'साइट फोटो' : 'Site Photos'}</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {state.gallery
                    .filter((g) => g.projectId === activeProject.id)
                    .map((g) => (
                      <div key={g.id} className="rounded-xl overflow-hidden border border-slate-200">
                        <img
                          src={g.imageUrl}
                          alt={g.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-24 object-cover"
                        />
                        <p className="p-2 text-[11px] font-medium text-slate-700 truncate">
                          {g.title}
                        </p>
                      </div>
                    ))}
                  {state.gallery.filter((g) => g.projectId === activeProject.id).length === 0 && (
                    <p className="col-span-full text-xs text-slate-500">
                      Upload photos for this project in the Photo Gallery tab.
                    </p>
                  )}
                </div>
              </div>

              {/* Add Progress Update Form */}
              <form
                onSubmit={handleAddUpdateSubmit}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <h4 className="text-xs font-bold text-[#0B1F3A] flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-[#D4AF37]" />
                  <span>{lang === 'hi' ? 'नया कार्य प्रगति अपडेट जोड़ें' : 'Log Work Progress Update'}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={updTitle}
                    onChange={(e) => setUpdTitle(e.target.value)}
                    placeholder="Milestone / Work completed..."
                    className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0B1F3A] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-slate-600 shrink-0">% Done:</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={updPct}
                      onChange={(e) => setUpdPct(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={updNotes}
                  onChange={(e) => setUpdNotes(e.target.value)}
                  placeholder="Inspection notes, material or crew details..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0B1F3A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132F56] cursor-pointer"
                >
                  {lang === 'hi' ? 'अपडेट सेव करें' : 'Save Progress Update'}
                </button>
              </form>

              {/* Progress Timeline */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 mb-3">
                  {lang === 'hi' ? 'प्रगति इतिहास' : 'Work Progress History'}
                </h4>
                <div className="space-y-3">
                  {activeProject.updates.map((u) => (
                    <div key={u.id} className="border border-slate-200 rounded-xl p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0B1F3A]">{u.title}</span>
                        <span className="font-mono text-slate-500">
                          {u.date} · {u.progressPercent}%
                        </span>
                      </div>
                      {u.notes && <p className="text-xs text-slate-600 mt-1">{u.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Project Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">
                {editing ? 'Edit Project' : 'Create New Construction Project'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Project Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sharma Duplex House"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Construction Type *
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ProjectType)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:border-[#0B1F3A] focus:outline-none"
                  >
                    {PROJECT_TYPES.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Customer *
                  </label>
                  <select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:border-[#0B1F3A] focus:outline-none"
                  >
                    {state.customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Site Address *
                </label>
                <input
                  type="text"
                  required
                  value={siteAddress}
                  onChange={(e) => setSiteAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contract Amount (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={contractAmount}
                    onChange={(e) => setContractAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:border-[#0B1F3A] focus:outline-none"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Progress (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={progressPercent}
                    onChange={(e) => setProgressPercent(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-mono focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    <Calendar className="w-3 h-3 inline mr-1" />
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Expected Completion
                  </label>
                  <input
                    type="date"
                    value={expectedCompletionDate}
                    onChange={(e) => setExpectedCompletionDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cover Photo Preset
                </label>
                <select
                  value={coverPhotoUrl}
                  onChange={(e) => setCoverPhotoUrl(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs bg-white focus:border-[#0B1F3A] focus:outline-none"
                >
                  <option value="/src/assets/images/project_house_construction_1797233020347.jpg">
                    House Construction Site
                  </option>
                  <option value="/src/assets/images/project_slab_casting_1797233021873.jpg">
                    RCC Slab & Steel Mesh
                  </option>
                  <option value="/src/assets/images/project_3d_design_1797233021919.jpg">
                    3D House Elevation Render
                  </option>
                  <option value="/src/assets/images/project_staircase_balcony_1797233020888.jpg">
                    Staircase & Balcony Finish
                  </option>
                  <option value="/src/assets/images/hero_modern_residence_1797233021195.jpg">
                    Completed Modern Residence
                  </option>
                </select>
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
                  className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-xs font-semibold text-white hover:bg-[#132F56] cursor-pointer"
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
