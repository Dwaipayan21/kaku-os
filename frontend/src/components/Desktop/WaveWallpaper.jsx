import { useState, useEffect, useRef, useCallback } from 'react';
import './WaveWallpaper.css';

function getOrientationMedia() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(orientation: portrait)').matches;
}

function getReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function WaveWallpaper({ paused = false }) {
  const videoRef = useRef(null);
  const [isPortrait, setIsPortrait] = useState(getOrientationMedia);
  const [reducedMotion, setReducedMotion] = useState(getReducedMotion);

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;

  const posterSrc = isPortrait
    ? `${normalizedBase}wallpaper/waves-portrait-poster.jpg`
    : `${normalizedBase}wallpaper/waves-landscape-poster.jpg`;

  const attemptPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || paused || reducedMotion || document.hidden) return;

    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        const retryOnPointer = () => {
          window.removeEventListener('pointerdown', retryOnPointer);
          const v = videoRef.current;
          if (v && !paused && !reducedMotion && !document.hidden) {
            v.muted = true;
            v.play().catch(() => {});
          }
        };
        window.addEventListener('pointerdown', retryOnPointer, { once: true });
      });
    }
  }, [paused, reducedMotion]);

  // Listen for orientation changes
  useEffect(() => {
    const mql = window.matchMedia('(orientation: portrait)');
    const handleChange = (e) => {
      setIsPortrait(e.matches);
    };
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  // Listen for prefers-reduced-motion changes
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => {
      setReducedMotion(e.matches);
    };
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  // Reload and play when orientation source changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.load();
    if (reducedMotion || paused) {
      video.pause();
    } else {
      attemptPlay();
    }
  }, [isPortrait, reducedMotion, paused, attemptPlay]);

  // Pause when tab is hidden, resume when visible
  useEffect(() => {
    const handleVisibility = () => {
      const video = videoRef.current;
      if (!video) return;
      if (document.hidden || paused || reducedMotion) {
        video.pause();
      } else {
        attemptPlay();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [paused, reducedMotion, attemptPlay]);

  return (
    <div className="wave-wallpaper" aria-hidden="true">
      <video
        ref={videoRef}
        className="wave-wallpaper-video"
        autoPlay={!reducedMotion && !paused}
        loop
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        tabIndex={-1}
        poster={posterSrc}
      >
        {!isPortrait ? (
          <source src={`${normalizedBase}wallpaper/waves-landscape.webm`} type="video/webm" />
        ) : null}
        <source
          src={
            isPortrait
              ? `${normalizedBase}wallpaper/waves-portrait.mp4`
              : `${normalizedBase}wallpaper/waves-landscape.mp4`
          }
          type="video/mp4"
        />
      </video>
      <div className="wave-wallpaper-scrim" />
    </div>
  );
}
