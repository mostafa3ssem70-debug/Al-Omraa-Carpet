import { motion } from 'framer-motion';
import { Eye, Sparkles, Maximize2, Banknote } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { cardHoverVariant } from '../animations/motionPresets';

export function ProductCard({ product, onOpenModal, revealOrder = 0 }) {
    const { settings } = useStore();
    const coverImage = product.images?.[0] || '';

    return (
        <motion.article
            variants={cardHoverVariant}
            custom={revealOrder}
            initial="hidden"
            whileInView="rest"
            viewport={{ once: true, amount: 0.15 }}
            whileHover="hover"
            onClick={() => onOpenModal(product)}
            className="group h-full cursor-pointer rounded-3xl bg-white border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col"
        >
            <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                {coverImage ? (
                    <img
                        src={coverImage}
                        alt={product.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400 text-sm">
                        لا توجد صورة
                    </div>
                )}

                {/* شارة التصنيف */}
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-white/90 backdrop-blur text-brandSecondary shadow-sm">
                    {product.category || 'مودرن'}
                </span>

                {/* شارة العرض الخاص */}
                {product.isSpecialOffer && (
                    <span
                        className="absolute top-3 left-3 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold text-white shadow-md"
                        style={{ backgroundColor: settings.primaryColor }}
                    >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>عرض خاص</span>
                    </span>
                )}

                {/* طبقة معاينة سريعة عند التحويم */}
                <div className="absolute inset-0 bg-slate-950/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-extrabold shadow-lg">
                        <Eye className="w-4 h-4" />
                        <span>عرض التفاصيل والمقاسات</span>
                    </span>
                </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                    <h3 className="min-h-7 text-lg font-extrabold text-brandSecondary line-clamp-1 group-hover:text-amber-700 transition-colors">
                        {product.title}
                    </h3>
                    <p className="text-sm text-stone-500 line-clamp-2 leading-relaxed">
                        {product.description}
                    </p>
                </div>

                {Array.isArray(product.sizes) && product.sizes.length > 0 && (
                    <div className="flex flex-wrap gap-2 text-xs text-stone-600">
                        {product.sizes.map((size) => {
                            const sizePrice = product.sizePrices?.find((entry) => entry.size === size)?.price;
                            const price = sizePrice ?? product.price;
                            const priceLabel = product.isSpecialOffer
                                ? 'تواصل للسعر'
                                : price == null
                                    ? 'غير محدد'
                                    : `${Number(price).toLocaleString('ar-EG')} ج.م${product.category === 'ممرات' ? ' / متر' : ''}`;

                            return (
                                <div key={size} className="flex flex-col items-start gap-1">
                                    <span className="inline-flex items-center gap-1.5 rounded-md bg-stone-100 px-2.5 py-1 font-semibold">
                                        <Maximize2 className="h-3.5 w-3.5 text-stone-400" />
                                        {size}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 font-bold text-amber-800">
                                        <Banknote className="h-3.5 w-3.5" />
                                        {priceLabel}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-sm font-extrabold" style={{ color: settings.primaryColor }}>
                        {product.isSpecialOffer ? 'عرض خاص' : 'المقاس وسعره'}
                    </span>

                    <span className="text-xs font-bold text-stone-400 group-hover:text-brandSecondary transition-colors">
                        التفاصيل ←
                    </span>
                </div>
            </div>
        </motion.article>
    );
}
