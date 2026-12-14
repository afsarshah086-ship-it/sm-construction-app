import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Lock,
  Phone,
  Send,
  ShieldCheck,
  MessageCircle,
  MapPin,
  Languages,
} from 'lucide-react';
import {
  AppSettings,
  CustomerEnquiry,
  GalleryPhoto,
  Language,
  PROJECT_TYPES,
  ProjectType,
} from '../types';
import { PROJECT_TYPE_HI } from '../i18n';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { getWhatsAppUrl } from '../utils/whatsapp';

interface PublicPortalProps {
  lang: Language;
  onToggleLang: () => void;
  settings: AppSettings;
  gallery: GalleryPhoto[];
  onSubmitEnquiry: (payload: Omit<CustomerEnquiry, 'id' | 'status' | 'createdAt'>) => void;
  onOpenAdminLogin: () => void;
}

export const PublicPortal: React.FC<PublicPortalProps> = ({
  lang,
  onToggleLang,
  settings,
  gallery,
  onSubmitEnquiry,
  onOpenAdminLogin,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [siteAddress, setSiteAddress] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>('Complete house construction');
  const [estimatedAreaSqFt, setEstimatedAreaSqFt] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!customerName.trim() || phone.replace(/\D/g, '').length < 10) {
      setFormError(
        lang === 'hi'
          ? 'कृपया सही नाम और 10 अंकों का मोबाइल नंबर दर्ज करें।'
          : 'Please enter your name and a valid 10-digit mobile number.'
      );
      return;
    }
    onSubmitEnquiry({
      customerName: customerName.trim(),
      phone: phone.trim(),
      siteAddress: siteAddress.trim() || 'Not specified',
      projectType,
      estimatedAreaSqFt: estimatedAreaSqFt ? Number(estimatedAreaSqFt) : undefined,
      message: message.trim() || 'Requested consultation and quotation.',
    });
    setSubmitted(true);
    setCustomerName('');
    setPhone('');
    setSiteAddress('');
    setEstimatedAreaSqFt('');
    setMessage('');
  };

  const showcasePhotos = gallery.slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#0B1F3A] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a href="#top" className="shrink-0">
            <BrandLogo variant="light" />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200">
            <a href="#services" className="hover:text-[#E5C158] transition-colors whitespace-nowrap shrink-0">
              {lang === 'hi' ? 'सेवाएं' : 'Services'}
            </a>
            <a href="#portfolio" className="hover:text-[#E5C158] transition-colors whitespace-nowrap shrink-0">
              {lang === 'hi' ? 'प्रोजेक्ट गैलरी' : 'Portfolio'}
            </a>
            <a href="#enquiry" className="hover:text-[#E5C158] transition-colors whitespace-nowrap shrink-0">
              {lang === 'hi' ? 'मुफ़्त कोटेशन' : 'Get Quote'}
            </a>
            <a href="#contact" className="hover:text-[#E5C158] transition-colors whitespace-nowrap shrink-0">
              {lang === 'hi' ? 'संपर्क' : 'Contact'}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'hi' ? 'एडमिन लॉगिन' : 'Admin Login'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="bg-[#0B1F3A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6 py-2">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#E5C158] font-medium">
                  <span>{lang === 'hi' ? 'आवासीय एवं कमर्शियल निर्माण' : 'Turnkey Residential & Structural Works'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lang === 'hi' ? '3D एलिवेशन डिज़ाइन' : '3D Elevation & Planning'}</span>
                </div>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] [text-wrap:balance]">
                  {lang === 'hi'
                    ? 'मज़बूत नींव, आधुनिक डिज़ाइन और समय पर निर्माण'
                    : 'Precision Construction Built to Endure Generations'}
                </h1>
                <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
                  {lang === 'hi'
                    ? 'SM CONSTRUCTION संपूर्ण मकान निर्माण, छत स्लैब, बालकनी, बाउंड्री वॉल, सीढ़ी और 3D हाउस डिज़ाइन के लिए आपका विश्वसनीय पार्टनर है।'
                    : 'From complete turnkey homes and RCC slab casting to 3D elevation design, balconies, boundary walls, and full renovations with transparent material estimates.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#enquiry"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-bold text-[#0B1F3A] hover:bg-[#E5C158] transition-colors min-h-[44px] whitespace-nowrap"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>{lang === 'hi' ? 'मुफ़्त कोटेशन प्राप्त करें' : 'Submit Project Enquiry'}</span>
                </a>
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-semibold text-white hover:bg-white/20 transition-colors min-h-[44px] whitespace-nowrap cursor-pointer"
                >
                  <Languages className="w-4 h-4 text-[#E5C158]" />
                  <span>{lang === 'en' ? 'हिन्दी में देखें' : 'Switch to English'}</span>
                </button>
                <PWAInstallButton label={lang === 'hi' ? 'ऐप इंस्टॉल करें' : 'Install Android App'} />
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[300px] rounded-2xl overflow-hidden border border-white/15 bg-[#132F56]">
                <img
                  src="/src/assets/images/hero_modern_residence_1797233021195.jpg"
                  alt="SM CONSTRUCTION completed modern residential house"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061326]/85 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white/90">
                  <span>{lang === 'hi' ? 'G+1 आधुनिक डुप्लेक्स विला प्रोजेक्ट' : 'Completed G+1 Contemporary Villa'}</span>
                  <span className="font-mono text-[#E5C158]">Turnkey Delivery</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column metric strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-white/10 pt-8">
            <div>
              <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#E5C158]">100%</p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {lang === 'hi' ? 'पारदर्शी मटेरियल बिलिंग' : 'Transparent BOQ & Billing'}
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">8+</p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {lang === 'hi' ? 'विशेष निर्माण सेवाएं' : 'Specialized Work Scopes'}
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">A-Grade</p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {lang === 'hi' ? 'प्रमाणित सीमेंट और TMT स्टील' : 'Certified Cement & TMT Steel'}
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#E5C158]">3D + RCC</p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {lang === 'hi' ? 'एलिवेशन से हैंडओवर तक' : 'Design to Key Handover'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              {lang === 'hi' ? 'हमारी निर्माण सेवाएं' : 'Construction Services'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'hi'
                ? 'हर प्रकार के आवासीय और संरचनात्मक कार्यों के लिए अनुभवी इंजीनियरिंग टीम'
                : 'Engineered execution across residential builds, structural slabs, and architectural upgrades.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROJECT_TYPES.map((type, idx) => (
            <div
              key={type}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#0B1F3A]/40 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3">
                  <span>0{idx + 1}.</span>
                  <Building2 className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <h3 className="font-display font-semibold text-base text-[#0B1F3A]">
                  {lang === 'hi' ? PROJECT_TYPE_HI[type] : type}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProjectType(type);
                  document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-4 text-left text-xs font-semibold text-[#0B1F3A] hover:text-[#B59024] transition-colors cursor-pointer"
              >
                {lang === 'hi' ? 'कोटेशन पूछें →' : 'Request Estimate →'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Showcase Gallery */}
      <section id="portfolio" className="bg-white border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              {lang === 'hi' ? 'पूर्ण प्रोजेक्ट्स एवं 3D डिज़ाइन' : 'Completed Works & 3D Elevations'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'hi'
                ? 'वास्तविक साइट प्रगति और तैयार मकानों की झलक'
                : 'Recent site deliveries, RCC slab work, and architectural finishes.'}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {showcasePhotos.map((photo) => (
              <div key={photo.id} className="group rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-500">
                    {photo.category} · {photo.capturedDate}
                  </p>
                  <h3 className="font-semibold text-sm text-[#0B1F3A] mt-1 line-clamp-1">
                    {photo.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Public Customer Enquiry Form (No Login Required) */}
      <section id="enquiry" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              {lang === 'hi' ? 'नया निर्माण पूछताछ फॉर्म' : 'Start Your Construction Project'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {lang === 'hi'
                ? 'बिना किसी लॉगिन के अपनी साइट का विवरण भेजें। हमारी इंजीनियरिंग टीम आपको 24 घंटे के भीतर अनुमान और सलाह देगी।'
                : 'Submit your project requirement directly without logging in. Our site engineer will review your plot area and share a detailed Sq.Ft or RFT estimate.'}
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  {lang === 'hi'
                    ? 'ग्राहक पूछताछ के अलावा सारा निजी बिज़नेस डेटा सुरक्षित एडमिन लॉगिन से लॉक है।'
                    : 'All internal business ledgers, customer contacts, and finances are strictly protected behind Admin Login.'}
                </span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#0B1F3A] shrink-0 mt-0.5" />
                <span>{settings.companyAddress}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`tel:${settings.companyPhone}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-100 min-h-[44px]"
              >
                <Phone className="w-4 h-4" />
                <span>{settings.companyPhone}</span>
              </a>
              <a
                href={getWhatsAppUrl(
                  settings.companyWhatsApp,
                  'Hello SM CONSTRUCTION, I would like to discuss a construction project.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                  {lang === 'hi' ? 'आपकी पूछताछ दर्ज हो गई है!' : 'Enquiry Received Successfully'}
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {lang === 'hi'
                    ? 'SM CONSTRUCTION की टीम जल्द ही आपसे संपर्क करेगी। एडमिन पैनल में यह रिकॉर्ड सेव हो चुका है।'
                    : 'Your enquiry has been saved to SM CONSTRUCTION records. Our team will reach out shortly.'}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="inline-flex items-center justify-center rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#132F56] cursor-pointer"
                >
                  {lang === 'hi' ? 'एक और पूछताछ भेजें' : 'Submit Another Enquiry'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {lang === 'hi' ? 'मुफ़्त साइट विज़िट और अनुमान' : 'Free Site Visit & Quotation Request'}
                </h3>

                {formError && (
                  <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {lang === 'hi' ? 'आपका नाम *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Suresh Verma"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {lang === 'hi' ? 'निर्माण का प्रकार' : 'Construction Type'}
                    </label>
                    <select
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value as ProjectType)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#0B1F3A] focus:outline-none"
                    >
                      {PROJECT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {lang === 'hi' ? `${PROJECT_TYPE_HI[t]} (${t})` : t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {lang === 'hi' ? 'अनुमानित क्षेत्रफल (Sq.Ft)' : 'Approx. Area (Sq.Ft)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={estimatedAreaSqFt}
                      onChange={(e) => setEstimatedAreaSqFt(e.target.value)}
                      placeholder="e.g. 1500"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {lang === 'hi' ? 'साइट का पता' : 'Site Location / Address'}
                  </label>
                  <input
                    type="text"
                    value={siteAddress}
                    onChange={(e) => setSiteAddress(e.target.value)}
                    placeholder="Plot / Colony / City"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {lang === 'hi' ? 'कार्य का विवरण' : 'Project Requirements'}
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      lang === 'hi'
                        ? 'मंजिलों की संख्या, निर्माण समय या विशेष आवश्यकता लिखें...'
                        : 'Mention floors (G / G+1), material preference, or timeline...'
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#0B1F3A] py-3 px-5 text-sm font-bold text-white hover:bg-[#132F56] transition-colors flex items-center justify-center gap-2 min-h-[46px] cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#E5C158]" />
                  <span>{lang === 'hi' ? 'पूछताछ भेजें' : 'Submit Free Enquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer id="contact" className="mt-auto bg-[#061326] text-slate-400 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <span>
            © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            <span>{settings.companyPhone}</span>
            <span aria-hidden="true">·</span>
            <span>{settings.companyEmail}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
