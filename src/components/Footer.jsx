// src/components/Footer.jsx
import { useStore } from '../context/StoreContext';

export function Footer() {
    const { settings } = useStore();

    return (
        <footer
            className="site-footer py-10 mt-16"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-right">
                <div className="flex items-center gap-3">
                    <img src="/brand-logo.jpg" alt={`شعار ${settings.storeName}`} className="h-14 w-14 rounded-xl border border-stone-200 bg-white p-1 object-contain" />
                    <div>
                        <h3 className="text-lg font-extrabold">{settings.storeName}</h3>
                        <p className="text-xs text-stone-600 dark:text-stone-300 mt-1">{settings.heroSubtitle}</p>
                    </div>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                    © {new Date().getFullYear()} {settings.storeName}. جميع الحقوق محفوظة.
                </p>
            </div>
        </footer>
    );
}
