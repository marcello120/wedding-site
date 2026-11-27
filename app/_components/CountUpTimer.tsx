'use client';

import {useSyncExternalStore} from "react";

// Current time in whole seconds, refreshed every second. Returns null on the
// server and during hydration so the server-rendered HTML always matches.
function subscribeToClock(callback: () => void) {
    const timer = setInterval(callback, 1000);
    return () => clearInterval(timer);
}

const getNowSeconds = () => Math.floor(Date.now() / 1000);

function useNowSeconds() {
    return useSyncExternalStore(subscribeToClock, getNowSeconds, () => null);
}

const UNITS = [
    {label: "Nap", tilt: "rotate-2", animation: "animate-bounce"},
    {label: "Óra", tilt: "-rotate-1", animation: "animate-pulse"},
    {label: "Perc", tilt: "rotate-1", animation: "animate-bounce [animation-delay:0.5s]"},
    {label: "Másodperc", tilt: "-rotate-2", animation: ""},
] as const;

export default function CountUpTimer({since}: { since: string }) {
    const now = useNowSeconds();

    let values: (number | string)[] = ['--', '--', '--', '--'];
    if (now !== null) {
        const elapsed = Math.max(0, now - Math.floor(new Date(since).getTime() / 1000));
        values = [
            Math.floor(elapsed / 86400),
            Math.floor(elapsed / 3600) % 24,
            Math.floor(elapsed / 60) % 60,
            elapsed % 60,
        ];
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {UNITS.map(({label, tilt, animation}, i) => (
                <div key={label}
                     className={`bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center transform hover:rotate-0 transition-transform ${tilt}`}>
                    <div className={`text-4xl md:text-5xl font-black tabular-nums ${animation}`}>
                        {values[i]}
                    </div>
                    <div className="text-sm font-bold uppercase tracking-wide">{label}</div>
                </div>
            ))}
        </div>
    );
}
