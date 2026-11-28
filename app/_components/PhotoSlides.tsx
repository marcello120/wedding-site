'use client';

import Image from "next/image";
import {useEffect, useLayoutEffect, useRef} from "react";

// The swipeable photo area of the full-screen viewer: a native horizontal
// scroller with one snap point per photo, so the photo follows the finger and
// the browser provides momentum and snapping (one photo per swipe, like iOS).
//
// Every photo gets a slot, but only nearby slots get images:
// - neighbours are preloaded at full size, so swiping to them is instant;
// - each slot shows the small thumbnail underneath the full-size photo, so a
//   photo that hasn't loaded yet (e.g. after a long filmstrip jump) shows a
//   soft preview instead of a black screen.

const FULL_SIZE_WINDOW = 1;
const THUMBNAIL_WINDOW = 2;

type Props = {
    photos: string[];
    current: number;
    onChange: (index: number) => void;
    /** False while the filmstrip is being scrubbed: show thumbnails only, jump instantly */
    settled: boolean;
    padded: boolean;
    onBackgroundClick: () => void;
};

export default function PhotoSlides({photos, current, onChange, settled, padded, onBackgroundClick}: Props) {
    const scrollerRef = useRef<HTMLDivElement>(null);
    // Set when `current` changed because the user scrolled, so we don't scroll back
    const changedByScrollRef = useRef(false);
    // Index we're programmatically scrolling to; scroll events until then are ignored
    const scrollTargetRef = useRef<number | null>(null);
    const currentRef = useRef(current);

    // Bring the scroller to `current` when it changes from outside (buttons, keys, filmstrip)
    useLayoutEffect(() => {
        currentRef.current = current;
        const el = scrollerRef.current;
        if (!el) return;
        if (changedByScrollRef.current) {
            changedByScrollRef.current = false;
            return;
        }
        const width = el.clientWidth;
        const distance = Math.abs(el.scrollLeft / width - current);
        if (distance < 0.01) return;
        // Glide to a neighbour; jump instantly for longer moves, first open and scrubbing
        const smooth = settled && distance <= 1.01;
        scrollTargetRef.current = current;
        el.scrollTo({left: current * width, behavior: smooth ? 'smooth' : 'instant'});
    }, [current, settled]);

    // Keep the current photo in place when the window is resized or rotated
    useEffect(() => {
        const handleResize = () => {
            const el = scrollerRef.current;
            if (el) el.scrollTo({left: currentRef.current * el.clientWidth, behavior: 'instant'});
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleScroll = () => {
        const el = scrollerRef.current;
        if (!el) return;
        const position = el.scrollLeft / el.clientWidth;

        if (scrollTargetRef.current !== null) {
            if (Math.abs(position - scrollTargetRef.current) < 0.01) scrollTargetRef.current = null;
            return;
        }

        const index = Math.min(photos.length - 1, Math.max(0, Math.round(position)));
        if (index !== current) {
            changedByScrollRef.current = true;
            onChange(index);
        }
    };

    // The user taking over cancels any programmatic scroll in progress
    const cancelProgrammaticScroll = () => { scrollTargetRef.current = null; };

    const padding = `transition-[padding] duration-300 ${padded ? 'p-4 md:p-16' : 'p-0'}`;

    return (
        <div
            ref={scrollerRef}
            onScroll={handleScroll}
            onTouchStart={cancelProgrammaticScroll}
            onWheel={cancelProgrammaticScroll}
            className="flex h-full w-full overflow-x-auto overflow-y-hidden snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
            {photos.map((src, i) => {
                const distance = Math.abs(i - current);
                return (
                    <div key={src}
                         className="relative flex-none w-full h-full snap-center snap-always"
                         onClick={(e) => { if (e.target === e.currentTarget) onBackgroundClick(); }}>
                        {distance <= THUMBNAIL_WINDOW && (
                            // sizes="1px" picks the smallest width (640): the same file as
                            // the grid and filmstrip thumbnails, so usually already cached
                            <Image src={src} alt="" fill sizes="1px" loading="eager"
                                   className={`object-contain pointer-events-none select-none ${padding}`}/>
                        )}
                        {settled && distance <= FULL_SIZE_WINDOW && (
                            <Image src={src} alt={`Esküvői fotó ${i + 1}`} fill sizes="100vw" loading="eager"
                                   fetchPriority={i === current ? 'high' : 'low'}
                                   className={`object-contain pointer-events-none select-none ${padding}`}/>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
