import Image from "next/image";
import Link from "next/link";
import CountUpTimer from "./_components/CountUpTimer";
import {getFeaturedPhotos} from "./_lib/photos";

// Church ceremony start, Budapest time (CEST)
const WEDDING_START = "2026-09-19T15:30:00+02:00";

// Alternating tilt for the featured photo cards
const TILTS = ["-rotate-2", "rotate-2", "rotate-1", "-rotate-1"];

export default async function Home() {
    const featuredPhotos = await getFeaturedPhotos();

    return (
        <div
            className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 relative overflow-hidden"
            style={{fontFamily: 'Poppins, sans-serif'}}>
            {/* Floating decorative elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-10 text-6xl opacity-70 animate-spin"
                     style={{animationDuration: '4s'}}>🍷
                </div>
                <div className="absolute top-40 right-20 text-5xl opacity-60 animate-pulse"
                     style={{animationDelay: '1s'}}>⭐
                </div>
                <div className="absolute top-60 left-1/4 text-3xl opacity-60 animate-pulse"
                     style={{animationDelay: '1.5s'}}>🦄
                </div>
                <div className="absolute top-1/2 left-20 text-3xl opacity-50 animate-spin"
                     style={{animationDuration: '6s'}}>🍾
                </div>
                <div className="absolute bottom-60 right-20 text-4xl opacity-65 animate-pulse"
                     style={{animationDelay: '3.5s'}}>🎊
                </div>
            </div>

            {/* Thank-you hero */}
            <section id="home" className="py-24 relative">
                <div className="container mx-auto px-6 text-center">
                    <div className="max-w-5xl mx-auto">
                        <div className="mb-8 animate-gentle-bounce" style={{animationDuration: '2s'}}>
                            <div
                                className="inline-flex items-center justify-center w-40 h-40 bg-gradient-to-br from-pink-300 via-purple-300 to-blue-300 rounded-full shadow-2xl transform rotate-12 hover:rotate-0 transition-transform duration-500">
                                <span className="text-6xl">💖</span>
                            </div>
                        </div>

                        <div className="relative">
                            <h1 className="text-4xl md:text-6xl lg:text-8xl font-black mb-6 pb-6 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent transform -rotate-2"
                                style={{fontFamily: 'Dancing Script, cursive'}}>
                                Köszönjük!
                            </h1>
                            <div className="absolute -top-4 -right-4 text-4xl animate-spin"
                                 style={{animationDuration: '3s'}}>✨
                            </div>
                            <div className="absolute -bottom-4 -left-4 text-3xl animate-tick">🎈</div>
                        </div>

                        <p className="text-3xl md:text-5xl font-bold mb-12 pb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent transform rotate-1">
                            Hogy velünk ünnepeltetek!
                        </p>

                        <div
                            className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 max-w-2xl mx-auto shadow-2xl border-4 transform -rotate-1 hover:rotate-0 transition-transform duration-500"
                            style={{borderImage: 'linear-gradient(45deg, #ff6b9d, #c44bfe, #4fb3ff, #51cf8a) 1'}}>
                            <div className="flex justify-center space-x-3 text-5xl mb-6">
                                <span>🤵‍♂️</span>
                                <span className="animate-pulse">💖</span>
                                <span>👰‍♀️</span>
                            </div>
                            <p className="text-2xl font-black text-purple-600 mb-4">
                                2026. szeptember 19.
                            </p>
                        </div>

                        {/* Count-up timer */}
                        <div className="mt-16 max-w-4xl mx-auto">
                            <div
                                className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white p-8 rounded-3xl shadow-2xl border-4 border-white transform rotate-1 hover:-rotate-1 transition-transform duration-500">
                                <h2 className="text-3xl font-black mb-8 text-center"
                                    style={{fontFamily: 'Dancing Script, cursive'}}>
                                    💍 Házasok vagyunk már:
                                </h2>
                                <CountUpTimer since={WEDDING_START}/>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Photos */}
            <section id="photos"
                     className="py-20 bg-gradient-to-r from-pink-300 via-purple-400 to-blue-400 relative overflow-hidden">
                <div className="relative container mx-auto px-6 max-w-6xl">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl lg:text-7xl font-black text-white mb-6 transform -rotate-1"
                            style={{fontFamily: 'Dancing Script, cursive'}}>
                            Pillanatok a Nagy Napról
                        </h2>
                        <div className="flex justify-center space-x-3">
                            <span className="text-5xl animate-bounce">📸</span>
                            <span className="text-5xl animate-pulse">💕</span>
                            <span className="text-5xl animate-bounce" style={{animationDelay: '0.5s'}}>📸</span>
                        </div>
                    </div>

                    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
                        {featuredPhotos.map(({src, width, height}, i) => (
                            <Link key={src} href="/gallery"
                                  className="block mb-6 break-inside-avoid rounded-3xl focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white">
                                <Image src={src} width={width} height={height} alt={`Esküvői fotó ${i + 1}`}
                                       sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                       className={`w-full rounded-3xl shadow-2xl border-4 border-white transform ${TILTS[i % TILTS.length]} hover:rotate-0 hover:scale-105 transition-transform duration-500`}/>
                            </Link>
                        ))}
                    </div>

                    <div className="text-center mt-16 mb-4">
                        <div className="relative inline-block">
                            {/* Soft pulsing glow behind the button */}
                            <span aria-hidden="true"
                                  className="absolute -inset-3 rounded-[2rem] bg-yellow-200 blur-xl animate-pulse"/>
                            <Link
                                href="/gallery"
                                className="group relative inline-flex items-center gap-3 bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-400 text-purple-800 px-10 md:px-14 py-5 md:py-6 rounded-3xl font-black text-2xl md:text-3xl border-4 border-white shadow-[0_10px_40px_rgba(250,204,21,0.6)] transform -rotate-2 hover:rotate-0 hover:scale-110 transition-all duration-300"
                            >
                                <span className="text-3xl md:text-4xl group-hover:animate-bounce">📷</span>
                                Az összes fotó
                                <span className="transition-transform duration-300 group-hover:translate-x-2">→</span>
                            </Link>
                            <span aria-hidden="true" className="absolute -top-5 -right-4 text-3xl animate-spin pointer-events-none"
                                  style={{animationDuration: '3s'}}>✨</span>
                            <span aria-hidden="true" className="absolute -bottom-5 -left-4 text-3xl animate-bounce pointer-events-none">🎈</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Link to the pre-wedding site */}
            <section id="old-site" className="py-20 bg-gradient-to-br from-yellow-100 via-orange-100 to-pink-100">
                <div className="container mx-auto px-6 max-w-3xl">
                    <div
                        className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 text-white rounded-3xl p-10 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-500 text-center">
                        <div
                            className="w-28 h-28 bg-white rounded-full mx-auto mb-6 flex items-center justify-center shadow-2xl">
                            <span className="text-5xl">🕰️</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black mb-4" style={{fontFamily: 'Dancing Script, cursive'}}>
                            Nosztalgiáznál?
                        </h2>
                        <p className="text-xl font-bold mb-8">
                            Az esküvő előtti oldal is megmaradt, a programmal, a helyszínekkel és minden mással együtt.
                        </p>
                        <Link
                            href="/old"
                            className="inline-block bg-white text-purple-600 px-10 py-4 rounded-2xl font-black text-xl hover:bg-yellow-200 transition-all transform hover:scale-105 shadow-xl"
                        >
                            ⏪ Irány a régi oldal
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer
                className="bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 text-white py-16 relative overflow-hidden">
                <div className="relative container mx-auto px-6 text-center">
                    <div className="flex justify-center space-x-3 text-6xl mb-6">
                        <span className="animate-bounce">🍷</span>
                        <span className="animate-pulse">💕</span>
                        <span className="animate-bounce" style={{animationDelay: '0.5s'}}>🥙️</span>
                    </div>
                    <h3 className="text-5xl font-black mb-6 transform -rotate-1"
                        style={{fontFamily: 'Dancing Script, cursive'}}>
                        Gréti & Marci
                    </h3>
                    <p className="text-2xl font-bold mb-4">SEP 19, 2026</p>
                    <p className="text-xl">Szent Erzsébet templom ● Podmaniczky Kastély</p>
                </div>
            </footer>
        </div>
    );
}
