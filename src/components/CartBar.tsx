import React from 'react';
import { ShoppingCart, MessageCircle, Trash2 } from 'lucide-react';
import { toBengaliNumber } from '../utils/imageHelper';

interface CartBarProps {
  totalCount: number;
  totalPrice: number;
  onOpenOrder: () => void;
  onClearCart?: () => void;
}

export const CartBar: React.FC<CartBarProps> = ({
  totalCount,
  totalPrice,
  onOpenOrder,
  onClearCart,
}) => {
  return (
    <div className="sticky bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200/80 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] px-4 sm:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Cart Total Counter */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex p-2.5 bg-green-50 text-green-700 rounded-2xl border border-green-100">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] sm:text-xs text-gray-400 font-semibold uppercase tracking-wider block">
              নির্বাচিত আইটেম
            </span>
            <div className="text-lg sm:text-2xl font-extrabold text-gray-900 leading-tight">
              <span>{toBengaliNumber(totalCount)} টি</span>
              <span className="mx-1.5 text-gray-300 font-normal">|</span>
              <span className="text-green-600">৳{toBengaliNumber(totalPrice)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {totalCount > 0 && onClearCart && (
            <button
              type="button"
              onClick={onClearCart}
              className="px-3 sm:px-4 py-3 border border-gray-200 rounded-2xl font-semibold text-gray-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 flex items-center gap-1.5 transition-all text-xs sm:text-sm cursor-pointer"
              title="কার্ট খালি করুন"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">রিসেট</span>
            </button>
          )}

          {/* WhatsApp Order Action */}
          <button
            type="button"
            onClick={onOpenOrder}
            disabled={totalCount === 0}
            className={`flex items-center justify-center gap-2 px-5 sm:px-8 py-3 rounded-2xl font-bold text-sm sm:text-base transition-all duration-200 shadow-md cursor-pointer whitespace-nowrap ${
              totalCount > 0
                ? 'bg-[#25D366] hover:bg-[#20ba59] text-white shadow-green-200/80 hover:scale-[1.02] active:scale-95'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
            }`}
          >
            <MessageCircle className="w-5 h-5 fill-current" />
            <span>অর্ডার করুন (WhatsApp)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

