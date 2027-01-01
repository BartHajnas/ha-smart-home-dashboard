import {
  ApplianceState,
  DashboardConfig,
  DemoScenario,
  EnergyState,
  HeatingState,
  LightState,
  MoonPhaseId,
  MoonState,
  PersonState,
  SecurityState,
  SunPhase,
  SunState,
  SwitchState,
  TeslaState,
  WaterState,
  WeatherCondition,
  WeatherState,
} from '../types';

export function createInitialLights(config: DashboardConfig): LightState[] {
  return config.lights.map((l) => {
    const subLights = l.sub_lights?.map((sub) => ({
      ...sub,
      isOn: l.id === 'living_room_night',
    }));

    if (l.id === 'kitchen_hob') {
      return { ...l, isOn: true, brightness: 80, rgb: [255, 240, 214], colorTempKelvin: 4000, subLights };
    }
    if (l.id === 'kitchen_sink') {
      return { ...l, isOn: false, brightness: 75, rgb: [255, 244, 224], colorTempKelvin: 4200, subLights };
    }
    if (l.id === 'kitchen_led_strip' || l.icon === 'strip') {
      return { ...l, isOn: true, brightness: 84, rgb: [56, 189, 248], colorTempKelvin: 4000, subLights };
    }
    if (l.id === 'living_room_night' || l.icon === 'night') {
      return { ...l, isOn: true, brightness: 38, rgb: [255, 180, 102], colorTempKelvin: 2500, subLights };
    }
    return { ...l, isOn: false, brightness: 90, rgb: [255, 244, 224], colorTempKelvin: 3800, subLights };
  });
}

export function createInitialSwitches(config: DashboardConfig): SwitchState[] {
  const now = Date.now();
  return config.switches.map((s) => {
    const batteryLevelEntity =
      s.battery_level_entity ?? (s.id === 'charger' ? 'sensor.ipad_battery_level' : undefined);
    const batteryStateEntity =
      s.battery_state_entity ?? (s.id === 'charger' ? 'sensor.ipad_battery_state' : undefined);
    const batteryDefaults =
      batteryLevelEntity || batteryStateEntity
        ? {
            batteryLevelEntity,
            batteryStateEntity,
            batteryLevel: 82,
            batteryState: 'Charging',
            isCharging: true,
          }
        : {};

    if (s.icon === 'lava') {
      return { ...s, ...batteryDefaults, isOn: true, lastChanged: now - 42 * 60 * 1000, autoOffMinutes: null };
    }
    if (s.icon === 'pump') {
      return { ...s, ...batteryDefaults, isOn: true, lastChanged: now - 15 * 60 * 1000, autoOffMinutes: 30 };
    }
    if (s.icon === 'fan') {
      return { ...s, ...batteryDefaults, isOn: false, lastChanged: now - 35 * 60 * 1000, autoOffMinutes: 20 };
    }
    if (s.icon === 'charger') {
      return { ...s, ...batteryDefaults, isOn: true, lastChanged: now - 28 * 60 * 1000, autoOffMinutes: null };
    }
    if (s.icon === 'tv') {
      return { ...s, ...batteryDefaults, isOn: false, lastChanged: now - 65 * 60 * 1000, autoOffMinutes: 120 };
    }
    return { ...s, ...batteryDefaults, isOn: true, lastChanged: now - 18 * 60 * 1000, autoOffMinutes: 60 };
  });
}

export function createInitialTesla(config: DashboardConfig): TeslaState {
  return {
    name: config.tesla.name,
    subtitle: config.tesla.subtitle,
    imageUrl: config.tesla.image_url,
    batterySoc: 74,
    rangeKm: 392,
    chargingState: 'Charging',
    chargerConnected: true,
    chargingPowerKw: 7.4,
    energyAddedKwh: 14.8,
    parkingBrakeOn: true,
    timeToFullHours: 1.8,
    chargingRateKmh: 58,
    tpms: { fl: 2.9, fr: 2.9, rl: 2.8, rr: 2.9 },
    chargeLimit: 85,
    insideTempC: 19.5,
    targetTempC: 21.0,
    climateOn: false,
    locked: true,
    sentryOn: true,
    frunkOpen: false,
    trunkOpen: false,
  };
}

