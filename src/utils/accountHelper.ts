import { AccountRecord } from '../types';
import { toBengaliNumber } from './imageHelper';

export const BENGALI_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

export const formatBengaliDate = (isoString: string): string => {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const day = toBengaliNumber(d.getDate());
    const monthName = BENGALI_MONTHS[d.getMonth()];
    const year = toBengaliNumber(d.getFullYear());
    return `${day} ${monthName}, ${year}`;
  } catch {
    return isoString;
  }
};

export const formatBengaliTime = (isoString: string): string => {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '';
    let hours = d.getHours();
    const minutes = d.getMinutes();
    const ampm = hours >= 12 ? 'বিকাল/রাত' : 'সকাল';
    hours = hours % 12 || 12;
    const minStr = String(minutes).padStart(2, '0');
    return `${ampm} ${toBengaliNumber(hours)}:${toBengaliNumber(minStr)}`;
  } catch {
    return '';
  }
};

export interface DailySummary {
  date: string;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  totalOrders: number;
  records: AccountRecord[];
}

export interface MonthlySummary {
  year: number;
  month: number;
  monthName: string;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  totalOrders: number;
  dailyBreakdown: {
    day: number;
    income: number;
    expense: number;
    profit: number;
    orderCount: number;
  }[];
  records: AccountRecord[];
}

export interface YearlySummary {
  year: number;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  totalOrders: number;
  monthlyBreakdown: {
    month: number;
    monthName: string;
    income: number;
    expense: number;
    profit: number;
    orderCount: number;
  }[];
  records: AccountRecord[];
}

// Calculate Daily Summary
export const getDailySummary = (records: AccountRecord[], selectedDate: string): DailySummary => {
  // selectedDate is 'YYYY-MM-DD'
  const filtered = records.filter((r) => {
    const d = new Date(r.date);
    const dateStr = d.toISOString().split('T')[0];
    return dateStr === selectedDate;
  });

  const totalIncome = filtered
    .filter((r) => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpense = filtered
    .filter((r) => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalOrders = filtered.filter((r) => r.type === 'income').length;

  return {
    date: selectedDate,
    totalIncome,
    totalExpense,
    netProfit: totalIncome - totalExpense,
    totalOrders,
    records: filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
  };
};

// Calculate Monthly Summary
export const getMonthlySummary = (records: AccountRecord[], year: number, month: number): MonthlySummary => {
  const filtered = records.filter((r) => {
    const d = new Date(r.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const totalIncome = filtered
    .filter((r) => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpense = filtered
    .filter((r) => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dailyBreakdown = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dayRecords = filtered.filter((r) => new Date(r.date).getDate() === day);
    const dayIncome = dayRecords
      .filter((r) => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0);
    const dayExpense = dayRecords
      .filter((r) => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0);
    const orderCount = dayRecords.filter((r) => r.type === 'income').length;

    dailyBreakdown.push({
      day,
      income: dayIncome,
      expense: dayExpense,
      profit: dayIncome - dayExpense,
      orderCount,
    });
  }

  return {
    year,
    month,
    monthName: BENGALI_MONTHS[month],
    totalIncome,
    totalExpense,
    netProfit: totalIncome - totalExpense,
    totalOrders: filtered.filter((r) => r.type === 'income').length,
    dailyBreakdown,
    records: filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
  };
};

// Calculate Yearly Summary
export const getYearlySummary = (records: AccountRecord[], year: number): YearlySummary => {
  const filtered = records.filter((r) => {
    const d = new Date(r.date);
    return d.getFullYear() === year;
  });

  const totalIncome = filtered
    .filter((r) => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpense = filtered
    .filter((r) => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0);

  const monthlyBreakdown = [];

  for (let m = 0; m < 12; m++) {
    const monthRecords = filtered.filter((r) => new Date(r.date).getMonth() === m);
    const monthIncome = monthRecords
      .filter((r) => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0);
    const monthExpense = monthRecords
      .filter((r) => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0);
    const orderCount = monthRecords.filter((r) => r.type === 'income').length;

    monthlyBreakdown.push({
      month: m,
      monthName: BENGALI_MONTHS[m],
      income: monthIncome,
      expense: monthExpense,
      profit: monthIncome - monthExpense,
      orderCount,
    });
  }

  return {
    year,
    totalIncome,
    totalExpense,
    netProfit: totalIncome - totalExpense,
    totalOrders: filtered.filter((r) => r.type === 'income').length,
    monthlyBreakdown,
    records: filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
  };
};

// Export records to CSV
export const exportRecordsToCSV = (records: AccountRecord[], title: string) => {
  const headers = ['আইডি', 'তারিখ', 'ধরণ', 'বিবরণ', 'ক্যাটাগরি', 'পরিমাণ (টাকা)', 'পেমেন্ট মাধ্যম', 'স্ট্যাটাস', 'গ্রাহক', 'নম্বর', 'নোট'];
  
  const rows = records.map((r) => [
    `"${r.id}"`,
    `"${new Date(r.date).toLocaleString('bn-BD')}"`,
    `"${r.type === 'income' ? 'আয়/বিক্রি' : 'খরচ'}"`,
    `"${r.title.replace(/"/g, '""')}"`,
    `"${r.category || ''}"`,
    r.amount,
    `"${r.paymentMethod || 'Cash'}"`,
    `"${r.paymentStatus || 'paid'}"`,
    `"${(r.customerName || '').replace(/"/g, '""')}"`,
    `"${r.customerPhone || ''}"`,
    `"${(r.note || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
