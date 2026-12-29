import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function RouteTransitionLoader() {
    const { pathname, search } = useLocation();
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Reset scroll position instantly
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

        // Trigger loader animation on route transition
        setIsLoading(true);
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 400);

        return () => clearTimeout(timer);
    }, [pathname, search]);

    return (
        <AnimatePresence>
            {isLoading && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 9999,
                        backgroundColor: 'rgba(247, 243, 238, 0.85)',
                        backdropFilter: 'blur(8px)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '1.25rem',
                        pointerEvents: 'none',
                    }}
                >
                    {/* Outer Rotating Dual Rings */}
                    <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                        {/* Ring 1 - Burgundy outer */}
                        <motion.div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                borderRadius: '50%',
                                border: '2px solid transparent',
                                borderTopColor: '#401F24',
                                borderRightColor: '#401F24',
                            }}
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        />

                        {/* Ring 2 - Gold inner counter-rotating */}
                        <motion.div
                            style={{
                                position: 'absolute',
                                inset: '6px',
                                borderRadius: '50%',
                                border: '2px solid transparent',
                                borderBottomColor: '#C8A24F',
                                borderLeftColor: '#C8A24F',
                            }}
                            animate={{ rotate: -360 }}
                            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                        />

                        {/* Center Emblem */}
                        <div style={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <span style={{
                                fontFamily: 'Cormorant Garamond, serif',
                                color: '#C8A24F',
                                fontSize: '1.4rem',
                                fontWeight: 700,
                                letterSpacing: '0.05em',
                            }}>
                                I
                            </span>
                        </div>
                    </div>

                    {/* Brand Text Pulsing */}
                    <motion.div
                        initial={{ opacity: 0.6 }}
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        style={{ textAlign: 'center' }}
                    >
                        <h4 style={{
                            fontFamily: 'Cormorant Garamond, serif',
                            fontSize: '1.2rem',
                            fontWeight: 600,
                            letterSpacing: '0.15em',
                            color: '#401F24',
                            textTransform: 'uppercase',
                        }}>
                            Moonbuy
                        </h4>
                        <span style={{
                            fontFamily: 'Cormorant Garamond, serif',
                            fontSize: '0.75rem',
                            fontStyle: 'italic',
                            color: '#C8A24F',
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                        }}>
                            EVERYDAY ELEGANCE
                        </span>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
