import { motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { fadeUpVariant } from '../animations/motionPresets';

const categories = ['الكل', 'مودرن', 'كلاسيك', 'تركي', 'أطفال', 'ممرات'];

export function CategoryFilter({ selectedCategory, onSelect }) {
    const { settings } = useStore();

    return (
        <motion.div
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
        >
            {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                    <button
                        key={cat}
                        onClick={() => onSelect(cat)}
                        className={`relative px-5 py-2.5 rounded-full text-sm font-bold transition-colors ${active ? 'text-white' : 'bg-white text-stone-700 border border-stone-200 hover:border-amber-500'
                            }`}
                    >
                        {active && (
                            <motion.span
                                layoutId="activeCategoryPill"
                                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                className="absolute inset-0 rounded-full -z-0 shadow-md"
                                style={{ backgroundColor: settings.primaryColor }}
                            />
                        )}
                        <span className="relative z-10">{cat}</span>
                    </button>
                );
            })}
        </motion.div>
    );
}
