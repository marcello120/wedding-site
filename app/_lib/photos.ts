import fs from "node:fs/promises";
import path from "node:path";
import {imageSizeFromFile} from "image-size/fromFile";

// Wedding photos live in public/photos. Pages read this folder at build time,
// so adding photos only needs a rebuild/redeploy, no code changes.
// (On Vercel, public/ is served from the CDN and isn't readable at runtime, so
// this must only run during the build, i.e. from statically rendered pages.)
const PHOTOS_DIR = path.join(process.cwd(), "public", "photos");
const IMAGE_FILE = /\.(jpe?g|png|webp|avif)$/i;

/** A photo with its pixel size and 1-based position in the gallery. */
export type Photo = { src: string; width: number; height: number; number: number };

const toSrc = (file: string) => `/photos/${encodeURIComponent(file)}`;

/** Filenames of every photo in public/photos, sorted by filename (camera order). */
async function listPhotoFiles(): Promise<string[]> {
    const files = await fs.readdir(PHOTOS_DIR);
    return files
        .filter((file) => IMAGE_FILE.test(file))
        .sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
}

/** URLs of every photo, in gallery order. */
export async function getAllPhotoSrcs(): Promise<string[]> {
    return (await listPhotoFiles()).map(toSrc);
}

/**
 * Every photo with its dimensions, in gallery order. Only reads each file's
 * header, so this stays fast with hundreds of photos.
 */
export async function getAllPhotos(): Promise<Photo[]> {
    const files = await listPhotoFiles();
    return Promise.all(
        files.map(async (file, i) => {
            const {width, height} = await imageSizeFromFile(path.join(PHOTOS_DIR, file));
            return {src: toSrc(file), width, height, number: i + 1};
        })
    );
}