export function createInitialSecurity(config: DashboardConfig): SecurityState {
  const now = Date.now();
  return {
    alarmMode: 'armed_home',
    hasAlarmEntity: true,
    garageDoor: 'closed',
    cameras: config.security.cameras.map((cam) => ({
      id: cam.id,
      name: cam.name,
      entity_id: cam.entity_id,
      previewUrl: cam.preview_url,
      online: true,
    })),
    sensors: config.security.sensors.map((s, idx) => ({
      id: s.id,
      name: s.name,
      entity_id: s.entity_id,
      kind: s.kind,
      triggered: false,
      lastChanged: now - (idx + 1) * 22 * 60 * 1000,
    })),
  };
}

export function createInitialHeating(config: DashboardConfig): HeatingState {
  return {
    name: config.heating.name,
    mode: 'heating',
    indoorTempC: 21.4,
    targetTempC: 22.0,
    outdoorTempC: 4.2,
    supplyTempC: 34.2,
    returnTempC: 29.8,
    dhwTempC: 51.0,
    dhwTargetC: 52.0,
    dhwBoost: false,
    hasDhwControl: true,
    powerW: 1180,
    cop: 4.1,
    dailyEnergyKwh: 4,
    dhwDailyEnergyKwh: 1,
    rooms: [
      { id: 'amelia', name: 'Amelia', tempC: 21.9, humidity: 59 },
      { id: 'guest', name: 'Guest', tempC: 20.5, humidity: 57 },
      { id: 'room_1', name: 'Room 1', tempC: 22.3, humidity: 56 },
      { id: 'room_2', name: 'Room 2', tempC: 21.0, humidity: 60 },
    ],
  };
}

export function createInitialAppliances(config: DashboardConfig): ApplianceState[] {
  return config.appliances.map((a) => {
    if (a.icon === 'washer') {
      return {
        id: a.id,
        name: a.name,
        icon: a.icon,
        status: 'running',
        program: 'Cotton 40°C',
        phase: 'Rinse',
        progress: 64,
        remainingMinutes: 24,
        powerW: 410,
        todayKwh: 2.3,
        hasProgressSensor: true,
      };
    }
    return {
      id: a.id,
      name: a.name,
      icon: a.icon,
      status: 'standby',
      program: 'Cupboard Dry',
      phase: 'Ready',
      progress: 0,
      remainingMinutes: 0,
      powerW: 2,
      todayKwh: 1.8,
      hasProgressSensor: true,
    };
  });
}

export function createInitialWater(config: DashboardConfig): WaterState {
  const todayM3 = 0.284;
  return {
    todayM3,
    todayLiters: Math.round(todayM3 * 1000),
    leakDetected: false,
    flowLMin: 0,
    monthM3: 3.88,
    entityId: config.water.today_m3_entity,
    leakEntity: config.water.leak_entity,
  };
}

export function createInitialPerson(config: DashboardConfig): PersonState {
  return {
    name: config.person.name,
    location: 'Home',
    isHome: true,
    batteryLevel: 84,
    batteryState: 'Charging',
    isCharging: true,
    personEntity: config.person.person_entity,
    batteryLevelEntity: config.person.battery_level_entity,
    batteryStateEntity: config.person.battery_state_entity,
  };
}

export const MOON_PHASE_META: Record<
  MoonPhaseId,
  { label: string; illuminationPct: number; stage: string }
> = {
  new_moon: { label: 'New Moon', illuminationPct: 0, stage: 'Lunar Cycle Start' },
  waxing_crescent: { label: 'Waxing Crescent', illuminationPct: 24, stage: 'Growing Light' },
  first_quarter: { label: 'First Quarter', illuminationPct: 50, stage: 'Half Illuminated' },
  waxing_gibbous: { label: 'Waxing Gibbous', illuminationPct: 78, stage: 'Approaching Full' },
  full_moon: { label: 'Full Moon', illuminationPct: 100, stage: 'Peak Illumination' },
  waning_gibbous: { label: 'Waning Gibbous', illuminationPct: 76, stage: 'Fading Glow' },
  last_quarter: { label: 'Last Quarter', illuminationPct: 50, stage: 'Half Illuminated' },
  waning_crescent: { label: 'Waning Crescent', illuminationPct: 22, stage: 'Cycle Closing' },
};

export function createInitialMoon(config: DashboardConfig): MoonState {
  const phase: MoonPhaseId = 'waxing_gibbous';
  const meta = MOON_PHASE_META[phase];
  return {
    phase,
    label: meta.label,
    illuminationPct: meta.illuminationPct,
    entityId: config.moon?.phase_entity || 'sensor.moon_phase',
  };
}

