'use client';

import Image from "next/image";
import {useRef, useState} from "react";
import Filmstrip from "./Filmstrip";

const SWIPE_THRESHOLD_PX = 50;

// Fade used when controls are hidden/shown
const FADE = "transition-opacity duration-300";

// Prev/next buttons, styled like the site's nav pills
// Bold chevron, drawn as SVG so it renders the same on every device
function Chevron({direction}: { direction: "left" | "right" }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-6 h-6 mx-auto" fill="none" stroke="currentColor"
             strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
            <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}/>
        </svg>
    );
}

const ARROW_BUTTON =
    "absolute top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 text-purple-600 " +
    "border-2 border-pink-300 shadow-xl transition-all hover:bg-pink-500 hover:text-white hover:scale-110 hover:rotate-0";

export default function PhotoGallery({photos}: { photos: string[] }) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const touchStartX = useRef<number | null>(null);
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const [scrubbing, setScrubbing] = useState(false);
    // "Clean view": hides all controls so only the photo is visible
    const [controlsHidden, setControlsHidden] = useState(false);

    const open = (index: number) => {
        setOpenIndex(index);
        dialogRef.current?.showModal();
    };
    const close = () => dialogRef.current?.close();
    const step = (delta: number) =>
        setOpenIndex((i) => (i === null ? null : (i + delta + photos.length) % photos.length));

    const current = openIndex === null ? null : photos[openIndex];

    // Props that fade a control out, and make it unfocusable, in clean view
    const hideable = {
        className: controlsHidden ? 'opacity-0 pointer-events-none' : '',
        inert: controlsHidden || undefined,
    };

    return (
        <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                {photos.map((src, i) => (
                    <button key={src} type="button" onClick={() => open(i)}
                            className="relative aspect-square overflow-hidden rounded-2xl shadow-lg border-4 border-white bg-white/40 cursor-zoom-in focus-visible:outline-4 focus-visible:outline-purple-500">
                        <Image src={src} alt={`Esküvői fotó ${i + 1}`} fill
                               sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                               className="object-cover hover:scale-105 transition-transform duration-500"/>
                    </button>
                ))}
            </div>

            <dialog
                ref={dialogRef}
                onClose={() => { setOpenIndex(null); setScrubbing(false); setControlsHidden(false); }}
                onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft') step(-1);
                    if (e.key === 'ArrowRight') step(1);
                }}
                onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
                onTouchEnd={(e) => {
                    if (touchStartX.current === null) return;
                    const dx = e.changedTouches[0].clientX - touchStartX.current;
                    touchStartX.current = null;
                    if (Math.abs(dx) > SWIPE_THRESHOLD_PX) step(dx < 0 ? 1 : -1);
                }}
                className="fixed inset-0 m-0 h-dvh w-dvw max-h-none max-w-none bg-black backdrop:bg-black p-0 text-white"
            >
                {current !== null && openIndex !== null && (
                    <div className="relative h-full w-full" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
                        <div className={`absolute inset-x-0 top-0 pointer-events-none transition-all duration-300 ${controlsHidden ? 'bottom-0' : 'bottom-24'}`}>
                            {/* While scrubbing the filmstrip, show the small thumbnail (already
                                cached) instead of fetching every full-size photo along the way */}
                            <Image key={current} src={current} alt={`Esküvői fotó ${openIndex + 1}`} fill
                                   sizes={scrubbing ? "1px" : "100vw"} priority
                                   className={`object-contain select-none transition-[padding] duration-300 ${controlsHidden ? 'p-0' : 'p-4 md:p-16'}`}/>
                        </div>

                        <div inert={hideable.inert} className={`absolute inset-x-0 bottom-0 pb-4 pt-2 ${FADE} ${hideable.className}`}>
                            <Filmstrip photos={photos} current={openIndex} onSelect={setOpenIndex}
                                       scrubbing={scrubbing} onScrubbingChange={setScrubbing}/>
                        </div>

                        <div className="absolute top-0 inset-x-0 flex items-center justify-between gap-2 p-4 font-black pointer-events-none">
                            <div className="flex items-center gap-2 pointer-events-auto">
                                <button type="button" onClick={() => setControlsHidden((h) => !h)}
                                        aria-pressed={controlsHidden}
                                        aria-label={controlsHidden ? 'Gombok mutatása' : 'Gombok elrejtése'}
                                        title={controlsHidden ? 'Gombok mutatása' : 'Gombok elrejtése'}
                                        className={`w-11 h-11 shrink-0 rounded-full bg-white/90 border-2 border-pink-300 shadow-xl text-xl transition-all hover:scale-110 ${controlsHidden ? 'opacity-40 hover:opacity-100' : ''}`}>
                                    {controlsHidden ? '👀' : '🙈'}
                                </button>
                                <span inert={hideable.inert}
                                      className={`bg-gradient-to-r from-pink-500 to-purple-500 rounded-full px-4 py-2 shadow-xl border-2 border-white/80 -rotate-2 tabular-nums whitespace-nowrap ${FADE} ${hideable.className}`}>
                                    📸 {openIndex + 1} / {photos.length}
                                </span>
                            </div>
                            <div inert={hideable.inert} className={`flex items-center gap-2 pointer-events-auto ${FADE} ${hideable.className}`}>
                                <a href={current} download aria-label="Letöltés"
                                   className="bg-white text-purple-600 rounded-full px-3 sm:px-4 py-2 shadow-xl hover:bg-yellow-200 transition-all transform hover:scale-105 whitespace-nowrap">
                                    ⬇️<span className="hidden sm:inline"> Letöltés</span>
                                </a>
                                <button type="button" onClick={close} aria-label="Bezárás"
                                        className="bg-gradient-to-br from-pink-500 to-purple-500 rounded-full w-11 h-11 text-xl shadow-xl border-2 border-white/80 transition-transform hover:scale-110 hover:rotate-90">
                                    ✕
                                </button>
                            </div>
                        </div>

                        <button type="button" onClick={() => step(-1)} aria-label="Előző" inert={hideable.inert}
                                className={`${ARROW_BUTTON} left-2 md:left-4 -rotate-6 ${hideable.className}`}><Chevron direction="left"/></button>
                        <button type="button" onClick={() => step(1)} aria-label="Következő" inert={hideable.inert}
                                className={`${ARROW_BUTTON} right-2 md:right-4 rotate-6 ${hideable.className}`}><Chevron direction="right"/></button>
                    </div>
                )}
            </dialog>
        </>
    );
}
