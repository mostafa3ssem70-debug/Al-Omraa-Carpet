export const fadeUpVariant = {
    hidden: { opacity: 0, y: 28 },
    visible: (delay = 0) => ({
        opacity: 1,
        y: 0,
        transition: {
            duration: 1.1,
            delay,
            ease: [0.22, 1, 0.36, 1],
        },
    }),
};

export const cardHoverVariant = {
    hidden: { opacity: 0, y: 24 },
    rest: (revealOrder = 0) => ({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 1, delay: Math.min(revealOrder, 2) * 0.1, ease: [0.22, 1, 0.36, 1] },
    }),
    hover: {
        y: -8,
        scale: 1.01,
        transition: { duration: 0.3, ease: 'easeOut' },
    },
};

export const modalBackdropVariant = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.25 } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
};

export const modalContentVariant = {
    hidden: { opacity: 0, scale: 0.94, y: 16 },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    },
    exit: {
        opacity: 0,
        scale: 0.95,
        y: 12,
        transition: { duration: 0.2 },
    },
};
