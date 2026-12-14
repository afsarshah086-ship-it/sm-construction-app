export type Language = 'en' | 'hi';

export type NavTab =
  | 'dashboard'
  | 'customers'
  | 'projects'
  | 'estimates'
  | 'finances'
  | 'labour'
  | 'materials'
  | 'gallery'
  | 'enquiries';

export const PROJECT_TYPES = [
  'Complete house construction',
  'Residential building construction',
  'Slab construction',
  'Balcony and gallery construction',
  'Boundary wall construction',
  'Staircase construction',
  'Renovation and repair work',
  '3D house design',
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export type ProjectStatus = 'Planning' | 'In Progress' | 'On Hold' | 'Completed';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  notes?: string;
  createdAt: string;
}

export interface CustomerEnquiry {
  id: string;
  customerName: string;
  phone: string;
  siteAddress: string;
  projectType: ProjectType;
  estimatedAreaSqFt?: number;
  message: string;
  status: 'New' | 'Contacted' | 'Converted' | 'Closed';
  customerId?: string;
  createdAt: string;
}

export interface ProgressUpdate {
  id: string;
  date: string;
  title: string;
  notes: string;
  progressPercent: number;
}

export interface Project {
  id: string;
  name: string;
  type: ProjectType;
  customerId: string;
  siteAddress: string;
  contractAmount: number;
  startDate: string;
  expectedCompletionDate: string;
  status: ProjectStatus;
  progressPercent: number;
  coverPhotoUrl?: string;
  updates: ProgressUpdate[];
  createdAt: string;
}

export interface EstimateMaterialItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  rate: number;
}

export interface Estimate {
  id: string;
  quoteNumber: string;
  customerName: string;
  customerPhone: string;
  siteAddress: string;
  projectType: ProjectType;
  calculationMode: 'sqft' | 'rft' | 'detailed';
  areaSqFt: number;
  ratePerSqFt: number;
  runningFeet: number;
  ratePerRft: number;
  labourCost: number;
  materials: EstimateMaterialItem[];
  otherCharges: number;
  discount: number;
  totalAmount: number;
  notes: string;
  createdAt: string;
}

export type TransactionType = 'income' | 'expense';

export type TransactionCategory =
  | 'Advance Payment'
  | 'Milestone Payment'
  | 'Final Payment'
  | 'Daily Expense'
  | 'Labour Payment'
  | 'Material Purchase'
  | 'Equipment & Misc';

export interface FinancialTransaction {
  id: string;
  date: string;
  type: TransactionType;
  category: TransactionCategory;
  projectId?: string;
  customerId?: string;
  labourId?: string;
  amount: number;
  paymentMode: 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque';
  description: string;
  createdAt: string;
}

export type AttendanceStatus = 'Present' | 'Half-Day' | 'Absent';

export interface LabourWorker {
  id: string;
  name: string;
  role: 'Mason (Rajmistri)' | 'Helper (Majdoor)' | 'Steel Fixer' | 'Carpenter' | 'Painter' | 'Electrician' | 'Plumber' | 'Contractor';
  phone: string;
  dailyWage: number;
  assignedProjectId?: string;
  joinedDate: string;
  active: boolean;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  workerId: string;
  projectId?: string;
  status: AttendanceStatus;
  wageEarned: number;
}

export interface LabourPayment {
  id: string;
  workerId: string;
  projectId?: string;
  date: string;
  amount: number;
  mode: 'Cash' | 'UPI' | 'Bank Transfer';
  notes: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  unit: string;
  stockQty: number;
  minAlertQty: number;
  unitRate: number;
  supplierName: string;
  supplierPhone: string;
  lastUpdated: string;
}

export interface MaterialEntry {
  id: string;
  materialId: string;
  entryType: 'purchase' | 'usage';
  quantity: number;
  unitRate: number;
  totalCost: number;
  projectId?: string;
  supplierName?: string;
  date: string;
  notes: string;
}

export type GalleryCategory = 'Before' | 'Site Progress' | 'After' | '3D Design';

export interface GalleryPhoto {
  id: string;
  title: string;
  projectId?: string;
  category: GalleryCategory;
  imageUrl: string;
  beforeImageUrl?: string;
  capturedDate: string;
  notes?: string;
}

export interface AppSettings {
  companyName: string;
  companyPhone: string;
  companyWhatsApp: string;
  companyEmail: string;
  companyAddress: string;
  gstNumber?: string;
  adminEmail: string;
  adminPinHash: string;
}

export interface AppState {
  customers: Customer[];
  enquiries: CustomerEnquiry[];
  projects: Project[];
  estimates: Estimate[];
  transactions: FinancialTransaction[];
  workers: LabourWorker[];
  attendance: AttendanceRecord[];
  labourPayments: LabourPayment[];
  materials: MaterialItem[];
  materialEntries: MaterialEntry[];
  gallery: GalleryPhoto[];
  settings: AppSettings;
}
