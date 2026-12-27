import { useEffect, useState } from 'react';
import { Activity, DoorOpen, Droplets, Shield, ShieldCheck, ShieldOff } from 'lucide-react';
import { motion } from 'motion/react';
import { AlarmMode, SecurityState } from '../types';
import { Modal } from './Modal';
import { CameraFeedStatus, LiveCameraImage } from './LiveCameraImage';
import { formatSensorState } from './SecurityCard';
import { RealisticGarageDoorIcon } from './RealisticIcons';

interface SecurityPopupProps {
  open: boolean;
  onClose: () => void;
  security: SecurityState;
  garageEntity: string;
  initialCameraId?: string | null;
  demoMode: boolean;
  liveCameras: boolean;
  onToggleGarage: () => void;
  onSetAlarmMode: (mode: AlarmMode) => void;
  onToggleDemoSensor: (id: string) => void;
}

const ALARM_MODES: { id: AlarmMode; label: string; Icon: typeof Shield }[] = [
  { id: 'disarmed', label: 'Disarmed', Icon: ShieldOff },
  { id: 'armed_home', label: 'Home', Icon: ShieldCheck },
  { id: 'armed_away', label: 'Away', Icon: Shield },
];

export function SecurityPopup({
  open,
  onClose,
  security,
  garageEntity,
  initialCameraId,
  demoMode,
  liveCameras,
  onToggleGarage,
  onSetAlarmMode,
  onToggleDemoSensor,
}: SecurityPopupProps) {
  const [activeCamId, setActiveCamId] = useState<string>(initialCameraId || security.cameras[0]?.id || '');
  const [feedStatus, setFeedStatus] = useState<CameraFeedStatus>(demoMode ? 'demo' : 'connecting');
  const [useStream, setUseStream] = useState<boolean>(true);

  useEffect(() => {
    if (!open) return;
    if (initialCameraId) {
      setActiveCamId(initialCameraId);
    } else if (security.cameras[0]) {
      setActiveCamId(security.cameras[0].id);
    }
  }, [open, initialCameraId, security.cameras]);

  const activeCam = security.cameras.find((c) => c.id === activeCamId) || security.cameras[0];
  const isBusy = security.garageDoor === 'opening' || security.garageDoor === 'closing';
  const timeStamp = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const effectiveStatus: CameraFeedStatus = demoMode
    ? 'demo'
    : !activeCam?.online
      ? 'offline'
      : feedStatus;
  const statusLabel =
    effectiveStatus === 'demo'
      ? 'DEMO'
      : effectiveStatus === 'live'
        ? useStream
          ? 'STREAM'
          : 'LIVE 1s'
        : effectiveStatus === 'connecting'
          ? 'CONNECTING'
          : 'OFFLINE';
  const statusClass = effectiveStatus === 'live' ? '' : effectiveStatus;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Security & Access"
      subtitle="Live cameras, alarm system, garage door, doors, motion & water leak"
      wide
    >
      {activeCam && (
        <div className="popup-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div className="segmented-glass-track" style={{ flex: 1 }}>
              {security.cameras.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  className={`segmented-glass-btn ${cam.id === activeCam.id ? 'active' : ''}`}
                  onClick={() => setActiveCamId(cam.id)}
                >
                  {cam.id === activeCam.id && (
                    <motion.span
                      layoutId="securityCamPill"
                      className="segmented-active-bg"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    />
                  )}
                  <span className="segmented-label">{cam.name}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              id="camera-stream-mode-btn"
              className={`mini-action-btn ${useStream ? 'is-active' : ''}`}
              onClick={() => setUseStream((s) => !s)}
              title="Switch between smooth MJPEG stream and 1s snapshots"
            >
              {useStream ? 'MJPEG Stream' : '1s Snapshots'}
            </button>
          </div>
          <div className="camera-viewer-large">
            <LiveCameraImage
              entityId={activeCam.entity_id}
              fallbackUrl={activeCam.previewUrl}
              alt={`${activeCam.name} live view`}
              live={open && liveCameras && activeCam.online}
              demoMode={demoMode}
              online={activeCam.online}
              refreshMs={1000}
              stream={useStream}
              onStatusChange={setFeedStatus}
            />
            <div className="camera-viewer-hud">
              <span className={`camera-live-pill ${statusClass}`.trim()}>
                <span className={`live-dot ${statusClass}`.trim()} />
                {statusLabel} • {activeCam.name} ({activeCam.entity_id})
              </span>
              <span className="camera-timestamp">{timeStamp}</span>
            </div>
          </div>
        </div>
      )}

      {(security.hasAlarmEntity || demoMode) && (
        <div className="popup-section">
          <div className="popup-label-row">
            <span>Alarm Mode</span>
          </div>
          <div className="segmented-glass-track">
            {ALARM_MODES.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`segmented-glass-btn ${security.alarmMode === id ? 'active' : ''}`}
                onClick={() => onSetAlarmMode(id)}
              >
                {security.alarmMode === id && (
                  <motion.span
                    layoutId="alarmModePill"
                    className="segmented-active-bg"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  />
                )}
                <span className="segmented-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Icon size={13} /> {label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="garage-popup-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <RealisticGarageDoorIcon state={security.garageDoor} size={56} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>Garage Door</div>
            <div className="control-sub" style={{ marginTop: 2 }}>
              {garageEntity} • {security.garageDoor.toUpperCase()}
            </div>
          </div>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          className={`pill-btn ${security.garageDoor === 'open' ? 'active' : ''}`}
          disabled={isBusy}
          onClick={onToggleGarage}
          style={{ padding: '10px 18px' }}
        >
          {isBusy ? 'Moving…' : security.garageDoor === 'open' ? 'Close Door' : 'Open Door'}
        </motion.button>
      </div>

      <div className="popup-section">
        <div className="popup-label-row">
          <span>Door, Motion &amp; Water Leak Sensors</span>
          {demoMode && <span className="control-sub">Tap any sensor to simulate alert</span>}
        </div>
        <div className="sensor-list-popup">
          {security.sensors.map((sensor) => (
            <motion.button
              key={sensor.id}
              type="button"
              whileTap={demoMode ? { scale: 0.97 } : undefined}
              className={`sensor-row-btn ${sensor.triggered ? 'triggered' : ''}`}
              onClick={() => demoMode && onToggleDemoSensor(sensor.id)}
              style={!demoMode ? { cursor: 'default' } : undefined}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {sensor.kind === 'door' ? (
                  <DoorOpen size={15} />
                ) : sensor.kind === 'leak' ? (
                  <Droplets size={15} />
                ) : (
                  <Activity size={15} />
                )}
                <span>{sensor.name}</span>
              </span>
              <span className="popup-value-mono" style={{ fontSize: '0.76rem' }}>
                {formatSensorState(sensor).toUpperCase()}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
