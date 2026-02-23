import React, { useEffect } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';

export const SpotlightEffect: React.FC = () => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    // Smooth spring animation for the spotlight lag
    const springConfig = { damping: 25, stiffness: 150 };
    const x = useSpring(mouseX, springConfig);
    const y = useSpring(mouseY, springConfig);

    useEffect(() => {
        // Disable on touch devices to save performance
        if (window.matchMedia('(pointer: coarse)').matches) return;

        const handleMouseMove = (e: MouseEvent) => {
            mouseX.set(e.clientX - 250); // Center the 500px orb
            mouseY.set(e.clientY - 250);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
            <motion.div
                className="absolute w-[500px] h-[500px] rounded-full bg-orange/20 blur-[100px] opacity-30 mix-blend-screen"
                style={{ x, y }}
            />
            {/* Secondary subtle glow for more complexity */}
            <motion.div
                className="absolute w-[800px] h-[800px] rounded-full bg-blue-500/5 blur-[120px] opacity-20 mix-blend-screen"
                style={{
                    x: useSpring(mouseX, { damping: 40, stiffness: 100 }),
                    y: useSpring(mouseY, { damping: 40, stiffness: 100 }),
                    scale: 1.2
                }}
            />
        </div>
    );
};
