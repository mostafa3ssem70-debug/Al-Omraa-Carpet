/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            fontFamily: {
                cairo: ['Cairo', 'sans-serif'],
                tajawal: ['Tajawal', 'sans-serif'],
            },
            colors: {
                brandPrimary: 'var(--primary-color, #B48A3E)',
                brandSecondary: 'var(--secondary-color, #1E293B)',
            },
        },
    },
    plugins: [],
};