export const WEATHER_META: Record<WeatherCondition, { label: string }> = {
  sunny: { label: 'Sunny' },
  partlycloudy: { label: 'Partly Cloudy' },
  cloudy: { label: 'Cloudy' },
  rainy: { label: 'Rainy' },
  pouring: { label: 'Heavy Rain' },
  snowy: { label: 'Snowy' },
  lightning: { label: 'Storm' },
  'clear-night': { label: 'Clear Night' },
  fog: { label: 'Foggy' },
  windy: { label: 'Windy' },
};

export function createInitialWeather(config: DashboardConfig): WeatherState {
  const condition: WeatherCondition = 'partlycloudy';
  return {
    condition,
    label: WEATHER_META[condition].label,
    tempC: 8.0,
    humidity: 68,
    windSpeedKmh: 14,
    pressureHpa: 1018,
    entityId: config.weather?.entity_id || 'weather.forecast_home',
  };
}

export function computeSunPhase(elevation: number, rising: boolean): { phase: SunPhase; phaseLabel: string } {
  if (elevation < -12) return { phase: 'night', phaseLabel: 'Deep Night' };
  if (elevation < -2) {
    return rising
      ? { phase: 'twilight', phaseLabel: 'Dawn Twilight' }
      : { phase: 'dusk', phaseLabel: 'Dusk Twilight' };
  }
  if (elevation < 10) {
    return rising
      ? { phase: 'dawn', phaseLabel: 'Sunrise' }
      : { phase: 'golden', phaseLabel: 'Golden Hour' };
  }
  if (elevation < 28) {
    return rising
      ? { phase: 'morning', phaseLabel: 'Morning Sun' }
      : { phase: 'afternoon', phaseLabel: 'Afternoon Sun' };
  }
  return { phase: 'noon', phaseLabel: 'Midday Sky' };
}

export const SUN_DEMO_PRESETS: Record<
  'dawn' | 'noon' | 'golden' | 'dusk' | 'night',
  { elevation: number; azimuth: number; rising: boolean }
> = {
  dawn: { elevation: 4, azimuth: 95, rising: true },
  noon: { elevation: 38, azimuth: 175, rising: true },
  golden: { elevation: 5, azimuth: 262, rising: false },
  dusk: { elevation: -6, azimuth: 282, rising: false },
  night: { elevation: -24, azimuth: 345, rising: false },
};

export function createInitialSun(config: DashboardConfig): SunState {
  const preset = SUN_DEMO_PRESETS.noon;
  const { phase, phaseLabel } = computeSunPhase(preset.elevation, preset.rising);
  return {
    elevation: preset.elevation,
    azimuth: preset.azimuth,
    rising: preset.rising,
    aboveHorizon: preset.elevation > 0,
    phase,
    phaseLabel,
    entityId: config.sun?.entity_id || 'sun.sun',
  };
}

export const SCENARIO_BASE: Record<DemoScenario, Omit<EnergyState, 'houseImageUrl'>> = {
  sunny: {
    solarW: 5420,
    batteryChargingW: 2150,
    batteryDischargingW: 0,
    batteryW: 2150,
    batterySoc: 78,
    batteryTempC: 26.4,
    gridImportW: 0,
    gridExportW: 1120,
    gridW: -1120,
    homeW: 2150,
    solarTodayKwh: 26.8,
    homeTodayKwh: 14.2,
    gridImportTodayKwh: 2.4,
    gridExportTodayKwh: 9.6,
    forecastTodayKwh: 4.2,
    forecastTomorrowKwh: 5.1,
    co2Intensity: 125,
    batterySoh: 100,
    batteryCycles: 38,
    backupReservePct: 40,
  },
  evening: {
    solarW: 420,
    batteryChargingW: 0,
    batteryDischargingW: 1860,
    batteryW: -1860,
    batterySoc: 62,
    batteryTempC: 28.1,
    gridImportW: 940,
    gridExportW: 0,
    gridW: 940,
    homeW: 3220,
    solarTodayKwh: 31.4,
    homeTodayKwh: 21.7,
    gridImportTodayKwh: 5.1,
    gridExportTodayKwh: 11.8,
  },
  battery: {
    solarW: 0,
    batteryChargingW: 0,
    batteryDischargingW: 1480,
    batteryW: -1480,
    batterySoc: 68,
    batteryTempC: 27.2,
    gridImportW: 0,
    gridExportW: 0,
    gridW: 0,
    homeW: 1480,
    solarTodayKwh: 29.1,
    homeTodayKwh: 19.3,
    gridImportTodayKwh: 2.4,
    gridExportTodayKwh: 10.9,
  },
  night: {
    solarW: 0,
    batteryChargingW: 1650,
    batteryDischargingW: 0,
    batteryW: 1650,
    batterySoc: 41,
    batteryTempC: 24.8,
    gridImportW: 5180,
    gridExportW: 0,
    gridW: 5180,
    homeW: 3530,
    solarTodayKwh: 0.0,
    homeTodayKwh: 8.6,
    gridImportTodayKwh: 12.4,
    gridExportTodayKwh: 0.0,
  },
};

