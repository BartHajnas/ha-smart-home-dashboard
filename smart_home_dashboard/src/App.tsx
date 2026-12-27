import { useCallback, useEffect, useState } from 'react';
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

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000 * 15);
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
  const [configPopupOpen, setConfigPopupOpen] = useState(false);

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

  const ambientClass = hasAlert
    ? 'ambient-alert'
    : energy.solarW > 2000
      ? 'ambient-solar'
      : energy.solarW < 50
        ? 'ambient-night'
        : 'ambient-default';

  return (
    <MotionConfig reducedMotion="user">
      <div className={`app-backdrop ${ambientClass}`} aria-hidden="true">
        <div className="ambient-orb orb-1" />
        <div className="ambient-orb orb-2" />
        <div className="ambient-orb orb-3" />
      </div>

      <main className="app-shell">
        <header className="top-bar-glass top-bar-clean">
          <div className="brand-group">
            <h1 className="brand-title">{config.title}</h1>
            <p className="brand-subtitle">
              New House 758 G1 • {lightsOnCount} lights • {switchesOnCount} devices • {heating.outdoorTempC.toFixed(1)}°C outside • {water.todayLiters} L water
            </p>
          </div>

          <PersonHeaderPill
            person={person}
            onClick={openPersonPopup}
          />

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
              liveCameras={!demoMode && haConnected}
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
        liveCameras={!demoMode && haConnected}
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

      <ConfigInfoPopup
        open={configPopupOpen}
        onClose={() => setConfigPopupOpen(false)}
        config={config}
        connectionMode={connectionMode}
        demoMode={demoMode}
        haConnected={haConnected}
        onToggleDemoMode={() => setDemoMode((prev) => !prev)}
      />
    </MotionConfig>
  );
}
