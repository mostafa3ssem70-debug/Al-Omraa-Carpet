// src/components/WhatsAppButton.jsx
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function WhatsAppButton() {
    const { settings } = useStore();
    const href = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
        `مرحباً ${settings.storeName}، أحتاج مساعدة في اختيار سجادة.`
    )}`;

    return (
        <motion.a
            href={href}
            target="_blank"
            rel="noreferrer"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            aria-label="تواصل معنا عبر واتساب"
            className="fixed bottom-6 left-6 z-40 w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xl flex items-center justify-center"
        >
            <MessageCircle className="w-7 h-7" />
        </motion.a>
    );
}