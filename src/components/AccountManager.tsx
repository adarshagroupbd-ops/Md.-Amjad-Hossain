import React, { useState } from 'react';
import { AccountRecord, TransactionType, PaymentStatus } from '../types';
import {
  BENGALI_MONTHS,
  formatBengaliDate,
  formatBengaliTime,
  getDailySummary,
  getMonthlySummary,
  getYearlySummary,
  exportRecordsToCSV,
} from '../utils/accountHelper';
import { toBengaliNumber } from '../utils/imageHelper';
import {
  Calendar,
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  Trash2,
  Download,
  Filter,
  Search,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingBag,
  Receipt,
  Printer,
  ChevronLeft,
  ChevronRight,
  X,
  FileSpreadsheet,
} from 'lucide-react';

interface AccountManagerProps {
  records: AccountRecord[];
  onAddRecord: (record: Omit<AccountRecord, 'id'>) => void;
  onDeleteRecord: (id: string) => void;
  onUpdateStatus: (id: string, status: PaymentStatus) => void;
}

export const AccountManager: React.FC<AccountManagerProps> = ({
  records,
  onAddRecord,
  onDeleteRecord,
  onUpdateStatus,
}) => {
  // Period Mode: 'daily' | 'monthly' | 'yearly'
  const [viewMode, setViewMode] = useState<'daily' | 'monthly' | 'yearly'>('daily');

  // Selected periods
  const today = new Date();
  const todayDateStr = today.toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayDateStr);
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());

  // Filter & Search
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Transaction Form Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newType, setNewType] = useState<TransactionType>('income');
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCategory, setNewCategory] = useState('খাবার বিক্রি');
  const [newPaymentMethod, setNewPaymentMethod] = useState<'Cash' | 'bKash' | 'Nagad' | 'Online' | 'Due'>('Cash');
  const [newPaymentStatus, setNewPaymentStatus] = useState<PaymentStatus>('paid');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newDate, setNewDate] = useState(todayDateStr);
  const [newNote, setNewNote] = useState('');
  const [formError, setFormError] = useState('');

  // Summaries
  const dailySummary = getDailySummary(records, selectedDate);
  const monthlySummary = getMonthlySummary(records, selectedYear, selectedMonth);
  const yearlySummary = getYearlySummary(records, selectedYear);

  // Active records to display
  let currentRecords: AccountRecord[] = [];
  if (viewMode === 'daily') {
    currentRecords = dailySummary.records;
  } else if (viewMode === 'monthly') {
    currentRecords = monthlySummary.records;
  } else {
    currentRecords = yearlySummary.records;
  }

  // Filter by search and type
  const displayedRecords = currentRecords.filter((r) => {
    if (filterType !== 'all' && r.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = r.title.toLowerCase().includes(q);
      const matchCust = (r.customerName || '').toLowerCase().includes(q);
      const matchPhone = (r.customerPhone || '').includes(q);
      const matchCat = (r.category || '').toLowerCase().includes(q);
      const matchNote = (r.note || '').toLowerCase().includes(q);
      return matchTitle || matchCust || matchPhone || matchCat || matchNote;
    }
    return true;
  });

  const handleOpenAdd = (type: TransactionType = 'income') => {
    setNewType(type);
    setNewTitle('');
    setNewAmount('');
    setNewCategory(type === 'income' ? 'খাবার বিক্রি' : 'কাঁচামাল');
    setNewPaymentMethod('Cash');
    setNewPaymentStatus('paid');
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewDate(selectedDate || todayDateStr);
    setNewNote('');
    setFormError('');
    setIsAddOpen(true);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setFormError('অনুগ্রহ করে হিসাবের বিবরণ / শিরোনাম লিখুন।');
      return;
    }
    const numAmount = parseFloat(newAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setFormError('সঠিক টাকার পরিমাণ উল্লেখ করুন।');
      return;
    }

    const isoDate = new Date(newDate || todayDateStr).toISOString();

    onAddRecord({
      date: isoDate,
      type: newType,
      title: newTitle.trim(),
      amount: numAmount,
      category: newCategory.trim() || (newType === 'income' ? 'খাবার বিক্রি' : 'অন্যান্য'),
      paymentMethod: newPaymentMethod,
      paymentStatus: newPaymentStatus,
      customerName: newCustomerName.trim() || undefined,
      customerPhone: newCustomerPhone.trim() || undefined,
      note: newNote.trim() || undefined,
    });

    setIsAddOpen(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    let title = 'হিসাব_রিপোর্ট';
    if (viewMode === 'daily') title = `দৈনিক_হিসাব_${selectedDate}`;
    else if (viewMode === 'monthly') title = `মাসিক_হিসাব_${BENGALI_MONTHS[selectedMonth]}_${selectedYear}`;
    else title = `বাৎসরিক_হিসাব_${selectedYear}`;
    exportRecordsToCSV(displayedRecords, title);
  };

  return (
    <div className="space-y-6">
      {/* Top Period Selector Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-100 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Daily, Monthly, Yearly Tabs */}
        <div className="flex bg-gray-100/80 p-1.5 rounded-2xl gap-1">
          <button
            type="button"
            onClick={() => setViewMode('daily')}
            className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'daily'
                ? 'bg-white text-green-700 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>দৈনিক হিসাব</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('monthly')}
            className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'monthly'
                ? 'bg-white text-green-700 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>মাসিক হিসাব</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('yearly')}
            className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'yearly'
                ? 'bg-white text-green-700 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>বার্ষিক হিসাব</span>
          </button>
        </div>

        {/* Date / Month / Year Picker Controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {viewMode === 'daily' && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-gray-50 border border-gray-200 px-3.5 py-2 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setSelectedDate(todayDateStr)}
                className="px-3 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                আজ
              </button>
            </div>
          )}

          {viewMode === 'monthly' && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="bg-gray-50 border border-gray-200 px-3.5 py-2 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none cursor-pointer"
              >
                {BENGALI_MONTHS.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="bg-gray-50 border border-gray-200 px-3.5 py-2 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none cursor-pointer"
              >
                {[2024, 2025, 2026, 2027, 2028].map((y) => (
                  <option key={y} value={y}>
                    {toBengaliNumber(y)} সাল
                  </option>
                ))}
              </select>
            </div>
          )}

          {viewMode === 'yearly' && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none cursor-pointer"
              >
                {[2024, 2025, 2026, 2027, 2028].map((y) => (
                  <option key={y} value={y}>
                    {toBengaliNumber(y)} সাল
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* New Entry Button */}
          <button
            type="button"
            onClick={() => handleOpenAdd('income')}
            className="ml-auto sm:ml-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন এন্ট্রি</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Sales / Income */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              {viewMode === 'daily' ? 'আজকের মোট বিক্রি' : viewMode === 'monthly' ? 'চলতি মাসের মোট বিক্রি' : 'বাৎসরিক মোট বিক্রি'}
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-green-700 block mt-1">
              ৳{toBengaliNumber(
                viewMode === 'daily'
                  ? dailySummary.totalIncome
                  : viewMode === 'monthly'
                  ? monthlySummary.totalIncome
                  : yearlySummary.totalIncome
              )}
            </span>
            <span className="text-xs text-gray-500 mt-1 block">
              মোট {toBengaliNumber(
                viewMode === 'daily'
                  ? dailySummary.totalOrders
                  : viewMode === 'monthly'
                  ? monthlySummary.totalOrders
                  : yearlySummary.totalOrders
              )} টি বিক্রি এন্ট্রি
            </span>
          </div>
          <div className="p-3 bg-green-50 text-green-600 rounded-2xl border border-green-100">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>

        {/* Total Expense */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              {viewMode === 'daily' ? 'আজকের মোট খরচ' : viewMode === 'monthly' ? 'চলতি মাসের মোট খরচ' : 'বাৎসরিক মোট খরচ'}
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-red-600 block mt-1">
              ৳{toBengaliNumber(
                viewMode === 'daily'
                  ? dailySummary.totalExpense
                  : viewMode === 'monthly'
                  ? monthlySummary.totalExpense
                  : yearlySummary.totalExpense
              )}
            </span>
            <span className="text-xs text-gray-500 mt-1 block">
              কাঁচামাল ও ইউটিলিটি সহ
            </span>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-2xl border border-red-100">
            <ArrowDownRight className="w-6 h-6" />
          </div>
        </div>

        {/* Net Profit */}
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              নীট মুনাফা / ব্যালেন্স
            </span>
            <span
              className={`text-2xl sm:text-3xl font-extrabold block mt-1 ${
                (viewMode === 'daily'
                  ? dailySummary.netProfit
                  : viewMode === 'monthly'
                  ? monthlySummary.netProfit
                  : yearlySummary.netProfit) >= 0
                  ? 'text-emerald-700'
                  : 'text-red-600'
              }`}
            >
              ৳{toBengaliNumber(
                viewMode === 'daily'
                  ? dailySummary.netProfit
                  : viewMode === 'monthly'
                  ? monthlySummary.netProfit
                  : yearlySummary.netProfit
              )}
            </span>
            <span className="text-xs text-gray-500 mt-1 block">
              (বিক্রি - খরচ)
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Period Details */}
        <div className="bg-gray-900 text-white rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              হিসাবের সময়কাল
            </span>
            <span className="p-1.5 bg-white/10 rounded-xl text-green-400">
              <Receipt className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-bold text-white">
              {viewMode === 'daily'
                ? formatBengaliDate(selectedDate)
                : viewMode === 'monthly'
                ? `${BENGALI_MONTHS[selectedMonth]} ${toBengaliNumber(selectedYear)}`
                : `${toBengaliNumber(selectedYear)} সাল`}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={handleExport}
                className="px-3 py-1 bg-white/10 hover:bg-white/20 text-xs font-semibold rounded-lg text-green-300 transition-colors flex items-center gap-1 cursor-pointer"
                title="CSV ডাউনলোড করুন"
              >
                <Download className="w-3.5 h-3.5" />
                <span>এক্সপোর্ট CSV</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly & Yearly Visual Comparison Breakdown (Bento Table/Chart) */}
      {viewMode === 'monthly' && (
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-600" />
              <span>{BENGALI_MONTHS[selectedMonth]} মাসের দৈনিক বিশ্লেষণ</span>
            </h3>
            <span className="text-xs text-gray-400 font-medium">
              তারিখ অনুযায়ী আয় ও ব্যয়ের তালিকা
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[600px] flex items-end gap-2 h-40 pt-4 pb-2 border-b border-gray-100">
              {monthlySummary.dailyBreakdown.map((item) => {
                const maxVal = Math.max(...monthlySummary.dailyBreakdown.map((d) => Math.max(d.income, d.expense)), 1000);
                const incomeHeight = (item.income / maxVal) * 100;
                const expenseHeight = (item.expense / maxVal) * 100;

                return (
                  <div key={item.day} className="flex-1 flex flex-col items-center gap-1 group relative">
                    <div className="w-full flex items-end justify-center gap-0.5 h-28">
                      {item.income > 0 && (
                        <div
                          style={{ height: `${Math.max(incomeHeight, 6)}%` }}
                          className="w-1/2 bg-green-500 rounded-t-sm transition-all group-hover:bg-green-600"
                        />
                      )}
                      {item.expense > 0 && (
                        <div
                          style={{ height: `${Math.max(expenseHeight, 6)}%` }}
                          className="w-1/2 bg-red-400 rounded-t-sm transition-all group-hover:bg-red-500"
                        />
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {toBengaliNumber(item.day)}
                    </span>

                    {/* Tooltip on hover */}
                    {(item.income > 0 || item.expense > 0) && (
                      <div className="absolute bottom-full mb-1 hidden group-hover:flex flex-col bg-gray-900 text-white text-[11px] p-2 rounded-xl shadow-lg whitespace-nowrap z-20 pointer-events-none">
                        <span className="font-bold text-gray-200">
                          {toBengaliNumber(item.day)} {BENGALI_MONTHS[selectedMonth]}
                        </span>
                        <span className="text-green-400">বিক্রি: ৳{toBengaliNumber(item.income)}</span>
                        <span className="text-red-300">খরচ: ৳{toBengaliNumber(item.expense)}</span>
                        <span className="text-emerald-300">লাভ: ৳{toBengaliNumber(item.profit)}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-6 pt-3 text-xs font-semibold text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-green-500 rounded-xs inline-block" /> বিক্রি (Income)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-red-400 rounded-xs inline-block" /> খরচ (Expense)
              </span>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'yearly' && (
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span>{toBengaliNumber(selectedYear)} সালের ১২ মাসের আয়-ব্যয় রিপোর্ট</span>
            </h3>
            <span className="text-xs text-gray-400 font-medium">মাসভিত্তিক মোট হিসাব</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 pt-2">
            {yearlySummary.monthlyBreakdown.map((m) => (
              <div
                key={m.month}
                className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100 hover:border-gray-200 transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-gray-900 text-sm">{m.monthName}</span>
                  <span className="text-[11px] px-2 py-0.5 bg-gray-200/70 text-gray-600 rounded-full font-semibold">
                    {toBengaliNumber(m.orderCount)} অর্ডার
                  </span>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>বিক্রি:</span>
                    <span className="font-bold text-green-700">৳{toBengaliNumber(m.income)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>খরচ:</span>
                    <span className="font-bold text-red-600">৳{toBengaliNumber(m.expense)}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-gray-200/60 font-bold">
                    <span>লাভ:</span>
                    <span className={m.profit >= 0 ? 'text-emerald-700' : 'text-red-600'}>
                      ৳{toBengaliNumber(m.profit)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions Table & Filters */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-xs space-y-4">
        {/* Table Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <Receipt className="w-5 h-5 text-gray-600" />
              <span>লেনদেন ও অর্ডারের তালিকা</span>
            </h3>
            <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-bold">
              {toBengaliNumber(displayedRecords.length)}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Filter Type Pills */}
            <div className="flex bg-gray-100 p-1 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  filterType === 'all' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500'
                }`}
              >
                সব
              </button>
              <button
                type="button"
                onClick={() => setFilterType('income')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  filterType === 'income' ? 'bg-green-600 text-white shadow-xs' : 'text-gray-500'
                }`}
              >
                আয়/বিক্রি
              </button>
              <button
                type="button"
                onClick={() => setFilterType('expense')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  filterType === 'expense' ? 'bg-red-600 text-white shadow-xs' : 'text-gray-500'
                }`}
              >
                খরচ
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="খুঁজুন..."
                className="pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 w-36 sm:w-44"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Transactions List */}
        {displayedRecords.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {displayedRecords.map((record) => {
              const isIncome = record.type === 'income';
              return (
                <div
                  key={record.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/70 p-2 rounded-2xl transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2.5 rounded-2xl shrink-0 ${
                        isIncome
                          ? 'bg-green-50 text-green-700 border border-green-100'
                          : 'bg-red-50 text-red-600 border border-red-100'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowUpRight className="w-5 h-5" />
                      ) : (
                        <ArrowDownRight className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-gray-900 text-sm">
                          {record.title}
                        </h4>
                        <span className="text-[11px] font-semibold px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md">
                          {record.category}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md">
                          {record.paymentMethod}
                        </span>
                      </div>

                      {/* Items details if available */}
                      {record.items && record.items.length > 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          {record.items
                            .map((i) => `${i.name} (${toBengaliNumber(i.quantity)}x)`)
                            .join(', ')}
                        </p>
                      )}

                      {/* Customer / Note Details */}
                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-1 flex-wrap">
                        <span>{formatBengaliDate(record.date)}</span>
                        <span>•</span>
                        <span>{formatBengaliTime(record.date)}</span>
                        {record.customerPhone && (
                          <>
                            <span>•</span>
                            <span className="text-gray-600">📱 {record.customerPhone}</span>
                          </>
                        )}
                        {record.note && (
                          <>
                            <span>•</span>
                            <span className="text-gray-500 italic">{record.note}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Amount & Status Toggle */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 pl-12 sm:pl-0">
                    <div className="text-right">
                      <span
                        className={`text-lg font-extrabold block ${
                          isIncome ? 'text-green-700' : 'text-red-600'
                        }`}
                      >
                        {isIncome ? '+' : '-'}৳{toBengaliNumber(record.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStatus(
                            record.id,
                            record.paymentStatus === 'paid' ? 'due' : 'paid'
                          )
                        }
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          record.paymentStatus === 'paid'
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                        }`}
                        title="ক্লিক করে পেইড/বাকি স্ট্যাটাস পরিবর্তন করুন"
                      >
                        {record.paymentStatus === 'paid' ? '✓ পরিশোধিত' : '⏳ বাকি/পেন্ডিং'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteRecord(record.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-gray-400 space-y-2">
            <Receipt className="w-10 h-10 mx-auto text-gray-300" />
            <p className="text-sm font-medium">কোনো হিসাবের এন্ট্রি পাওয়া যায়নি।</p>
            <button
              type="button"
              onClick={() => handleOpenAdd('income')}
              className="text-xs font-bold text-green-600 hover:underline"
            >
              + নতুন বিক্রির এন্ট্রি যোগ করুন
            </button>
          </div>
        )}
      </div>

      {/* Add New Transaction Entry Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddOpen(false);
          }}
        >
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-gray-100">
            <div className="p-5 border-b border-gray-100 bg-gray-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-green-500/20 text-green-400 rounded-xl">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold">নতুন হিসাব এন্ট্রি যোগ করুন</h3>
                  <p className="text-xs text-gray-400">দৈনিক বিক্রি বা খরচের হিসাব অন্তর্ভুক্ত করুন</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1.5 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEntry} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Type Switcher */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  এন্ট্রির ধরণ
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNewType('income');
                      setNewCategory('খাবার বিক্রি');
                    }}
                    className={`py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border cursor-pointer transition-all ${
                      newType === 'income'
                        ? 'bg-green-600 text-white border-green-600 shadow-xs'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>আয় / বিক্রি (Income)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewType('expense');
                      setNewCategory('কাঁচামাল');
                    }}
                    className={`py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border cursor-pointer transition-all ${
                      newType === 'expense'
                        ? 'bg-red-600 text-white border-red-600 shadow-xs'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <ArrowDownRight className="w-4 h-4" />
                    <span>ব্যয় / খরচ (Expense)</span>
                  </button>
                </div>
              </div>

              {/* Title / Description */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  বিবরণ / গ্রাহকের নাম / খরচের বিবরণ <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={
                    newType === 'income'
                      ? 'যেমন: মোঃ আরিফ (হোম ডেলিভারি) বা টেবিল ৫ সেল'
                      : 'যেমন: চাল, তেল ও মসলা বাজার'
                  }
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white"
                />
              </div>

              {/* Amount & Date Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    টাকার পরিমাণ (৳) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="যেমন: 750"
                    min="1"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    তারিখ
                  </label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Category & Payment Method */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    ক্যাটাগরি
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white cursor-pointer"
                  >
                    {newType === 'income' ? (
                      <>
                        <option value="খাবার বিক্রি">খাবার বিক্রি</option>
                        <option value="হোম ডেলিভারি">হোম ডেলিভারি</option>
                        <option value="পার্টি ক্যাটারিং">পার্টি ক্যাটারিং</option>
                        <option value="অন্যান্য আয়">অন্যান্য আয়</option>
                      </>
                    ) : (
                      <>
                        <option value="কাঁচামাল">কাঁচামাল ও বাজার</option>
                        <option value="কর্মচারী বেতন">কর্মচারী বেতন</option>
                        <option value="ইউটিলিটি বিল">গ্যাস/বিদ্যুৎ বিল</option>
                        <option value="দোকান ভাড়া">দোকান ভাড়া</option>
                        <option value="রক্ষণাবেক্ষণ">রক্ষণাবেক্ষণ</option>
                        <option value="অন্যান্য খরচ">অন্যান্য খরচ</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    পেমেন্ট মাধ্যম
                  </label>
                  <select
                    value={newPaymentMethod}
                    onChange={(e) => setNewPaymentMethod(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white cursor-pointer"
                  >
                    <option value="Cash">নগদ (Cash)</option>
                    <option value="bKash">বিকাশ (bKash)</option>
                    <option value="Nagad">নগদ অ্যাপ (Nagad)</option>
                    <option value="Online">অনলাইন / কার্ড</option>
                    <option value="Due">বাকি (Due)</option>
                  </select>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  পেমেন্ট স্ট্যাটাস
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setNewPaymentStatus('paid')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      newPaymentStatus === 'paid'
                        ? 'bg-green-100 text-green-800 border-green-300'
                        : 'bg-gray-50 text-gray-600 border-gray-200'
                    }`}
                  >
                    ✓ পরিশোধিত (Paid)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewPaymentStatus('due')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      newPaymentStatus === 'due'
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-gray-50 text-gray-600 border-gray-200'
                    }`}
                  >
                    ⏳ বাকি (Due)
                  </button>
                </div>
              </div>

              {/* Optional Phone & Note */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  মন্তব্য / নোট (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="যেমন: ভাউচার নং #1024"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white"
                />
              </div>

              {formError && (
                <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                  {formError}
                </p>
              )}

              <div className="pt-3 flex items-center justify-between border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl text-xs font-semibold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md cursor-pointer active:scale-95 transition-all"
                >
                  এন্ট্রি সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
