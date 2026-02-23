import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const YOUTUBE_ID = "77WmGcR3yUA";
const START_SECONDS = 30;
const END_SECONDS = 107; // 1:47
const PLAYBACK_RATE = 1.5;

declare global {
    interface Window {
        onYouTubeIframeAPIReady: () => void;
        YT: any;
    }
}

export const HeroVideoBackground: React.FC = () => {
    const playerRef = useRef<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const loopIntervalRef = useRef<any>(null);

    useEffect(() => {
        // --- 1. Define Player Handlers ---
        const onPlayerReady = (event: any) => {
            event.target.mute();
            event.target.setPlaybackRate(PLAYBACK_RATE);
            event.target.playVideo();

            // Start custom loop check
            startLoopCheck();
        };

        const onPlayerStateChange = (event: any) => {
            // ENDED (0) - fallback loop if manual seeking or errors occur
            if (event.data === 0) {
                event.target.seekTo(START_SECONDS);
                event.target.playVideo();
            }
        };

        // --- 2. Custom Loop Logic (Performance Optimized) ---
        const startLoopCheck = () => {
            if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);

            loopIntervalRef.current = setInterval(() => {
                if (playerRef.current && playerRef.current.getCurrentTime) {
                    const currentTime = playerRef.current.getCurrentTime();
                    if (currentTime >= END_SECONDS) {
                        playerRef.current.seekTo(START_SECONDS);
                    }
                }
            }, 1000); // Check every second (low CPU usage)
        };

        // --- 3. Initialize Player ---
        const initPlayer = () => {
            if (!containerRef.current || !window.YT) return;
            // @ts-ignore
            playerRef.current = new window.YT.Player(containerRef.current, {
                videoId: YOUTUBE_ID,
                playerVars: {
                    autoplay: 1,
                    controls: 0,
                    rel: 0,
                    showinfo: 0,
                    mute: 1,
                    loop: 0, // We handle looping manually for custom range
                    start: START_SECONDS,
                    playsinline: 1,
                    disablekb: 1,
                    modestbranding: 1
                },
                events: {
                    'onReady': onPlayerReady,
                    'onStateChange': onPlayerStateChange
                }
            });
        };

        // --- 4. Intersection Observer for Performance (Auto-Pause) ---
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (playerRef.current && playerRef.current.pauseVideo && playerRef.current.playVideo) {
                        if (entry.isIntersecting) {
                            playerRef.current.playVideo();
                        } else {
                            playerRef.current.pauseVideo(); // Pause when out of view to save resources
                        }
                    }
                });
            },
            { threshold: 0.1 } // Trigger when 10% visible
        );

        if (containerRef.current) {
            observer.observe(containerRef.current);
        }

        // --- 5. Valid API Load ---
        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
            window.onYouTubeIframeAPIReady = initPlayer;
        } else {
            initPlayer();
        }

        // --- Cleanup ---
        return () => {
            if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);
            observer.disconnect();
            if (playerRef.current && playerRef.current.destroy) {
                try {
                    playerRef.current.destroy();
                } catch (e) {
                    console.warn("Player destroy failed", e);
                }
            }
        };
    }, []);

    return (
        <div className="absolute inset-0 w-full h-full overflow-hidden hidden md:block select-none pointer-events-none bg-black">
            <div className="absolute inset-0 bg-bg-dark/60 z-10 backdrop-blur-[1px]" />

            <motion.div
                className="absolute top-1/2 left-1/2 w-[180%] h-[180%] lg:w-[150%] lg:h-[150%]"
                initial={{ opacity: 0, scale: 1.1, x: "-50%", y: "-50%" }}
                animate={{ opacity: 0.6, scale: 1, x: "-50%", y: "-50%" }}
                transition={{ duration: 2, delay: 0.5 }}
            >
                {/* The iframe container - Observer targets this's parent or wrapper */}
                <div ref={containerRef} className="w-full h-full" />
            </motion.div>

            <div className="absolute inset-0 bg-radial-gradient z-20" />
        </div>
    );
};
