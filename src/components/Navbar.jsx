import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, Home, Moon, Sun, Menu, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Navbar({ currentView, setCurrentView, isDarkMode, onToggleTheme }) {
    const { settings } = useStore();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const navigateTo = (view) => {
        setCurrentView(view);
        setIsMenuOpen(false);
    };

    return (
        <>
        <motion.header
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="navbar-original-surface sticky top-0 z-40 backdrop-blur-xl bg-white/85 border-b border-stone-200/80 shadow-sm"
        >
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-20 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
                <button
                    onClick={() => navigateTo('home')}
                    className="min-w-0 flex items-center gap-2 sm:gap-3 text-right group"
                >
                    <img
                        src="/brand-logo.jpg"
                        alt={`شعار ${settings.storeName}`}
                        className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 rounded-xl object-contain bg-white p-0.5 border border-stone-200 shadow-md transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="min-w-0">
                        <span className="block max-w-36 sm:max-w-none truncate text-sm sm:text-xl font-extrabold text-brandSecondary leading-tight">
                            {settings.storeName}
                        </span>
                        <span className="hidden sm:block text-xs text-stone-500">
                            تصاميم راقية وجودة تدوم
                        </span>
                    </div>
                </button>

                <nav className="hidden sm:flex shrink-0 items-center gap-1.5 sm:gap-3">
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        aria-label={isDarkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع المظلم'}
                        title={isDarkMode ? 'الوضع الفاتح' : 'الوضع المظلم'}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-stone-100 text-slate-700 hover:bg-stone-200 transition-colors dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
                    >
                        {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>
                    <button
                        onClick={() => navigateTo('home')}
                        className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${currentView === 'home'
                                ? 'text-white shadow-md'
                                : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                            }`}
                        style={
                            currentView === 'home' ? { backgroundColor: settings.secondaryColor } : {}
                        }
                    >
                        <Home className="w-4 h-4" />
                        <span className="hidden sm:inline">المعرض</span>
                    </button>

                    <button
                        onClick={() => navigateTo('admin')}
                        className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all border ${currentView === 'admin'
                                ? 'text-white border-transparent shadow-md'
                                : 'bg-white text-slate-800 border-stone-300 hover:border-amber-600'
                            }`}
                        style={
                            currentView === 'admin' ? { backgroundColor: settings.primaryColor } : {}
                        }
                    >
                        <ShieldCheck className="w-4 h-4" />
                        <span className="hidden md:inline">لوحة الإدارة</span>
                    </button>
                </nav>

                <div className="flex sm:hidden items-center gap-2">
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        aria-label="Toggle color theme"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-stone-100 text-slate-700 hover:bg-stone-200 transition-colors dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
                    >
                        {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>
                    {!isMenuOpen && (
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen(true)}
                            aria-label="Open navigation menu"
                            aria-expanded={false}
                            aria-controls="mobile-navigation"
                            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-stone-100 text-slate-800 hover:bg-stone-200 transition-colors dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>
        </motion.header>
        <AnimatePresence>
            {isMenuOpen && (
                <>
                    <motion.button
                        type="button"
                        aria-label="Close navigation menu"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMenuOpen(false)}
                        className="fixed inset-0 z-50 bg-black/50 sm:hidden"
                    />
                    <motion.aside
                        id="mobile-navigation"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'tween', duration: 0.24 }}
                        dir="rtl"
                        className="mobile-navigation-panel fixed inset-y-0 right-0 z-[60] flex w-[min(84vw,360px)] flex-col bg-white p-5 shadow-2xl sm:hidden dark:bg-slate-900"
                    >
                            <div className="relative mb-8 flex items-center justify-center border-b border-stone-200 pb-4 dark:border-slate-700">
                            <span className="text-lg font-extrabold text-brandSecondary">القائمة</span>
                            <button
                                type="button"
                                onClick={() => setIsMenuOpen(false)}
                                aria-label="Close navigation menu"
                                className="absolute right-0 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-slate-700 dark:bg-slate-800 dark:text-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <nav className="flex flex-col gap-3">
                            <button
                                onClick={() => navigateTo('home')}
                                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-right font-bold transition-colors ${currentView === 'home' ? 'text-white' : 'bg-stone-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'}`}
                                style={currentView === 'home' ? { backgroundColor: settings.secondaryColor } : {}}
                            >
                                <Home className="h-5 w-5" />
                                <span>المعرض</span>
                            </button>
                            <button
                                onClick={() => navigateTo('admin')}
                                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-right font-bold transition-colors ${currentView === 'admin' ? 'text-white' : 'bg-stone-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'}`}
                                style={currentView === 'admin' ? { backgroundColor: settings.primaryColor } : {}}
                            >
                                <ShieldCheck className="h-5 w-5" />
                                <span>لوحة الإدارة</span>
                            </button>
                        </nav>
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
        </>
    );
}
