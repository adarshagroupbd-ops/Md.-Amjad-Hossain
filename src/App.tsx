import React, { useState, useEffect, useMemo } from 'react';
import { MenuItem, CartState, RestaurantConfig, AccountRecord, PaymentStatus } from './types';
import { INITIAL_MENU, DEFAULT_CONFIG } from './data/defaultMenu';
import { INITIAL_ACCOUNTS } from './data/defaultAccounts';
import { Header } from './components/Header';
import { CategoryFilter } from './components/CategoryFilter';
import { FoodCard } from './components/FoodCard';
import { CartBar } from './components/CartBar';
import { AdminModal } from './components/AdminModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { OrderModal } from './components/OrderModal';
import { Utensils, Sparkles, Check, ArrowRight, PhoneCall } from 'lucide-react';

const STORAGE_KEY_MENU = 'restaurant_menu_v4';
const STORAGE_KEY_CONFIG = 'restaurant_config_v4';
const STORAGE_KEY_ACCOUNTS = 'restaurant_accounts_v4';

export default function App() {
  // Menu state with persistence
  const [menu, setMenu] = useState<MenuItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MENU);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading menu from localStorage:', e);
    }
    return INITIAL_MENU;
  });

  // Restaurant config state with persistence
  const [config, setConfig] = useState<RestaurantConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Error loading config from localStorage:', e);
    }
    return DEFAULT_CONFIG;
  });

  // Accounts state with persistence (Daily, Monthly, Yearly ledger)
  const [accounts, setAccounts] = useState<AccountRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading accounts from localStorage:', e);
    }
    return INITIAL_ACCOUNTS;
  });

  // Cart state
  const [cart, setCart] = useState<CartState>({});

  // Filtering states
  const [activeCategory, setActiveCategory] = useState<string>('সব');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Auth Target
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [targetAdminTab, setTargetAdminTab] = useState<'items' | 'accounts' | 'config'>('items');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleRequestAdmin = (tab: 'items' | 'accounts' | 'config' = 'items') => {
    setTargetAdminTab(tab);
    setIsAuthOpen(true);
  };

  const handleAuthSuccess = () => {
    setIsAuthOpen(false);
    setIsAdminOpen(true);
  };

  // Save menu to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MENU, JSON.stringify(menu));
    } catch (e) {
      console.error('Failed to save menu to localStorage', e);
    }
  }, [menu]);

  // Save config to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
    } catch (e) {
      console.error('Failed to save config to localStorage', e);
    }
  }, [config]);

  // Save accounts to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(accounts));
    } catch (e) {
      console.error('Failed to save accounts to localStorage', e);
    }
  }, [accounts]);

  // Derived categories list
  const categories = useMemo(() => {
    const defaultCats = ['সব', 'বিরিয়ানি', 'ভাত', 'মাছ', 'মাংস', 'ফাস্টফুড', 'পানীয়', 'অন্যান্য'];
    const customCats = menu
      .map((item) => item.category)
      .filter((cat): cat is string => Boolean(cat) && !defaultCats.includes(cat));

    return [...defaultCats, ...Array.from(new Set(customCats))];
  }, [menu]);

  // Filtered menu items
  const filteredItems = useMemo(() => {
    return menu.filter((item) => {
      const matchCategory = activeCategory === 'সব' || item.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q);

      return matchCategory && matchSearch;
    });
  }, [menu, activeCategory, searchQuery]);

  // Cart calculations
  const totalCount = useMemo(() => {
    return Object.keys(cart).reduce((acc, id) => acc + (Number(cart[id]) || 0), 0);
  }, [cart]);

  const totalPrice = useMemo(() => {
    return Object.keys(cart).reduce((acc, id) => {
      const item = menu.find((m) => m.id === id);
      const qty = Number(cart[id]) || 0;
      return acc + (item ? item.price * qty : 0);
    }, 0);
  }, [cart, menu]);

  // Cart operations
  const handleUpdateQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      const current = prev[id] || 0;
      const next = current + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleClearCart = () => {
    setCart({});
  };

  // Admin operations
  const handleSaveItem = (itemData: Omit<MenuItem, 'id'>, editId?: string) => {
    if (editId) {
      setMenu((prev) =>
        prev.map((item) => (item.id === editId ? { ...item, ...itemData } : item))
      );
    } else {
      const newItem: MenuItem = {
        id: Date.now().toString(),
        ...itemData,
      };
      setMenu((prev) => [newItem, ...prev]);
    }
  };

  const handleDeleteItem = (id: string) => {
    setMenu((prev) => prev.filter((item) => item.id !== id));
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleResetMenu = () => {
    if (confirm('আপনি কি ডিফল্ট মেনু রিস্টোর করতে চান? আপনার কাস্টম পরিবর্তন মুছে যাবে।')) {
      setMenu(INITIAL_MENU);
      setCart({});
    }
  };

  // Accounts Operations (Daily, Monthly, Yearly)
  const handleAddAccountRecord = (recordData: Omit<AccountRecord, 'id'>) => {
    const newRecord: AccountRecord = {
      id: `rec-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ...recordData,
    };
    setAccounts((prev) => [newRecord, ...prev]);
  };

  const handleDeleteAccountRecord = (id: string) => {
    setAccounts((prev) => prev.filter((r) => r.id !== id));
  };

  const handleUpdateAccountStatus = (id: string, status: PaymentStatus) => {
    setAccounts((prev) =>
      prev.map((r) => (r.id === id ? { ...r, paymentStatus: status } : r))
    );
  };

  const handleOrderSuccess = (orderRecord?: Omit<AccountRecord, 'id'>) => {
    if (orderRecord) {
      handleAddAccountRecord(orderRecord);
    }
    setShowToast(true);
    setCart({});
    setTimeout(() => setShowToast(false), 4000);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-gray-800 flex flex-col font-sans selection:bg-green-100 selection:text-green-900">
      {/* Bento Grid Header */}
      <Header
        name={config.restaurantName}
        tagline={config.tagline}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAdmin={() => handleRequestAdmin('items')}
        onOpenAccounts={() => handleRequestAdmin('accounts')}
      />

      {/* Main Bento Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* Category Pills Navigation */}
        <CategoryFilter
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />

        {/* Bento Grid Layout */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6 auto-rows-min">
            {filteredItems.map((item, index) => {
              // Highlight the first item as a Bento Hero Card if default view
              const isFirstFeatured = index === 0 && activeCategory === 'সব' && !searchQuery;

              return (
                <React.Fragment key={item.id}>
                  <FoodCard
                    item={item}
                    quantity={cart[item.id] || 0}
                    onUpdateQuantity={handleUpdateQuantity}
                    isFeatured={isFirstFeatured}
                  />

                  {/* Integrated Bento Promo Card inserted neatly after item 2 or if only few items */}
                  {index === 2 && activeCategory === 'সব' && !searchQuery && (
                    <div className="col-span-1 md:col-span-2 bg-gray-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden shadow-xs group">
                      <div className="relative z-10 space-y-2">
                        <span className="bg-green-500/20 text-green-400 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider border border-green-500/30 inline-block">
                          বিশেষ ডেলিভারি অফার
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                          সরাসরি WhatsApp-এ দ্রুত অর্ডার করুন
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-400 max-w-sm">
                          পছন্দের খাবার কার্টে যোগ করুন এবং এক ক্লিকেই রেস্টুরেন্টে মেসেজ পাঠিয়ে দিন।
                        </p>
                      </div>

                      <div className="relative z-10 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (totalCount > 0) {
                              setIsOrderOpen(true);
                            } else if (filteredItems.length > 0) {
                              handleUpdateQuantity(filteredItems[0].id, 1);
                            }
                          }}
                          className="bg-green-600 hover:bg-green-500 text-white px-5 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-green-600/30 transition-all active:scale-95 cursor-pointer"
                        >
                          <span>{totalCount > 0 ? 'অর্ডার দেখুন' : 'মেনু এক্সপ্লোর'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Decorative Background Blob */}
                      <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-green-600/20 rounded-full blur-2xl group-hover:bg-green-600/30 transition-all pointer-events-none" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        ) : (
          /* Empty State Bento Card */
          <div className="bg-white rounded-3xl p-10 sm:p-14 text-center border border-gray-100 shadow-sm space-y-4 max-w-md mx-auto my-8">
            <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto">
              <Utensils className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                কোনো খাবার পাওয়া যায়নি
              </h3>
              <p className="text-gray-500 text-sm mt-1">
                {searchQuery
                  ? `"${searchQuery}" এর সাথে মিলে এমন কোনো খাবার পাওয়া যায়নি।`
                  : 'এই ক্যাটাগরিতে এখনো কোনো খাবার নেই।'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-5 py-2.5 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-2xl transition-colors cursor-pointer"
                >
                  সার্চ রিসেট করুন
                </button>
              )}
              <button
                type="button"
                onClick={handleRequestAdmin}
                className="px-5 py-2.5 text-xs font-bold text-white bg-gray-900 hover:bg-black rounded-2xl transition-colors cursor-pointer"
              >
                ⚙️ নতুন খাবার যোগ করুন
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bento Bottom Cart Bar */}
      <CartBar
        totalCount={totalCount}
        totalPrice={totalPrice}
        onOpenOrder={() => setIsOrderOpen(true)}
        onClearCart={handleClearCart}
      />

      {/* Admin Password Verification Modal */}
      <AdminAuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
        expectedPassword={config.adminPassword || '1234'}
      />

      {/* Admin Setup & Accounts Modal */}
      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        menu={menu}
        categories={categories}
        config={config}
        accounts={accounts}
        initialTab={targetAdminTab}
        onSaveItem={handleSaveItem}
        onDeleteItem={handleDeleteItem}
        onUpdateConfig={setConfig}
        onResetMenu={handleResetMenu}
        onAddAccountRecord={handleAddAccountRecord}
        onDeleteAccountRecord={handleDeleteAccountRecord}
        onUpdateAccountStatus={handleUpdateAccountStatus}
      />

      {/* WhatsApp Checkout Modal */}
      <OrderModal
        isOpen={isOrderOpen}
        onClose={() => setIsOrderOpen(false)}
        cart={cart}
        menu={menu}
        whatsappNumber={config.whatsappNumber}
        restaurantName={config.restaurantName}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Toast Notification on Order Sent */}
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-6 py-3.5 rounded-2xl shadow-xl border border-gray-700 flex items-center gap-3 text-sm font-semibold animate-in slide-in-from-bottom-5">
          <div className="p-1 bg-green-500/20 text-green-400 rounded-full">
            <Check className="w-4 h-4" />
          </div>
          <span>আপনার অর্ডার প্রস্তুত করে WhatsApp-এ পাঠানো হয়েছে!</span>
        </div>
      )}
    </div>
  );
}

