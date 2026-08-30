import React, { useState, useEffect } from 'react';
import { MenuItem, RestaurantConfig, AccountRecord, PaymentStatus } from '../types';
import { toBengaliNumber, getDriveImageUrl, generatePlaceholderSvg, extractDriveFileId } from '../utils/imageHelper';
import { AccountManager } from './AccountManager';
import { X, ExternalLink, Plus, Edit2, Trash2, Settings, HelpCircle, Image as ImageIcon, RotateCcw, Lock, KeyRound, Eye, EyeOff, Check, BarChart3, Utensils } from 'lucide-react';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  menu: MenuItem[];
  categories: string[];
  config: RestaurantConfig;
  accounts: AccountRecord[];
  initialTab?: 'items' | 'accounts' | 'config';
  onSaveItem: (item: Omit<MenuItem, 'id'>, editId?: string) => void;
  onDeleteItem: (id: string) => void;
  onUpdateConfig: (config: RestaurantConfig) => void;
  onResetMenu: () => void;
  onAddAccountRecord: (record: Omit<AccountRecord, 'id'>) => void;
  onDeleteAccountRecord: (id: string) => void;
  onUpdateAccountStatus: (id: string, status: PaymentStatus) => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  menu,
  categories,
  config,
  accounts,
  initialTab = 'items',
  onSaveItem,
  onDeleteItem,
  onUpdateConfig,
  onResetMenu,
  onAddAccountRecord,
  onDeleteAccountRecord,
  onUpdateAccountStatus,
}) => {
  const [activeTab, setActiveTab] = useState<'items' | 'accounts' | 'config'>(initialTab);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Form states
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(categories[1] || 'বিরিয়ানি');
  const [customCategory, setCustomCategory] = useState('');
  const [imageInput, setImageInput] = useState('');

  // Config states
  const [restName, setRestName] = useState(config.restaurantName);
  const [tagline, setTagline] = useState(config.tagline);
  const [whatsapp, setWhatsapp] = useState(config.whatsappNumber);
  const [driveFolder, setDriveFolder] = useState(config.driveFolderUrl);
  const [adminPassword, setAdminPassword] = useState(config.adminPassword || '1234');
  const [showConfigPass, setShowConfigPass] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [validationError, setValidationError] = useState('');

  // Reset form when modal opens or editing changes
  useEffect(() => {
    if (!editingId) {
      setName('');
      setPrice('');
      setDescription('');
      setCategory(categories[1] || 'বিরিয়ানি');
      setCustomCategory('');
      setImageInput('');
      setValidationError('');
    } else {
      const item = menu.find((m) => m.id === editingId);
      if (item) {
        setName(item.name);
        setPrice(item.price.toString());
        setDescription(item.description || '');
        if (categories.includes(item.category)) {
          setCategory(item.category);
          setCustomCategory('');
        } else {
          setCategory('__custom__');
          setCustomCategory(item.category);
        }
        setImageInput(item.image || item.driveId || '');
        setValidationError('');
      }
    }
  }, [editingId, categories, menu]);

  // Update local config when prop changes
  useEffect(() => {
    setRestName(config.restaurantName);
    setTagline(config.tagline);
    setWhatsapp(config.whatsappNumber);
    setDriveFolder(config.driveFolderUrl);
    setAdminPassword(config.adminPassword || '1234');
    setSaveSuccess(false);
  }, [config]);

  if (!isOpen) return null;

  const handleEditClick = (item: MenuItem) => {
    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSubmitItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setValidationError('খাবারের নাম লিখুন।');
      return;
    }
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice < 0) {
      setValidationError('সঠিক মূল্য (দাম) প্রদান করুন।');
      return;
    }

    const finalCategory = category === '__custom__' ? customCategory.trim() || 'অন্যান্য' : category;
    
    // Process image: check if it's drive URL / ID or direct URL
    let finalImageUrl = imageInput.trim();
    let finalDriveId = '';

    if (finalImageUrl) {
      if (finalImageUrl.includes('drive.google.com') || (!finalImageUrl.startsWith('http://') && !finalImageUrl.startsWith('https://'))) {
        finalDriveId = extractDriveFileId(finalImageUrl);
        finalImageUrl = getDriveImageUrl(finalDriveId);
      }
    }

    onSaveItem(
      {
        name: name.trim(),
        price: numPrice,
        description: description.trim(),
        category: finalCategory,
        image: finalImageUrl || undefined,
        driveId: finalDriveId || undefined,
      },
      editingId || undefined
    );

    setEditingId(null);
    setValidationError('');
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      restaurantName: restName.trim() || 'আমার রেস্টুরেন্ট',
      tagline: tagline.trim() || 'অনলাইন মেনু ও হোম ডেলিভারি',
      whatsappNumber: whatsapp.trim() || '8801812243263',
      driveFolderUrl: driveFolder.trim(),
      adminPassword: adminPassword.trim() || '1234',
    });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 4000);
  };

  // Preview image
  const previewImgUrl = imageInput
    ? getDriveImageUrl(imageInput)
    : name
    ? generatePlaceholderSvg(name)
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-gray-100">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gray-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-green-500/20 text-green-400 rounded-2xl border border-green-500/30">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                রেস্টুরেন্ট কন্ট্রোল প্যানেল ও হিসাব
              </h2>
              <p className="text-xs text-gray-400">খাবার মেনু, দৈনিক/মাসিক হিসাব এবং সেটিংস পরিচালনা করুন</p>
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

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 bg-gray-50/90 px-4 pt-3 gap-2 text-xs sm:text-sm font-bold overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('items')}
            className={`pb-3 px-4 rounded-t-2xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'items'
                ? 'border-b-2 border-green-600 text-green-700 bg-white shadow-xs'
                : 'border-b-2 border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>খাবার মেনু ({toBengaliNumber(menu.length)})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('accounts')}
            className={`pb-3 px-4 rounded-t-2xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'accounts'
                ? 'border-b-2 border-green-600 text-green-700 bg-white shadow-xs'
                : 'border-b-2 border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>📊 হিসাব খাতা (Daily, Monthly, Yearly)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('config')}
            className={`pb-3 px-4 rounded-t-2xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'config'
                ? 'border-b-2 border-green-600 text-green-700 bg-white shadow-xs'
                : 'border-b-2 border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>রেস্টুরেন্ট ও WhatsApp সেটিংস</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-neutral-800 text-sm sm:text-base bg-gray-50/40">
          {activeTab === 'accounts' && (
            <AccountManager
              records={accounts}
              onAddRecord={onAddAccountRecord}
              onDeleteRecord={onDeleteAccountRecord}
              onUpdateStatus={onUpdateAccountStatus}
            />
          )}

          {activeTab === 'items' && (
            <>
              {/* Google Drive Info Banner */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 sm:p-4 text-xs sm:text-sm text-blue-900">
                <div className="flex items-start gap-2.5">
                  <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <p className="font-bold text-blue-950">
                      📁 Google Drive বা সরাসরি ছবি যুক্ত করার নিয়ম:
                    </p>
                    <p className="text-blue-800 leading-relaxed">
                      ১. Google Drive-এ ছবি রেখে Share Permission{' '}
                      <b>"Anyone with the link"</b> (যে কেউ দেখতে পারবে) করুন।
                      <br />
                      ২. ছবির শেয়ার লিংক বা File ID অথবা যেকোনো ওয়েব ছবির লিংক কপি করে নিচের ছবিতে দিন।
                    </p>
                    {config.driveFolderUrl && (
                      <a
                        href={config.driveFolderUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-blue-700 font-bold hover:underline mt-1 bg-white px-3 py-1.5 rounded-lg border border-blue-200 shadow-2xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Google Drive ফোল্ডার খুলুন
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Add / Edit Form */}
              <form onSubmit={handleSubmitItem} className="bg-neutral-50 p-4 sm:p-5 rounded-xl border border-neutral-200 space-y-4">
                <h3 className="font-bold text-neutral-900 text-base sm:text-lg flex items-center gap-2">
                  {editingId ? (
                    <>
                      <Edit2 className="w-4 h-4 text-amber-600" />
                      খাবার এডিট করুন
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 text-emerald-700" />
                      নতুন খাবার যোগ করুন
                    </>
                  )}
                </h3>

                {validationError && (
                  <div className="p-2.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs sm:text-sm font-medium">
                    {validationError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      খাবারের নাম <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="যেমন: স্পেশাল কাচ্চি বিরিয়ানি"
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      দাম (৳) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="যেমন: ২৫০"
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      ক্যাটাগরি
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    >
                      {categories
                        .filter((c) => c !== 'সব')
                        .map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      <option value="__custom__">+ নতুন ক্যাটাগরি লিখুন</option>
                    </select>
                    {category === '__custom__' && (
                      <input
                        type="text"
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        placeholder="ক্যাটাগরির নাম লিখুন"
                        className="w-full mt-2 px-3.5 py-2 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">
                      ছবির লিংক বা Drive File ID
                    </label>
                    <input
                      type="text"
                      value={imageInput}
                      onChange={(e) => setImageInput(e.target.value)}
                      placeholder="Drive link, File ID, or Image URL"
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    সংক্ষিপ্ত বিবরণ
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="খাবারের উপাদান বা সংক্ষিপ্ত আকর্ষণীয় বিবরণ..."
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  />
                </div>

                {/* Live Image Preview */}
                {previewImgUrl && (
                  <div className="flex items-center gap-3 p-2.5 bg-white rounded-xl border border-neutral-200">
                    <img
                      src={previewImgUrl}
                      alt="Preview"
                      className="w-16 h-16 object-cover rounded-lg bg-neutral-100"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = generatePlaceholderSvg(name || 'Food');
                      }}
                    />
                    <div className="text-xs text-neutral-600">
                      <p className="font-semibold text-neutral-900 flex items-center gap-1">
                        <ImageIcon className="w-3.5 h-3.5 text-neutral-500" />
                        ছবির প্রিভিউ
                      </p>
                      <p className="text-neutral-500 truncate max-w-xs">
                        {imageInput ? 'কাস্টম ছবি লোড হয়েছে' : 'ডিফল্ট প্লেসহোল্ডার প্রিভিউ'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Form Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  {editingId && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-4 py-2.5 rounded-xl border border-neutral-300 text-neutral-700 bg-white hover:bg-neutral-100 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      বাতিল
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-black text-white text-sm font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    💾 {editingId ? 'আপডেট করুন' : 'সংরক্ষণ ও সক্রিয় করুন'}
                  </button>
                </div>
              </form>

              {/* Menu List */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-neutral-900 text-base">
                    বর্তমান মেনু ({toBengaliNumber(menu.length)} টি খাবার)
                  </h3>
                  <button
                    type="button"
                    onClick={onResetMenu}
                    className="text-xs text-neutral-500 hover:text-red-700 flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    ডিফল্ট মেনু রিস্টোর করুন
                  </button>
                </div>

                {menu.length === 0 ? (
                  <div className="text-center py-8 text-neutral-400 bg-neutral-50 rounded-xl border border-dashed border-neutral-300">
                    কোনো খাবার পাওয়া যায়নি। উপরের ফর্ম দিয়ে খাবার যোগ করুন।
                  </div>
                ) : (
                  <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl overflow-hidden">
                    {menu.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 sm:p-4 flex items-center justify-between gap-3 bg-white hover:bg-neutral-50/80 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              item.image ||
                              (item.driveId ? getDriveImageUrl(item.driveId) : generatePlaceholderSvg(item.name))
                            }
                            alt={item.name}
                            className="w-12 h-12 object-cover rounded-lg bg-neutral-100 shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = generatePlaceholderSvg(item.name);
                            }}
                          />
                          <div>
                            <p className="font-bold text-neutral-900 text-sm sm:text-base">
                              {item.name}
                            </p>
                            <p className="text-xs text-neutral-500 flex items-center gap-2">
                              <span className="font-bold text-emerald-700">
                                ৳{toBengaliNumber(item.price)}
                              </span>
                              <span>•</span>
                              <span className="bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded-full text-xs">
                                {item.category}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditClick(item)}
                            className="p-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`"${item.name}" মেনু থেকে মুছে ফেলবেন?`)) {
                                onDeleteItem(item.id);
                              }
                            }}
                            className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'config' && (
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  রেস্টুরেন্টের নাম
                </label>
                <input
                  type="text"
                  value={restName}
                  onChange={(e) => setRestName(e.target.value)}
                  placeholder="যেমন: আমার রেস্টুরেন্ট"
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  ট্যাগলাইন বা সাবটাইটেল
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="যেমন: অনলাইন মেনু ও হোম ডেলিভারি"
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  WhatsApp অর্ডার নম্বর (Country Code সহ, যেমন: 8801812243263)
                </label>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="8801XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  গ্রাহক যখন WhatsApp Order বাটনে চাপবে, এই নম্বরে সরাসরি সম্পূর্ণ অর্ডার মেসেজ পৌঁছাবে।
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Google Drive ইমেজ ফোল্ডার লিংক
                </label>
                <input
                  type="text"
                  value={driveFolder}
                  onChange={(e) => setDriveFolder(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
              </div>

              {/* Admin Password Setting */}
              <div className="bg-gray-50 border border-gray-200/80 rounded-2xl p-4 space-y-2">
                <label className="block text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-green-600" />
                  <span>অ্যাডমিন পাসওয়ার্ড (মেনু সেটআপ সুরক্ষার জন্য)</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfigPass ? 'text' : 'password'}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="পাসওয়ার্ড লিখুন (যেমন: 1234)"
                    className="w-full pl-3.5 pr-12 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfigPass(!showConfigPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
                    title={showConfigPass ? 'লুকান' : 'দেখুন'}
                  >
                    {showConfigPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-gray-500">
                  মেনু ও রেস্টুরেন্ট সেটআপ খোলার সময় এই পাসওয়ার্ডটি চাওয়া হবে (ডিফল্ট: <strong>1234</strong>)।
                </p>
              </div>

              {saveSuccess && (
                <div className="p-3 bg-green-50 border border-green-200 text-green-800 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in">
                  <div className="p-1 bg-green-600 text-white rounded-full">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>রেস্টুরেন্ট সেটিংস ও পাসওয়ার্ড সফলভাবে সংরক্ষিত হয়েছে!</span>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm shadow-xs cursor-pointer transition-all active:scale-95 flex items-center gap-2"
                  >
                    <span>💾 সেটিংস সংরক্ষণ করুন</span>
                  </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-neutral-200 bg-neutral-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-neutral-200 hover:bg-neutral-300 text-neutral-800 font-semibold text-sm transition-colors cursor-pointer"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
