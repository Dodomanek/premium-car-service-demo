import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface MascotProps {
    className?: string;
    size?: number;
    variation?: 'float' | 'peek' | 'hero' | 'fixed' | 'side-kick' | 'video';
    position?: 'top-right' | 'bottom-right' | 'bottom-left' | 'top-left';
    imageIndex?: 0 | 1 | 2;
    videoPath?: string;
    isColor?: boolean;
    blendMode?: 'multiply' | 'screen' | 'overlay' | 'normal';
    playbackInterval?: number; // In milliseconds
    rotate?: number;
    endTime?: number; // In seconds
}

const mascotImages = [
    "/assets/front robot.png",
    "/assets/left robot.png",
    "/assets/right robot.png"
];

export const MascotRobot: React.FC<MascotProps> = ({
    className = "",
    size = 200,
    variation = 'float',
    position = 'bottom-right',
    imageIndex,
    videoPath,
    isColor = false,
    blendMode = 'multiply',
    playbackInterval = 0,
    rotate: customRotate,
    endTime
}) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    const handleTimeUpdate = () => {
        if (endTime && videoRef.current && videoRef.current.currentTime >= endTime) {
            videoRef.current.currentTime = 0;
            if (playbackInterval === 0) {
                videoRef.current.play().catch(e => console.log("Auto-play blocked", e));
            } else {
                videoRef.current.pause();
            }
        }
    };

    useEffect(() => {
        if (playbackInterval > 0 && videoRef.current) {
            const intervalId = setInterval(() => {
                if (videoRef.current) {
                    videoRef.current.currentTime = 0;
                    videoRef.current.play().catch(e => console.log("Auto-play blocked", e));
                }
            }, playbackInterval);
            return () => clearInterval(intervalId);
        }
    }, [playbackInterval]);

    // Determine image path based on index or variation
    const finalIndex = imageIndex ?? (variation === 'hero' ? 0 : variation === 'peek' ? 1 : 2);
    const mascotPath = mascotImages[finalIndex % mascotImages.length];

    const getLayout = () => {
        const grayscaleClass = isColor ? "" : "grayscale hover:grayscale-0";
        switch (variation) {
            case 'hero':
                return `relative opacity-20 filter blur-[1px] hover:blur-0 hover:opacity-100 transition-all duration-1000 -z-10 ${grayscaleClass}`;
            case 'peek':
                return `absolute z-0 pointer-events-none opacity-10 hover:opacity-40 transition-opacity ${grayscaleClass}`;
            case 'video':
                return `relative z-0 pointer-events-none transition-opacity ${grayscaleClass}`;
            case 'fixed':
                return `fixed z-0 pointer-events-none opacity-5 ${grayscaleClass}`;
            default:
                return `relative opacity-10 pointer-events-none -z-10 ${grayscaleClass}`;
        }
    };

    const floatingAnimation = {
        y: [0, -20, 0],
        rotate: [0, 2, -2, 0],
        scale: [1, 1.02, 0.98, 1],
        transition: {
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
        }
    };

    const peekAnimations = {
        'top-right': { top: 100, right: 20, rotate: -15 },
        'bottom-right': { bottom: 100, right: 20, rotate: -5 },
        'bottom-left': { bottom: 100, left: 20, rotate: 5 },
        'top-left': { top: 100, left: 20, rotate: 15 }
    };

    // Style to simulate background removal
    const imgStyle: React.CSSProperties = {
        mixBlendMode: blendMode as any,
        filter: blendMode === 'normal' ? 'none' : (blendMode === 'multiply' ? 'contrast(1.1) brightness(1.2)' : 'brightness(1.5) contrast(1.1)')
    };

    if (videoPath) {
        const isPeek = variation === 'peek' || variation === 'video';
        const pos = isPeek ? { ...peekAnimations[position], ...(customRotate !== undefined ? { rotate: customRotate } : {}) } : {};

        return (
            <motion.div
                initial={isPeek ? { x: 100, opacity: 0 } : { opacity: 0 }}
                animate={isPeek
                    ? { x: 0, opacity: isColor ? 1 : 0.8 }
                    : (variation === 'float' || variation === 'hero'
                        ? { opacity: isColor ? 1 : 0.15, ...floatingAnimation }
                        : { opacity: isColor ? 1 : 0.15 }
                    )
                }
                whileHover={{ opacity: isColor ? 1 : 0.4, scale: isPeek ? 1.05 : 1 }}
                className={`${getLayout()} ${className}`}
                style={{ ...pos, width: size }}
            >
                <video
                    ref={videoRef}
                    src={videoPath}
                    autoPlay
                    loop={playbackInterval === 0 && !endTime}
                    onTimeUpdate={handleTimeUpdate}
                    muted
                    playsInline
                    className={`w-full h-auto ${isPeek ? 'drop-shadow-2xl' : ''}`}
                    style={imgStyle}
                />
                {variation === 'hero' && (
                    <div className="absolute -inset-10 bg-orange/20 blur-[100px] -z-10 rounded-full animate-pulse" />
                )}
            </motion.div>
        );
    }

    // If no videoPath, render image
    if (variation === 'peek') {
        const pos = peekAnimations[position];
        return (
            <motion.div
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 0.8 }}
                whileInView={{ x: 30 }}
                className={`${getLayout()} ${className}`}
                style={{ ...pos, width: size }}
            >
                <img
                    src={mascotPath}
                    alt="YourBrand Mascot"
                    className="w-full h-auto drop-shadow-2xl"
                    style={imgStyle}
                />
            </motion.div>
        );
    }

    return (
        <motion.div
            animate={variation === 'float' || variation === 'hero' ? floatingAnimation : {}}
            className={`${getLayout()} ${className}`}
            style={{ width: size }}
        >
            <img
                src={mascotPath}
                alt="YourBrand Mascot"
                className="w-full h-auto pointer-events-none select-none"
                style={imgStyle}
            />
            {variation === 'hero' && (
                <div className="absolute -inset-10 bg-orange/20 blur-[100px] -z-10 rounded-full animate-pulse" />
            )}
        </motion.div>
    );
};
