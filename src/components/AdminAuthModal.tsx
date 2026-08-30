import React, { useState, useEffect, useRef } from 'react';
import { Lock, KeyRound, Eye, EyeOff, X, ArrowRight, ShieldCheck } from 'lucide-react';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  expectedPassword?: string;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  expectedPassword = '1234',
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setError('');
      setShowPassword(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanExpected = (expectedPassword || '1234').trim();
    if (!password.trim()) {
      setError('অনুগ্রহ করে অ্যাডমিন পাসওয়ার্ড প্রদান করুন।');
      return;
    }

    if (password.trim() === cleanExpected) {
      setError('');
      setPassword('');
      onSuccess();
    } else {
      setError('ভুল পাসওয়ার্ড! সঠিক পাসওয়ার্ড দিয়ে পুনরায় চেষ্টা করুন।');
      inputRef.current?.select();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-gray-100">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 bg-gray-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-green-500/20 text-green-400 rounded-2xl border border-green-500/30">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                অ্যাডমিন ভেরিফিকেশন
              </h2>
              <p className="text-xs text-gray-400">
                মেনু সেটআপ অ্যাক্সেস করতে পাসওয়ার্ড দিন
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2 flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-gray-400" />
              <span>পাসওয়ার্ড লিখুন</span>
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="অ্যাডমিন পাসওয়ার্ড লিখুন..."
                className={`w-full pl-4 pr-12 py-3 bg-gray-50 border ${
                  error ? 'border-red-500 focus:ring-red-400' : 'border-gray-200 focus:ring-green-600'
                } rounded-2xl text-base text-gray-900 focus:outline-none focus:ring-2 focus:bg-white transition-all`}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
                title={showPassword ? 'লুকান' : 'দেখুন'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {error ? (
              <p className="text-xs text-red-600 font-semibold mt-2 animate-in fade-in">
                {error}
              </p>
            ) : (
              <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                <span>ডিফল্ট পাসওয়ার্ড: <strong className="text-gray-700 font-mono">1234</strong></span>
                <span className="flex items-center gap-1 text-green-600 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" /> সুরক্ষিত প্যানেল
                </span>
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm transition-colors cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm shadow-md shadow-green-600/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <span>আনলক করুন</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
