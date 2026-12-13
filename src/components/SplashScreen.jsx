import { motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';

export function SplashScreen({ onComplete }) {
    const { settings } = useStore();

    return (
        <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#f7f5f0] text-[#243044] dark:bg-[#101010] dark:text-[#f5f2eb]"
        >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(180,138,62,0.14),transparent_35%)] dark:bg-[radial-gradient(circle_at_50%_42%,rgba(213,177,107,0.12),transparent_35%)]" />

            <div className="relative z-10 flex flex-col items-center px-6 text-center">
                <div className="relative mb-8 flex h-28 w-28 items-center justify-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-0 rounded-[2rem] border border-amber-500/35"
                    />
                    <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-2 rounded-full border border-dashed border-amber-600/45"
                    />
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0, rotate: -18 }}
                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 180, damping: 14, delay: 0.1 }}
                        className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-amber-200 bg-white p-1 shadow-xl shadow-amber-900/20"
                    >
                        <img src="/brand-logo.jpg" alt={`شعار ${settings.storeName}`} className="h-full w-full object-contain" />
                    </motion.div>
                    <motion.span
                        animate={{ scale: [1, 1.25, 1], opacity: [0.55, 1, 0.55] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -right-1 top-3 h-2.5 w-2.5 rounded-full bg-amber-500"
                    />
                    <motion.span
                        animate={{ scale: [1, 1.35, 1], opacity: [0.4, 0.9, 0.4] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                        className="absolute -bottom-0.5 left-2 h-2 w-2 rounded-full bg-amber-700"
                    />
                </div>

                <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.25 }}
                    className="text-xs font-bold tracking-[0.3em] text-amber-700 dark:text-amber-300"
                >
                    AL OMARAA CARPET
                </motion.p>
                <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.4 }}
                    className="mt-3 text-2xl font-extrabold sm:text-4xl"
                >
                    {settings.storeName}
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.65 }}
                    className="mt-2 text-sm text-stone-600 dark:text-stone-300"
                >
                    أناقة تدوم في كل تفصيلة
                </motion.p>

                <div className="mt-9 h-1.5 w-48 overflow-hidden rounded-full bg-stone-300/70 dark:bg-stone-700">
                    <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 2.7, ease: 'linear' }}
                        onAnimationComplete={onComplete}
                        className="h-full rounded-full bg-gradient-to-l from-amber-700 via-amber-500 to-yellow-300"
                    />
                </div>
            </div>
        </motion.div>
    );
}
