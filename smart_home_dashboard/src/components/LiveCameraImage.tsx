import { useEffect, useRef, useState } from 'react';

interface LiveCameraImageProps {
  entityId: string;
  fallbackUrl: string;
  alt: string;
  className?: string;
  live: boolean;
  refreshMs?: number;
  onStatusChange?: (isLiveFeed: boolean) => void;
}

export function LiveCameraImage({
  entityId,
  fallbackUrl,
  alt,
  className,
  live,
  refreshMs = 5000,
  onStatusChange,
}: LiveCameraImageProps) {
  const [displayedSrc, setDisplayedSrc] = useState<string>(fallbackUrl);
  const hasLiveFrameRef = useRef(false);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    hasLiveFrameRef.current = false;

    if (!live || !entityId) {
      setDisplayedSrc(fallbackUrl);
      onStatusChangeRef.current?.(false);
      return;
    }

    let cancelled = false;
    let activeImg: HTMLImageElement | null = null;

    const loadFrame = () => {
      const nextUrl = `./api/camera/${encodeURIComponent(entityId)}?t=${Date.now()}`;
      const img = new Image();
      activeImg = img;
      img.onload = () => {
        if (cancelled || activeImg !== img) return;
        hasLiveFrameRef.current = true;
        setDisplayedSrc(nextUrl);
        onStatusChangeRef.current?.(true);
      };
      img.onerror = () => {
        if (cancelled || activeImg !== img) return;
        if (!hasLiveFrameRef.current) {
          setDisplayedSrc(fallbackUrl);
          onStatusChangeRef.current?.(false);
        }
      };
      img.src = nextUrl;
    };

    loadFrame();
    const timer = window.setInterval(loadFrame, refreshMs);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (activeImg) {
        activeImg.onload = null;
        activeImg.onerror = null;
        activeImg = null;
      }
    };
  }, [entityId, fallbackUrl, live, refreshMs]);

  return <img src={displayedSrc} alt={alt} className={className} />;
}
