"use client";

import { useEffect, useRef, useState } from "react";

const filters = [
  {
    name: "Normal",
    value: "none",
  },
  {
    name: "Cream",
    value: "brightness(1.08) contrast(0.92) saturate(0.75) sepia(0.12)",
  },
  {
    name: "Dreamy",
    value: "brightness(1.12) contrast(0.88) saturate(0.85) blur(0.15px)",
  },
  {
    name: "Vintage",
    value: "brightness(0.95) contrast(0.9) saturate(0.7) sepia(0.28)",
  },
  {
    name: "Warm",
    value: "brightness(1.05) contrast(0.95) saturate(1.05) sepia(0.18)",
  },
  {
    name: "Cool",
    value: "brightness(1.02) contrast(0.95) saturate(0.85) hue-rotate(10deg)",
  },
  {
    name: "Noir",
    value: "grayscale(1) contrast(1.15) brightness(0.92)",
  },
  {
    name: "Fade",
    value: "brightness(1.08) contrast(0.82) saturate(0.65)",
  },
];

export default function Home() {
  const videoRef = useRef(null);

  const [activeFilter, setActiveFilter] = useState(filters[0]);
  const [showFilters, setShowFilters] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);

  useEffect(() => {
    let stream;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Camera error:", error);
      }
    }

    startCamera();

    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <main className="fixed inset-0 h-dvh w-screen overflow-hidden bg-black">
      {/* CAMERA */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="h-full w-full object-cover transition-all duration-500"
        style={{
          filter: activeFilter.value,
          transform: isMirrored ? "scaleX(-1)" : "scaleX(1)",
        }}
      />

      {/* Soft overlay */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/20 via-transparent to-black/40" />

      {/* FILTER AREA */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center pb-8">
        {/* FILTER OPTIONS */}
        <div
          className={`
            mb-5 flex max-w-full gap-3 overflow-x-auto px-5
            transition-all duration-300
            ${showFilters
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-5 opacity-0"
            }
          `}
          style={{
            scrollbarWidth: "none",
          }}
        >
          {filters.map((filter) => {
            const active = activeFilter.name === filter.name;

            return (
              <button
                key={filter.name}
                onClick={() => setActiveFilter(filter)}
                className={`
                  shrink-0 rounded-full px-5 py-2.5
                  text-sm font-medium backdrop-blur-xl
                  transition-all duration-200
                  ${active
                    ? "scale-105 bg-white text-black shadow-lg"
                    : "bg-black/35 text-white ring-1 ring-white/20"
                  }
                `}
              >
                {filter.name}
              </button>
            );
          })}
        </div>

        {/* BUTTONS */}
        <div className="flex items-center gap-3">
          {/* FLIP / MIRROR */}
          <button
            onClick={() => setIsMirrored((prev) => !prev)}
            aria-label="Flip camera"
            className="
              flex h-7 w-7 items-center justify-center
              rounded-full border border-white/40
              bg-black/30 backdrop-blur-xl
              shadow-2xl
              transition-all duration-300
              hover:scale-105
              active:scale-95
            "
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 4 4 9l5 5" />
              <path d="M4 9h10a6 6 0 0 1 6 6v5" />
              <path d="M15 20l5-5-5-5" />
            </svg>
          </button>

          {/* FILTER */}
          <button
            onClick={() => setShowFilters((prev) => !prev)}
            aria-label="Toggle filters"
            className="
              flex h-7 w-7 items-center justify-center
              rounded-full border border-white/40
              bg-black/30 backdrop-blur-xl
              shadow-2xl
              transition-all duration-300
              hover:scale-105
              active:scale-95
            "
          >
            <div
              className={`
                flex h-5 w-5 items-center justify-center
                rounded-full border transition-all duration-300
                ${showFilters
                  ? "rotate-45 border-white bg-white/20"
                  : "border-white/80 bg-white/10"
                }
              `}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 6h16" />
                <path d="M7 12h10" />
                <path d="M10 18h4" />
              </svg>
            </div>
          </button>
        </div>
      </div>
    </main>
  );
}
