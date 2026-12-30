import { memo, useEffect, useRef, useState } from 'react';
import { Activity, ArrowUpRight, DoorOpen, Droplets, ShieldAlert, ShieldCheck, ShieldOff, Video } from 'lucide-react';
import { motion } from 'motion/react';
import { SecurityState, SensorState } from '../types';
import { LiquidCard } from './LiquidCard';
import { CameraFeedStatus, LiveCameraImage } from './LiveCameraImage';
import { RealisticGarageDoorIcon } from './RealisticIcons';

export function formatSensorState(sensor: SensorState): string {
  if (sensor.kind === 'door') return sensor.triggered ? 'Open' : 'Closed';
  if (sensor.kind === 'leak') return sensor.triggered ? 'LEAK!' : 'Dry';
  return sensor.triggered ? 'Motion' : 'Clear';
}

export function shortSensorLabel(name: string): string {
  return name
    .replace(' Motion', '')
    .replace(' Door', '')
    .replace('Water Leak', 'Leak')
    .replace('Living Room ', 'Living ');
}

interface SecurityCardProps {
  security: SecurityState;
  demoMode: boolean;
  liveCameras: boolean;
  onOpenPopup: (cameraId?: string) => void;
  onToggleGarage: () => void;
}

export const SecurityCard = memo(function SecurityCard({ security, demoMode, liveCameras, onOpenPopup, onToggleGarage }: SecurityCardProps) {
  const [camStatuses, setCamStatuses] = useState<Record<string, CameraFeedStatus>>({});
  const [holdingGarage, setHoldingGarage] = useState(false);
  const [holdHint, setHoldHint] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const triggeredCount = security.sensors.filter((s) => s.triggered).length;
  const garageActive = security.garageDoor === 'open' || security.garageDoor === 'opening' || security.garageDoor === 'closing';
  const garageMoving = security.garageDoor === 'opening' || security.garageDoor === 'closing';

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  const startGarageHold = () => {
    if (garageMoving) return;
    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    setHoldHint(false);
    setHoldingGarage(true);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setHoldingGarage(false);
      onToggleGarage();
    }, 900);
  };

  const cancelGarageHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
      setHoldingGarage(false);
      setHoldHint(true);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = window.setTimeout(() => setHoldHint(false), 1800);
    } else {
      setHoldingGarage(false);
    }
  };

  const alarmLabel =
    security.alarmMode === 'armed_away'
      ? 'Armed Away'
      : security.alarmMode === 'armed_home'
        ? 'Armed Home'
        : security.alarmMode === 'disarmed'
          ? 'Disarmed'
          : triggeredCount > 0
            ? `${triggeredCount} Alert${triggeredCount > 1 ? 's' : ''}`
            : 'All Secure';

  const AlarmIcon =
    security.alarmMode === 'disarmed'
      ? ShieldOff
      : triggeredCount > 0
        ? ShieldAlert
        : ShieldCheck;

  const alarmClass =
    triggeredCount > 0
      ? 'alert'
      : security.alarmMode === 'disarmed'
        ? 'muted'
        : 'armed';

  return (
    <LiquidCard
      id="security-card"
      className="security-card"
      delay={0.11}
      aria-label="Security and Access"
    >
      <div
        className="security-header"
        onClick={() => onOpenPopup()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onOpenPopup()}
      >
        <div className="card-title-group">
          <h2 className="card-title">Security &amp; Access</h2>
          <p className="card-subtitle">
            {triggeredCount > 0 ? `${triggeredCount} active alert${triggeredCount > 1 ? 's' : ''}` : 'Perimeter & leak sensors secure'}
          </p>
        </div>
        <div className="energy-header-right">
          <span className={`alarm-pill ${alarmClass}`}>
            <AlarmIcon size={12} />
            {alarmLabel}
          </span>
          <span className="card-expand-dot" aria-hidden="true">
            <ArrowUpRight size={14} />
          </span>
        </div>
      </div>

      {/* Camera Feeds */}
      <div className="camera-grid-2">
        {security.cameras.map((cam) => {
          const status: CameraFeedStatus = demoMode
            ? 'demo'
            : !cam.online
              ? 'offline'
              : camStatuses[cam.id] || 'connecting';
          const pillLabel =
            status === 'demo'
              ? 'DEMO'
              : status === 'live'
                ? 'LIVE'
                : status === 'connecting'
                  ? 'CONNECTING'
                  : 'OFFLINE';
          const pillClass = status === 'live' ? '' : status;

          return (
            <motion.button
              key={cam.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              className="camera-tile"
              onClick={() => onOpenPopup(cam.id)}
              aria-label={`Open ${cam.name} camera`}
            >
              <LiveCameraImage
                entityId={cam.entity_id}
                fallbackUrl={cam.previewUrl}
                alt={`${cam.name} camera feed`}
                className="camera-thumb"
                live={liveCameras && cam.online}
                demoMode={demoMode}
                online={cam.online}
                refreshMs={12000}
                onStatusChange={(nextStatus) => {
                  setCamStatuses((prev) => (prev[cam.id] === nextStatus ? prev : { ...prev, [cam.id]: nextStatus }));
                }}
              />
              <div className="camera-scan-sheen" aria-hidden="true" />
              <div className="camera-overlay">
                <span className={`camera-live-pill ${pillClass}`.trim()}>
                  <span className={`live-dot ${pillClass}`.trim()} />
                  {pillLabel}
                </span>
                <span className="camera-name-tag">
                  <Video size={11} />
                  {cam.name}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Architectural Garage Door + 6 Real Sensors */}
      <div className="security-bottom-grid">
        <motion.button
          type="button"
          id="garage-door-btn"
          whileTap={{ scale: 0.98 }}
          className={`garage-control-tile ${garageActive ? 'is-active' : ''} ${holdingGarage ? 'is-holding' : ''}`}
          onPointerDown={startGarageHold}
          onPointerUp={cancelGarageHold}
          onPointerLeave={cancelGarageHold}
          onPointerCancel={cancelGarageHold}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={`Garage door ${security.garageDoor}, hold 1 second to toggle`}
        >
          <RealisticGarageDoorIcon state={security.garageDoor} size={48} />
          <div className="garage-text">
            <span className="garage-title">Garage Door</span>
            <span className="garage-state">
              {garageMoving
                ? security.garageDoor === 'opening'
                  ? 'Opening…'
                  : 'Closing…'
                : holdingGarage
                  ? 'Hold…'
                  : holdHint
                    ? 'Hold 1s to toggle'
                    : security.garageDoor === 'open'
                      ? 'Open • Hold 1s'
                      : 'Closed • Hold 1s'}
            </span>
          </div>
          {holdingGarage && <span className="garage-hold-progress" aria-hidden="true" />}
          {garageMoving && <span className="garage-moving-bar" aria-hidden="true" />}
        </motion.button>

        <div
          className="sensors-chip-grid sensors-grid-6"
          onClick={() => onOpenPopup()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onOpenPopup()}
        >
          {security.sensors.map((sensor) => (
            <div key={sensor.id} className={`sensor-pill ${sensor.triggered ? 'triggered' : ''}`}>
              {sensor.kind === 'door' ? (
                <DoorOpen size={11} />
              ) : sensor.kind === 'leak' ? (
                <Droplets size={11} />
              ) : (
                <Activity size={11} />
              )}
              <span className="sensor-pill-name">{shortSensorLabel(sensor.name)}</span>
              <span className="sensor-pill-state">{formatSensorState(sensor)}</span>
            </div>
          ))}
        </div>
      </div>
    </LiquidCard>
  );
});
