import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { useSmartHome } from './hooks/useSmartHome';
import { LightCard } from './components/LightCard';
import { LightPopup } from './components/LightPopup';
import { SwitchCard } from './components/SwitchCard';
import { SwitchPopup } from './components/SwitchPopup';
import { EnergyFlowCard } from './components/EnergyFlowCard';
import { EnergyPopup } from './components/EnergyPopup';
import { TeslaCard } from './components/TeslaCard';
import { TeslaPopup } from './components/TeslaPopup';
import { SecurityCard } from './components/SecurityCard';
import { SecurityPopup } from './components/SecurityPopup';
import { HeatingCard } from './components/HeatingCard';
import { HeatingPopup } from './components/HeatingPopup';
import { AppliancesPanel } from './components/ApplianceCard';
import { AppliancePopup, WaterPopup } from './components/AppliancePopup';
import { ConfigInfoPopup } from './components/ConfigInfoPopup';
import { PersonHeaderPill, PersonPopup } from './components/PersonHeaderPill';
import { MoonPhasePill, MoonPhasePopup } from './components/MoonPhasePill';
import { WeatherHeaderPill, WeatherPopup } from './components/WeatherHeaderPill';
import { SmartAlert, SmartAlertsBar } from './components/SmartAlertsBar';
import { SolarSkyBackdrop } from './components/SolarSkyBackdrop';

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = new Date();
      setNow((prev) => (prev.getMinutes() === next.getMinutes() && prev.getHours() === next.getHours() ? prev : next));
    }, 1000 * 15);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export default function App() {
  const {
    config,
    connectionMode,
    demoMode,
    setDemoMode,
    haConnected,
    demoScenario,
    setDemoScenario,
    lights,
    toggleLight,
    toggleSubLight,
    updateLight,
    switches,
    toggleSwitch,
    updateSwitchAutoOff,
    energy,
    tesla,
    updateTesla,
    security,
    toggleGarageDoor,
    setAlarmMode,
    toggleDemoSensor,
    heating,
    updateHeating,
    appliances,
    setDemoApplianceStatus,
    water,
    person,
    toggleDemoPersonHome,
    toggleDemoPhoneCharging,
    moon,
    cycleDemoMoonPhase,
    weather,
    cycleDemoWeatherCondition,
    sun,
    sunPreviewOverride,
    setSunPreviewOverride,
    lastMotionAt,
    anyMotionActive,
  } = useSmartHome();

  const now = useClock();
  const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

  const [activeLightId, setActiveLightId] = useState<string | null>(null);
  const [activeSwitchId, setActiveSwitchId] = useState<string | null>(null);
  const [activeApplianceId, setActiveApplianceId] = useState<string | null>(null);
  const [waterPopupOpen, setWaterPopupOpen] = useState(false);
  const [energyPopupOpen, setEnergyPopupOpen] = useState(false);
  const [teslaPopupOpen, setTeslaPopupOpen] = useState(false);
  const [securityPopupOpen, setSecurityPopupOpen] = useState(false);
  const [securityCamId, setSecurityCamId] = useState<string | null>(null);
  const [heatingPopupOpen, setHeatingPopupOpen] = useState(false);
  const [personPopupOpen, setPersonPopupOpen] = useState(false);
  const [moonPopupOpen, setMoonPopupOpen] = useState(false);
  const [weatherPopupOpen, setWeatherPopupOpen] = useState(false);
  const [configPopupOpen, setConfigPopupOpen] = useState(false);

  const [dismissedAlertIds, setDismissedAlertIds] = useState<Record<string, boolean>>({});
  const [nightDimEnabled, setNightDimEnabled] = useState<boolean>(true);
  const [motionSleepEnabled, setMotionSleepEnabled] = useState<boolean>(true);
  const [forceNightDim, setForceNightDim] = useState<boolean>(false);
  const [forceSleep, setForceSleep] = useState<boolean>(false);
  const [isIdleSleeping, setIsIdleSleeping] = useState<boolean>(false);
  const [isIdleNightDim, setIsIdleNightDim] = useState<boolean>(false);
  const [lastActivityAt, setLastActivityAt] = useState<number>(() => Date.now());
  const [isPageHidden, setIsPageHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    if (config.kiosk) {
      setNightDimEnabled(config.kiosk.night_dim_enabled ?? true);
      setMotionSleepEnabled(config.kiosk.motion_sleep_enabled ?? true);
    }
  }, [config.kiosk]);

  // Wake screen and reset inactivity when PIR motion triggers
  useEffect(() => {
    if (lastMotionAt > 0) {
      setLastActivityAt(Date.now());
      setForceSleep(false);
      setIsIdleSleeping(false);
      setForceNightDim(false);
      setIsIdleNightDim(false);
    }
  }, [lastMotionAt]);

  // Global touch/pointer/keyboard wake & visibilitychange tracker (zero polling)
  useEffect(() => {
    const markActive = () => {
      setLastActivityAt(Date.now());
      setForceNightDim(false);
      setIsIdleNightDim(false);
      setIsIdleSleeping(false);
    };
    const onVisibilityChange = () => {
      setIsPageHidden(document.hidden);
    };
    window.addEventListener('pointerdown', markActive, { passive: true });
    window.addEventListener('keydown', markActive, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pointerdown', markActive);
      window.removeEventListener('keydown', markActive);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const anyPopupOpen = Boolean(
    activeLightId ||
      activeSwitchId ||
      activeApplianceId ||
      waterPopupOpen ||
      energyPopupOpen ||
      teslaPopupOpen ||
      securityPopupOpen ||
      heatingPopupOpen ||
      personPopupOpen ||
      moonPopupOpen ||
      weatherPopupOpen ||
      configPopupOpen
  );

  // Auto-close any open popup after configured idle timeout (default 45s)
  const popupIdleMs = Math.max(15, config.kiosk?.popup_idle_seconds ?? 45) * 1000;
  useEffect(() => {
    if (!anyPopupOpen) return;
    let timer = window.setTimeout(() => {
      setActiveLightId(null);
      setActiveSwitchId(null);
      setActiveApplianceId(null);
      setWaterPopupOpen(false);
      setEnergyPopupOpen(false);
      setTeslaPopupOpen(false);
      setSecurityPopupOpen(false);
      setHeatingPopupOpen(false);
      setPersonPopupOpen(false);
      setMoonPopupOpen(false);
      setWeatherPopupOpen(false);
      setConfigPopupOpen(false);
    }, popupIdleMs);

    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setActiveLightId(null);
        setActiveSwitchId(null);
        setActiveApplianceId(null);
        setWaterPopupOpen(false);
        setEnergyPopupOpen(false);
        setTeslaPopupOpen(false);
        setSecurityPopupOpen(false);
        setHeatingPopupOpen(false);
        setPersonPopupOpen(false);
        setMoonPopupOpen(false);
        setWeatherPopupOpen(false);
        setConfigPopupOpen(false);
      }, popupIdleMs);
    };

    window.addEventListener('pointerdown', resetTimer, { passive: true });
    window.addEventListener('keydown', resetTimer, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, [anyPopupOpen, popupIdleMs]);

  const openEnergyPopup = useCallback(() => setEnergyPopupOpen(true), []);
  const openTeslaPopup = useCallback(() => setTeslaPopupOpen(true), []);
  const openHeatingPopup = useCallback(() => setHeatingPopupOpen(true), []);
  const handleSetHeatingTarget = useCallback((tempC: number) => updateHeating({ targetTempC: tempC }), [updateHeating]);
  const openSecurityPopup = useCallback((camId?: string) => {
    setSecurityCamId(camId || null);
    setSecurityPopupOpen(true);
  }, []);
  const openWaterPopup = useCallback(() => setWaterPopupOpen(true), []);
  const selectAppliance = useCallback((id: string) => setActiveApplianceId(id), []);
  const openPersonPopup = useCallback(() => setPersonPopupOpen(true), []);
  const openMoonPopup = useCallback(() => setMoonPopupOpen(true), []);
  const openWeatherPopup = useCallback(() => setWeatherPopupOpen(true), []);
  const handleLightBrightness = useCallback(
    (id: string, brightness: number) => updateLight(id, { isOn: true, brightness }),
    [updateLight]
  );
  const openLightDetails = useCallback((id: string) => setActiveLightId(id), []);
  const openSwitchDetails = useCallback((id: string) => setActiveSwitchId(id), []);

  const activeLight = lights.find((l) => l.id === activeLightId) || null;
  const activeSwitch = switches.find((s) => s.id === activeSwitchId) || null;
  const activeAppliance = appliances.find((a) => a.id === activeApplianceId) || null;

  const lightsOnCount = lights.filter((l) => l.isOn).length;
  const switchesOnCount = switches.filter((s) => s.isOn).length;
  const hasAlert = security.sensors.some((s) => s.triggered);

  const alerts = useMemo<SmartAlert[]>(() => {
    const list: SmartAlert[] = [];
    if (water.leakDetected) {
      list.push({
        id: 'water_leak',
        severity: 'critical',
        title: 'Water Leak Detected!',
        detail: 'Check water meter & shutoff',
        onClick: openWaterPopup,
      });
    }
    const minTpms = Math.min(tesla.tpms.fl, tesla.tpms.fr, tesla.tpms.rl, tesla.tpms.rr);
    if (minTpms > 0 && minTpms < 2.2) {
      list.push({
        id: 'tpms_crit',
        severity: 'critical',
        title: 'Low Tesla Tire Pressure',
        detail: `${minTpms.toFixed(1)} bar`,
        onClick: openTeslaPopup,
      });
    } else if (minTpms >= 2.2 && minTpms < 2.5 && !dismissedAlertIds.tpms_warn) {
      list.push({
        id: 'tpms_warn',
        severity: 'warning',
        title: 'Tesla Tire Pressure',
        detail: `${minTpms.toFixed(1)} bar`,
        onClick: openTeslaPopup,
        dismissible: true,
        onDismiss: () => setDismissedAlertIds((prev) => ({ ...prev, tpms_warn: true })),
      });
    }
    if (security.garageDoor === 'open' && !dismissedAlertIds.garage_open) {
      list.push({
        id: 'garage_open',
        severity: 'warning',
        title: 'Garage Door Open',
        detail: 'Hold Garage tile 1s to close',
        onClick: () => openSecurityPopup(),
        dismissible: true,
        onDismiss: () => setDismissedAlertIds((prev) => ({ ...prev, garage_open: true })),
      });
    }
    for (const app of appliances) {
      if (app.status === 'done' && !dismissedAlertIds[`done_${app.id}`]) {
        list.push({
          id: `done_${app.id}`,
          severity: 'info',
          title: `${app.name} Finished`,
          detail: 'Cycle complete',
          onClick: () => selectAppliance(app.id),
          dismissible: true,
          onDismiss: () => setDismissedAlertIds((prev) => ({ ...prev, [`done_${app.id}`]: true })),
        });
      }
    }
    return list;
  }, [
    water.leakDetected,
    tesla.tpms,
    security.garageDoor,
    appliances,
    dismissedAlertIds,
    openWaterPopup,
    openTeslaPopup,
    openSecurityPopup,
    selectAppliance,
  ]);

  const sleepAfterSec = Math.max(30, config.kiosk?.motion_sleep_seconds ?? 120);
  const hour = now.getHours();
  const startH = config.kiosk?.night_start_hour ?? 22;
  const endH = config.kiosk?.night_end_hour ?? 6;
  const isNightHour = startH > endH ? hour >= startH || hour < endH : hour >= startH && hour < endH;

  // Event-driven 2-minute auto-sleep timer (zero polling re-renders while awake)
  useEffect(() => {
    if (!motionSleepEnabled || demoMode || anyMotionActive) {
      setIsIdleSleeping(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setIsIdleSleeping(true);
    }, sleepAfterSec * 1000);
    return () => window.clearTimeout(timer);
  }, [lastActivityAt, motionSleepEnabled, demoMode, anyMotionActive, sleepAfterSec]);

  // Event-driven night dimmer timer (30s after last interaction during night hours)
  useEffect(() => {
    if (!nightDimEnabled || !isNightHour) {
      setIsIdleNightDim(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setIsIdleNightDim(true);
    }, 30000);
    return () => window.clearTimeout(timer);
  }, [lastActivityAt, nightDimEnabled, isNightHour]);

  const isSleeping = forceSleep || isIdleSleeping;
  const isNightDimmed = !isSleeping && (forceNightDim || isIdleNightDim);
  const nightDimOpacity = Math.max(0.15, Math.min(0.75, config.kiosk?.night_dim_opacity ?? 0.45));
  const liveCamerasActive = !demoMode && haConnected && !isSleeping && !isPageHidden;

  // Maximum battery-saving Deep Sleep: unmount entire dashboard, SVG animations, blur layers & cameras
  if (isSleeping) {
    const wakeFromSleep = () => {
      setForceSleep(false);
      setIsIdleSleeping(false);
      setLastActivityAt(Date.now());
    };
    return (
      <div
        id="kiosk-sleep-overlay"
        className="kiosk-sleep-overlay"
        role="button"
        tabIndex={0}
        aria-label="Screen asleep. Tap or move to wake."
        onClick={wakeFromSleep}
        onKeyDown={wakeFromSleep}
      >
        <div className="kiosk-sleep-clock">{timeStr}</div>
        <div className="kiosk-sleep-hint">Tap or move to wake</div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <SolarSkyBackdrop sun={sun} hasAlert={hasAlert} />

      <main className={`app-shell ${isPageHidden ? 'power-paused' : ''}`}>
        <header className="top-bar-glass top-bar-clean">
          <div className="brand-group">
            <h1 className="brand-title">{config.title}</h1>
            <p className="brand-subtitle">
              New House 758 G1 • {lightsOnCount} lights • {switchesOnCount} devices • {heating.outdoorTempC.toFixed(1)}°C outside • {water.todayLiters} L water
            </p>
          </div>

          <div className="header-center-pills">
            <WeatherHeaderPill
              weather={weather}
              onClick={openWeatherPopup}
            />
            <MoonPhasePill
              moon={moon}
              onClick={openMoonPopup}
            />
            <PersonHeaderPill
              person={person}
              onClick={openPersonPopup}
            />
          </div>

          <div className="header-right">
            <div className="clock-readout" aria-live="polite">
              <span className="clock-time">{timeStr}</span>
              <span className="clock-date">{dateStr}</span>
            </div>
            <motion.button
              type="button"
              id="connection-status-btn"
              whileTap={{ scale: 0.94 }}
              className="status-badge"
              onClick={() => setConfigPopupOpen(true)}
            >
              <span className={`status-dot ${haConnected && !demoMode ? 'live' : ''}`} />
              {haConnected && !demoMode ? 'Live HA' : 'Demo Mode'}
            </motion.button>
          </div>
        </header>

        <SmartAlertsBar alerts={alerts} />

        {/* 24-Column Wall-Mounted iPad Pro Bento Architecture */}
        <div className="dashboard-grid-24">
          {/* Row 1: Energy Flow (14 cols) + Tesla Model Y (10 cols) */}
          <div className="span-energy">
            <EnergyFlowCard
              energy={energy}
              onOpenDetails={openEnergyPopup}
            />
          </div>

          <div className="span-tesla">
            <TeslaCard
              tesla={tesla}
              onOpenDetails={openTeslaPopup}
            />
          </div>

          {/* Row 2: Security (10 cols) + Heat Pump Dial (7 cols) + Appliances & Water (7 cols) */}
          <div className="span-security">
            <SecurityCard
              security={security}
              demoMode={demoMode}
              liveCameras={liveCamerasActive}
              onOpenPopup={openSecurityPopup}
              onToggleGarage={toggleGarageDoor}
            />
          </div>

          <div className="span-heating">
            <HeatingCard
              heating={heating}
              onOpenDetails={openHeatingPopup}
              onSetTarget={handleSetHeatingTarget}
            />
          </div>

          <div className="span-appliances">
            <AppliancesPanel
              appliances={appliances}
              water={water}
              onSelectAppliance={selectAppliance}
              onOpenWaterDetails={openWaterPopup}
            />
          </div>

          {/* Row 3: Lighting (5 tactile drag-to-dim Liquid Glass cards) */}
          <section className="span-full section-block" aria-label="Lighting">
            <div className="section-header">
              <h2 className="section-title">Lighting</h2>
              <span className="section-meta">{lightsOnCount}/{lights.length} ON • Slide card to dim</span>
            </div>
            <div className="cards-row-5">
              {lights.map((light, idx) => (
                <LightCard
                  key={light.id}
                  light={light}
                  index={idx}
                  onToggle={toggleLight}
                  onSetBrightness={handleLightBrightness}
                  onOpenDetails={openLightDetails}
                />
              ))}
            </div>
          </section>

          {/* Row 4: Devices (5 realistic animated Liquid Glass cards) */}
          <section className="span-full section-block" aria-label="Devices">
            <div className="section-header">
              <h2 className="section-title">Devices</h2>
              <span className="section-meta">{switchesOnCount}/{switches.length} ACTIVE</span>
            </div>
            <div className="cards-row-5">
              {switches.map((item, idx) => (
                <SwitchCard
                  key={item.id}
                  item={item}
                  index={idx}
                  onToggle={toggleSwitch}
                  onOpenDetails={openSwitchDetails}
                />
              ))}
            </div>
          </section>
        </div>
      </main>

      <LightPopup
        light={activeLight}
        onClose={() => setActiveLightId(null)}
        onUpdate={(patch) => {
          if (activeLight) updateLight(activeLight.id, patch);
        }}
        onToggleSubLight={(subId) => {
          if (activeLight) toggleSubLight(activeLight.id, subId);
        }}
      />

      <SwitchPopup
        item={activeSwitch}
        onClose={() => setActiveSwitchId(null)}
        onToggle={() => {
          if (activeSwitch) toggleSwitch(activeSwitch.id);
        }}
        onSetAutoOff={(minutes) => {
          if (activeSwitch) updateSwitchAutoOff(activeSwitch.id, minutes);
        }}
      />

      <EnergyPopup
        open={energyPopupOpen}
        onClose={() => setEnergyPopupOpen(false)}
        energy={energy}
        demoMode={demoMode}
        demoScenario={demoScenario}
        onSelectScenario={setDemoScenario}
      />

      <TeslaPopup
        open={teslaPopupOpen}
        onClose={() => setTeslaPopupOpen(false)}
        tesla={tesla}
        teslaConfig={config.tesla}
        demoMode={demoMode}
        onAction={updateTesla}
      />

      <SecurityPopup
        open={securityPopupOpen}
        onClose={() => setSecurityPopupOpen(false)}
        security={security}
        garageEntity={config.security.garage_entity}
        initialCameraId={securityCamId}
        demoMode={demoMode}
        liveCameras={liveCamerasActive}
        onToggleGarage={toggleGarageDoor}
        onSetAlarmMode={setAlarmMode}
        onToggleDemoSensor={toggleDemoSensor}
      />

      <HeatingPopup
        open={heatingPopupOpen}
        onClose={() => setHeatingPopupOpen(false)}
        heating={heating}
        onUpdate={updateHeating}
      />

      <AppliancePopup
        appliance={activeAppliance}
        onClose={() => setActiveApplianceId(null)}
        demoMode={demoMode}
        onSetDemoStatus={(status) => {
          if (activeAppliance) setDemoApplianceStatus(activeAppliance.id, status);
        }}
      />

      <WaterPopup
        open={waterPopupOpen}
        onClose={() => setWaterPopupOpen(false)}
        water={water}
        demoMode={demoMode}
        onToggleLeakDemo={() => toggleDemoSensor('water_leak')}
      />

      <PersonPopup
        open={personPopupOpen}
        onClose={() => setPersonPopupOpen(false)}
        person={person}
        demoMode={demoMode}
        onToggleDemoHome={toggleDemoPersonHome}
        onToggleDemoCharging={toggleDemoPhoneCharging}
      />

      <MoonPhasePopup
        open={moonPopupOpen}
        onClose={() => setMoonPopupOpen(false)}
        moon={moon}
        demoMode={demoMode}
        onSelectDemoPhase={cycleDemoMoonPhase}
      />

      <WeatherPopup
        open={weatherPopupOpen}
        onClose={() => setWeatherPopupOpen(false)}
        weather={weather}
        demoMode={demoMode}
        onSelectDemoCondition={cycleDemoWeatherCondition}
      />

      <ConfigInfoPopup
        open={configPopupOpen}
        onClose={() => setConfigPopupOpen(false)}
        config={config}
        connectionMode={connectionMode}
        demoMode={demoMode}
        haConnected={haConnected}
        onToggleDemoMode={() => setDemoMode((prev) => !prev)}
        nightDimEnabled={nightDimEnabled}
        motionSleepEnabled={motionSleepEnabled}
        onToggleNightDim={() => setNightDimEnabled((v) => !v)}
        onToggleMotionSleep={() => setMotionSleepEnabled((v) => !v)}
        onTestNightDim={() => {
          setConfigPopupOpen(false);
          setForceNightDim(true);
        }}
        onTestSleep={() => {
          setConfigPopupOpen(false);
          setForceSleep(true);
        }}
        sun={sun}
        sunPreviewOverride={sunPreviewOverride}
        onSelectSunPreview={setSunPreviewOverride}
      />

      {isNightDimmed && (
        <div
          id="kiosk-night-dim-overlay"
          className="kiosk-night-dim-overlay"
          style={{ opacity: nightDimOpacity }}
          aria-hidden="true"
        />
      )}
    </MotionConfig>
  );
}
