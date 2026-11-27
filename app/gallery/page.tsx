import type {Metadata} from "next";
import Link from "next/link";
import PhotoGallery from "../_components/PhotoGallery";
import {getAllPhotoSrcs} from "../_lib/photos";

export const metadata: Metadata = {
    title: "Galéria | Greti <3 Marci",
};

export default async function GalleryPage() {
    const photos = await getAllPhotoSrcs();

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100"
             style={{fontFamily: 'Poppins, sans-serif'}}>
            <nav className="bg-white/95 backdrop-blur-sm shadow-lg border-b-4 border-pink-300 sticky top-0 z-40">
                <div className="container mx-auto px-6 py-4">
                    <Link href="/"
                          className="text-pink-600 hover:text-pink-700 transition-colors font-bold inline-flex items-center transform hover:scale-105">
                        <span className="mr-2 text-2xl">←</span>
                        Vissza a főoldalra
                    </Link>
                </div>
            </nav>

            <main className="container mx-auto px-4 md:px-6 py-16 max-w-7xl">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-black pb-4 mb-4 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent transform -rotate-1"
                        style={{fontFamily: 'Dancing Script, cursive'}}>
                        Galéria
                    </h1>
                </div>

                {photos.length > 0 ? (
                    <PhotoGallery photos={photos}/>
                ) : (
                    <p className="text-center text-2xl font-bold text-purple-600">Hamarosan érkeznek a képek! 📷</p>
                )}
            </main>
        </div>
    );
}
