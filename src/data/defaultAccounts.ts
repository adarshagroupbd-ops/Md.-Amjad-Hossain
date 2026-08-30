import { AccountRecord } from '../types';

// Generate some sample dates relative to current period
const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
const currentDate = String(now.getDate()).padStart(2, '0');

const todayStr = `${currentYear}-${currentMonth}-${currentDate}`;

export const INITIAL_ACCOUNTS: AccountRecord[] = [
  {
    id: 'acc-1',
    date: `${todayStr}T09:30:00.000Z`,
    type: 'income',
    title: 'তানভীর হাসান (WhatsApp অর্ডার)',
    amount: 1050,
    category: 'খাবার বিক্রি',
    paymentMethod: 'bKash',
    paymentStatus: 'paid',
    customerName: 'তানভীর হাসান',
    customerPhone: '01812345678',
    customerAddress: 'ধানমন্ডি ২৭, ঢাকা',
    items: [
      { itemId: '1', name: 'কাচ্চি বিরিয়ানি (স্পেশাল)', price: 320, quantity: 2, subtotal: 640 },
      { itemId: '3', name: 'চিকেন চাপ', price: 180, quantity: 2, subtotal: 360 },
      { itemId: '6', name: 'বোরহানি (১ গ্লাস)', price: 50, quantity: 1, subtotal: 50 },
    ],
    note: 'ঝাল কম হবে',
  },
  {
    id: 'acc-2',
    date: `${todayStr}T11:15:00.000Z`,
    type: 'expense',
    title: 'দৈনিক বাজার ও কাঁচামাল ক্রয়',
    amount: 1850,
    category: 'কাঁচামাল',
    paymentMethod: 'Cash',
    paymentStatus: 'paid',
    note: 'চাল, তেল, পেঁয়াজ ও তাজা শাকসবজি',
  },
  {
    id: 'acc-3',
    date: `${todayStr}T13:45:00.000Z`,
    type: 'income',
    title: 'সরাসরি রেস্টুরেন্ট ক্যাশ সেল',
    amount: 2400,
    category: 'খাবার বিক্রি',
    paymentMethod: 'Cash',
    paymentStatus: 'paid',
    items: [
      { itemId: '2', name: 'ভুনা খিচুড়ি ও বিফ', price: 280, quantity: 5, subtotal: 1400 },
      { itemId: '5', name: 'স্পেশাল ফালুদা', price: 150, quantity: 4, subtotal: 600 },
      { itemId: '6', name: 'বোরহানি (১ গ্লাস)', price: 50, quantity: 8, subtotal: 400 },
    ],
  },
  {
    id: 'acc-4',
    date: `${todayStr}T15:20:00.000Z`,
    type: 'income',
    title: 'রাকিব আহমেদ (হোম ডেলিভারি)',
    amount: 720,
    category: 'খাবার বিক্রি',
    paymentMethod: 'Nagad',
    paymentStatus: 'paid',
    customerName: 'রাকিব আহমেদ',
    customerPhone: '01799887766',
    customerAddress: 'মিরপুর ১০, ব্লক সি',
    items: [
      { itemId: '4', name: 'চিকেন রোস্ট ও পোলাও কম্বো', price: 260, quantity: 2, subtotal: 520 },
      { itemId: '6', name: 'বোরহানি (১ গ্লাস)', price: 50, quantity: 2, subtotal: 100 },
      { itemId: '7', name: 'শাহী ফিরনি', price: 100, quantity: 1, subtotal: 100 },
    ],
  },
  {
    id: 'acc-5',
    date: `${currentYear}-${currentMonth}-05T10:00:00.000Z`,
    type: 'expense',
    title: 'গ্যাস সিলিন্ডার ও ইউটিলিটি',
    amount: 3200,
    category: 'ইউটিলিটি বিল',
    paymentMethod: 'Cash',
    paymentStatus: 'paid',
    note: '২টি বাণিজ্যিক গ্যাস সিলিন্ডার',
  },
  {
    id: 'acc-6',
    date: `${currentYear}-${currentMonth}-08T18:30:00.000Z`,
    type: 'income',
    title: 'কর্পোরেট লাঞ্চ বক্স অর্ডার',
    amount: 6500,
    category: 'খাবার বিক্রি',
    paymentMethod: 'Online',
    paymentStatus: 'paid',
    customerName: 'আইটি হাব বাংলাদেশ',
    items: [
      { itemId: '1', name: 'কাচ্চি বিরিয়ানি (স্পেশাল)', price: 320, quantity: 20, subtotal: 6400 },
      { itemId: '6', name: 'বোরহানি (১ গ্লাস)', price: 50, quantity: 20, subtotal: 1000 },
    ],
  },
  {
    id: 'acc-7',
    date: `${currentYear}-01-15T12:00:00.000Z`,
    type: 'income',
    title: 'বাৎসরিক ইভেন্ট ক্যাটারিং',
    amount: 18500,
    category: 'খাবার বিক্রি',
    paymentMethod: 'Online',
    paymentStatus: 'paid',
    note: 'নববর্ষ স্পেশাল পার্টি ক্যাটারিং',
  },
  {
    id: 'acc-8',
    date: `${currentYear}-02-10T14:00:00.000Z`,
    type: 'expense',
    title: 'রেস্টুরেন্ট কিচেন রক্ষণাবেক্ষণ',
    amount: 4500,
    category: 'অন্যান্য',
    paymentMethod: 'Cash',
    paymentStatus: 'paid',
    note: 'ওভেন ও চিমনি সার্ভিসিং',
  },
];
