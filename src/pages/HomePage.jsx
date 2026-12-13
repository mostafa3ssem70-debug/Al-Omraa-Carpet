import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { fadeUpVariant } from '../animations/motionPresets';
import { useStore } from '../context/StoreContext';
import { HeroSection } from '../components/HeroSection';
import { SpecialOffersSection } from '../components/SpecialOfferSection';
import { CategoryFilter } from '../components/CategoryFilter';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { ScrollReveal } from '../components/ScrollReveal';

export function HomePage() {
    const { products, loading } = useStore();
    const [selectedCategory, setSelectedCategory] = useState('الكل');
    const [activeProduct, setActiveProduct] = useState(null);

    const openProduct = useCallback((product) => {
        if (!product) return;
        window.history.pushState({ productModal: true }, '');
        setActiveProduct(product);
    }, []);

    const closeProduct = useCallback(() => {
        setActiveProduct(null);
        if (window.history.state?.productModal) window.history.back();
    }, []);

    useEffect(() => {
        const handlePopState = () => {
            if (window.history.state?.productModal) return;
            setActiveProduct(null);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const filteredProducts = useMemo(() => {
        const catalogProducts = products.filter((product) => !product.isSpecialOffer);
        if (selectedCategory === 'الكل') return catalogProducts;
        return catalogProducts.filter((p) => p.category === selectedCategory);
    }, [products, selectedCategory]);

    return (
        <div>
            <HeroSection />

            <ScrollReveal>
                <SpecialOffersSection products={products} onSelectProduct={openProduct} />
            </ScrollReveal>

            <ScrollReveal>
            <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
                <motion.div
                    variants={fadeUpVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                    className="text-center space-y-3"
                >
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-brandSecondary">
                        تشكيلة السجاد الكاملة
                    </h2>
                    <p className="text-sm sm:text-base text-stone-500 max-w-xl mx-auto">
                        اختر التصنيف المناسب لذوقك ومساحة منزلك، واضغط على أي منتج لعرض المقاسات والطلب المباشر.
                    </p>
                </motion.div>

                <CategoryFilter
                    selectedCategory={selectedCategory}
                    onSelect={setSelectedCategory}
                />

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, idx) => (
                            <div
                                key={idx}
                                className="h-80 rounded-3xl bg-stone-200/70 animate-pulse"
                            />
                        ))}
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-16 rounded-3xl bg-white border border-stone-200 text-stone-500">
                        لا توجد منتجات متاحة في هذا التصنيف حالياً.
                    </div>
                ) : (
                    <motion.div
                        layout
                        variants={fadeUpVariant}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.1 }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {filteredProducts.map((product, index) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                                onOpenModal={openProduct}
                                revealOrder={index % 3}
                            />
                        ))}
                    </motion.div>
                )}
            </section>
            </ScrollReveal>

            <ProductModal
                key={activeProduct?._id || 'closed'}
                product={activeProduct}
                onClose={closeProduct}
            />
        </div>
    );
}
