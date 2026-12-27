import { useEffect, useRef, useState } from 'react';
import { VideoOff } from 'lucide-react';

export type CameraFeedStatus = 'demo' | 'connecting' | 'live' | 'offline';

interface LiveCameraImageProps {
  entityId: string;
  fallbackUrl: string;
  alt: string;
  className?: string;
  live: boolean;
  demoMode?: boolean;
  online?: boolean;
  refreshMs?: number;
  stream?: boolean;
  onStatusChange?: (status: CameraFeedStatus) => void;
}

export function LiveCameraImage({
  entityId,
  fallbackUrl,
  alt,
  className,
  live,
  demoMode = false,
  online = true,
  refreshMs = 5000,
  stream = false,
  onStatusChange,
}: LiveCameraImageProps) {
  const [liveSrc, setLiveSrc] = useState<string | null>(null);
  const [status, setStatus] = useState<CameraFeedStatus>(demoMode ? 'demo' : 'connecting');
  const [streamFailed, setStreamFailed] = useState(false);
  const [streamKey, setStreamKey] = useState(0);
  const hasLiveFrameRef = useRef(false);
  const errorCountRef = useRef(0);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    setStreamFailed(false);
    setStreamKey((k) => k + 1);
  }, [entityId, stream, live, demoMode]);

  const useMjpeg = stream && !streamFailed && live && !demoMode && online !== false && Boolean(entityId);

  useEffect(() => {
    setLiveSrc(null);
    hasLiveFrameRef.current = false;
    errorCountRef.current = 0;

    if (demoMode) {
      setStatus('demo');
      onStatusChangeRef.current?.('demo');
      return;
    }

    if (!live || online === false || !entityId) {
      setStatus('offline');
      onStatusChangeRef.current?.('offline');
      return;
    }

    if (useMjpeg) {
      setStatus('connecting');
      onStatusChangeRef.current?.('connecting');
      return;
    }

    let cancelled = false;
    let timer: number | null = null;
    let activeImg: HTMLImageElement | null = null;

    setStatus('connecting');
    onStatusChangeRef.current?.('connecting');

    const scheduleNext = () => {
      if (cancelled) return;
      timer = window.setTimeout(loadFrame, refreshMs);
    };

    const loadFrame = () => {
      if (cancelled) return;
      const nextUrl = `./api/camera/${encodeURIComponent(entityId)}?t=${Date.now()}`;
      const img = new Image();
      activeImg = img;

      img.onload = () => {
        if (cancelled || activeImg !== img) return;
        hasLiveFrameRef.current = true;
        errorCountRef.current = 0;
        setLiveSrc(nextUrl);
        setStatus('live');
        onStatusChangeRef.current?.('live');
        scheduleNext();
      };

      img.onerror = () => {
        if (cancelled || activeImg !== img) return;
        errorCountRef.current += 1;
        if (!hasLiveFrameRef.current || errorCountRef.current >= 3) {
          setStatus('offline');
          onStatusChangeRef.current?.('offline');
        }
        scheduleNext();
      };

      img.src = nextUrl;
    };

    loadFrame();

    return () => {
      cancelled = true;
      if (timer !== null) {
        window.clearTimeout(timer);
      }
      if (activeImg) {
        activeImg.onload = null;
        activeImg.onerror = null;
        activeImg = null;
      }
    };
  }, [entityId, demoMode, live, online, refreshMs, useMjpeg]);

  if (demoMode) {
    return <img src={fallbackUrl} alt={alt} className={className} />;
  }

  if (useMjpeg) {
    return (
      <img
        src={`./api/camera_stream/${encodeURIComponent(entityId)}?t=${streamKey}`}
        alt={alt}
        className={className}
        onLoad={() => {
          setStatus('live');
          onStatusChangeRef.current?.('live');
        }}
        onError={() => {
          setStreamFailed(true);
        }}
      />
    );
  }

  if (liveSrc) {
    return <img src={liveSrc} alt={alt} className={className} />;
  }

  const message =
    online === false || !live || !entityId
      ? 'Camera offline'
      : status === 'offline'
        ? 'Camera unavailable'
        : 'Connecting live feed…';

  return (
    <div className="camera-offline-placeholder" role="img" aria-label={alt}>
      <VideoOff size={18} strokeWidth={1.75} />
      <span className="camera-offline-title">{message}</span>
      {entityId && <span className="camera-offline-entity">{entityId}</span>}
    </div>
  );
}
