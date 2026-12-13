import { motion, useReducedMotion } from 'framer-motion';

const revealTransition = {
    duration: 1.2,
    ease: [0.22, 1, 0.36, 1],
};

export function ScrollReveal({ children, className = '', delay = 0 }) {
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12, margin: '0px 0px -36px 0px' }}
            transition={{ ...revealTransition, delay }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
