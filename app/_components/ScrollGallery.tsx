import Image from "next/image";
import type {Photo} from "../_lib/photos";

// "Görgetés" view: every photo full-page, one after another. Each photo is as
// wide as the screen allows but at most 90% of the screen tall, so portrait
// photos stay viewable. width/height reserve the space before loading (no
// layout jumps), and photos load lazily as you scroll.
export default function ScrollGallery({photos}: { photos: Photo[] }) {
    return (
        <div className="space-y-8 md:space-y-14">
            {photos.map(({src, width, height, number}) => (
                <Image key={src} src={src} width={width} height={height} alt={`Esküvői fotó ${number}`}
                       // Phones: full width minus the page margins, so a 3x screen picks
                       // the 1080 version rather than 2048
                       sizes="(max-width: 768px) calc(100vw - 2rem), min(100vw, 80rem)"
                       className="mx-auto w-auto h-auto max-w-full max-h-[90dvh] rounded-2xl md:rounded-3xl shadow-2xl border-4 border-white bg-white/40"/>
            ))}
        </div>
    );
}
