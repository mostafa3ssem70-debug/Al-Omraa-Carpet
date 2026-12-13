// src/App.jsx
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { AdminDashboard } from './pages/AdminDashboard';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Footer } from './components/Footer';
import { SplashScreen } from './components/SplashScreen';
import { ScrollReveal } from './components/ScrollReveal';

export default function App() {
    const [currentView, setCurrentView] = useState('home');
    const navigateTo = useCallback((view) => {
        if (view === currentView) return;
        window.history.pushState({ ...(window.history.state || {}), appView: view }, '');
        setCurrentView(view);
    }, [currentView]);
    const [showSplash, setShowSplash] = useState(true);
    const finishSplash = useCallback(() => setShowSplash(false), []);

    useEffect(() => {
        const handlePopState = (event) => setCurrentView(event.state?.appView || 'home');
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);
    const [isDarkMode, setIsDarkMode] = useState(() => {
        try {
            return localStorage.getItem('alomaraa-theme') === 'dark';
        } catch {
            return false;
        }
    });

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDarkMode);
        document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light';
        try {
            localStorage.setItem('alomaraa-theme', isDarkMode ? 'dark' : 'light');
        } catch {
            // The selected theme still works when storage is unavailable.
        }
    }, [isDarkMode]);

    return (
        <MotionConfig reducedMotion="user">
            <StoreProvider>
                <AnimatePresence>
                    {showSplash && <SplashScreen onComplete={finishSplash} />}
                </AnimatePresence>
                <div className="min-h-screen flex flex-col bg-stone-50 text-slate-900 transition-colors duration-300">
                    <Navbar currentView={currentView} setCurrentView={navigateTo} isDarkMode={isDarkMode} onToggleTheme={() => setIsDarkMode((dark) => !dark)} />

                    <main className="flex-1">
                        {currentView === 'home' ? <HomePage /> : <AdminDashboard />}
                    </main>

                    <WhatsAppButton />
                    <ScrollReveal>
                        <Footer />
                    </ScrollReveal>
                </div>
            </StoreProvider>
        </MotionConfig>
    );
}
