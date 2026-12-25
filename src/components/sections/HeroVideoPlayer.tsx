"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface VideoSource {
  src: string;
  type: string;
}

const MOBILE_SOURCES: VideoSource[] = [
  { src: "/media/hero/hero-mobile.mp4", type: "video/mp4" },
];

const DESKTOP_SOURCES: VideoSource[] = [
  { src: "/media/hero/hero-desktop.webm", type: "video/webm" },
  { src: "/media/hero/hero-desktop.mp4", type: "video/mp4" },
];

function shouldSkipAutoplay(): boolean {
  if (typeof window === "undefined") return true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const conn = nav.connection;
  if (conn) {
    if (conn.saveData === true) return true;
    if (conn.effectiveType === "2g" || conn.effectiveType === "slow-2g") {
      return true;
    }
  }
  return false;
}

function getViewportSources(): VideoSource[] {
  return window.matchMedia("(max-width: 767px)").matches
    ? MOBILE_SOURCES
    : DESKTOP_SOURCES;
}

export function HeroVideoPlayer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPausedRef = useRef(false);
  const inViewRef = useRef(true);

  const [sources, setSources] = useState<VideoSource[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Start loading the video only after the page has loaded and only when
  // reduced-motion, Save-Data, and slow connections are not active.
  useEffect(() => {
    let idleId: number | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const initVideo = () => {
      if (cancelled || shouldSkipAutoplay()) return;
      setSources(getViewportSources());
    };

    const scheduleInit = () => {
      if (cancelled) return;
      const startAfterPoster = () => {
        if (cancelled) return;
        if (typeof window.requestIdleCallback === "function") {
          idleId = window.requestIdleCallback(initVideo, { timeout: 1800 });
        } else {
          timeoutId = globalThis.setTimeout(initVideo, 200);
        }
      };

      const posterImg = containerRef.current
        ?.closest("div.relative")
        ?.querySelector("picture img") as HTMLImageElement | null;
      if (posterImg && !posterImg.complete) {
        posterImg.addEventListener("load", startAfterPoster, { once: true });
        posterImg.addEventListener("error", startAfterPoster, { once: true });
      } else {
        startAfterPoster();
      }
    };

    if (document.readyState === "complete") {
      scheduleInit();
    } else {
      window.addEventListener("load", scheduleInit, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", scheduleInit);
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        globalThis.clearTimeout(timeoutId);
      }
    };
  }, []);

  // Switch between mobile and desktop video files if viewport crosses 768px after activation.
  useEffect(() => {
    if (sources.length === 0) return;

    const mql = window.matchMedia("(max-width: 767px)");
    const handleChange = () => {
      const nextSources = mql.matches ? MOBILE_SOURCES : DESKTOP_SOURCES;
      setSources((prev) =>
        prev[0]?.src === nextSources[0]?.src ? prev : nextSources
      );
    };

    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, [sources.length]);

  // Load and play whenever sources are populated or updated.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || sources.length === 0) return;

    video.load();
    if (!userPausedRef.current && !document.hidden && inViewRef.current) {
      video.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, [sources]);

  // Pause when tab is hidden or hero scrolls out of view.
  useEffect(() => {
    const handleVisibility = () => {
      const video = videoRef.current;
      if (!video || sources.length === 0) return;
      if (document.hidden) {
        video.pause();
      } else if (!userPausedRef.current && inViewRef.current) {
        video.play().catch(() => {});
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return () =>
        document.removeEventListener("visibilitychange", handleVisibility);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inViewRef.current = entry.isIntersecting;
        const video = videoRef.current;
        if (!video || sources.length === 0) return;

        if (!entry.isIntersecting) {
          video.pause();
        } else if (!userPausedRef.current && !document.hidden) {
          video.play().catch(() => {});
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
    };
  }, [sources.length]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      userPausedRef.current = true;
      video.pause();
      return;
    }

    userPausedRef.current = false;
    if (sources.length === 0) {
      setSources(getViewportSources());
      return;
    }

    video.play().catch(() => {
      setIsPlaying(false);
    });
  };

  return (
    <div ref={containerRef} className="absolute inset-0 z-10 pointer-events-none">
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        poster="/media/hero/hero-poster-mobile.webp"
        aria-hidden="true"
        onPlaying={() => {
          setHasStarted(true);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        className={cn(
          "h-full w-full object-cover object-center transition-opacity duration-300",
          hasStarted ? "opacity-100" : "opacity-0"
        )}
      >
        {sources.map((source) => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </video>

      {/* Desktop solid Obsidian Charcoal scrim over background video */}
      <div
        className="hidden md:block absolute inset-0 bg-obsidian/45 pointer-events-none"
        aria-hidden="true"
      />

      {/* Keyboard-focusable 44x44px pause/play control placed bottom-right of video area */}
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={
          isPlaying ? "Pause background video" : "Play background video"
        }
        className="pointer-events-auto absolute bottom-3 right-3 md:bottom-5 md:right-5 z-20 inline-flex h-11 w-11 items-center justify-center rounded-xs bg-obsidian/85 text-ivory border border-gold/60 hover:border-gold hover:text-gold transition-colors focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2 cursor-pointer"
      >
        {isPlaying ? (
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <polygon points="6,4 20,12 6,20" />
          </svg>
        )}
      </button>
    </div>
  );
}
