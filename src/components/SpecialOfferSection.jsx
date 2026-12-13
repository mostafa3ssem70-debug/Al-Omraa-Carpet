// src/components/SpecialOffersSection.jsx
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { useStore } from '../context/StoreContext';
import { fadeUpVariant } from '../animations/motionPresets';

export function SpecialOffersSection({ products, onSelectProduct }) {
    const { settings } = useStore();
    const offers = products.filter((p) => p.isSpecialOffer);

    if (!offers.length) return null;

    return (
        <section className="py-14 bg-amber-50/50 border-y border-amber-200/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <motion.div
                    variants={fadeUpVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
                >
                    <div className="space-y-1">
                        <span
                            className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full text-white"
                            style={{ backgroundColor: settings.primaryColor }}
                        >
                            <Flame className="w-3.5 h-3.5" />
                            <span>عروض مميزة</span>
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-brandSecondary">
                            عروض خاصة لفترة محدودة
                        </h2>
                    </div>
                    <p className="text-sm text-stone-600">
                        اختيارات مختارة بعناية وتواصل مباشر للحصول على أفضل عرض سعر
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {offers.map((item, index) => (
                        <ProductCard key={item._id} product={item} onOpenModal={onSelectProduct} revealOrder={index % 3} />
                    ))}
                </div>
            </div>
        </section>
    );
}
