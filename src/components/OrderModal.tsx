import React, { useState } from 'react';
import { MenuItem, AccountRecord } from '../types';
import { toBengaliNumber } from '../utils/imageHelper';
import { X, MessageCircle, ShoppingBag, User, Phone, MapPin, FileText, CheckCircle2 } from 'lucide-react';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: { [itemId: string]: number };
  menu: MenuItem[];
  whatsappNumber: string;
  restaurantName: string;
  onOrderSuccess: (orderRecord?: Omit<AccountRecord, 'id'>) => void;
}

export const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  onClose,
  cart,
  menu,
  whatsappNumber,
  restaurantName,
  onOrderSuccess,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  // Calculate order items
  const orderItems = Object.keys(cart)
    .map((id) => {
      const item = menu.find((m) => m.id === id);
      if (!item) return null;
      const quantity = cart[id];
      const subtotal = item.price * quantity;
      return {
        ...item,
        quantity,
        subtotal,
      };
    })
    .filter(Boolean) as (MenuItem & { quantity: number; subtotal: number })[];

  const grandTotal = orderItems.reduce((acc, curr) => acc + curr.subtotal, 0);

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim()) {
      setError('দয়া করে আপনার নাম লিখুন।');
      return;
    }
    if (!customerPhone.trim()) {
      setError('দয়া করে আপনার মোবাইল নম্বর লিখুন।');
      return;
    }
    if (!customerAddress.trim()) {
      setError('দয়া করে ডেলিভারি ঠিকানা লিখুন।');
      return;
    }

    if (orderItems.length === 0) {
      setError('আপনার কার্ট খালি। খাবার যোগ করুন।');
      return;
    }

    // Format WhatsApp Message in Bengali
    let message = `🍽️ *${restaurantName} - নতুন অর্ডার*\n\n`;
    message += `📋 *অর্ডারকৃত খাবার সমূহ:*\n`;

    orderItems.forEach((item, index) => {
      message += `${index + 1}. ${item.name} × ${item.quantity} = ৳${item.subtotal}\n`;
    });

    message += `\n💰 *সর্বমোট মূল্য:* ৳${grandTotal}\n`;
    message += `----------------------------\n`;
    message += `👤 *গ্রাহকের নাম:* ${customerName.trim()}\n`;
    message += `📱 *মোবাইল নম্বর:* ${customerPhone.trim()}\n`;
    message += `📍 *ডেলিভারি ঠিকানা:* ${customerAddress.trim()}\n`;

    if (customerNote.trim()) {
      message += `📝 *বিশেষ নির্দেশনা:* ${customerNote.trim()}\n`;
    }

    message += `\nধন্যবাদ! অনুগ্রহ করে অর্ডারটি কনফার্ম করুন।`;

    // Clean phone number (remove spaces, plus, dashes)
    const cleanPhone = whatsappNumber.replace(/[^0-9]/g, '');

    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

    // Open WhatsApp
    window.open(whatsappUrl, '_blank');

    // Create Account Entry
    const newRecord: Omit<AccountRecord, 'id'> = {
      date: new Date().toISOString(),
      type: 'income',
      title: `${customerName.trim()} (WhatsApp অর্ডার)`,
      amount: grandTotal,
      category: 'খাবার বিক্রি',
      paymentMethod: 'bKash',
      paymentStatus: 'paid',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      items: orderItems.map((item) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.subtotal,
      })),
      note: customerNote.trim() || undefined,
    };

    onOrderSuccess(newRecord);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-gray-100">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-green-700 flex items-center justify-between bg-green-700 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold">
                WhatsApp Menu Order
              </h2>
              <p className="text-xs text-green-100">অর্ডার সম্পন্ন করে সরাসরি WhatsApp-এ পাঠান</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-green-100 hover:text-white rounded-full hover:bg-green-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-gray-800">
          {/* Itemized Order List */}
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200/70 space-y-2.5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              অর্ডারের বিবরণ
            </h3>
            <div className="divide-y divide-gray-200">
              {orderItems.map((item) => (
                <div
                  key={item.id}
                  className="py-2 flex items-center justify-between text-sm"
                >
                  <span className="font-medium text-gray-800">
                    {item.name}{' '}
                    <span className="text-gray-500 font-bold">
                      × {toBengaliNumber(item.quantity)}
                    </span>
                  </span>
                  <span className="font-bold text-gray-900">
                    ৳{toBengaliNumber(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* Total Row */}
            <div className="pt-2.5 border-t border-gray-200 flex items-center justify-between font-bold text-base sm:text-lg">
              <span className="text-gray-700">মোট মূল্য:</span>
              <span className="text-green-700 font-extrabold text-xl">
                ৳{toBengaliNumber(grandTotal)}
              </span>
            </div>
          </div>

          {/* Validation Alert */}
          {error && (
            <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-2xl text-xs sm:text-sm font-medium">
              {error}
            </div>
          )}

          {/* Customer Input Form */}
          <form id="orderForm" onSubmit={handleSendWhatsApp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-gray-400" />
                আপনার নাম <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="যেমন: মোঃ সাব্বির আহমেদ"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-gray-400" />
                মোবাইল নম্বর <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                ডেলিভারি ঠিকানা <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="বাসা নং, রোড নং, এলাকা..."
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-gray-400" />
                অতিরিক্ত নির্দেশনা (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="যেমন: ঝাল কম, এক্সট্রা পেঁয়াজ বা সালাদ দিন"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:bg-white transition-all"
              />
            </div>
          </form>
        </div>

        {/* Modal Actions */}
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 font-semibold text-sm transition-colors cursor-pointer"
          >
            বাতিল
          </button>
          <button
            type="submit"
            form="orderForm"
            className="px-6 py-2.5 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>📲 WhatsApp-এ পাঠান</span>
          </button>
        </div>
      </div>
    </div>
  );
};
