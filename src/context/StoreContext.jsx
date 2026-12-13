import { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const StoreContext = createContext(null);

const defaultSettings = {
    storeName: 'معرض الأمراء للسجاد',
    heroTitle: 'فخامة تليق بمنزلك مع أحدث تشكيلات السجاد',
    heroSubtitle: 'تشكيلة متنوعة تجمع بين الأصالة والعصرية',
    heroImage: '',
    graphicStyle: 'geometric-luxury',
    whatsappNumber: '201000000000',
};

export function StoreProvider({ children }) {
    const [settings, setSettings] = useState(defaultSettings);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(() => localStorage.getItem('alomaraa_token') || '');

    const fetchSettings = async () => {
        try {
            const { data } = await axiosClient.get('/api/settings');
            const merged = {
                ...defaultSettings,
                ...data,
                primaryColor: 'var(--primary-color)',
                secondaryColor: 'var(--secondary-color)',
            };
            setSettings(merged);
        } catch (error) {
            console.error('Error fetching settings:', error);
        }
    };

    const fetchProducts = async (params = {}) => {
        try {
            const { data } = await axiosClient.get('/api/products', { params });
            setProducts(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const refreshAll = async () => {
        setLoading(true);
        await Promise.all([fetchSettings(), fetchProducts()]);
        setLoading(false);
    };

    const saveToken = (newToken) => {
        setToken(newToken);
        if (newToken) {
            localStorage.setItem('alomaraa_token', newToken);
        } else {
            localStorage.removeItem('alomaraa_token');
        }
    };

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            refreshAll();
        }, 0);
        return () => window.clearTimeout(timeoutId);
    }, []);

    return (
        <StoreContext.Provider
            value={{
                settings,
                products,
                loading,
                token,
                saveToken,
                fetchSettings,
                fetchProducts,
                refreshAll,
            }}
        >
            {children}
        </StoreContext.Provider>
    );
}

export const useStore = () => useContext(StoreContext);
