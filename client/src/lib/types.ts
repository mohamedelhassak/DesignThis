export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  emailVerified: boolean;
}

export interface Store {
  id: string;
  userId: string;
  name: string;
  address?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  notes?: string;
  customerCode: string;
  storeIds: string[];
}

export type PurchaseStatus = 'unpaid' | 'partial' | 'paid';

export interface Purchase {
  id: string;
  customerId: string;
  storeId: string;
  description: string;
  amount: number;
  remainingAmount: number;
  status: PurchaseStatus;
  date: string; // ISO string
}

export interface InvoiceItem {
  purchaseId: string;
  description: string;
  originalAmount: number;
  paidAmount: number;
}

export interface Invoice {
  id: string;
  customerId: string;
  storeId: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  date: string; // ISO string
  items: InvoiceItem[];
}

export interface StoreState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  
  // Data
  stores: Store[];
  customers: Customer[];
  purchases: Purchase[];
  invoices: Invoice[];
  
  // UI State
  activeStoreId: string | null;
  
  // Actions
  login: (email: string) => void;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  
  addStore: (store: Omit<Store, 'id' | 'userId'>) => void;
  setActiveStore: (id: string) => void;
  
  addCustomer: (customer: Omit<Customer, 'id' | 'customerCode'>) => void;
  updateCustomer: (id: string, data: Partial<Customer>) => void;
  
  addPurchase: (purchase: Omit<Purchase, 'id' | 'remainingAmount' | 'status' | 'date'>) => void;
  
  // Payment Logic
  makePayment: (customerId: string, amount: number, purchaseIds?: string[]) => string; // returns invoice ID

  // Store Management
  updateStore: (id: string, data: Partial<Store>) => void;
  deleteStore: (id: string) => void;

  // Customer Management
  deleteCustomer: (id: string) => { success: boolean; error?: string };
}
