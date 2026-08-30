export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  image?: string;
  driveId?: string;
}

export interface CartState {
  [itemId: string]: number;
}

export interface RestaurantConfig {
  restaurantName: string;
  tagline: string;
  whatsappNumber: string;
  driveFolderUrl: string;
  adminPassword?: string;
}

export interface OrderFormData {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerNote: string;
}

export type TransactionType = 'income' | 'expense';
export type PaymentStatus = 'paid' | 'due' | 'pending';

export interface OrderItemSummary {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface AccountRecord {
  id: string;
  date: string; // ISO string e.g. "2026-08-30T10:30:00.000Z"
  type: TransactionType; // 'income' (বিক্রি/আয়) or 'expense' (খরচ)
  title: string; // যেমন: "মোঃ সাব্বির আহমেদ (WhatsApp অর্ডার)" or "কাঁচামাল ক্রয়"
  amount: number;
  category: string; // e.g. "খাবার বিক্রি", "ডেলিভারি", "কাঁচামাল", "কর্মচারী বেতন", "ইউটিলিটি বিল", "অন্যান্য"
  paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Online' | 'Due';
  paymentStatus: PaymentStatus;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  items?: OrderItemSummary[];
  note?: string;
}
