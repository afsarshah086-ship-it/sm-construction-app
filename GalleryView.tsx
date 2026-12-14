import React, { useMemo, useState } from 'react';
import {
  Camera,
  ImagePlus,
  SplitSquareHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AppState, GalleryCategory, GalleryPhoto, Language } from '../types';
import { TRANSLATIONS } from '../i18n';

interface GalleryViewProps {
  state: AppState;
  lang: Language;
  onAddPhoto: (payload: Omit<GalleryPhoto, 'id'>) => void;
  onDeletePhoto: (id: string) => void;
}

const CATEGORIES: GalleryCategory[] = ['Before', 'Site Progress', 'After', '3D Design'];

function compressImageFile(file: File, maxWidth = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  state,
  lang,
  onAddPhoto,
  onDeletePhoto,
}) => {
  const t = TRANSLATIONS[lang];
  const [categoryFilter, setCategoryFilter] = useState<'All' | GalleryCategory>('All');
  const [projectFilter, setProjectFilter] = useState<string>('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);
  const [compareSlider, setCompareSlider] = useState(50);

  // Upload form fields
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(state.projects[0]?.id || '');
  const [category, setCategory] = useState<GalleryCategory>('Site Progress');
  const [imageUrl, setImageUrl] = useState('');
  const [beforeImageUrl, setBeforeImageUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  const filtered = useMemo(() => {
    return state.gallery.filter((g) => {
      if (categoryFilter !== 'All' && g.category !== categoryFilter) return false;
      if (projectFilter !== 'All' && g.projectId !== projectFilter) return false;
      return true;
    });
  }, [state.gallery, categoryFilter, projectFilter]);

  const handleMainFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const dataUrl = await compressImageFile(file);
      setImageUrl(dataUrl);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleBeforeFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const dataUrl = await compressImageFile(file);
      setBeforeImageUrl(dataUrl);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl) return;
    onAddPhoto({
      title: title.trim(),
      projectId: projectId || undefined,
      category,
      imageUrl,
      beforeImageUrl: beforeImageUrl || undefined,
      capturedDate: new Date().toISOString().split('T')[0],
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setImageUrl('');
    setBeforeImageUrl('');
    setNotes('');
    setUploadOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">{t.nav.gallery}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === 'hi'
              ? 'साइट फोटो, निर्माण से पहले और बाद की तुलना, तैयार मकान और 3D डिज़ाइन'
              : 'Upload site photos, Before & After transformations, completed homes, and 3D architectural renders.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132F56] min-h-[44px] cursor-pointer"
        >
          <ImagePlus className="w-4 h-4 text-[#E5C158]" />
          <span>{lang === 'hi' ? 'फोटो अपलोड करें' : 'Upload Site Photo'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white text-[#0B1F3A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="All">All Projects</option>
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Photo Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          {t.common.noData}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((photo) => {
            const proj = state.projects.find((p) => p.id === photo.projectId);
            return (
              <div
                key={photo.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => {
                    setLightboxPhoto(photo);
                    setCompareSlider(50);
                  }}
                  className="relative aspect-[4/3] bg-slate-200 overflow-hidden text-left group cursor-pointer"
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {photo.beforeImageUrl && (
                    <div className="absolute bottom-2.5 right-2.5 bg-[#0B1F3A]/90 text-[#E5C158] px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1">
                      <SplitSquareHorizontal className="w-3.5 h-3.5" />
                      <span>Before / After</span>
                    </div>
                  )}
                </button>

                <div className="p-4 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {photo.category} · {photo.capturedDate}
                    </p>
                    <h3 className="font-display font-bold text-sm text-[#0B1F3A] mt-0.5 truncate">
                      {photo.title}
                    </h3>
                    {proj && <p className="text-xs text-slate-500 truncate mt-0.5">{proj.name}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePhoto(photo.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                    title="Delete photo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox & Before/After Comparison Modal */}
      {lightboxPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-3xl bg-white rounded-2xl overflow-hidden shadow-2xl">
            <div className="bg-[#0B1F3A] text-white px-5 py-3.5 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base">{lightboxPhoto.title}</h3>
                <p className="text-xs text-[#E5C158]">
                  {lightboxPhoto.category} · {lightboxPhoto.capturedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-950">
              {lightboxPhoto.beforeImageUrl ? (
                <div className="space-y-3">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl select-none">
                    <img
                      src={lightboxPhoto.imageUrl}
                      alt="After"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - compareSlider}% 0 0)` }}
                    >
                      <img
                        src={lightboxPhoto.beforeImageUrl}
                        alt="Before"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[#E5C158]"
                      style={{ left: `${compareSlider}%` }}
                    />
                    <span className="absolute top-3 left-3 bg-black/70 text-white text-xs px-2 py-1 rounded">
                      Before
                    </span>
                    <span className="absolute top-3 right-3 bg-[#0B1F3A]/90 text-[#E5C158] text-xs px-2 py-1 rounded">
                      After
                    </span>
                  </div>
                  <div className="flex items-center gap-3 px-2">
                    <span className="text-xs text-slate-300">Before</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={compareSlider}
                      onChange={(e) => setCompareSlider(Number(e.target.value))}
                      className="flex-1 accent-[#D4AF37]"
                    />
                    <span className="text-xs text-[#E5C158]">After</span>
                  </div>
                </div>
              ) : (
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl">
                  <img
                    src={lightboxPhoto.imageUrl}
                    alt={lightboxPhoto.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain bg-black"
                  />
                </div>
              )}
            </div>

            {lightboxPhoto.notes && (
              <div className="px-5 py-3 text-sm text-slate-700 bg-white">
                {lightboxPhoto.notes}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Upload Photo Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#E5C158]" />
                <span>Upload Site / 3D Design Photo</span>
              </h3>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUploadSubmit} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Photo Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Ground Floor Slab Casting or 3D Front View"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">General Showcase</option>
                    {state.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Photo from Device *
                </label>
                <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#D4AF37]" />
                  <span>{uploadingFile ? 'Processing image...' : imageUrl ? 'Photo ready (Click to replace)' : 'Choose Photo (JPG / PNG)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMainFileChange}
                    className="hidden"
                  />
                </label>
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="mt-2 h-28 w-full object-cover rounded-lg border border-slate-200"
                  />
                )}
              </div>

              {category === 'After' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Optional "Before" Photo (for Before/After Comparison)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBeforeFileChange}
                    className="w-full text-xs text-slate-600"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={!imageUrl || uploadingFile}
                className="w-full rounded-xl bg-[#0B1F3A] py-2.5 text-sm font-bold text-white hover:bg-[#132F56] disabled:opacity-50 cursor-pointer"
              >
                Save to Photo Gallery
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
