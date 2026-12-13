import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Plus, Trash2, Edit3, Save, Lock, CircleCheck, CircleAlert, X, UserPlus, ShieldQuestion, Search, ListFilter } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useStore } from '../context/StoreContext';
import { ScrollReveal } from '../components/ScrollReveal';

const emptyProductForm = {
    title: '',
    code: '',
    description: '',
    sizes: [{ size: '', price: '' }],
    category: 'مودرن',
    price: '',
    isSpecialOffer: false,
    existingImages: [],
    images: [],
};

const compressProductImage = async (file) => {
    const bitmap = await createImageBitmap(file);
    const maxDimension = 1400;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    let blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.76));
    for (let quality = 0.66; blob && blob.size > 150 * 1024 && quality >= 0.42; quality -= 0.08) {
        blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    }
    if (!blob) throw new Error('تعذر تجهيز إحدى الصور');
    const filename = `${file.name.replace(/\.[^.]+$/, '')}.jpg`;
    return new File([blob], filename, { type: 'image/jpeg', lastModified: file.lastModified });
};

export function AdminDashboard() {
    const { settings, products, token, saveToken, refreshAll } = useStore();

    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const emptyAccountForm = { username: '', securityQuestion: '', securityAnswer: '', password: '' };
    const [accountForm, setAccountForm] = useState(emptyAccountForm);
    const [forgotUsername, setForgotUsername] = useState('');
    const [recoveryQuestion, setRecoveryQuestion] = useState('');
    const [recoveryAnswer, setRecoveryAnswer] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [authMode, setAuthMode] = useState('login');
    const [authNotice, setAuthNotice] = useState('');
    const [firstSetupAvailable, setFirstSetupAvailable] = useState(false);
    const [showAdminAccounts, setShowAdminAccounts] = useState(false);
    const [adminAccounts, setAdminAccounts] = useState([]);
    const [loadingAdminAccounts, setLoadingAdminAccounts] = useState(false);
    const [mySecurityQuestion, setMySecurityQuestion] = useState('');
    const [mySecurityAnswer, setMySecurityAnswer] = useState('');
    const [myAdminId, setMyAdminId] = useState('');
    const [isOwnerAdmin, setIsOwnerAdmin] = useState(false);
    const [authError, setAuthError] = useState('');
    const [notification, setNotification] = useState(null);
    const [confirmAction, setConfirmAction] = useState(null);

    const [productForm, setProductForm] = useState(emptyProductForm);
    const [editingId, setEditingId] = useState(null);
    const [submittingProduct, setSubmittingProduct] = useState(false);
    const [adminProductSearch, setAdminProductSearch] = useState('');
    const [adminProductCategory, setAdminProductCategory] = useState('all');
    const [adminProductType, setAdminProductType] = useState('all');

    const adminProductCategories = useMemo(
        () => [...new Set(products.map((product) => product.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar')),
        [products]
    );
    const filteredAdminProducts = useMemo(() => {
        const query = adminProductSearch.trim().toLocaleLowerCase();
        return products.filter((product) => {
            const matchesSearch = !query || `${product.title || ''} ${product.code || ''}`.toLocaleLowerCase().includes(query);
            const matchesCategory = adminProductCategory === 'all' || product.category === adminProductCategory;
            const matchesType = adminProductType === 'all'
                || (adminProductType === 'offers' && product.isSpecialOffer)
                || (adminProductType === 'regular' && !product.isSpecialOffer);
            return matchesSearch && matchesCategory && matchesType;
        });
    }, [products, adminProductSearch, adminProductCategory, adminProductType]);

    const [settingsForm, setSettingsForm] = useState({});
    const [heroImage, setHeroImage] = useState(null);
    const [savingSettings, setSavingSettings] = useState(false);
    const getSettingsValue = (key, fallback = '') =>
        settingsForm[key] ?? settings[key] ?? fallback;

    const notify = (message, type = 'success') => setNotification({ message, type });

    useEffect(() => {
        if (token) {
            axiosClient.get('/api/auth/me').then(({ data }) => {
                setMyAdminId(data.id || '');
                setMySecurityQuestion(data.securityQuestion || '');
                setIsOwnerAdmin(Boolean(data.isOwnerAdmin));
            }).catch(() => {
                setMyAdminId('');
                setMySecurityQuestion('');
                setIsOwnerAdmin(false);
            });
            return;
        }
        if (authMode !== 'login') return;
        axiosClient.get('/api/auth/setup/status')
            .then(({ data }) => setFirstSetupAvailable(Boolean(data.available)))
            .catch(() => setFirstSetupAvailable(false));
    }, [token, authMode]);

    useEffect(() => {
        if (!notification) return undefined;
        const timeout = window.setTimeout(() => setNotification(null), 4500);
        return () => window.clearTimeout(timeout);
    }, [notification]);

    const loadAdminAccounts = async () => {
        setLoadingAdminAccounts(true);
        try {
            const { data } = await axiosClient.get('/api/auth/admins');
            setAdminAccounts(data);
        } catch (error) {
            notify(error.response?.data?.message || 'تعذر تحميل حسابات الأدمن', 'error');
        } finally {
            setLoadingAdminAccounts(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setAuthError('');
        setAuthNotice('');
        try {
            const { data } = await axiosClient.post('/api/auth/login', credentials);
            const receivedToken = data.token || data.accessToken;
            if (!receivedToken) {
                setAuthError('لم يتم استلام رمز الدخول من السيرفر');
                return;
            }
            saveToken(receivedToken);
            setMySecurityQuestion(data.securityQuestion || '');
            setIsOwnerAdmin(Boolean(data.isOwnerAdmin));
            notify('تم تسجيل الدخول بنجاح');
        } catch (err) {
            setAuthError(err.response?.data?.message || 'بيانات الدخول غير صحيحة');
        }
    };

    const handleFirstAdminSetup = async (event) => {
        event.preventDefault();
        setAuthError('');
        try {
            await axiosClient.post('/api/auth/setup', accountForm);
            setAuthNotice('تم إنشاء الحساب. سجّل الدخول باسم المستخدم وكلمة المرور.');
            setAuthMode('login');
            setFirstSetupAvailable(false);
            setCredentials({ username: accountForm.username, password: '' });
            setAccountForm(emptyAccountForm);
        } catch (error) {
            setAuthError(error.response?.data?.message || 'تعذر إنشاء الحساب');
        }
    };

    const handleForgotPassword = async (event) => {
        event.preventDefault();
        setAuthError('');
        setAuthNotice('');
        try {
            const { data } = await axiosClient.post('/api/auth/forgot-password', { username: forgotUsername });
            setRecoveryQuestion(data.securityQuestion);
            setRecoveryAnswer('');
            setAuthMode('reset');
        } catch (error) {
            setAuthError(error.response?.data?.message || 'تعذر تحميل سؤال الأمان');
        }
    };

    const handleResetPassword = async (event) => {
        event.preventDefault();
        setAuthError('');
        setAuthNotice('');
        if (newPassword !== confirmNewPassword) {
            setAuthError('كلمتا المرور غير متطابقتين');
            return;
        }
        try {
            const { data } = await axiosClient.post('/api/auth/reset-password', { username: forgotUsername, securityAnswer: recoveryAnswer, password: newPassword });
            setNewPassword('');
            setConfirmNewPassword('');
            setRecoveryAnswer('');
            setAuthMode('login');
            setAuthNotice(data.message);
        } catch (error) {
            setAuthError(error.response?.data?.message || 'تعذر تغيير كلمة المرور');
        }
    };

    const handleCreateAdmin = async (event) => {
        event.preventDefault();
        try {
            await axiosClient.post('/api/auth/admins', accountForm);
            notify('تم إنشاء حساب الأدمن بنجاح');
            setAccountForm(emptyAccountForm);
            await loadAdminAccounts();
        } catch (error) {
            notify(error.response?.data?.message || 'تعذر إنشاء حساب الأدمن', 'error');
        }
    };

    const handleDeleteAdmin = async (admin) => {
        try {
            await axiosClient.delete(`/api/auth/admins/${admin.id}`);
            setAdminAccounts((current) => current.filter((item) => item.id !== admin.id));
            notify(`تم حذف حساب ${admin.username}`);
        } catch (error) {
            notify(error.response?.data?.message || 'تعذر حذف حساب الأدمن', 'error');
        }
    };

    const handleDeleteAllAdmins = async () => {
        try {
            const { data } = await axiosClient.delete('/api/auth/admins');
            setAdminAccounts([]);
            notify(data.message || 'تم حذف حسابات الأدمن القديمة');
        } catch (error) {
            notify(error.response?.data?.message || 'تعذر حذف حسابات الأدمن القديمة', 'error');
        }
    };

    const handleUpdateSecurityQuestion = async (event) => {
        event.preventDefault();
        try {
            const { data } = await axiosClient.put('/api/auth/security-question', { securityQuestion: mySecurityQuestion, securityAnswer: mySecurityAnswer });
            setMySecurityQuestion(data.securityQuestion);
            setMySecurityAnswer('');
            notify('تم حفظ سؤال الأمان لحسابك');
        } catch (error) {
            notify(error.response?.data?.message || 'تعذر حفظ سؤال الأمان', 'error');
        }
    };

    const handleProductSubmit = async (e) => {
        e.preventDefault();
        if (editingId && productForm.existingImages.length === 0 && productForm.images.length === 0) {
            notify('احتفظ بصورة واحدة على الأقل أو ارفع صورة جديدة', 'error');
            return;
        }
        setSubmittingProduct(true);
        setNotification(null);

        try {
            const formData = new FormData();
            formData.append('title', productForm.title);
            formData.append('code', productForm.code);
            formData.append('description', productForm.description);
            const sizeRows = productForm.sizes.filter((row) => row.size.trim());
            formData.append('sizes', sizeRows.map((row) => row.size.trim()).join(', '));
            if (!productForm.isSpecialOffer) formData.append('sizePrices', JSON.stringify(sizeRows));
            formData.append('category', productForm.category);
            formData.append('isSpecialOffer', String(productForm.isSpecialOffer));
            if (editingId) formData.append('existingImages', JSON.stringify(productForm.existingImages));

            if (productForm.images && productForm.images.length > 0) {
                const compressedImages = await Promise.all(Array.from(productForm.images, compressProductImage));
                compressedImages.forEach((file) => formData.append('images', file));
            }

            if (editingId) {
                await axiosClient.put(`/api/products/${editingId}`, formData);
                notify('تم تحديث المنتج بنجاح');
            } else {
                await axiosClient.post('/api/products', formData);
                notify('تم إضافة المنتج بنجاح');
            }

            setProductForm(emptyProductForm);
            setEditingId(null);
            await refreshAll();
        } catch (err) {
            const isPayloadTooLarge = err.response?.status === 413;
            notify(err.response?.data?.message || (isPayloadTooLarge
                ? 'حجم الصور بعد الضغط ما زال كبيرًا على الخادم. جرّب رفع عدد أقل في المرة الواحدة.'
                : err.message === 'تعذر تجهيز إحدى الصور'
                    ? err.message
                    : 'حدث خطأ أثناء حفظ المنتج'), 'error');
        } finally {
            setSubmittingProduct(false);
        }
    };

    const startEditProduct = (product) => {
        setEditingId(product._id);
        setProductForm({
            title: product.title || '',
            code: product.code || '',
            description: product.description || '',
            sizes: Array.isArray(product.sizes) && product.sizes.length
                ? product.sizes.map((size) => ({
                    size,
                    price: product.sizePrices?.find((entry) => entry.size === size)?.price ?? product.price ?? '',
                }))
                : [{ size: '', price: '' }],
            category: product.category || 'مودرن',
            price: product.price ?? '',
            isSpecialOffer: Boolean(product.isSpecialOffer),
            existingImages: product.images || [],
            images: [],
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteProduct = async (id) => {
        setNotification(null);
        try {
            await axiosClient.delete(`/api/products/${id}`);
            notify('تم حذف المنتج');
            await refreshAll();
        } catch (err) {
            notify(err.response?.data?.message || 'تعذر حذف المنتج', 'error');
        }
    };

    const handleSettingsSave = async (e) => {
        e.preventDefault();
        setSavingSettings(true);
        setNotification(null);
        try {
            const formData = new FormData();
            Object.entries(settingsForm).forEach(([key, value]) => {
                formData.append(key, value ?? '');
            });
            if (heroImage) {
                formData.append('heroImage', heroImage);
            }
            await axiosClient.put('/api/settings', formData);
            notify('تم حفظ إعدادات المعرض بنجاح');
            setHeroImage(null);
            await refreshAll();
        } catch (err) {
            notify(err.response?.data?.message || 'حدث خطأ أثناء حفظ الإعدادات', 'error');
        } finally {
            setSavingSettings(false);
        }
    };

    if (!token) {
        return (
            <div className="max-w-md mx-auto px-4 py-20">
                <div className="bg-white rounded-3xl p-8 shadow-xl border border-stone-200 space-y-6">
                    <div className="text-center space-y-2">
                        <div
                            className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center text-white shadow-md"
                            style={{ backgroundColor: settings.secondaryColor }}
                        >
                            <Lock className="w-6 h-6" />
                        </div>
                        <h1 className="text-2xl font-extrabold text-brandSecondary">
                            دخول الإدارة
                        </h1>
                        <p className="text-sm text-stone-500">
                            سجّل الدخول لإدارة منتجات وإعدادات {settings.storeName}
                        </p>
                    </div>

                    {authError && (
                        <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-sm font-bold text-center">
                            {authError}
                        </div>
                    )}
                    {authNotice && <div role="status" className="rounded-xl bg-emerald-50 p-3 text-center text-sm font-bold text-emerald-700">{authNotice}</div>}

                    {authMode === 'login' && (
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-bold">اسم المستخدم</label>
                                <input type="text" autoComplete="username" required value={credentials.username} onChange={(e) => setCredentials({ ...credentials, username: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3 focus:border-amber-600 focus:outline-none" />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-bold">كلمة المرور</label>
                                <input type="password" autoComplete="current-password" required value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3 focus:border-amber-600 focus:outline-none" />
                            </div>
                            <button type="submit" className="w-full rounded-xl py-3.5 font-extrabold text-white shadow-md transition hover:opacity-95" style={{ backgroundColor: settings.primaryColor }}>تسجيل الدخول</button>
                            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                                <button type="button" onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthNotice(''); }} className="font-bold text-amber-800 hover:underline">نسيت كلمة المرور؟</button>
                                {firstSetupAvailable && <button type="button" onClick={() => { setAuthMode('setup'); setAuthError(''); setAuthNotice(''); }} className="inline-flex items-center gap-1.5 font-bold text-stone-600 hover:text-amber-800"><UserPlus className="h-4 w-4" />إنشاء أول حساب أدمن</button>}
                            </div>
                        </form>
                    )}

                    {authMode === 'setup' && (
                        <form onSubmit={handleFirstAdminSetup} className="space-y-4">
                            <p className="text-sm font-bold text-stone-700">إنشاء حساب الإدارة الأول</p>
                            <input type="text" required minLength="3" autoComplete="username" placeholder="اسم المستخدم" value={accountForm.username} onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                            <input type="text" required minLength="5" placeholder="سؤال الأمان (مثال: ما اسم مدرستي الأولى؟)" value={accountForm.securityQuestion} onChange={(e) => setAccountForm({ ...accountForm, securityQuestion: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                            <input type="text" required minLength="2" autoComplete="off" placeholder="إجابة سؤال الأمان" value={accountForm.securityAnswer} onChange={(e) => setAccountForm({ ...accountForm, securityAnswer: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                            <input type="password" required minLength="8" autoComplete="new-password" placeholder="كلمة المرور (8 أحرف على الأقل)" value={accountForm.password} onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                            <button type="submit" className="w-full rounded-xl py-3.5 font-extrabold text-white" style={{ backgroundColor: settings.primaryColor }}>إنشاء الحساب</button>
                            <button type="button" onClick={() => setAuthMode('login')} className="w-full text-sm font-bold text-stone-600 hover:underline">العودة لتسجيل الدخول</button>
                        </form>
                    )}

                    {authMode === 'forgot' && (
                        <form onSubmit={handleForgotPassword} className="space-y-4">
                            <p className="text-sm leading-relaxed text-stone-600">أدخل اسم المستخدم لعرض سؤال الأمان المسجل في الحساب.</p>
                            <input type="text" required autoComplete="username" placeholder="اسم المستخدم" value={forgotUsername} onChange={(e) => setForgotUsername(e.target.value)} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                            <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-extrabold text-white" style={{ backgroundColor: settings.primaryColor }}><ShieldQuestion className="h-4 w-4" />عرض سؤال الأمان</button>
                            <button type="button" onClick={() => setAuthMode('login')} className="w-full text-sm font-bold text-stone-600 hover:underline">العودة لتسجيل الدخول</button>
                        </form>
                    )}

                    {authMode === 'reset' && (
                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <p className="text-sm leading-relaxed text-stone-600">{recoveryQuestion}</p>
                            <input type="text" required autoComplete="username" placeholder="اسم المستخدم" value={forgotUsername} readOnly className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3" />
                            <input type="text" required autoComplete="off" placeholder="إجابة سؤال الأمان" value={recoveryAnswer} onChange={(e) => setRecoveryAnswer(e.target.value)} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                            <input type="password" required minLength="8" autoComplete="new-password" placeholder="كلمة المرور الجديدة" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                            <input type="password" required minLength="8" autoComplete="new-password" placeholder="تأكيد كلمة المرور الجديدة" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                            <button type="submit" className="w-full rounded-xl py-3.5 font-extrabold text-white" style={{ backgroundColor: settings.primaryColor }}>تأكيد الإجابة وتغيير كلمة المرور</button>
                            <button type="button" onClick={() => setAuthMode('forgot')} className="w-full text-sm font-bold text-stone-600 hover:underline">تغيير اسم المستخدم</button>
                        </form>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
            <ScrollReveal>
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
                <div>
                    <h1 className="text-2xl font-extrabold text-brandSecondary">
                        لوحة تحكم {settings.storeName}
                    </h1>
                    <p className="text-sm text-stone-500">
                        إضافة وتعديل وحذف المنتجات وتخصيص هوية المتجر
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            const willOpen = !showAdminAccounts;
                            setShowAdminAccounts(willOpen);
                            if (willOpen) loadAdminAccounts();
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 font-bold text-amber-800 transition hover:bg-amber-100"
                    >
                        <UserPlus className="h-4 w-4" />
                        <span>حسابات الأدمن</span>
                    </button>
                    <button
                        onClick={() => setConfirmAction({ type: 'logout' })}
                        className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 font-bold text-rose-700 transition hover:bg-rose-100"
                    >
                        <LogOut className="h-4 w-4" />
                        <span>تسجيل الخروج</span>
                    </button>
                </div>
            </div>
            </ScrollReveal>

            <AnimatePresence>
                {showAdminAccounts && (
                    <motion.div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-3 sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAdminAccounts(false); }}>
                        <motion.section role="dialog" aria-modal="true" aria-labelledby="admin-accounts-title" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-stone-200 bg-white p-5 shadow-2xl sm:p-7">
                            <div className="mb-6 flex items-center justify-between gap-4 border-b border-stone-100 pb-4">
                                <div><h2 id="admin-accounts-title" className="text-xl font-extrabold text-brandSecondary">حسابات الأدمن</h2><p className="mt-1 text-sm text-stone-500">إنشاء الحسابات وإدارة أسئلة الأمان والحذف</p></div>
                                <button type="button" aria-label="إغلاق نافذة حسابات الأدمن" onClick={() => setShowAdminAccounts(false)} className="rounded-xl bg-stone-100 p-2.5 text-stone-600 transition hover:bg-rose-50 hover:text-rose-700"><X className="h-5 w-5" /></button>
                            </div>
                            <div className="grid gap-7 md:grid-cols-2">
                                <form onSubmit={handleCreateAdmin} className="space-y-3 rounded-2xl border border-stone-200 p-4 sm:p-5">
                                    <h3 className="flex items-center gap-2 text-lg font-extrabold text-brandSecondary"><UserPlus className="h-5 w-5" />إنشاء حساب أدمن</h3>
                                    <input type="text" required minLength="3" autoComplete="username" placeholder="اسم المستخدم" value={accountForm.username} onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                                    <input type="text" required minLength="5" placeholder="سؤال الأمان" value={accountForm.securityQuestion} onChange={(e) => setAccountForm({ ...accountForm, securityQuestion: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                                    <input type="text" required minLength="2" autoComplete="off" placeholder="إجابة سؤال الأمان" value={accountForm.securityAnswer} onChange={(e) => setAccountForm({ ...accountForm, securityAnswer: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                                    <input type="password" required minLength="8" autoComplete="new-password" placeholder="كلمة المرور (8 أحرف على الأقل)" value={accountForm.password} onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                                    <button type="submit" className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-extrabold text-white" style={{ backgroundColor: settings.primaryColor }}><UserPlus className="h-4 w-4" />إنشاء الحساب</button>
                                </form>
                                <div className="space-y-4 rounded-2xl border border-stone-200 p-4 sm:p-5">
                                    <div className="flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-lg font-extrabold text-brandSecondary"><ShieldQuestion className="h-5 w-5" />الحسابات وأسئلة الأمان</h3>{isOwnerAdmin && adminAccounts.length > 0 && <button type="button" onClick={() => setConfirmAction({ type: 'deleteAllAdmins', name: 'جميع حسابات الأدمن القديمة' })} className="shrink-0 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100">حذف الكل</button>}</div>
                                    {loadingAdminAccounts ? <p className="text-sm text-stone-500">جارٍ تحميل الحسابات…</p> : adminAccounts.length === 0 ? <p className="text-sm text-stone-500">لا توجد حسابات أدمن مسجلة.</p> : (
                                        <ul className="max-h-72 space-y-3 overflow-y-auto">
                                            {adminAccounts.map((admin) => (
                                                <li key={admin.id} className="flex items-start justify-between gap-3 rounded-xl bg-stone-50 p-3">
                                                    <div className="min-w-0"><p className="break-all font-bold text-stone-800">{admin.username}</p><p className="mt-1 text-sm text-stone-600">{admin.securityQuestion || 'لم يتم إعداد سؤال الأمان'}</p></div>
                                                    {admin.id !== myAdminId && <button type="button" title="حذف الحساب" aria-label={`حذف حساب ${admin.username}`} onClick={() => setConfirmAction({ type: 'deleteAdmin', id: admin.id, name: admin.username })} className="shrink-0 rounded-lg bg-rose-50 p-2 text-rose-700 transition hover:bg-rose-100"><Trash2 className="h-4 w-4" /></button>}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                                {isOwnerAdmin ? <p ></p> : <form onSubmit={handleUpdateSecurityQuestion} className="space-y-3 rounded-2xl border border-stone-200 p-4 sm:p-5 md:col-span-2">
                                    <h3 className="flex items-center gap-2 text-lg font-extrabold text-brandSecondary"><ShieldQuestion className="h-5 w-5" />سؤال الأمان لحسابك الحالي</h3>
                                    <p className="text-sm leading-relaxed text-stone-500">سجّل سؤالًا وإجابة تتذكرهما لاستعادة كلمة المرور.</p>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <input type="text" required minLength="5" placeholder="سؤال الأمان" value={mySecurityQuestion} onChange={(e) => setMySecurityQuestion(e.target.value)} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                                        <input type="password" required minLength="2" autoComplete="new-password" placeholder="إجابة جديدة لسؤال الأمان" value={mySecurityAnswer} onChange={(e) => setMySecurityAnswer(e.target.value)} className="w-full rounded-xl border border-stone-300 px-4 py-3" />
                                    </div>
                                    <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-stone-100 px-5 py-3 font-extrabold text-stone-700 hover:bg-stone-200"><Save className="h-4 w-4" />حفظ سؤال الأمان</button>
                                </form>}
                            </div>
                        </motion.section>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {notification && (
                    <motion.div
                        role={notification.type === 'error' ? 'alert' : 'status'}
                        initial={{ opacity: 0, y: -12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        className={`fixed top-24 left-4 right-4 sm:left-auto sm:right-6 z-[100] sm:w-full sm:max-w-md flex items-center gap-3 rounded-2xl border p-4 shadow-xl ${notification.type === 'error'
                            ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-100'
                            : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100'
                            }`}
                    >
                        {notification.type === 'error'
                            ? <CircleAlert className="h-5 w-5 shrink-0" />
                            : <CircleCheck className="h-5 w-5 shrink-0" />}
                        <p className="flex-1 text-sm font-bold">{notification.message}</p>
                        <button
                            type="button"
                            onClick={() => setNotification(null)}
                            aria-label="إغلاق التنبيه"
                            className="rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid lg:grid-cols-12 gap-8">
                {/* نموذج إضافة / تعديل منتج */}
                <ScrollReveal className="lg:col-span-6">
                <form
                    onSubmit={handleProductSubmit}
                    className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4"
                >
                    <h2 className="text-xl font-extrabold text-brandSecondary flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        <span>{editingId ? 'تعديل منتج حالي' : 'إضافة منتج جديد'}</span>
                    </h2>

                    <input
                        type="text"
                        required
                        placeholder="اسم السجادة"
                        value={productForm.title}
                        onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-stone-300"
                    />

                    <input
                        type="text"
                        required
                        placeholder="كود المنتج (مثال: CAR-001)"
                        value={productForm.code}
                        onChange={(e) => setProductForm({ ...productForm, code: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-stone-300"
                    />

                    <textarea
                        rows="3"
                        required
                        placeholder="وصف المنتج والخامة"
                        value={productForm.description}
                        onChange={(e) =>
                            setProductForm({ ...productForm, description: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-stone-300"
                    />

                    <div className="grid sm:grid-cols-2 gap-4">
                        <select
                            value={productForm.category}
                            onChange={(e) =>
                                setProductForm({ ...productForm, category: e.target.value })
                            }
                            className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white"
                        >
                            <option value="مودرن">مودرن</option>
                            <option value="كلاسيك">كلاسيك</option>
                            <option value="تركي">تركي</option>
                            <option value="أطفال">أطفال</option>
                            <option value="ممرات">ممرات</option>
                        </select>

                    </div>

                    <div className="space-y-3">
                        <p className="text-sm font-bold text-stone-700">المقاسات والأسعار</p>
                        {productForm.sizes.map((row, index) => (
                            <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                                <input type="text" required placeholder="المقاس، مثال: 200x300" value={row.size}
                                    onChange={(e) => setProductForm({ ...productForm, sizes: productForm.sizes.map((item, i) => i === index ? { ...item, size: e.target.value } : item) })}
                                    className="w-full px-4 py-3 rounded-xl border border-stone-300" />
                                {!productForm.isSpecialOffer && <input type="number" min="0" required placeholder={productForm.category === 'ممرات' ? 'سعر المتر بالجنيه' : 'السعر بالجنيه'} value={row.price}
                                    onChange={(e) => setProductForm({ ...productForm, sizes: productForm.sizes.map((item, i) => i === index ? { ...item, price: e.target.value } : item) })}
                                    className="w-full px-4 py-3 rounded-xl border border-stone-300" />}
                                <button type="button" aria-label="حذف المقاس" disabled={productForm.sizes.length === 1} onClick={() => setProductForm({ ...productForm, sizes: productForm.sizes.filter((_, i) => i !== index) })} className="px-3 rounded-xl bg-stone-100 text-rose-600 disabled:opacity-40"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        ))}
                        <button type="button" onClick={() => setProductForm({ ...productForm, sizes: [...productForm.sizes, { size: '', price: '' }] })} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-100 text-stone-700 font-bold"><Plus className="w-4 h-4" />إضافة مقاس</button>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-1">
                        <label className="inline-flex items-center gap-2 text-sm font-bold cursor-pointer">
                            <input
                                type="checkbox"
                                checked={productForm.isSpecialOffer}
                                onChange={(e) =>
                                    setProductForm({
                                        ...productForm,
                                        isSpecialOffer: e.target.checked,
                                        price: e.target.checked ? '' : productForm.price,
                                    })
                                }
                                className="w-4 h-4 accent-amber-600"
                            />
                            <span>عرض خاص (بدون سعر ثابت)</span>
                        </label>

                    </div>

                    <div>
                        <label className="block text-xs font-bold text-stone-600 mb-1.5">
                            صور المنتج {editingId ? '(احذف الصور القديمة أو أضف صورًا جديدة)' : '(مطلوبة)'}
                        </label>
                        {editingId && productForm.existingImages.length > 0 && (
                            <div className="mb-3 grid grid-cols-3 sm:grid-cols-4 gap-3">
                                {productForm.existingImages.map((image, index) => (
                                    <div key={`${image}-${index}`} className="relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                                        <img src={image} alt={`صورة المنتج ${index + 1}`} className="h-full w-full object-cover" />
                                        <button
                                            type="button"
                                            aria-label={`حذف الصورة ${index + 1}`}
                                            onClick={() => setProductForm({ ...productForm, existingImages: productForm.existingImages.filter((_, imageIndex) => imageIndex !== index) })}
                                            className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-rose-600 text-white shadow hover:bg-rose-700"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <input
                            key={editingId || 'new-product'}
                            type="file"
                            multiple
                            accept="image/*"
                            required={!editingId}
                            onChange={(e) =>
                                setProductForm({ ...productForm, images: e.target.files })
                            }
                            className="admin-file-input w-full text-sm text-stone-600 file:ml-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:font-bold file:bg-stone-100 hover:file:bg-stone-200"
                        />
                        {productForm.images.length > 0 && (
                            <p className="mt-2 text-xs font-semibold text-stone-500">
                                صور جديدة محددة: {Array.from(productForm.images).map((file) => file.name).join('، ')}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={submittingProduct}
                            className="flex-1 py-3.5 rounded-xl text-white font-extrabold shadow-md disabled:opacity-60"
                            style={{ backgroundColor: settings.primaryColor }}
                        >
                            {submittingProduct
                                ? 'جاري الحفظ...'
                                : editingId
                                    ? 'حفظ التعديلات'
                                    : 'نشر المنتج'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingId(null);
                                    setProductForm(emptyProductForm);
                                }}
                                className="px-4 py-3.5 rounded-xl bg-stone-100 text-stone-700 font-bold"
                            >
                                إلغاء
                            </button>
                        )}
                    </div>
                </form>
                </ScrollReveal>

                {/* إعدادات المتجر والهوية */}
                <ScrollReveal className="lg:col-span-6">
                <form
                    onSubmit={handleSettingsSave}
                    className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4"
                >
                    <h2 className="text-xl font-extrabold text-brandSecondary flex items-center gap-2">
                        <Save className="w-5 h-5" />
                        <span>إعدادات المعرض والهوية</span>
                    </h2>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <input
                            type="text"
                            placeholder="اسم المعرض"
                            value={getSettingsValue('storeName')}
                            onChange={(e) =>
                                setSettingsForm({ ...settingsForm, storeName: e.target.value })
                            }
                            className="w-full px-4 py-3 rounded-xl border border-stone-300"
                        />
                        <input
                            type="text"
                            placeholder="رقم الواتساب (مثال: 2010...)"
                            value={getSettingsValue('whatsappNumber')}
                            onChange={(e) =>
                                setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                            }
                            className="w-full px-4 py-3 rounded-xl border border-stone-300"
                        />
                    </div>

                    <input
                        type="text"
                        placeholder="عنوان الهيرو الرئيسي"
                        value={getSettingsValue('heroTitle')}
                        onChange={(e) =>
                            setSettingsForm({ ...settingsForm, heroTitle: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-stone-300"
                    />

                    <input
                        type="text"
                        placeholder="العنوان الفرعي للهيرو"
                        value={getSettingsValue('heroSubtitle')}
                        onChange={(e) =>
                            setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-stone-300"
                    />

                    <div>
                        <label className="block text-xs font-bold text-stone-600 mb-1.5">
                            صورة الهيرو (اختيارية)
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setHeroImage(e.target.files?.[0] || null)}
                            className="admin-file-input w-full text-sm text-stone-600 file:ml-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:font-bold file:bg-stone-100 hover:file:bg-stone-200"
                        />
                    </div>

                    <div className="hidden">
                        <label className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-stone-300 text-sm font-bold">
                            <span>اللون الأساسي</span>
                            <input
                                type="color"
                                value={getSettingsValue('primaryColor', '#B48A3E')}
                                className="w-8 h-8 cursor-pointer border-0 bg-transparent"
                            />
                        </label>

                        <label className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-stone-300 text-sm font-bold">
                            <span>اللون الثانوي</span>
                            <input
                                type="color"
                                value={getSettingsValue('secondaryColor', '#161a22')}
                                className="w-8 h-8 cursor-pointer border-0 bg-transparent"
                            />
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={savingSettings}
                        className="w-full py-3.5 rounded-xl text-white font-extrabold shadow-md disabled:opacity-60"
                        style={{ backgroundColor: 'var(--secondary-color)' }}
                    >
                        {savingSettings ? 'جاري التحديث...' : 'حفظ إعدادات المعرض'}
                    </button>
                </form>
                </ScrollReveal>
            </div>

            {/* جدول إدارة المنتجات الحالية */}
            <ScrollReveal>
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4">
                <h2 className="text-xl font-extrabold text-brandSecondary">
                    المنتجات الحالية ({products.length})
                </h2>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(160px,1fr)_minmax(160px,1fr)_auto]">
                    <label className="relative block">
                        <span className="sr-only">بحث باسم المنتج أو الكود</span>
                        <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <input
                            type="search"
                            value={adminProductSearch}
                            onChange={(event) => setAdminProductSearch(event.target.value)}
                            placeholder="ابحث باسم المنتج أو الكود"
                            className="w-full rounded-xl border border-stone-300 py-3 pr-10 pl-4 text-sm"
                        />
                    </label>
                    <label>
                        <span className="sr-only">فلترة حسب التصنيف</span>
                        <select value={adminProductCategory} onChange={(event) => setAdminProductCategory(event.target.value)} className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm">
                            <option value="all">كل التصنيفات</option>
                            {adminProductCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                        </select>
                    </label>
                    <label>
                        <span className="sr-only">فلترة حسب نوع المنتج</span>
                        <select value={adminProductType} onChange={(event) => setAdminProductType(event.target.value)} className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm">
                            <option value="all">كل المنتجات</option>
                            <option value="offers">العروض الخاصة</option>
                            <option value="regular">المنتجات العادية</option>
                        </select>
                    </label>
                    <button
                        type="button"
                        onClick={() => { setAdminProductSearch(''); setAdminProductCategory('all'); setAdminProductType('all'); }}
                        disabled={!adminProductSearch && adminProductCategory === 'all' && adminProductType === 'all'}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 px-4 py-3 text-sm font-bold text-stone-600 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ListFilter className="h-4 w-4" />مسح الفلاتر
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="admin-products-table w-full text-right border-collapse">
                        <thead>
                            <tr className="border-b border-stone-200 text-xs text-stone-500">
                                <th className="py-3 px-4">المنتج</th>
                                <th className="py-3 px-4">الكود</th>
                                <th className="py-3 px-4">التصنيف</th>
                                <th className="py-3 px-4">السعر / العرض</th>
                                <th className="py-3 px-4">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-sm">
                            {filteredAdminProducts.length > 0 ? filteredAdminProducts.map((p) => (
                                <tr key={p._id} className="admin-product-row hover:bg-stone-50">
                                    <td className="py-3 px-4 font-bold text-brandSecondary flex items-center gap-3">
                                        {p.images?.[0] && (
                                            <img
                                                src={p.images[0]}
                                                alt={p.title}
                                                className="w-11 h-11 rounded-lg object-cover shrink-0"
                                            />
                                        )}
                                        <span>{p.title}</span>
                                    </td>
                                    <td className="py-3 px-4 font-mono font-bold">{p.code || '—'}</td>
                                    <td className="py-3 px-4">{p.category}</td>
                                    <td className="py-3 px-4 font-bold">
                                        {p.isSpecialOffer ? 'عرض خاص' : p.sizePrices?.length ? `${Number(Math.min(...p.sizePrices.map((item) => item.price))).toLocaleString('ar-EG')} – ${Number(Math.max(...p.sizePrices.map((item) => item.price))).toLocaleString('ar-EG')} ج.م` : `${Number(p.price || 0).toLocaleString('ar-EG')} ج.م`}
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => startEditProduct(p)}
                                                className="admin-product-edit p-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100"
                                                title="تعديل"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => setConfirmAction({ type: 'delete', id: p._id, name: p.title })}
                                                className="admin-product-delete p-2 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                                                title="حذف"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="px-4 py-12 text-center text-sm font-semibold text-stone-500">
                                        {products.length > 0 ? 'لا توجد منتجات تطابق الفلاتر المحددة.' : 'لا توجد منتجات لعرضها حاليًا.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            </ScrollReveal>

            <AnimatePresence>
                {confirmAction && (
                    <motion.div
                        role="presentation"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setConfirmAction(null)}
                        className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
                    >
                        <motion.div
                            role="alertdialog"
                            aria-modal="true"
                            aria-labelledby="confirm-action-title"
                            initial={{ opacity: 0, y: 16, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.98 }}
                            onClick={(event) => event.stopPropagation()}
                            className="w-full max-w-md rounded-3xl border border-[#eadfcd] bg-[#fffdf8] p-6 text-right text-[#1f2937] shadow-2xl"
                        >
                            <div className="flex items-center gap-3">
                                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${confirmAction.type.startsWith('delete') ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
                                    <CircleAlert className="h-5 w-5" />
                                </span>
                                <h2 id="confirm-action-title" className="text-xl font-extrabold text-[#1f2937]">
                                    {confirmAction.type === 'delete' ? 'تأكيد حذف المنتج' : confirmAction.type === 'deleteAdmin' ? 'تأكيد حذف حساب الأدمن' : 'تأكيد تسجيل الخروج'}
                                </h2>
                            </div>
                            <p className="mt-3 text-sm leading-7 text-[#5b6470]">
                                {confirmAction.type.startsWith('delete')
                                    ? `هل أنت متأكد من حذف «${confirmAction.name}»؟ لا يمكن التراجع عن هذا الإجراء.`
                                    : 'هل تريد تسجيل الخروج من لوحة الإدارة؟'}
                            </p>
                            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-start">
                                <button
                                    type="button"
                                    onClick={() => setConfirmAction(null)}
                                    className="rounded-xl border border-[#e5e1d9] bg-white px-5 py-2.5 font-bold text-[#475569] transition hover:bg-[#f5f3ee]"
                                >
                                    <X className="ml-2 inline h-4 w-4" />
                                    إلغاء
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const action = confirmAction;
                                        setConfirmAction(null);
                                        if (action.type === 'delete') handleDeleteProduct(action.id);
                                        else if (action.type === 'deleteAdmin') handleDeleteAdmin({ id: action.id, username: action.name });
                                        else if (action.type === 'deleteAllAdmins') handleDeleteAllAdmins();
                                        else saveToken('');
                                    }}
                                    className={`rounded-xl border px-5 py-2.5 font-bold shadow-sm transition ${confirmAction.type.startsWith('delete') ? 'border-rose-200 bg-rose-100 text-rose-800 hover:bg-rose-200' : 'border-amber-200 bg-amber-100 text-amber-900 hover:bg-amber-200'}`}
                                >
                                    {confirmAction.type.startsWith('delete')
                                        ? <Trash2 className="ml-2 inline h-4 w-4" />
                                        : <LogOut className="ml-2 inline h-4 w-4" />}
                                    تأكيد
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
