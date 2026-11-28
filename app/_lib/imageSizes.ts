// Image widths/quality served by Next's image optimizer. Shared by next.config.ts
// and by gallery components that build their own srcsets (react-photo-album,
// yet-another-react-lightbox), so every view requests the same few files and
// stays within Vercel Hobby's image transformation budget.
//
// 640: thumbnails, 1080: phone full-screen / retina thumbnails, 2048: desktop full-screen
export const IMAGE_WIDTHS = [640, 1080, 2048];
export const IMAGE_QUALITY = 75;

/** URL of `src` resized by Next's image optimizer (width must be in IMAGE_WIDTHS). */
export function optimizedImageUrl(src: string, width: number) {
    return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${IMAGE_QUALITY}`;
}

/**
 * The optimized versions of a photo, smallest first, for srcset-style props.
 * Each is labelled with its real width: the optimizer never enlarges, so e.g.
 * asking for 2048 of a 1366-wide portrait photo returns 1366 pixels.
 */
export function optimizedVersions(photo: { src: string; width: number; height: number }) {
    const versions: { src: string; width: number; height: number }[] = [];
    for (const requested of IMAGE_WIDTHS) {
        const width = Math.min(requested, photo.width);
        if (versions.some((v) => v.width === width)) continue;
        versions.push({
            src: optimizedImageUrl(photo.src, requested),
            width,
            height: Math.round((photo.height / photo.width) * width),
        });
    }
    return versions;
}
