import React from 'react';
import { Settings, Search, BarChart3 } from 'lucide-react';

interface HeaderProps {
  name: string;
  tagline?: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onOpenAdmin: () => void;
  onOpenAccounts: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  name,
  searchQuery,
  onSearchChange,
  onOpenAdmin,
  onOpenAccounts,
}) => {
  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-8 py-3.5 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="bg-green-600 text-white w-10 h-10 rounded-2xl text-xl flex items-center justify-center shadow-xs">
              🍽️
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900">
                {name || 'আমার রেস্টুরেন্ট'}
              </h1>
            </div>
          </div>

          {/* Mobile Admin & Accounts Triggers */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={onOpenAccounts}
              className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer transition-all active:scale-95"
            >
              <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
              <span>হিসাব</span>
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="bg-gray-900 hover:bg-black text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 shadow-2xs cursor-pointer transition-all active:scale-95"
            >
              <span>⚙️</span>
              <span>সেটআপ</span>
            </button>
          </div>
        </div>

        {/* Right Search & Actions */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="খাবার খুঁজুন..."
              className="w-full pl-10 pr-8 py-2.5 bg-gray-100 border border-transparent hover:border-gray-200 focus:border-green-500 rounded-full text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 transition-all"
            />
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs select-none">
              🔍
            </span>
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 hover:text-gray-700 bg-gray-200/70 hover:bg-gray-300 w-5 h-5 rounded-full flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenAccounts}
            className="hidden md:flex bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 px-4 py-2.5 rounded-full text-sm font-bold items-center gap-1.5 shadow-2xs cursor-pointer transition-all active:scale-95"
          >
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            <span>📊 হিসাব খাতা</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="hidden md:flex bg-gray-900 hover:bg-black text-white px-4 py-2.5 rounded-full text-sm font-medium items-center gap-2 shadow-xs cursor-pointer transition-all hover:shadow-sm active:scale-95"
          >
            <span>⚙️</span>
            <span>মেনু সেটআপ</span>
          </button>
        </div>
      </div>
    </header>
  );
};

