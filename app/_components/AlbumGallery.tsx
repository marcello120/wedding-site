'use client';

import {useMemo, useState} from "react";
import {RowsPhotoAlbum} from "react-photo-album";
import "react-photo-album/rows.css";
import Lightbox from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Download from "yet-another-react-lightbox/plugins/download";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import {optimizedVersions} from "../_lib/imageSizes";
import type {Photo} from "../_lib/photos";

// "Album" view, built from two popular packages:
// - react-photo-album: justified rows layout (like Google Photos / Flickr)
// - yet-another-react-lightbox: full-screen viewer with thumbnails, zoom,
//   counter, download and fullscreen plugins
// Both get srcsets limited to our IMAGE_WIDTHS, so they reuse the same
// optimized files as the rest of the site (no extra Vercel transformations).

export default function AlbumGallery({photos}: { photos: Photo[] }) {
    const [index, setIndex] = useState(-1);

    const items = useMemo(() => photos.map((photo) => {
        const versions = optimizedVersions(photo);
        // The main src/size must be the largest version: react-photo-album adds
        // it to the srcset labelled with this width
        const largest = versions[versions.length - 1];
        return {
            key: photo.src,
            src: largest.src,
            width: largest.width,
            height: largest.height,
            alt: `Esküvői fotó ${photo.number}`,
            srcSet: versions,
            download: {url: photo.src, filename: decodeURIComponent(photo.src.split("/").pop() ?? "foto.jpg")},
        };
    }), [photos]);

    return (
        <>
            <RowsPhotoAlbum
                photos={items}
                targetRowHeight={(containerWidth) => (containerWidth < 640 ? 160 : 260)}
                spacing={(containerWidth) => (containerWidth < 640 ? 6 : 12)}
                onClick={({index}) => setIndex(index)}
                componentsProps={{
                    image: {className: "rounded-xl hover:brightness-110 transition cursor-zoom-in"},
                }}
            />

            <Lightbox
                open={index >= 0}
                index={index}
                close={() => setIndex(-1)}
                slides={items}
                plugins={[Thumbnails, Zoom, Counter, Download, Fullscreen]}
                thumbnails={{width: 64, height: 64, border: 2, borderRadius: 8, gap: 6, imageFit: "cover"}}
                zoom={{maxZoomPixelRatio: 2}}
                // Solid black, so the page behind never shows through
                styles={{
                    root: {"--yarl__color_backdrop": "#000"},
                    container: {backgroundColor: "#000"},
                    thumbnailsContainer: {backgroundColor: "#000"},
                }}
            />
        </>
    );
}
