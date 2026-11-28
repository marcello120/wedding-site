'use client';

import {useMemo, useState} from "react";
import type {Photo} from "../_lib/photos";
import AlbumGallery from "./AlbumGallery";
import PhotoGallery from "./PhotoGallery";
import ScrollGallery from "./ScrollGallery";

const VIEWS = [
    {id: "album", label: "Album", icon: "🖼️"},
    {id: "grid", label: "Rács", icon: "🔲"},
    {id: "scroll", label: "Görgetés", icon: "📜"},
] as const;
type View = (typeof VIEWS)[number]["id"];

export default function GalleryViews({photos}: { photos: Photo[] }) {
    // Album is the default view
    const [view, setView] = useState<View>("album");
    const srcs = useMemo(() => photos.map((p) => p.src), [photos]);

    return (
        <>
            <div role="group" aria-label="Nézet"
                 className="flex justify-center mb-10">
                <div className="inline-flex gap-1 bg-white/90 rounded-full p-1.5 border-2 border-pink-300 shadow-xl -rotate-1">
                    {VIEWS.map(({id, label, icon}) => {
                        const active = view === id;
                        return (
                            <button key={id} type="button" onClick={() => setView(id)} aria-pressed={active}
                                    className={`rounded-full px-4 md:px-6 py-2 font-black transition-all ${active
                                        ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg scale-105"
                                        : "text-purple-600 hover:bg-pink-100"}`}>
                                <span className="mr-1.5">{icon}</span>{label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {view === "grid" && <PhotoGallery photos={srcs}/>}
            {view === "scroll" && <ScrollGallery photos={photos}/>}
            {view === "album" && <AlbumGallery photos={photos}/>}
        </>
    );
}
