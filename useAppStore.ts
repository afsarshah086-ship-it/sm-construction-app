import { useState, useEffect, useCallback } from 'react';
import {
  AppSettings,
  AppState,
  AttendanceStatus,
  Customer,
  CustomerEnquiry,
  Estimate,
  FinancialTransaction,
  GalleryPhoto,
  LabourPayment,
  LabourWorker,
  MaterialEntry,
  MaterialItem,
  ProgressUpdate,
  Project,
} from '../types';
import { hashPasscode, INITIAL_SAMPLE_STATE } from './seedData';

const STORAGE_KEY = 'sm_construction_app_state_v1';
const AUTH_SESSION_KEY = 'sm_construction_admin_session_v1';

const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (parsed && Array.isArray(parsed.projects) && parsed.settings) {
        return {
          ...INITIAL_SAMPLE_STATE,
          ...parsed,
          settings: {
            ...INITIAL_SAMPLE_STATE.settings,
            ...parsed.settings,
          },
        };
      }
    }
  } catch (err) {
    console.error('Failed to load stored state:', err);
  }
  return INITIAL_SAMPLE_STATE;
}

export function useAppStore() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === 'authenticated';
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<{ id: number; message: string; type: 'success' | 'error' } | null>(null);

  const notify = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Initialize default hashed PIN if empty
  useEffect(() => {
    let mounted = true;
    const initHash = async () => {
      if (!state.settings.adminPinHash) {
        const defaultHash = await hashPasscode('2026');
        if (mounted) {
          setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, adminPinHash: defaultHash },
          }));
        }
      }
      if (mounted) {
        setIsLoading(false);
      }
    };
    initHash();
    return () => {
      mounted = false;
    };
  }, [state.settings.adminPinHash]);

  // Persist state to localStorage cleanly
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Storage quota exceeded or unavailable:', err);
    }
  }, [state]);

  // Auth actions
  const loginAdmin = async (email: string, passcode: string): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();
    const targetEmail = state.settings.adminEmail.trim().toLowerCase();
    const expectedHash = state.settings.adminPinHash || (await hashPasscode('2026'));
    const inputHash = await hashPasscode(passcode);

    if (cleanEmail === targetEmail && inputHash === expectedHash) {
      setIsAdmin(true);
      try {
        sessionStorage.setItem(AUTH_SESSION_KEY, 'authenticated');
      } catch {
        // ignore storage errors
      }
      notify('Signed in as Admin');
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
    notify('Signed out safely');
  };

  // Public Enquiry submission (No login required)
  const submitEnquiry = (
    payload: Omit<CustomerEnquiry, 'id' | 'status' | 'createdAt'>
  ) => {
    const newEnq: CustomerEnquiry = {
      ...payload,
      id: uid('enq'),
      status: 'New',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({
      ...prev,
      enquiries: [newEnq, ...prev.enquiries],
    }));
    notify('Enquiry submitted! Our team will contact you shortly.');
    return newEnq;
  };

  const updateEnquiryStatus = (id: string, status: CustomerEnquiry['status']) => {
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) => (e.id === id ? { ...e, status } : e)),
    }));
  };

  const deleteEnquiry = (id: string) => {
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.filter((e) => e.id !== id),
    }));
    notify('Enquiry removed');
  };

  // Customers CRUD
  const addCustomer = (payload: Omit<Customer, 'id' | 'createdAt'>): Customer => {
    const item: Customer = {
      ...payload,
      id: uid('cust'),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, customers: [item, ...prev.customers] }));
    notify(`Customer "${item.name}" added`);
    return item;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    notify('Customer record updated');
  };

  const deleteCustomer = (id: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== id),
    }));
    notify('Customer record deleted');
  };

  const convertEnquiryToCustomer = (enquiry: CustomerEnquiry) => {
    const existing = state.customers.find((c) => c.phone.replace(/\D/g, '') === enquiry.phone.replace(/\D/g, ''));
    const customer =
      existing ||
      addCustomer({
        name: enquiry.customerName,
        phone: enquiry.phone,
        address: enquiry.siteAddress,
        notes: `Converted from enquiry (${enquiry.projectType}): ${enquiry.message}`,
      });
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) =>
        e.id === enquiry.id ? { ...e, status: 'Converted', customerId: customer.id } : e
      ),
    }));
    notify(`Converted "${enquiry.customerName}" to customer directory`);
    return customer;
  };

  // Projects CRUD
  const addProject = (payload: Omit<Project, 'id' | 'updates' | 'createdAt'>): Project => {
    const item: Project = {
      ...payload,
      id: uid('proj'),
      updates: [
        {
          id: uid('upd'),
          date: new Date().toISOString().split('T')[0],
          title: 'Project registered',
          notes: `Contract initiated for ${payload.type}.`,
          progressPercent: payload.progressPercent || 0,
        },
      ],
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, projects: [item, ...prev.projects] }));
    notify(`Project "${item.name}" created`);
    return item;
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
    notify('Project updated');
  };

  const deleteProject = (id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
    notify('Project deleted');
  };

  const addProjectUpdate = (
    projectId: string,
    updatePayload: Omit<ProgressUpdate, 'id'>
  ) => {
    const newUpd: ProgressUpdate = { ...updatePayload, id: uid('upd') };
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const nextStatus =
          updatePayload.progressPercent >= 100
            ? 'Completed'
            : p.status === 'Planning' && updatePayload.progressPercent > 0
            ? 'In Progress'
            : p.status;
        return {
          ...p,
          progressPercent: updatePayload.progressPercent,
          status: nextStatus,
          updates: [newUpd, ...p.updates],
        };
      }),
    }));
    notify('Site progress update logged');
  };

  // Estimates CRUD
  const saveEstimate = (payload: Omit<Estimate, 'id' | 'quoteNumber' | 'createdAt'>): Estimate => {
    const count = state.estimates.length + 105;
    const est: Estimate = {
      ...payload,
      id: uid('est'),
      quoteNumber: `SM-Q-${new Date().getFullYear()}-${count}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, estimates: [est, ...prev.estimates] }));
    notify(`Quotation ${est.quoteNumber} saved`);
    return est;
  };

  const deleteEstimate = (id: string) => {
    setState((prev) => ({
      ...prev,
      estimates: prev.estimates.filter((e) => e.id !== id),
    }));
    notify('Quotation deleted');
  };

  // Financial Transactions CRUD
  const addTransaction = (payload: Omit<FinancialTransaction, 'id' | 'createdAt'>) => {
    const tx: FinancialTransaction = {
      ...payload,
      id: uid('tx'),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, transactions: [tx, ...prev.transactions] }));
    notify(`${tx.type === 'income' ? 'Payment received' : 'Expense recorded'}`);
    return tx;
  };

  const deleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    notify('Transaction deleted');
  };

  // Labour Management
  const addWorker = (payload: Omit<LabourWorker, 'id'>) => {
    const worker: LabourWorker = { ...payload, id: uid('wrk') };
    setState((prev) => ({ ...prev, workers: [worker, ...prev.workers] }));
    notify(`Added "${worker.name}"`);
    return worker;
  };

  const updateWorker = (id: string, updates: Partial<LabourWorker>) => {
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((w) => (w.id === id ? { ...w, ...updates } : w)),
    }));
    notify('Worker updated');
  };

  const deleteWorker = (id: string) => {
    setState((prev) => ({
      ...prev,
      workers: prev.workers.filter((w) => w.id !== id),
    }));
    notify('Worker removed');
  };

  const markAttendance = (
    date: string,
    workerId: string,
    status: AttendanceStatus,
    projectId?: string
  ) => {
    const worker = state.workers.find((w) => w.id === workerId);
    if (!worker) return;
    const wageEarned =
      status === 'Present' ? worker.dailyWage : status === 'Half-Day' ? Math.round(worker.dailyWage / 2) : 0;

    setState((prev) => {
      const existingIdx = prev.attendance.findIndex(
        (a) => a.date === date && a.workerId === workerId
      );
      if (existingIdx >= 0) {
        const next = [...prev.attendance];
        next[existingIdx] = {
          ...next[existingIdx],
          status,
          wageEarned,
          projectId: projectId || worker.assignedProjectId,
        };
        return { ...prev, attendance: next };
      }
      return {
        ...prev,
        attendance: [
          {
            id: uid('att'),
            date,
            workerId,
            projectId: projectId || worker.assignedProjectId,
            status,
            wageEarned,
          },
          ...prev.attendance,
        ],
      };
    });
  };

  const addLabourPayment = (
    payload: Omit<LabourPayment, 'id'>,
    alsoRecordExpense = true
  ) => {
    const lp: LabourPayment = { ...payload, id: uid('lp') };
    const worker = state.workers.find((w) => w.id === payload.workerId);
    setState((prev) => {
      const nextTx = alsoRecordExpense
        ? [
            {
              id: uid('tx'),
              date: payload.date,
              type: 'expense' as const,
              category: 'Labour Payment' as const,
              projectId: payload.projectId,
              labourId: payload.workerId,
              amount: payload.amount,
              paymentMode: payload.mode,
              description: `Wage payout to ${worker?.name || 'Worker'}${payload.notes ? ` — ${payload.notes}` : ''}`,
              createdAt: payload.date,
            },
            ...prev.transactions,
          ]
        : prev.transactions;

      return {
        ...prev,
        labourPayments: [lp, ...prev.labourPayments],
        transactions: nextTx,
      };
    });
    notify(`Paid ${worker?.name || 'worker'} ₹${payload.amount}`);
  };

  // Materials Management
  const addMaterial = (payload: Omit<MaterialItem, 'id' | 'lastUpdated'>) => {
    const item: MaterialItem = {
      ...payload,
      id: uid('mat'),
      lastUpdated: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, materials: [item, ...prev.materials] }));
    notify(`Added material "${item.name}"`);
  };

  const deleteMaterial = (id: string) => {
    setState((prev) => ({
      ...prev,
      materials: prev.materials.filter((m) => m.id !== id),
    }));
    notify('Material deleted');
  };

  const recordMaterialEntry = (
    payload: Omit<MaterialEntry, 'id' | 'totalCost'>,
    alsoRecordExpense = true
  ) => {
    const mat = state.materials.find((m) => m.id === payload.materialId);
    if (!mat) return;
    if (payload.entryType === 'usage' && payload.quantity > mat.stockQty) {
      notify(`Insufficient stock! Available: ${mat.stockQty} ${mat.unit}`, 'error');
      return;
    }

    const totalCost = Math.round(payload.quantity * payload.unitRate);
    const entry: MaterialEntry = { ...payload, id: uid('me'), totalCost };

    setState((prev) => {
      const updatedMaterials = prev.materials.map((m) => {
        if (m.id !== payload.materialId) return m;
        const nextQty =
          payload.entryType === 'purchase'
            ? m.stockQty + payload.quantity
            : Math.max(0, m.stockQty - payload.quantity);
        return {
          ...m,
          stockQty: nextQty,
          unitRate: payload.entryType === 'purchase' ? payload.unitRate : m.unitRate,
          supplierName: payload.supplierName || m.supplierName,
          lastUpdated: payload.date,
        };
      });

      const nextTx =
        payload.entryType === 'purchase' && alsoRecordExpense
          ? [
              {
                id: uid('tx'),
                date: payload.date,
                type: 'expense' as const,
                category: 'Material Purchase' as const,
                projectId: payload.projectId,
                amount: totalCost,
                paymentMode: 'Bank Transfer' as const,
                description: `Purchased ${payload.quantity} ${mat.unit} ${mat.name}${payload.supplierName ? ` (${payload.supplierName})` : ''}`,
                createdAt: payload.date,
              },
              ...prev.transactions,
            ]
          : prev.transactions;

      return {
        ...prev,
        materials: updatedMaterials,
        materialEntries: [entry, ...prev.materialEntries],
        transactions: nextTx,
      };
    });

    notify(
      payload.entryType === 'purchase'
        ? `Added ${payload.quantity} ${mat.unit} to ${mat.name}`
        : `Issued ${payload.quantity} ${mat.unit} to project`
    );
  };

  // Photo Gallery
  const addGalleryPhoto = (payload: Omit<GalleryPhoto, 'id'>) => {
    const photo: GalleryPhoto = { ...payload, id: uid('gal') };
    setState((prev) => ({ ...prev, gallery: [photo, ...prev.gallery] }));
    notify('Photo added to gallery');
  };

  const deleteGalleryPhoto = (id: string) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id),
    }));
    notify('Photo removed');
  };

  // Settings & Data Tools
  const updateSettings = async (updates: Partial<AppSettings>, newPasscode?: string) => {
    const pinHash = newPasscode ? await hashPasscode(newPasscode) : state.settings.adminPinHash;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...updates,
        adminPinHash: pinHash,
      },
    }));
    notify('Company & security settings saved');
  };

  const resetToSampleData = async () => {
    const defaultHash = await hashPasscode('2026');
    const fresh: AppState = {
      ...INITIAL_SAMPLE_STATE,
      settings: { ...INITIAL_SAMPLE_STATE.settings, adminPinHash: defaultHash },
    };
    setState(fresh);
    notify('Restored sample construction data');
  };

  const importBackupJson = (rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as AppState;
      if (!parsed || !Array.isArray(parsed.projects) || !Array.isArray(parsed.customers)) {
        notify('Invalid backup JSON file', 'error');
        return false;
      }
      setState(parsed);
      notify('Backup data restored successfully');
      return true;
    } catch {
      notify('Could not parse backup file', 'error');
      return false;
    }
  };

  return {
    state,
    isLoading,
    isAdmin,
    toast,
    notify,
    loginAdmin,
    logoutAdmin,
    submitEnquiry,
    updateEnquiryStatus,
    deleteEnquiry,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    convertEnquiryToCustomer,
    addProject,
    updateProject,
    deleteProject,
    addProjectUpdate,
    saveEstimate,
    deleteEstimate,
    addTransaction,
    deleteTransaction,
    addWorker,
    updateWorker,
    deleteWorker,
    markAttendance,
    addLabourPayment,
    addMaterial,
    deleteMaterial,
    recordMaterialEntry,
    addGalleryPhoto,
    deleteGalleryPhoto,
    updateSettings,
    resetToSampleData,
    importBackupJson,
  };
}
