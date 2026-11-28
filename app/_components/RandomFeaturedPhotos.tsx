'use client';

import Image from "next/image";
import Link from "next/link";
import {useSyncExternalStore} from "react";
import type {Photo} from "../_lib/photos";

// Shows a random selection of photos, re-picked on every visit. The picking
// happens in the browser: the server-rendered HTML (and hydration) shows
// placeholder cards, then the browser swaps in its random pick.

// Alternating tilt for the photo cards
const TILTS = ["-rotate-2", "rotate-2", "rotate-1", "-rotate-1"];
// Placeholder shapes, mixing landscape and portrait like real photos
const PLACEHOLDER_ASPECTS = ["aspect-[3/2]", "aspect-[2/3]", "aspect-[3/2]", "aspect-[2/3]", "aspect-[3/2]"];

/** Picks `count` distinct random photos (partial Fisher-Yates shuffle). */
function pickRandom(photos: Photo[], count: number): Photo[] {
    const pool = [...photos];
    const n = Math.min(count, pool.length);
    for (let i = 0; i < n; i++) {
        const j = i + Math.floor(Math.random() * (pool.length - i));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, n);
}

// The pick is cached per photo list so it stays the same across re-renders
// (useSyncExternalStore requires a stable snapshot). A new visit gets a new list
// from the server and therefore a new pick.
let cache: { source: Photo[]; count: number; picked: Photo[] } | null = null;
function getPick(photos: Photo[], count: number) {
    if (cache?.source !== photos || cache.count !== count) {
        cache = {source: photos, count, picked: pickRandom(photos, count)};
    }
    return cache.picked;
}

const noSubscription = () => () => {};

export default function RandomFeaturedPhotos({photos, count}: { photos: Photo[]; count: number }) {
    const picked = useSyncExternalStore(noSubscription, () => getPick(photos, count), () => null);

    return (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
            {picked === null
                ? PLACEHOLDER_ASPECTS.slice(0, Math.min(count, photos.length)).map((aspect, i) => (
                    <div key={i} aria-hidden="true"
                         className={`w-full mb-6 break-inside-avoid rounded-3xl border-4 border-white/70 bg-white/30 animate-pulse transform ${aspect} ${TILTS[i % TILTS.length]}`}/>
                ))
                : picked.map(({src, width, height, number}, i) => (
                    <Link key={src} href="/gallery"
                          className="block mb-6 break-inside-avoid rounded-3xl focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white">
                        <Image src={src} width={width} height={height} alt={`Esküvői fotó ${number}`}
                               sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                               className={`w-full rounded-3xl shadow-2xl border-4 border-white transform ${TILTS[i % TILTS.length]} hover:rotate-0 hover:scale-105 transition-transform duration-500`}/>
                    </Link>
                ))}
        </div>
    );
}
