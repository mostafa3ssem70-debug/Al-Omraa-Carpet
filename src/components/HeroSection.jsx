import { motion } from 'framer-motion';
import { ArrowDownLeft, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fadeUpVariant } from '../animations/motionPresets';

export function HeroSection() {
    const { settings } = useStore();
    const isGeometric = settings.graphicStyle === 'geometric-luxury';

    const whatsappUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
        `مرحباً ${settings.storeName}، أود الاستفسار عن تشكيلة السجاد المتاحة.`
    )}`;

    return (
        <section
            className={`hero-scroll-background relative isolate overflow-hidden py-10 sm:py-16 lg:py-24 ${isGeometric ? 'bg-geometric-luxury' : 'bg-stone-100'
                }`}
        >
            {/* لمسة ضوئية فاخرة في الخلفية */}
            <div
                className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-20"
                style={{ backgroundColor: settings.primaryColor }}
            />
            <div
                className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-15"
                style={{ backgroundColor: settings.secondaryColor }}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center relative z-10">
                <div className="lg:col-span-7 space-y-6 text-right">
                    <motion.span
                        variants={fadeUpVariant}
                        initial="hidden"
                        animate="visible"
                        custom={0.05}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-white/90 border border-amber-500/30 shadow-sm"
                        style={{ color: settings.primaryColor }}
                    >
                        ✦ أحدث كولكشن حصري لمعرض الأمراء
                    </motion.span>

                    <motion.h1
                        variants={fadeUpVariant}
                        initial="hidden"
                        animate="visible"
                        custom={0.15}
                        className="text-3xl sm:text-5xl lg:text-6xl font-normal text-brandSecondary leading-[1.25]"
                    >
                        {settings.heroTitle}
                    </motion.h1>

                    <motion.p
                        variants={fadeUpVariant}
                        initial="hidden"
                        animate="visible"
                        custom={0.25}
                        className="text-base sm:text-xl text-stone-600 max-w-2xl leading-relaxed"
                    >
                        {settings.heroSubtitle}
                    </motion.p>

                    <motion.div
                        variants={fadeUpVariant}
                        initial="hidden"
                        animate="visible"
                        custom={0.35}
                        className="flex flex-wrap items-center gap-4 pt-2"
                    >
                        <a
                            href="#catalog"
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-bold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
                            style={{ backgroundColor: settings.primaryColor }}
                        >
                            <span>تصفح التشكيلة</span>
                            <ArrowDownLeft className="w-4 h-4" />
                        </a>

                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-brandSecondary border border-stone-300 font-bold hover:border-emerald-600 hover:text-emerald-700 transition-all"
                        >
                            <MessageCircle className="w-5 h-5 text-emerald-600" />
                            <span>تواصل عبر واتساب</span>
                        </a>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-5"
                >
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-stone-200 aspect-[4/3]">
                        {settings.heroImage ? (
                            <img
                                src={settings.heroImage}
                                alt={settings.storeName}
                                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                            />
                        ) : (
                            <div
                                className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white"
                                style={{
                                    background: `linear-gradient(135deg, ${settings.secondaryColor} 0%, ${settings.primaryColor} 100%)`,
                                }}
                            >
                                <span className="text-2xl sm:text-3xl font-extrabold mb-2">
                                    {settings.storeName}
                                </span>
                                <p className="text-sm sm:text-base text-white/90">
                                    أناقة الأرضيات تبدأ من اختيار السجادة المثالية
                                </p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
