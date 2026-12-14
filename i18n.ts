import { Language, ProjectStatus, ProjectType } from './types';

export const TRANSLATIONS: Record<
  Language,
  {
    appName: string;
    tagline: string;
    adminPortal: string;
    publicEnquiry: string;
    adminLogin: string;
    logout: string;
    installApp: string;
    downloadZip: string;
    nav: {
      dashboard: string;
      customers: string;
      projects: string;
      estimates: string;
      finances: string;
      labour: string;
      materials: string;
      gallery: string;
      enquiries: string;
    };
    kpi: {
      activeProjects: string;
      completedProjects: string;
      totalCustomers: string;
      totalIncome: string;
      pendingPayments: string;
      totalExpenses: string;
      monthlyProfit: string;
    };
    common: {
      search: string;
      add: string;
      edit: string;
      delete: string;
      save: string;
      cancel: string;
      whatsapp: string;
      call: string;
      all: string;
      status: string;
      actions: string;
      date: string;
      amount: string;
      project: string;
      customer: string;
      noData: string;
    };
  }
> = {
  en: {
    appName: 'SM CONSTRUCTION',
    tagline: 'Building Excellence · Residential & Structural Works',
    adminPortal: 'Admin Console',
    publicEnquiry: 'Request Free Quote',
    adminLogin: 'Admin Sign In',
    logout: 'Sign Out',
    installApp: 'Install App',
    downloadZip: 'Project ZIP',
    nav: {
      dashboard: 'Dashboard',
      customers: 'Customers',
      projects: 'Projects',
      estimates: 'Estimates',
      finances: 'Finances',
      labour: 'Labour',
      materials: 'Materials',
      gallery: 'Gallery',
      enquiries: 'Enquiries',
    },
    kpi: {
      activeProjects: 'Active Projects',
      completedProjects: 'Completed Projects',
      totalCustomers: 'Total Customers',
      totalIncome: 'Total Income',
      pendingPayments: 'Pending Payments',
      totalExpenses: 'Total Expenses',
      monthlyProfit: 'Monthly Net P&L',
    },
    common: {
      search: 'Search records...',
      add: 'Add New',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save Record',
      cancel: 'Cancel',
      whatsapp: 'WhatsApp',
      call: 'Call',
      all: 'All',
      status: 'Status',
      actions: 'Actions',
      date: 'Date',
      amount: 'Amount',
      project: 'Project',
      customer: 'Customer',
      noData: 'No records found',
    },
  },
  hi: {
    appName: 'SM CONSTRUCTION',
    tagline: 'भवन निर्माण एवं 3D डिज़ाइन विशेषज्ञ',
    adminPortal: 'एडमिन पैनल',
    publicEnquiry: 'मुफ़्त कोटेशन पूछें',
    adminLogin: 'एडमिन लॉगिन',
    logout: 'लॉग आउट',
    installApp: 'ऐप इंस्टॉल करें',
    downloadZip: 'प्रोजेक्ट ZIP',
    nav: {
      dashboard: 'डैशबोर्ड',
      customers: 'ग्राहक',
      projects: 'प्रोजेक्ट्स',
      estimates: 'अनुमान / कोटेशन',
      finances: 'आय और खर्च',
      labour: 'मज़दूर और ठेकेदार',
      materials: 'मटेरियल स्टॉक',
      gallery: 'फोटो गैलरी',
      enquiries: 'पूछताछ (Enquiries)',
    },
    kpi: {
      activeProjects: 'चालू प्रोजेक्ट्स',
      completedProjects: 'पूर्ण प्रोजेक्ट्स',
      totalCustomers: 'कुल ग्राहक',
      totalIncome: 'कुल आय',
      pendingPayments: 'बकाया भुगतान',
      totalExpenses: 'कुल खर्च',
      monthlyProfit: 'मासिक लाभ / हानि',
    },
    common: {
      search: 'खोजें...',
      add: 'नया जोड़ें',
      edit: 'बदलें',
      delete: 'हटाएं',
      save: 'सेव करें',
      cancel: 'रद्द करें',
      whatsapp: 'व्हाट्सऐप',
      call: 'कॉल करें',
      all: 'सभी',
      status: 'स्थिति',
      actions: 'विकल्प',
      date: 'तारीख',
      amount: 'राशि',
      project: 'प्रोजेक्ट',
      customer: 'ग्राहक',
      noData: 'कोई रिकॉर्ड नहीं मिला',
    },
  },
};

export const PROJECT_TYPE_HI: Record<ProjectType, string> = {
  'Complete house construction': 'संपूर्ण मकान निर्माण',
  'Residential building construction': 'आवासीय भवन निर्माण',
  'Slab construction': 'छत / स्लैब निर्माण',
  'Balcony and gallery construction': 'बालकनी और गैलरी निर्माण',
  'Boundary wall construction': 'बाउंड्री वॉल निर्माण',
  'Staircase construction': 'सीढ़ी (जीना) निर्माण',
  'Renovation and repair work': 'मरम्मत एवं नवीनीकरण कार्य',
  '3D house design': '3D हाउस डिज़ाइन',
};

export const STATUS_HI: Record<ProjectStatus, string> = {
  Planning: 'योजना चरण',
  'In Progress': 'कार्य प्रगति पर',
  'On Hold': 'रुका हुआ',
  Completed: 'पूर्ण',
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
}