function jitter(val: number, amount: number): number {
  return Math.round(val + (Math.random() - 0.5) * 2 * amount);
}

export function stepDemoEnergy(prev: EnergyState, scenario: DemoScenario): EnergyState {
  const base = SCENARIO_BASE[scenario];

  const solarW =
    scenario === 'night' || scenario === 'battery'
      ? 0
      : Math.max(0, jitter(base.solarW, scenario === 'sunny' ? 140 : 45));
  const homeW = Math.max(350, jitter(base.homeW, scenario === 'battery' ? 75 : 130));

  let batteryW: number;
  if (scenario === 'sunny') {
    const surplus = solarW - homeW;
    batteryW = Math.max(600, Math.min(3500, jitter(surplus * 0.65, 90)));
  } else if (scenario === 'evening') {
    batteryW = -Math.max(400, Math.min(2800, jitter(Math.abs(base.batteryW), 80)));
  } else if (scenario === 'battery') {
    batteryW = -homeW;
  } else {
    batteryW = Math.max(500, Math.min(3000, jitter(base.batteryW, 70)));
  }

  const batteryChargingW = batteryW > 0 ? batteryW : 0;
  const batteryDischargingW = batteryW < 0 ? Math.abs(batteryW) : 0;

  const gridW = homeW + batteryW - solarW;
  const gridImportW = gridW > 0 ? gridW : 0;
  const gridExportW = gridW < 0 ? Math.abs(gridW) : 0;

  const deltaSoc = batteryW > 0 ? 0.03 : -0.025;
  const batterySoc = Math.max(12, Math.min(99, Number((prev.batterySoc + deltaSoc).toFixed(1))));
  const batteryTempC = Number((base.batteryTempC + (Math.random() - 0.5) * 0.3).toFixed(1));

  return {
    ...prev,
    solarW,
    batteryChargingW,
    batteryDischargingW,
    batteryW,
    batterySoc,
    batteryTempC,
    gridImportW,
    gridExportW,
    gridW,
    homeW,
    solarTodayKwh: (prev.solarTodayKwh ?? 0) + (solarW / 1000) * (2 / 3600),
    homeTodayKwh: (prev.homeTodayKwh ?? 0) + (homeW / 1000) * (2 / 3600),
    gridImportTodayKwh: (prev.gridImportTodayKwh ?? 0) + (gridImportW / 1000) * (2 / 3600),
    gridExportTodayKwh: (prev.gridExportTodayKwh ?? 0) + (gridExportW / 1000) * (2 / 3600),
  };
}

export function stepDemoHeating(prev: HeatingState): HeatingState {
  if (prev.mode === 'off') {
    return { ...prev, powerW: 18 };
  }
  const basePower = prev.dhwBoost ? 2450 : prev.mode === 'heating' ? 1180 : prev.mode === 'cooling' ? 920 : 640;
  const powerW = Math.max(180, jitter(basePower, 45));
  const supplyBase = prev.mode === 'cooling' ? 14.5 : prev.dhwBoost ? 46.0 : prev.mode === 'eco' ? 30.5 : 34.2;
  const supplyTempC = Number((supplyBase + (Math.random() - 0.5) * 0.4).toFixed(1));
  const copBase = prev.mode === 'cooling' ? 4.4 : prev.mode === 'eco' ? 4.6 : prev.dhwBoost ? 3.2 : 4.1;
  const cop = Number((copBase + (Math.random() - 0.5) * 0.1).toFixed(1));
  return { ...prev, powerW, supplyTempC, cop };
}

export function stepDemoAppliances(prev: ApplianceState[]): ApplianceState[] {
  return prev.map((a) => {
    if (a.status !== 'running') return a;
    const powerW = Math.max(120, jitter(a.icon === 'dryer' ? 680 : 410, 35));
    return { ...a, powerW };
  });
}

export function stepDemoTesla(prev: TeslaState): TeslaState {
  if (prev.chargingState !== 'Charging') return prev;
  const chargingPowerKw = Number((7.2 + Math.random() * 0.4).toFixed(1));
  const energyAddedKwh = Number((prev.energyAddedKwh + 0.01).toFixed(2));
  return {
    ...prev,
    chargingPowerKw,
    energyAddedKwh,
  };
}
