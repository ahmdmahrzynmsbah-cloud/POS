import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface User {
  uid: string;
  email: string;
  role: 'SUPER_ADMIN' | 'OWNER' | 'ADMIN' | 'CASHIER';
  tenantId: string;
  name: string;
}

interface Tenant {
  id: string;
  name: string;
  logo?: string;
  currency: string;
  taxId: string;
  commercialRegister: string;
  taxRate: number;
  taxName: string;
  taxEnabled: boolean;
  isActive: boolean;
}

export interface InventoryItem {
  id: number;
  barcode: string;
  name: string;
  brand: string;
  compatibleCars: string;
  category: string;
  location: string;
  qty: number;
  buyPrice: number;
  sellPrice: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'info' | 'warning' | 'success' | 'error';
}

interface AppState {
  user: User | null;
  tenant: Tenant | null;
  inventory: InventoryItem[];
  notifications: Notification[];
  setUser: (user: User | null) => void;
  setTenant: (tenant: Partial<Tenant>) => void;
  setInventory: (items: InventoryItem[] | ((prev: InventoryItem[]) => InventoryItem[])) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'date' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      inventory: [
        {
          id: 1,
          barcode: "875933832343",
          name: "دريل بطاريه",
          brand: "3A\\350N\\APT",
          compatibleCars: "",
          category: "عدد",
          location: "غير محدد",
          qty: 1,
          buyPrice: 2400,
          sellPrice: 3500,
        },
        {
          id: 2,
          barcode: "949316314115",
          name: "صاروخ تلميع 9 بوصه",
          brand: "2200W",
          compatibleCars: "",
          category: "عدد",
          location: "غير محدد",
          qty: 1,
          buyPrice: 0,
          sellPrice: 4500,
        }
      ],
      tenant: {
        id: 't-1',
        name: 'شركة الأفق للتجارة',
        logo: '',
        currency: 'SAR',
        taxId: '300123456789012',
        commercialRegister: '1010123456',
        taxRate: 15,
        taxName: 'ضريبة القيمة المضافة',
        taxEnabled: true,
        isActive: true,
      }, // default mock tenant
      notifications: [
        {
          id: '1',
          title: 'تنبيه الاشتراك',
          message: 'ينتهي اشتراكك خلال 3 أيام. يرجى التجديد لضمان استمرار الخدمة.',
          date: new Date().toISOString(),
          read: false,
          type: 'warning'
        }
      ],
      setUser: (user) => set({ user }),
      setInventory: (items) => set((state) => ({
        inventory: typeof items === 'function' ? items(state.inventory) : items
      })),
      setTenant: (tenantUpdates) => set((state) => ({ 
        tenant: state.tenant ? { ...state.tenant, ...tenantUpdates } : null 
      })),
      addNotification: (notification) => set((state) => ({
        notifications: [
          {
            ...notification,
            id: Math.random().toString(36).substring(7),
            date: new Date().toISOString(),
            read: false,
          },
          ...state.notifications
        ]
      })),
      markAsRead: (id) => set((state) => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
      })),
      markAllAsRead: () => set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, read: true }))
      })),
      removeNotification: (id) => set((state) => ({
        notifications: state.notifications.filter(n => n.id !== id)
      })),
    }),
    {
      name: 'pos-app-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
