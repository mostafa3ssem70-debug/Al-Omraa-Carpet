import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, MessageCircle, Check, ZoomIn, ZoomOut, RotateCcw, Ruler, Banknote, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { modalBackdropVariant, modalContentVariant } from '../animations/motionPresets';

export function ProductModal({ product, onClose }) {
    const { settings } = useStore();
    const [activeImg, setActiveImg] = useState(0);
    const [selectedSizes, setSelectedSizes] = useState([]);
    const [piecesBySize, setPiecesBySize] = useState({});
    const [runnerPieces, setRunnerPieces] = useState([]);
    const [runnerDraftSize, setRunnerDraftSize] = useState(() => product?.sizes?.[0] || '');
    const [runnerDraftMeters, setRunnerDraftMeters] = useState('1');
    const [invoiceNumber] = useState(() => `ORD-${Date.now().toString(36).toUpperCase()}`);
    const [sizeError, setSizeError] = useState(false);
    const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
    const [imageZoom, setImageZoom] = useState(1);

    const openImageViewer = () => {
        setImageZoom(1);
        window.history.pushState({ productImageViewer: true }, '');
        setIsImageViewerOpen(true);
    };
    const closeImageViewer = () => {
        setIsImageViewerOpen(false);
        if (window.history.state?.productImageViewer) window.history.back();
    };

    useEffect(() => {
        const handlePopState = () => {
            if (window.history.state?.productImageViewer) return;
            setIsImageViewerOpen(false);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    useEffect(() => {
        if (!isImageViewerOpen) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') setIsImageViewerOpen(false);
            if (event.key === '+' || event.key === '=') {
                setImageZoom((zoom) => Math.min(zoom + 0.25, 4));
            }
            if (event.key === '-') {
                setImageZoom((zoom) => Math.max(zoom - 0.25, 1));
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isImageViewerOpen]);

    if (!product) return null;

    const images = product.images?.length ? product.images : [];
    const requiresSize = Array.isArray(product.sizes) && product.sizes.length > 0;
    const isRunnerProduct = product.category === 'ممرات';
    const orderRows = isRunnerProduct
        ? runnerPieces
        : selectedSizes.map((size) => ({ id: size, size, pieces: piecesBySize[size] ?? '1' }));
    const getUnitPrice = (size) => product.sizePrices?.find((entry) => entry.size === size)?.price ?? product.price;
    const getPriceText = (size) => {
        if (product.isSpecialOffer) return 'عرض خاص - تواصل للسعر';
        const unitPrice = getUnitPrice(size);
        if (unitPrice == null) return 'السعر غير محدد';
        return `${Number(unitPrice).toLocaleString('ar-EG')} ج.م${isRunnerProduct ? ' / متر' : ''}`;
    };
    const getRunnerTotal = (item) => {
        const unitPrice = getUnitPrice(item.size);
        const meters = Number(item.meters);
        return unitPrice == null || !Number.isFinite(meters) || meters <= 0
            ? null
            : unitPrice * meters;
    };
    const getLineTotal = (item) => {
        if (product.isSpecialOffer) return null;
        if (isRunnerProduct) return getRunnerTotal(item);
        const unitPrice = getUnitPrice(item.size);
        const pieces = Number(item.pieces);
        return unitPrice == null || !Number.isInteger(pieces) || pieces <= 0 ? null : Number(unitPrice) * pieces;
    };
    const hasValidMeters = !isRunnerProduct || runnerPieces.every((item) =>
        Number.isFinite(Number(item.meters)) && Number(item.meters) > 0
    );
    const isValidRunnerDraft = Boolean(runnerDraftSize) && Number.isFinite(Number(runnerDraftMeters)) && Number(runnerDraftMeters) > 0;
    const hasValidPieces = isRunnerProduct || selectedSizes.every((size) => Number.isInteger(Number(piecesBySize[size])) && Number(piecesBySize[size]) > 0);
    const runnerTotal = runnerPieces.reduce((sum, item) => sum + (getRunnerTotal(item) || 0), 0);
    const invoiceTotal = orderRows.reduce((sum, item) => sum + (getLineTotal(item) || 0), 0);
    const hasInvoiceTotal = orderRows.length > 0 && !product.isSpecialOffer && orderRows.every((item) => getLineTotal(item) != null);
    const formatMoney = (amount) => `${Number(amount).toLocaleString('ar-EG', { maximumFractionDigits: 2 })} ج.م`;

    const invoiceLines = orderRows.map((item) => isRunnerProduct
        ? `• *${item.size}* — قطعة واحدة × ${item.meters} متر × ${getPriceText(item.size)} = *${getRunnerTotal(item) == null ? 'السعر عند التواصل' : formatMoney(getRunnerTotal(item))}*`
        : `• *${item.size}* — الكمية: ${item.pieces} قطعة × ${getPriceText(item.size)}${getLineTotal(item) == null ? '' : ` = *${formatMoney(getLineTotal(item))}*`}`);
    const messageText = [
        `*🧾 فاتورة طلب مبدئية | ${settings.storeName}*`,
        '━━━━━━━━━━━━━━━━━━',
        `*رقم الطلب:* ${invoiceNumber}`,
        `*المنتج:* ${product.title}`,
        `*كود المنتج:* ${product.code || 'غير محدد'}`,
        `*التصنيف:* ${product.category || 'غير محدد'}`,
        '',
        '*تفاصيل المقاسات:*',
        ...invoiceLines,
        '━━━━━━━━━━━━━━━━━━',
        `*الإجمالي:* ${hasInvoiceTotal ? formatMoney(invoiceTotal) : 'يحدد عند التواصل'}`,
        '',
        'أرجو تأكيد الطلب والتوافر.',
    ].join('\n');

    const whatsappHref = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
        messageText
    )}`;

    return (
        <AnimatePresence>
            <>
            <motion.div
                variants={modalBackdropVariant}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={onClose}
                className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-950/65 p-2 backdrop-blur-sm sm:p-4"
            >
                <motion.div
                    variants={modalContentVariant}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    onClick={(e) => e.stopPropagation()}
                    className="relative grid h-[calc(100dvh-1rem)] w-full max-w-4xl grid-rows-[minmax(0,0.85fr)_minmax(0,1.15fr)] overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl sm:h-[90dvh] sm:max-h-[900px] sm:rounded-3xl md:grid-cols-12 md:grid-rows-1"
                >
                    <button
                        onClick={onClose}
                        aria-label="إغلاق"
                        className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-white/90 text-slate-800 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center shadow-md transition"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    {/* معرض صور المنتج */}
                    <div className="flex min-h-0 flex-col gap-2 overflow-hidden bg-stone-100 p-2 sm:gap-4 sm:p-5 md:col-span-6">
                        <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl bg-white shadow-inner sm:rounded-2xl">
                            {images[activeImg] ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        openImageViewer();
                                    }}
                                    aria-label="عرض الصورة بملء الشاشة مع إمكانية التكبير"
                                    className="group relative block h-full w-full cursor-zoom-in"
                                >
                                    <img
                                        src={images[activeImg]}
                                        alt={product.title}
                                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                    />
                                    <span className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity group-hover:opacity-100">
                                        اضغط لعرض الصورة كاملة
                                    </span>
                                </button>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-stone-400">
                                    لا توجد صورة متاحة
                                </div>
                            )}
                        </div>

                        {images.length > 1 && (
                            <div className="flex shrink-0 items-center gap-2 overflow-x-auto pb-1 sm:gap-2.5">
                                {images.map((img, i) => (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            setActiveImg(i);
                                            setImageZoom(1);
                                        }}
                                        className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-16 sm:w-16 sm:rounded-xl ${activeImg === i
                                                ? 'scale-105 shadow-md'
                                                : 'border-transparent opacity-65 hover:opacity-100'
                                            }`}
                                        style={
                                            activeImg === i ? { borderColor: settings.primaryColor } : {}
                                        }
                                    >
                                        <img src={img} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* تفاصيل المنتج والطلب عبر واتساب */}
                    <div className="flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain p-3 text-right sm:p-6 md:col-span-6 md:p-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="px-3 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-700">
                                    {product.category}
                                </span>
                            {product.isSpecialOffer && (
                                    <span
                                        className="px-3 py-1 rounded-full text-xs font-extrabold text-white"
                                        style={{ backgroundColor: settings.primaryColor }}
                                    >
                                        عرض خاص
                                    </span>
                                )}
                            </div>

                            <h2 className="text-2xl sm:text-3xl font-extrabold text-brandSecondary">
                                {product.title}
                            </h2>

                            {product.code && <p className="text-sm font-bold text-stone-500">كود المنتج: {product.code}</p>}

                            {(orderRows.length > 0 || isRunnerProduct) && (
                                <div className={`space-y-2 ${isRunnerProduct ? 'h-28 overflow-y-auto overscroll-contain rounded-lg pr-1' : ''}`} aria-live="polite">
                                    {isRunnerProduct && orderRows.length === 0 && (
                                        <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-stone-300 text-xs text-stone-400">
                                            ستظهر القطع المضافة هنا
                                        </div>
                                    )}
                                    {orderRows.map((item) => (
                                        <div key={item.id} className={`flex flex-wrap items-center ${isRunnerProduct ? 'gap-1.5 rounded-lg p-2' : 'gap-2 rounded-xl p-3'} border border-stone-200`}>
                                            <span className={`inline-flex items-center gap-1.5 bg-stone-50 font-bold text-stone-800 ${isRunnerProduct ? 'rounded-lg px-2 py-1 text-xs' : 'rounded-xl px-3 py-2 text-sm'}`}>
                                                <Ruler className={isRunnerProduct ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                                                {item.size}
                                            </span>
                                            <span className={`inline-flex items-center gap-1.5 font-extrabold text-white ${isRunnerProduct ? 'rounded-lg px-2 py-1 text-xs' : 'rounded-xl px-3 py-2 text-sm'}`} style={{ backgroundColor: settings.primaryColor }}>
                                                <Banknote className={isRunnerProduct ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                                                {getPriceText(item.size)}
                                            </span>
                                            {isRunnerProduct ? (
                                                <>
                                                    <label className="inline-flex items-center gap-1 rounded-lg bg-white px-1.5 py-1 text-xs font-bold text-stone-700">
                                                        <span>طول القطعة بالمتر</span>
                                                        <input
                                                            type="number"
                                                            min="0.01"
                                                            step="any"
                                                            value={item.meters}
                                                            onChange={(event) => setRunnerPieces((current) => current.map((piece) => piece.id === item.id ? { ...piece, meters: event.target.value } : piece))}
                                                            className="w-14 rounded-md border border-stone-300 px-1.5 py-1 text-center text-xs"
                                                            aria-label={`طول قطعة المقاس ${item.size} بالمتر`}
                                                        />
                                                    </label>
                                                    <span className="rounded-lg bg-amber-50 px-2 py-1 text-xs font-extrabold text-amber-900">
                                                        {getRunnerTotal(item) == null ? 'الإجمالي عند التواصل' : formatMoney(getRunnerTotal(item))}
                                                    </span>
                                                    <button type="button" aria-label={`حذف قطعة المقاس ${item.size}`} onClick={() => setRunnerPieces((current) => current.filter((piece) => piece.id !== item.id))} className="rounded-lg p-1 text-rose-600 hover:bg-rose-50">
                                                        <X className="h-3.5 w-3.5" />
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <label className="inline-flex items-center gap-2 rounded-xl bg-white px-2 py-1 text-sm font-bold text-stone-700">
                                                        <span>عدد القطع</span>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            step="1"
                                                            value={piecesBySize[item.size] ?? '1'}
                                                            onChange={(event) => {
                                                                setPiecesBySize((current) => ({ ...current, [item.size]: event.target.value }));
                                                                setSizeError(false);
                                                            }}
                                                            className="w-16 rounded-lg border border-stone-300 px-2 py-1 text-center"
                                                            aria-label={`عدد القطع للمقاس ${item.size}`}
                                                        />
                                                    </label>
                                                    {getLineTotal(item) != null && <span className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-extrabold text-amber-900">الإجمالي: {formatMoney(getLineTotal(item))}</span>}
                                                </>
                                            )}
                                        </div>
                                    ))}
                                    {isRunnerProduct && !product.isSpecialOffer && (
                                        <div className="rounded-lg bg-stone-100 px-3 py-2 text-xs font-extrabold text-stone-800">
                                            الإجمالي الكلي: {formatMoney(runnerTotal)}
                                        </div>
                                    )}
                                </div>
                            )}
                            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                                {product.description}
                            </p>

                            {Array.isArray(product.sizes) && product.sizes.length > 0 && (
                                <div className="space-y-2 pt-2">
                                    <label className="block text-sm font-bold text-stone-800">
                                        {isRunnerProduct ? 'أضف كل قطعة بالمقاس والطول المطلوبين:' : 'اختر مقاسًا أو أكثر:'}
                                    </label>
                                    {isRunnerProduct ? (
                                        <div className="flex flex-wrap items-end gap-1.5 rounded-xl border border-stone-200 bg-stone-50 p-2">
                                            <label className="flex min-w-28 flex-1 flex-col gap-1 text-[11px] font-bold text-stone-600">
                                                المقاس
                                                <select value={runnerDraftSize} onChange={(event) => setRunnerDraftSize(event.target.value)} className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs text-stone-800">
                                                    {product.sizes.map((size) => <option key={size} value={size}>{size}</option>)}
                                                </select>
                                            </label>
                                            <label className="flex flex-col gap-1 text-[11px] font-bold text-stone-600">
                                                طول القطعة بالمتر
                                                <input type="number" min="0.01" step="any" value={runnerDraftMeters} onChange={(event) => setRunnerDraftMeters(event.target.value)} className="w-24 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs text-stone-800" />
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const meters = Number(runnerDraftMeters);
                                                    if (!runnerDraftSize || !Number.isFinite(meters) || meters <= 0) {
                                                        setSizeError(true);
                                                        return;
                                                    }
                                                    setRunnerPieces((current) => [...current, { id: `${Date.now()}-${Math.random()}`, size: runnerDraftSize, meters: runnerDraftMeters }]);
                                                    setRunnerDraftMeters('1');
                                                    setSizeError(false);
                                                }}
                                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold text-white shadow-sm"
                                                style={{ backgroundColor: settings.primaryColor }}
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                                إضافة قطعة
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {product.sizes.map((size) => {
                                                const isSelected = selectedSizes.includes(size);
                                                return (
                                                    <button
                                                        key={size}
                                                        type="button"
                                                        onClick={() => {
                                                            if (isSelected) {
                                                                setSelectedSizes((current) => current.filter((selected) => selected !== size));
                                                                setPiecesBySize((current) => {
                                                                    const next = { ...current };
                                                                    delete next[size];
                                                                    return next;
                                                                });
                                                            } else {
                                                                setSelectedSizes((current) => [...current, size]);
                                                                setPiecesBySize((current) => ({ ...current, [size]: current[size] ?? '1' }));
                                                            }
                                                            setSizeError(false);
                                                        }}
                                                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${isSelected ? 'text-white border-transparent shadow-sm' : 'bg-white text-stone-700 border-stone-300 hover:border-amber-500'}`}
                                                        style={isSelected ? { backgroundColor: settings.secondaryColor } : {}}
                                                    >
                                                        {isSelected && <Check className="h-3.5 w-3.5" />}
                                                        <span>{size}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                            {sizeError && requiresSize && (
                                <p role="alert" className="mt-2 text-sm font-bold text-rose-600">
                                    {isRunnerProduct
                                        ? !isValidRunnerDraft
                                            ? 'اختر المقاس وأدخل طولًا صحيحًا ثم اضغط إضافة قطعة.'
                                            : runnerPieces.length === 0
                                                ? 'أضف قطعة واحدة على الأقل إلى الطلب.'
                                                : !hasValidMeters
                                                    ? 'أدخل طولًا صحيحًا لكل قطعة.'
                                                    : 'أضف قطعة إلى الطلب للمتابعة.'
                                        : !hasValidPieces
                                            ? 'أدخل عدد قطع صحيحًا لكل مقاس.'
                                            : 'يُرجى اختيار مقاس واحد على الأقل قبل متابعة الطلب.'}
                                </p>
                            )}
                        </div>

                        <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noreferrer"
                            aria-disabled={requiresSize && (orderRows.length === 0 || !hasValidMeters || !hasValidPieces)}
                            onClick={(event) => {
                                if (requiresSize && (orderRows.length === 0 || !hasValidMeters || !hasValidPieces)) {
                                    event.preventDefault();
                                    setSizeError(true);
                                }
                            }}
                            className={`sticky bottom-0 z-10 flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-sm font-extrabold text-white shadow-lg transition sm:rounded-2xl sm:px-6 sm:py-4 sm:text-base ${requiresSize && (orderRows.length === 0 || !hasValidMeters || !hasValidPieces) ? 'bg-emerald-700/70 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-xl'}`}
                        >
                            <MessageCircle className="w-5 h-5" />
                            <span>اطلب الآن عبر واتساب</span>
                        </a>
                    </div>
                </motion.div>
            </motion.div>
            <AnimatePresence>
                {isImageViewerOpen && images[activeImg] && (
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label="عارض صورة المنتج"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={closeImageViewer}
                        className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-black/95 p-4"
                    >
                        <button
                            type="button"
                            onClick={closeImageViewer}
                            aria-label="إغلاق عرض الصورة"
                            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        <div className="flex h-full w-full items-center justify-center overflow-auto" onClick={(event) => event.stopPropagation()}>
                            <img
                                src={images[activeImg]}
                                alt={product.title}
                                draggable="false"
                                style={{ transform: `scale(${imageZoom})` }}
                                className="max-h-[82vh] max-w-[92vw] select-none object-contain transition-transform duration-200"
                            />
                        </div>

                        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-white/15 bg-black/65 p-2 text-white shadow-xl backdrop-blur">
                            <button
                                type="button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setImageZoom((zoom) => Math.max(zoom - 0.25, 1));
                                }}
                                disabled={imageZoom <= 1}
                                aria-label="تصغير الصورة"
                                className="flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-white/15 disabled:opacity-40"
                            >
                                <ZoomOut className="h-5 w-5" />
                            </button>
                            <button
                                type="button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setImageZoom(1);
                                }}
                                aria-label="إعادة الصورة إلى حجمها الطبيعي"
                                className="flex h-10 min-w-14 items-center justify-center gap-1 rounded-xl px-2 text-sm font-bold transition hover:bg-white/15"
                            >
                                <RotateCcw className="h-4 w-4" />
                                {Math.round(imageZoom * 100)}%
                            </button>
                            <button
                                type="button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setImageZoom((zoom) => Math.min(zoom + 0.25, 4));
                                }}
                                disabled={imageZoom >= 4}
                                aria-label="تكبير الصورة"
                                className="flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-white/15 disabled:opacity-40"
                            >
                                <ZoomIn className="h-5 w-5" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            </>
        </AnimatePresence>
    );
}
