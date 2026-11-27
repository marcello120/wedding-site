'use client';

import Image from "next/image";
import {useLayoutEffect, useRef, useSyncExternalStore} from "react";

// iOS Photos-style filmstrip: thin slivers of the neighbouring photos with the
// current one wider and centred. Tap a sliver to jump to it, or drag the strip
// to scrub through the gallery.

// Sizes in px. Kept as constants (not measured) so the scroll position of any
// photo can be computed directly from its index.
const THUMB_W = 22;
const CURRENT_W = 56;
const GAP = 2;
const HEIGHT = 44;
// Non-current slivers are shorter, so the current one stands out
const THUMB_H = 36;
// Vertical breathing room so the current sliver's glow isn't clipped by the scroller
const GLOW_PAD = 8;
// Only slivers that fit on screen (plus a few spare on each side) get a real
// image; the rest are placeholders, so a 500-photo gallery doesn't load 500
// thumbnails at once.
const EXTRA_RENDERED = 5;
// Scrubbing ends this long after the last touch/scroll/wheel activity.
const SCRUB_END_DELAY_MS = 150;

// scrollLeft that centres photo `i`. The strip has half-width spacers at both
// ends, so photo i's centre sits at (spacer + offset) and the spacer cancels out
// against half the viewport.
const centredScrollLeft = (i: number, expanded: boolean) =>
    i * (THUMB_W + GAP) + (expanded ? CURRENT_W : THUMB_W) / 2;

// The strip spans the full viewport width, so the window width decides how many
// slivers are visible on each side of the centred photo.
function subscribeToResize(callback: () => void) {
    window.addEventListener("resize", callback);
    return () => window.removeEventListener("resize", callback);
}

function useSliversPerSide() {
    const width = useSyncExternalStore(subscribeToResize, () => window.innerWidth, () => 0);
    return Math.ceil(width / 2 / (THUMB_W + GAP)) + EXTRA_RENDERED;
}

type Props = {
    photos: string[];
    current: number;
    onSelect: (index: number) => void;
    scrubbing: boolean;
    onScrubbingChange: (scrubbing: boolean) => void;
};

export default function Filmstrip({photos, current, onSelect, scrubbing, onScrubbingChange}: Props) {
    const stripRef = useRef<HTMLDivElement>(null);
    const touchingRef = useRef(false);
    const lastWheelRef = useRef(0);
    const scrubbingRef = useRef(false);
    const scrubOffsetRef = useRef(0);
    const endTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const wasScrubbingRef = useRef(false);
    const positionedRef = useRef(false);
    const renderWindow = useSliversPerSide();

    const setScrubbing = (value: boolean) => {
        scrubbingRef.current = value;
        onScrubbingChange(value);
    };

    const scheduleScrubEnd = () => {
        clearTimeout(endTimerRef.current);
        endTimerRef.current = setTimeout(() => {
            if (!touchingRef.current) setScrubbing(false);
        }, SCRUB_END_DELAY_MS);
    };

    const handleScroll = () => {
        const strip = stripRef.current;
        if (!strip) return;
        const userDriven = touchingRef.current || Date.now() - lastWheelRef.current < SCRUB_END_DELAY_MS;

        if (!scrubbingRef.current) {
            // Ignore our own programmatic scrolling
            if (!userDriven) return;
            // Start scrubbing: the current sliver collapses to the normal width,
            // so remember how far the user has moved from its centre.
            scrubOffsetRef.current = strip.scrollLeft - centredScrollLeft(current, true);
            setScrubbing(true);
            return;
        }

        const index = Math.round((strip.scrollLeft - THUMB_W / 2) / (THUMB_W + GAP));
        const clamped = Math.min(photos.length - 1, Math.max(0, index));
        if (clamped !== current) onSelect(clamped);
        if (!touchingRef.current) scheduleScrubEnd();
    };

    // Keep the current photo centred
    useLayoutEffect(() => {
        const strip = stripRef.current;
        if (!strip) return;

        if (scrubbing) {
            if (!wasScrubbingRef.current) {
                // Compensate for the current sliver collapsing as scrubbing starts
                strip.scrollLeft = centredScrollLeft(current, false) + scrubOffsetRef.current;
            }
        } else {
            // Jump instantly when first shown or when a scrub settles (the sliver
            // just expanded under the user's finger); glide for button/key/swipe.
            const instant = !positionedRef.current || wasScrubbingRef.current;
            strip.scrollTo({left: centredScrollLeft(current, true), behavior: instant ? 'instant' : 'smooth'});
            positionedRef.current = true;
        }
        wasScrubbingRef.current = scrubbing;
    }, [current, scrubbing]);

    useLayoutEffect(() => () => clearTimeout(endTimerRef.current), []);

    return (
        <div
            ref={stripRef}
            onScroll={handleScroll}
            onWheel={() => { lastWheelRef.current = Date.now(); }}
            // Stop touches here from also triggering the photo's swipe-to-navigate
            onTouchStart={(e) => { e.stopPropagation(); touchingRef.current = true; }}
            onTouchEnd={(e) => {
                e.stopPropagation();
                touchingRef.current = false;
                if (scrubbingRef.current) scheduleScrubEnd();
            }}
            onTouchCancel={() => { touchingRef.current = false; if (scrubbingRef.current) scheduleScrubEnd(); }}
            className="flex items-center overflow-x-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{gap: GAP, height: HEIGHT + 2 * GLOW_PAD, paddingBlock: GLOW_PAD}}
        >
            <div className="shrink-0 h-px" style={{width: `calc(50% - ${GAP}px)`}}/>
            {photos.map((src, i) => {
                const isCurrent = i === current && !scrubbing;
                return (
                    <button
                        key={src}
                        type="button"
                        onClick={() => onSelect(i)}
                        aria-label={`Ugrás a(z) ${i + 1}. fotóra`}
                        aria-current={i === current ? 'true' : undefined}
                        className={`relative shrink-0 overflow-hidden bg-white/10 transition-opacity ${isCurrent
                            ? 'rounded-lg border-2 border-white shadow-[0_0_14px_3px_rgba(236,72,153,0.85)] z-10'
                            : 'rounded-sm opacity-55 hover:opacity-90'}`}
                        style={{width: isCurrent ? CURRENT_W : THUMB_W, height: isCurrent ? HEIGHT : THUMB_H}}
                    >
                        {Math.abs(i - current) <= renderWindow && (
                            // sizes="1px" makes the browser pick the smallest configured
                            // width (640), the same file the gallery grid thumbnails use.
                            <Image src={src} alt="" fill sizes="1px" className="object-cover pointer-events-none"/>
                        )}
                    </button>
                );
            })}
            <div className="shrink-0 h-px" style={{width: `calc(50% - ${GAP}px)`}}/>
        </div>
    );
}
