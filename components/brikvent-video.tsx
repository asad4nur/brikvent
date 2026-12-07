"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

// The files are cached for a year (next.config.ts): give a new video a new name (v2, v3, ...).
const VIDEO = "/videos/brikvent-intro-v1.mp4";
const POSTER = "/videos/brikvent-intro-v1-poster.webp";

const TITLE = "Brikvent: এক Platform-এ Online ও Offline Business Management";
const CAPTION = "Brikvent কীভাবে কাজ করে · ১ মিনিট";

// Self-hosted player. Until the visitor presses play, only the poster and the video's header are
// downloaded, so the video never competes with the signup form.
export default function BrikventVideo({ className = "" }: { className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const start = () => {
    setStarted(true);
    // Called straight from the click, so phones allow it to play with sound. If a browser still
    // refuses, the native controls are showing by then.
    video.current?.play().catch(() => {});
    // Keyboard users carry on inside the player they just opened
    video.current?.focus();
  };

  return (
    <div
      // Same shape as the video file, so there are no black bars
      className={`relative aspect-[1280/744] w-full overflow-hidden rounded-[20px] bg-[#165634] shadow-[0_24px_60px_-24px_rgba(22,86,52,0.5)] ring-1 ring-[#165634]/15 ${className}`}
    >
      <video
        ref={video}
        src={VIDEO}
        poster={POSTER}
        preload="metadata"
        playsInline
        controls={started}
        tabIndex={started ? 0 : -1}
        aria-label={TITLE}
        className="absolute inset-0 h-full w-full object-contain"
      />
      {!started && (
        <button
          type="button"
          onClick={start}
          aria-label={`ভিডিও চালান: ${TITLE}`}
          className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#A9E54A]"
        >
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#7BCC46] text-[#165634] shadow-[0_14px_34px_-10px_rgba(22,86,52,0.75)] ring-4 ring-white/70 transition-[scale,background-color] duration-300 group-hover:scale-105 group-hover:bg-[#A9E54A] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:h-[72px] sm:w-[72px]"
          >
            <Play className="ml-1 h-6 w-6 sm:h-7 sm:w-7" fill="currentColor" />
          </span>
          <span
            lang="bn"
            aria-hidden
            className="absolute bottom-2.5 left-2.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#111827] shadow-md sm:bottom-4 sm:left-4 sm:px-4 sm:py-1.5 sm:text-sm"
          >
            {CAPTION}
          </span>
        </button>
      )}
    </div>
  );
}
