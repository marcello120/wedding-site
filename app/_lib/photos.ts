import fs from "node:fs/promises";
import path from "node:path";
import {imageSizeFromFile} from "image-size/fromFile";

// Wedding photos live in public/photos. Pages read this folder at build time,
// so adding photos only needs a rebuild/redeploy, no code changes.
const PHOTOS_DIR = path.join(process.cwd(), "public", "photos");
const IMAGE_FILE = /\.(jpe?g|png|webp|avif)$/i;

// Photos shown on the home page, in this order. Filenames from public/photos.
export const FEATURED_PHOTOS = [
    "_GWP5979.jpg",
    "_GWP5981.jpg",
    "_GWP5980.jpg",
    "_GWP5984.jpg",
    "_GWP5985.jpg",
];

export type Photo = { src: string; width: number; height: number };

const toSrc = (file: string) => `/photos/${encodeURIComponent(file)}`;

/** URLs of every photo in public/photos, sorted by filename (camera order). */
export async function getAllPhotoSrcs(): Promise<string[]> {
    const files = await fs.readdir(PHOTOS_DIR);
    return files
        .filter((file) => IMAGE_FILE.test(file))
        .sort((a, b) => a.localeCompare(b, undefined, {numeric: true}))
        .map(toSrc);
}

/** The FEATURED_PHOTOS with their pixel dimensions. Fails the build if one is missing. */
export async function getFeaturedPhotos(): Promise<Photo[]> {
    return Promise.all(
        FEATURED_PHOTOS.map(async (file) => {
            const {width, height} = await imageSizeFromFile(path.join(PHOTOS_DIR, file)).catch((err) => {
                throw new Error(`Featured photo "${file}" not found in public/photos`, {cause: err});
            });
            return {src: toSrc(file), width, height};
        })
    );
}
