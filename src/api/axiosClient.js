import axios from 'axios';

const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '' : 'https://al-omaraa-back-end.vercel.app'),
});

axiosClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('alomaraa_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default axiosClient;
