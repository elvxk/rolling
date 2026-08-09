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
  {
    name: "Golden Hour",
    value: "brightness(1.08) contrast(0.95) saturate(1.15) sepia(0.22) hue-rotate(-5deg)",
  },
  {
    name: "Rose",
    value: "brightness(1.08) contrast(0.92) saturate(0.85) sepia(0.18) hue-rotate(-12deg)",
  },
  {
    name: "Lofi",
    value: "brightness(1.03) contrast(0.88) saturate(0.8) sepia(0.12) blur(0.35px)",
  },
  {
    name: "Cinematic",
    value: "brightness(0.98) contrast(1.1) saturate(1.2) sepia(0.1) hue-rotate(-8deg)",
  },
  {
    name: "Forest",
    value: "brightness(1.03) contrast(1.02) saturate(0.55) hue-rotate(8deg)",
  },
  {
    name: "Lavender",
    value: "brightness(1.12) contrast(0.86) saturate(0.7) hue-rotate(300deg)",
  },
  {
    name: "Punch",
    value: "brightness(1.04) contrast(1.2) saturate(1.28)",
  },
  {
    name: "Crystal",
    value: "brightness(1.15) contrast(0.88) saturate(0.2) hue-rotate(10deg)",
  },
];

export default function Home() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [activeFilter, setActiveFilter] = useState(filters[0]);
  const [showFilters, setShowFilters] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);
  const [capturedImage, setCapturedImage] = useState(null);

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

  function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    const width = video.videoWidth;
    const height = video.videoHeight;

    if (!width || !height) return;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    // Apply filter
    ctx.filter = activeFilter.value;

    // Mirror
    if (isMirrored) {
      ctx.save();
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, width, height);

    if (isMirrored) {
      ctx.restore();
    }

    // Reset filter
    ctx.filter = "none";

    const image = canvas.toDataURL("image/jpeg", 0.95);

    setCapturedImage(image);
  }

  function retakePhoto() {
    setCapturedImage(null);
  }

  function savePhoto() {
    if (!capturedImage) return;

    const link = document.createElement("a");

    link.href = capturedImage;
    link.download = `aesthetic-camera-${Date.now()}.jpg`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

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

      {/* Hidden canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Soft overlay */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/20 via-transparent to-black/40" />

      {/* TITLE */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 flex justify-center pt-8">
        <div className="text-center">
          <h1 className="text-sm font-medium tracking-[0.4em] text-white/90 uppercase">
            Rolling
          </h1>

          <p className="mt-1 text-[9px] tracking-[0.25em] text-white/50 uppercase">
            Camera
          </p>
        </div>
      </div>

      {/* CAMERA CONTROLS */}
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
        <div className="flex items-center gap-5">
          {/* FLIP */}
          <button
            onClick={() => setIsMirrored((prev) => !prev)}
            aria-label="Flip camera"
            className="
              flex h-8 w-8 items-center justify-center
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

          {/* CAPTURE */}
          <button
            onClick={capturePhoto}
            aria-label="Take photo"
            className="
              flex h-16 w-16 items-center justify-center
              rounded-full border-2 border-white
              bg-white/10 backdrop-blur-xl
              shadow-2xl
              transition-all duration-200
              hover:scale-105
              active:scale-90
            "
          >
            <div className="h-12 w-12 rounded-full bg-white transition-all duration-200" />
          </button>

          {/* FILTER */}
          <button
            onClick={() => setShowFilters((prev) => !prev)}
            aria-label="Toggle filters"
            className="
              flex h-8 w-8 items-center justify-center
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

      {/* PHOTO PREVIEW MODAL */}
      {capturedImage && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-5">
          {/* BACKDROP */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={retakePhoto}
          />

          {/* MODAL */}
          <div
            className="
        relative z-10 flex w-full max-w-3xl flex-col
        overflow-hidden rounded-2xl
        border border-white/15
        bg-white/10
        shadow-2xl
        backdrop-blur-2xl
        animate-[previewIn_0.35s_ease-out]
      "
          >
            {/* PHOTO */}
            <div className="relative overflow-hidden bg-black">
              <img
                src={capturedImage}
                alt="Captured photo"
                className="
            max-h-[65dvh]
            w-full
            object-cover
          "
              />

              {/* Photo gradient */}
              <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/10 via-transparent to-black/20" />

              {/* FILTER LABEL */}
              <div className="absolute left-4 top-4">
                <div
                  className="
              rounded-full border border-white/20
              bg-black/25 px-3 py-1.5
              text-[10px] font-medium
              tracking-[0.2em] text-white/80
              uppercase backdrop-blur-xl
            "
                >
                  {activeFilter.name}
                </div>
              </div>

              {/* CLOSE */}
              <button
                onClick={retakePhoto}
                aria-label="Close preview"
                className="
            absolute right-4 top-4
            flex h-8 w-8 items-center justify-center
            rounded-full border border-white/20
            bg-black/25 text-white
            backdrop-blur-xl
            transition-all
            hover:bg-white/20
            active:scale-90
          "
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* MODAL FOOTER */}
            <div className="px-5 py-5">
              <div className="mb-4 text-center">
                <p className="text-sm font-medium text-white">
                  Looks good?
                </p>

                <p className="mt-1 text-[11px] text-white/50">
                  Save your moment or take another shot
                </p>
              </div>

              <div className="flex gap-3">
                {/* RETAKE */}
                <button
                  onClick={retakePhoto}
                  className="
              flex-1 rounded-full
              border border-white/20
              bg-white/5
              py-3
              text-sm font-medium text-white
              backdrop-blur-xl
              transition-all
              hover:bg-white/10
              active:scale-95
            "
                >
                  Retake
                </button>

                {/* SAVE */}
                <button
                  onClick={savePhoto}
                  className="
              flex-1 rounded-full
              bg-white
              py-3
              text-sm font-medium text-black
              shadow-xl
              transition-all
              hover:scale-[1.02]
              active:scale-95
            "
                >
                  Save Photo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
