import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import { StoreState, Purchase, Invoice, PurchaseStatus } from './types';
import { addDays, subDays } from 'date-fns';

const MOCK_USER = {
  id: 'user-1',
  name: 'Maria Rodriguez',
  email: 'maria@example.com',
  phone: '+1 555 0123',
  emailVerified: true,
};

const MOCK_STORES = [
  { id: 'store-1', userId: 'user-1', name: 'El Carnet - Main St', address: '123 Main St, City' },
  { id: 'store-2', userId: 'user-1', name: 'El Carnet - Downtown', address: '456 Broad Ave, City' },
];

const MOCK_CUSTOMERS = [
  { id: 'cust-1', name: 'Juan Perez', phone: '555-1111', customerCode: 'JP-1928', storeIds: ['store-1'], notes: 'Regular customer' },
  { id: 'cust-2', name: 'Ana Garcia', phone: '555-2222', customerCode: 'AG-8372', storeIds: ['store-1', 'store-2'], notes: 'Late payer' },
  { id: 'cust-3', name: 'Carlos Lopez', phone: '555-3333', customerCode: 'CL-2291', storeIds: ['store-2'], notes: '' },
];

const MOCK_PURCHASES: Purchase[] = [
  { 
    id: 'pur-1', customerId: 'cust-1', storeId: 'store-1', 
    description: 'Groceries - Weekly', amount: 150.00, remainingAmount: 0, 
    status: 'paid', date: subDays(new Date(), 10).toISOString() 
  },
  { 
    id: 'pur-2', customerId: 'cust-1', storeId: 'store-1', 
    description: 'Special Order - Meat', amount: 75.50, remainingAmount: 75.50, 
    status: 'unpaid', date: subDays(new Date(), 2).toISOString() 
  },
  { 
    id: 'pur-3', customerId: 'cust-2', storeId: 'store-1', 
    description: 'Drinks and Snacks', amount: 45.00, remainingAmount: 20.00, 
    status: 'partial', date: subDays(new Date(), 5).toISOString() 
  },
];

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      user: MOCK_USER,
      isAuthenticated: true, // Default to true for mockup convenience
      stores: MOCK_STORES,
      customers: MOCK_CUSTOMERS,
      purchases: MOCK_PURCHASES,
      invoices: [],
      activeStoreId: 'store-1',

      login: (email) => set({ 
        isAuthenticated: true,
        user: { ...MOCK_USER, email }
      }),

      logout: () => set({ isAuthenticated: false, user: null }),

      updateProfile: (data) => set((state) => ({
        user: state.user ? { ...state.user, ...data } : null
      })),

      addStore: (storeData) => set((state) => {
        const newStore = {
          ...storeData,
          id: `store-${nanoid(6)}`,
          userId: state.user?.id || 'user-1',
        };
        return { stores: [...state.stores, newStore] };
      }),

      updateStore: (id, data) => set((state) => ({
        stores: state.stores.map(s => s.id === id ? { ...s, ...data } : s)
      })),

      deleteStore: (id) => set((state) => ({
        stores: state.stores.filter(s => s.id !== id),
        // If active store is deleted, switch to another one or null
        activeStoreId: state.activeStoreId === id ? (state.stores.find(s => s.id !== id)?.id || null) : state.activeStoreId
      })),

      setActiveStore: (id) => set({ activeStoreId: id }),

      addCustomer: (customerData) => set((state) => {
        const newCustomer = {
          ...customerData,
          id: `cust-${nanoid(6)}`,
          customerCode: `${customerData.name.substring(0, 2).toUpperCase()}-${nanoid(4).toUpperCase()}`,
        };
        return { customers: [...state.customers, newCustomer] };
      }),

      updateCustomer: (id, data) => set((state) => ({
        customers: state.customers.map(c => c.id === id ? { ...c, ...data } : c)
      })),

      deleteCustomer: (id) => {
        const state = get();
        const customerPurchases = state.purchases.filter(p => p.customerId === id);
        const hasUnpaid = customerPurchases.some(p => p.status !== 'paid');

        if (hasUnpaid) {
          return { success: false, error: "Cannot delete customer with outstanding debt." };
        }

        set({
          customers: state.customers.filter(c => c.id !== id)
        });
        return { success: true };
      },

      addPurchase: (purchaseData) => set((state) => {
        const newPurchase: Purchase = {
          ...purchaseData,
          id: `pur-${nanoid(6)}`,
          remainingAmount: purchaseData.amount,
          status: 'unpaid',
          date: new Date().toISOString(),
        };
        return { purchases: [newPurchase, ...state.purchases] };
      }),

      makePayment: (customerId, amount, purchaseIds) => {
        const state = get();
        let remainingPayment = amount;
        let paidItems: { purchaseId: string, description: string, originalAmount: number, paidAmount: number }[] = [];
        
        // Get relevant purchases (sorted by oldest if no IDs provided, or by ID)
        let targetPurchases = state.purchases.filter(p => 
          p.customerId === customerId && 
          p.storeId === state.activeStoreId && 
          p.status !== 'paid'
        );

        if (purchaseIds && purchaseIds.length > 0) {
          targetPurchases = targetPurchases.filter(p => purchaseIds.includes(p.id));
        } else {
          // Sort by oldest first for automatic allocation
          targetPurchases.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        }

        const updatedPurchases = [...state.purchases];
        const newPurchases: Purchase[] = [];

        for (const purchase of targetPurchases) {
          if (remainingPayment <= 0) break;

          const paymentForThis = Math.min(purchase.remainingAmount, remainingPayment);
          const purchaseIndex = updatedPurchases.findIndex(p => p.id === purchase.id);
          
          if (purchaseIndex !== -1) {
            const p = updatedPurchases[purchaseIndex];
            const newRemaining = p.remainingAmount - paymentForThis;
            
            paidItems.push({
              purchaseId: p.id,
              description: p.description,
              originalAmount: p.amount,
              paidAmount: paymentForThis
            });

            updatedPurchases[purchaseIndex] = {
              ...p,
              remainingAmount: newRemaining,
              status: newRemaining <= 0.01 ? 'paid' : 'partial' // epsilon for float math
            };

            remainingPayment -= paymentForThis;
          }
        }

        // If there's still remaining payment (overpayment) - logic not strictly defined in prompt, 
        // but usually credit. For now, we'll just track what was paid. 
        // Prompt says: "Partial payments generate new unpaid purchase for remaining balance" 
        // Wait, that logic in prompt is: "When a customer pays partially: Mark selected purchase(s) as 'Paid', Create a new unpaid purchase with the remaining balance"
        // That's a specific logic for "Batch Payment" where amount is LESS.
        // Let's strictly follow the "Batch Payment" logic described:
        // "If amount covers all selected purchases -> mark all Paid"
        // "If amount is less -> Mark selected purchases as Paid, Automatically create one new unpaid purchase containing the remaining balance"
        
        // RETHINKING LOGIC BASED ON PROMPT SPECIFICS:
        
        // Let's re-implement strictly as requested for "Batch Payment" (Section 6.2)
        // "Customer selects multiple purchases and pays once."
        // Logic:
        // 1. If amount covers all selected purchases -> mark all Paid
        // 2. If amount is less -> Mark selected purchases as Paid?? AND create new unpaid?
        // Actually, usually you pay off specific ones. 
        // The prompt says: "Mark selected purchases as Paid", then "Create one new unpaid purchase containing the remaining balance". 
        // This implies the debt is consolidated? 
        // Example: Purchase A ($50), Purchase B ($50). Total $100.
        // Customer pays $80.
        // "Mark selected purchases as Paid" -> A and B become Paid.
        // "Create one new unpaid purchase containing the remaining balance" -> New Purchase C ($20) is created.
        // This is essentially "Consolidate and Pay Partial".
        
        // Let's implement that specific logic if purchaseIds are provided.
        
        if (purchaseIds && purchaseIds.length > 0) {
           // Reset logic for this specific flow
           remainingPayment = amount;
           paidItems = [];
           
           const selectedPurchases = state.purchases.filter(p => purchaseIds.includes(p.id));
           const totalDebt = selectedPurchases.reduce((sum, p) => sum + p.remainingAmount, 0);
           
           // Mark all selected as PAID
           selectedPurchases.forEach(p => {
             const idx = updatedPurchases.findIndex(up => up.id === p.id);
             if (idx !== -1) {
               paidItems.push({
                 purchaseId: p.id,
                 description: p.description,
                 originalAmount: p.amount,
                 paidAmount: p.remainingAmount // We are clearing this debt
               });
               
               updatedPurchases[idx] = {
                 ...updatedPurchases[idx],
                 remainingAmount: 0,
                 status: 'paid'
               };
             }
           });

           // If payment was less than total debt, create new purchase for difference
           if (amount < totalDebt) {
             const remainingDebt = totalDebt - amount;
             const newPurchase: Purchase = {
               id: `pur-${nanoid(6)}`,
               customerId,
               storeId: state.activeStoreId!,
               description: `Balance Forward (Consolidated ${selectedPurchases.length} items)`,
               amount: remainingDebt,
               remainingAmount: remainingDebt,
               status: 'unpaid',
               date: new Date().toISOString()
             };
             newPurchases.push(newPurchase);
           }
        } else {
           // Single purchase or general payment logic (fallback)
           // If it's a general payment without selection, we just pay oldest first (standard logic implemented above)
           // But let's stick to the standard logic I wrote first for "general" payment if no IDs passed.
        }

        // Create Invoice
        const invoice: Invoice = {
          id: `inv-${nanoid(6)}`,
          customerId,
          storeId: state.activeStoreId!,
          totalAmount: paidItems.reduce((sum, item) => sum + item.paidAmount, 0), // Amount actually paid
          paidAmount: amount,
          remainingAmount: 0, // This invoice is for the payment itself
          date: new Date().toISOString(),
          items: paidItems
        };

        set({ 
          purchases: [...updatedPurchases, ...newPurchases],
          invoices: [invoice, ...state.invoices]
        });

        return invoice.id;
      }
    }),
    {
      name: 'el-carnet-storage',
    }
  )
);
