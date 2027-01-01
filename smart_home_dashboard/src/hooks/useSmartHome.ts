import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlarmMode,
  ApplianceState,
  ApplianceStatus,
  ConnectionMode,
  DashboardConfig,
  DemoScenario,
  EnergyState,
  HeatingState,
  HeatPumpMode,
  LightState,
  MoonPhaseId,
  MoonState,
  PersonState,
  SecurityState,
  SunState,
  SwitchState,
  TeslaChargingState,
  TeslaState,
  WaterState,
  WeatherCondition,
  WeatherState,
} from '../types';
import {
  MOON_PHASE_META,
  SCENARIO_BASE,
  SUN_DEMO_PRESETS,
  WEATHER_META,
  computeSunPhase,
  createInitialAppliances,
  createInitialHeating,
  createInitialLights,
  createInitialMoon,
  createInitialPerson,
  createInitialSecurity,
  createInitialSun,
  createInitialSwitches,
  createInitialTesla,
  createInitialWater,
  createInitialWeather,
  stepDemoAppliances,
  stepDemoEnergy,
  stepDemoHeating,
  stepDemoTesla,
} from '../services/demoSimulator';

interface HAEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

const FALLBACK_CONFIG: DashboardConfig = {
  demo_mode: false,
  title: 'Smart Home',
  lights: [
    { id: 'kitchen_hob', name: 'Kitchen Hob', entity_id: 'light.kitchen_job_light', type: 'ct', icon: 'hob' },
    { id: 'kitchen_sink', name: 'Kitchen Sink', entity_id: 'light.kitchen_sink_light', type: 'ct', icon: 'sink' },
    { id: 'kitchen_led_strip', name: 'Kitchen LED Strip', entity_id: 'light.kitchen_led_kitchen_leds', type: 'rgb', icon: 'strip' },
    {
      id: 'living_room_night',
      name: 'Living Room Night',
      entity_id: 'light.living_room_living_room',
      type: 'warm',
      icon: 'night',
      sub_lights: [
        { id: 'living_room_night_1', name: 'Night Light 1', entity_id: 'light.living_room_living_room_night_1' },
        { id: 'living_room_night_2', name: 'Night Light 2', entity_id: 'light.living_room_living_room_night_2' },
      ],
    },
    {
      id: 'bedroom',
      name: 'Bedroom',
      entity_id: 'light.bedroom_bedroom',
      type: 'warm',
      icon: 'ceiling',
      sub_lights: [
        { id: 'bedroom_1', name: 'Bedroom 1', entity_id: 'light.bedroom_bedroom_1' },
        { id: 'bedroom_2', name: 'Bedroom 2', entity_id: 'light.bedroom_bedroom_2' },
      ],
    },
  ],
  switches: [
    { id: 'lava_lamp', name: 'Lava Lamp', entity_id: 'switch.amelia_s_room_lava_lamp', icon: 'lava' },
    { id: 'bathroom_fan', name: 'Bathroom Fan', entity_id: 'switch.tasmota', icon: 'fan' },
    { id: 'aroma', name: 'Aroma', entity_id: 'switch.living_room_aroma', icon: 'aroma' },
    {
      id: 'charger',
      name: 'Charger',
      entity_id: 'switch.tasmota_2',
      icon: 'charger',
      battery_level_entity: 'sensor.ipad_battery_level',
      battery_state_entity: 'sensor.ipad_battery_state',
    },
    { id: 'tv', name: 'TV', entity_id: 'switch.living_room_tv_plug', icon: 'tv' },
  ],
  energy: {
    house_image_url: 'https://i.wpimg.pl/c/2048x1280/wpcdn.pl/extradom/designs/73600/614468/784f6854a594370fc851eccdbda886f92331187c28d90cd688e902baf6e42d0f.jpg',
    pv_power: 'sensor.pv_power',
    house_usage: 'sensor.house_usage',
    battery_soc: 'sensor.ecoflow_battery',
    battery_charging: 'sensor.ecoflow_charging',
    battery_discharging: 'sensor.ef_discharge',
    battery_temp: 'sensor.ef_temp',
    grid_import: 'sensor.grid_import',
    grid_export: 'sensor.grid_export',
    solar_today: '',
    home_today: '',
    grid_import_today: '',
    grid_export_today: '',
    forecast_today: 'sensor.energy_production_today',
    forecast_tomorrow: 'sensor.energy_production_tomorrow',
    co2_intensity: 'sensor.electricity_maps_co2_intensity',
    battery_soh: 'sensor.home_ecoflow_stream_ac_5000_0325_battery_soh',
    battery_cycles: 'sensor.home_ecoflow_stream_ac_5000_0325_battery_cycles',
    backup_reserve: 'sensor.home_ecoflow_stream_ac_5000_0325_backup_reserve',
  },
  tesla: {
    name: 'Model Y',
    subtitle: '2026 Standard • Stealth Gray',
    image_url: './assets/tesla-model-y.jpg',
    battery_soc: 'sensor.tesla_esp32_battery',
    range: 'sensor.tesla_esp32_range',
    charging_state: 'sensor.tesla_esp32_charging',
    charger_connected: 'binary_sensor.tesla_esp32_charger',
    charging_power: 'sensor.tesla_esp32_charger_power',
    energy_added: 'sensor.tesla_esp32_energy_added',
    parking_brake: 'binary_sensor.tesla_esp32_parking_brake',
    time_to_full: 'sensor.tesla_esp32_time_to_full',
    charging_rate: 'sensor.tesla_esp32_charging_rate',
    tpms_front_left: 'sensor.tesla_esp32_tpms_front_left',
    tpms_front_right: 'sensor.tesla_esp32_tpms_front_right',
    tpms_rear_left: 'sensor.tesla_esp32_tpms_rear_left',
    tpms_rear_right: 'sensor.tesla_esp32_tpms_rear_right',
    charge_limit: '',
    inside_temp: '',
    target_temp: '',
    climate_entity: '',
    lock_entity: '',
    sentry_entity: '',
    frunk_entity: '',
    trunk_entity: '',
  },
  security: {
    alarm_entity: '',
    garage_entity: 'cover.drzwi_garazowe',
    cameras: [
      { id: 'front', name: 'Front', entity_id: 'camera.front', preview_url: './assets/cam-driveway.jpg' },
      { id: 'garden', name: 'Garden', entity_id: 'camera.foscam_garden', preview_url: './assets/cam-backyard.jpg' },
    ],
    sensors: [
      { id: 'main_door', name: 'Main Door', entity_id: 'binary_sensor.kitchen_led_main_door_sensor', kind: 'door' },
      { id: 'water_leak', name: 'Water Leak', entity_id: 'binary_sensor.watermeter_water_leak', kind: 'leak' },
      { id: 'entry_motion', name: 'Entry Motion', entity_id: 'binary_sensor.kitchen_led_entry_motion_sensor', kind: 'motion' },
      { id: 'kitchen_motion', name: 'Kitchen Motion', entity_id: 'binary_sensor.kitchen_led_motion_sensor_kitchen', kind: 'motion' },
      { id: 'living_motion_1', name: 'Living Room 1', entity_id: 'binary_sensor.kitchen_led_living_room_motion_sensor_1', kind: 'motion' },
      { id: 'living_motion_2', name: 'Living Room 2', entity_id: 'binary_sensor.kitchen_led_living_room_motion_sensor_2', kind: 'motion' },
    ],
  },
  heating: {
    name: 'Heat Pump',
    climate_entity: 'climate.altherma_room_temperature',
    indoor_temp: 'sensor.altherma_climatecontrol_room_temperature',
    outdoor_temp: 'sensor.altherma_climatecontrol_outdoor_temperature',
    supply_temp: 'sensor.altherma_climatecontrol_leaving_water_temperature',
    return_temp: '',
    dhw_temp: 'sensor.altherma_domestichotwatertank_tank_temperature',
    dhw_target_entity: 'water_heater.altherma',
    power_entity: '',
    cop_entity: '',
    daily_energy_entity: 'sensor.altherma_climatecontrol_heating_daily_electrical_consumption',
    dhw_daily_energy_entity: 'sensor.altherma_domestichotwatertank_heating_daily_electrical_consumption',
    rooms: [
      { id: 'amelia', name: 'Amelia', temp_entity: 'sensor.bthome_sensor_8737_temperature', humidity_entity: 'sensor.bthome_sensor_8737_humidity' },
      { id: 'guest', name: 'Guest', temp_entity: 'sensor.bthome_sensor_475c_temperature', humidity_entity: 'sensor.bthome_sensor_475c_humidity' },
      { id: 'room_1', name: 'Room 1', temp_entity: 'sensor.bthome_sensor_1dce_temperature', humidity_entity: 'sensor.bthome_sensor_1dce_humidity' },
      { id: 'room_2', name: 'Room 2', temp_entity: 'sensor.bthome_sensor_b364_temperature', humidity_entity: 'sensor.bthome_sensor_b364_humidity' },
    ],
  },
  appliances: [
    {
      id: 'washer',
      name: 'Washing Machine',
      icon: 'washer',
      state_entity: '',
      progress_entity: '',
      remaining_entity: '',
      power_entity: 'sensor.pralka_energy_power',
      program_entity: '',
      today_energy_entity: 'sensor.pralka_energy_today',
    },
    {
      id: 'dryer',
      name: 'Dryer',
      icon: 'dryer',
      state_entity: '',
      progress_entity: '',
      remaining_entity: '',
      power_entity: 'sensor.tasmota_energy_power',
      program_entity: '',
      today_energy_entity: 'sensor.tasmota_energy_today',
    },
  ],
  water: {
    today_m3_entity: 'sensor.watermeter_water_today',
    leak_entity: 'binary_sensor.watermeter_water_leak',
    flow_entity: 'sensor.watermeter_water_flow_l_min',
    month_m3_entity: 'sensor.watermeter_water_this_month',
  },
  person: {
    name: 'MrJelly',
    person_entity: 'person.mrjelly',
    battery_level_entity: 'sensor.bart_hajnass_iphone_battery_level',
    battery_state_entity: 'sensor.bart_hajnass_iphone_battery_state',
  },
  moon: {
    phase_entity: 'sensor.moon_phase',
  },
  weather: {
    entity_id: 'weather.forecast_home',
  },
  sun: {
    entity_id: 'sun.sun',
    elevation_entity: 'sensor.kitchen_led_sun_elevation',
  },
  kiosk: {
    popup_idle_seconds: 45,
    night_dim_enabled: true,
    night_start_hour: 22,
    night_end_hour: 6,
    night_dim_opacity: 0.45,
    motion_sleep_enabled: true,
    motion_sleep_seconds: 120,
    motion_entities: [
      'binary_sensor.ipad_camera_motion',
      'binary_sensor.kitchen_led_entry_motion_sensor',
      'binary_sensor.kitchen_led_motion_sensor_kitchen',
      'binary_sensor.kitchen_led_living_room_motion_sensor_1',
      'binary_sensor.kitchen_led_living_room_motion_sensor_2',
    ],
  },
};

function numFromEntity(map: Map<string, HAEntity>, entityId: string, fallback: number): number {
  if (!entityId) return fallback;
  const e = map.get(entityId);
  if (!e || e.state === 'unavailable' || e.state === 'unknown') return fallback;
  const n = parseFloat(e.state);
  return Number.isFinite(n) ? n : fallback;
}

function optionalNumFromEntity(map: Map<string, HAEntity>, entityId?: string): number | null {
  if (!entityId) return null;
  const e = map.get(entityId);
  if (!e || e.state === 'unavailable' || e.state === 'unknown') return null;
  const n = parseFloat(e.state);
  return Number.isFinite(n) ? n : null;
}

function parseBatteryState(rawState: string): { batteryState: string; isCharging: boolean } {
  const trimmed = rawState.trim();
  const notCharging = /not[\s_-]*charging|discharging|unplugged/i.test(trimmed);
  const isCharging = /charging/i.test(trimmed) && !notCharging;
  if (isCharging) return { batteryState: 'Charging', isCharging: true };
  if (/full/i.test(trimmed)) return { batteryState: 'Full', isCharging: false };
  if (notCharging) return { batteryState: 'Not Charging', isCharging: false };
  return {
    batteryState: trimmed.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    isCharging: false,
  };
}

function getWsUrl(): string {
  const url = new URL('./api/ws', window.location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.toString();
}

function shallowEqualObject<T extends object>(a: T, b: T): boolean {
  if (Object.is(a, b)) return true;
  const keysA = Object.keys(a) as Array<keyof T>;
  const keysB = Object.keys(b) as Array<keyof T>;
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.is(a[key], b[key])) return false;
  }
  return true;
}

function shallowEqualArrayOfObjects<T extends object>(a: T[], b: T[]): boolean {
  if (Object.is(a, b)) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (!shallowEqualObject(a[i], b[i])) return false;
  }
  return true;
}

function collectWatchedEntities(cfg: DashboardConfig): Set<string> {
  const set = new Set<string>();
  const add = (id?: string | null) => {
    if (typeof id === 'string' && id.trim()) set.add(id.trim());
  };

  for (const l of cfg.lights || []) {
    add(l.entity_id);
    for (const sub of l.sub_lights || []) add(sub.entity_id);
  }
  for (const s of cfg.switches || []) add(s.entity_id);

  if (cfg.energy) {
    add(cfg.energy.pv_power);
    add(cfg.energy.house_usage);
    add(cfg.energy.battery_soc);
    add(cfg.energy.battery_charging);
    add(cfg.energy.battery_discharging);
    add(cfg.energy.battery_temp);
    add(cfg.energy.grid_import);
    add(cfg.energy.grid_export);
    add(cfg.energy.solar_today);
    add(cfg.energy.home_today);
    add(cfg.energy.grid_import_today);
    add(cfg.energy.grid_export_today);
    add(cfg.energy.forecast_today);
    add(cfg.energy.forecast_tomorrow);
    add(cfg.energy.co2_intensity);
    add(cfg.energy.battery_soh);
    add(cfg.energy.battery_cycles);
    add(cfg.energy.backup_reserve);
  }

  if (cfg.tesla) {
    add(cfg.tesla.battery_soc);
    add(cfg.tesla.range);
    add(cfg.tesla.charging_state);
    add(cfg.tesla.charger_connected);
    add(cfg.tesla.charging_power);
    add(cfg.tesla.energy_added);
    add(cfg.tesla.parking_brake);
    add(cfg.tesla.time_to_full);
    add(cfg.tesla.charging_rate);
    add(cfg.tesla.tpms_front_left);
    add(cfg.tesla.tpms_front_right);
    add(cfg.tesla.tpms_rear_left);
    add(cfg.tesla.tpms_rear_right);
    add(cfg.tesla.charge_limit);
    add(cfg.tesla.inside_temp);
    add(cfg.tesla.target_temp);
    add(cfg.tesla.climate_entity);
    add(cfg.tesla.lock_entity);
    add(cfg.tesla.sentry_entity);
    add(cfg.tesla.frunk_entity);
    add(cfg.tesla.trunk_entity);
  }

  if (cfg.security) {
    add(cfg.security.alarm_entity);
    add(cfg.security.garage_entity);
    for (const c of cfg.security.cameras || []) add(c.entity_id);
    for (const s of cfg.security.sensors || []) add(s.entity_id);
  }

  if (cfg.heating) {
    add(cfg.heating.climate_entity);
    add(cfg.heating.indoor_temp);
    add(cfg.heating.outdoor_temp);
    add(cfg.heating.supply_temp);
    add(cfg.heating.return_temp);
    add(cfg.heating.dhw_temp);
    add(cfg.heating.dhw_target_entity);
    add(cfg.heating.power_entity);
    add(cfg.heating.cop_entity);
    add(cfg.heating.daily_energy_entity);
    add(cfg.heating.dhw_daily_energy_entity);
    for (const r of cfg.heating.rooms || []) {
      add(r.temp_entity);
      add(r.humidity_entity);
    }
  }

  for (const a of cfg.appliances || []) {
    add(a.state_entity);
    add(a.progress_entity);
    add(a.remaining_entity);
    add(a.power_entity);
    add(a.program_entity);
    add(a.today_energy_entity);
  }

  if (cfg.water) {
    add(cfg.water.today_m3_entity);
    add(cfg.water.leak_entity);
    add(cfg.water.flow_entity);
    add(cfg.water.month_m3_entity);
  }

  if (cfg.person) {
    add(cfg.person.person_entity);
    add(cfg.person.battery_level_entity);
    add(cfg.person.battery_state_entity);
  }

  if (cfg.moon) {
    add(cfg.moon.phase_entity);
  }

  if (cfg.weather) {
    add(cfg.weather.entity_id);
  }

  add(cfg.sun?.entity_id || 'sun.sun');
  add(cfg.sun?.elevation_entity);

  if (cfg.kiosk?.motion_entities) {
    for (const m of cfg.kiosk.motion_entities) add(m);
  }

  return set;
}

export function useSmartHome() {
  const [config, setConfig] = useState<DashboardConfig>(FALLBACK_CONFIG);
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>('demo');
  const [demoMode, setDemoMode] = useState<boolean>(true);
  const [haConnected, setHaConnected] = useState<boolean>(false);
  const [demoScenario, setDemoScenarioState] = useState<DemoScenario>('sunny');

  const [lights, setLights] = useState<LightState[]>(() => createInitialLights(FALLBACK_CONFIG));
  const [switches, setSwitches] = useState<SwitchState[]>(() => createInitialSwitches(FALLBACK_CONFIG));
  const [energy, setEnergy] = useState<EnergyState>(() => ({
    houseImageUrl: FALLBACK_CONFIG.energy.house_image_url,
    ...SCENARIO_BASE.sunny,
  }));
  const [tesla, setTesla] = useState<TeslaState>(() => createInitialTesla(FALLBACK_CONFIG));
  const [security, setSecurity] = useState<SecurityState>(() => createInitialSecurity(FALLBACK_CONFIG));
  const [heating, setHeating] = useState<HeatingState>(() => createInitialHeating(FALLBACK_CONFIG));
  const [appliances, setAppliances] = useState<ApplianceState[]>(() => createInitialAppliances(FALLBACK_CONFIG));
  const [water, setWater] = useState<WaterState>(() => createInitialWater(FALLBACK_CONFIG));
  const [person, setPerson] = useState<PersonState>(() => createInitialPerson(FALLBACK_CONFIG));
  const [moon, setMoon] = useState<MoonState>(() => createInitialMoon(FALLBACK_CONFIG));
  const [weather, setWeather] = useState<WeatherState>(() => createInitialWeather(FALLBACK_CONFIG));
  const [sun, setSun] = useState<SunState>(() => createInitialSun(FALLBACK_CONFIG));
  const [sunPreviewOverride, setSunPreviewOverride] = useState<'auto' | 'dawn' | 'noon' | 'golden' | 'dusk' | 'night'>('auto');
  const [lastMotionAt, setLastMotionAt] = useState<number>(() => Date.now());
  const [anyMotionActive, setAnyMotionActive] = useState<boolean>(false);

  const wsRef = useRef<WebSocket | null>(null);
  const msgIdRef = useRef<number>(1);
  const entityMapRef = useRef<Map<string, HAEntity>>(new Map());
  const garageTimerRef = useRef<number | null>(null);
  const configRef = useRef<DashboardConfig>(FALLBACK_CONFIG);
  const watchedEntitiesRef = useRef<Set<string>>(collectWatchedEntities(FALLBACK_CONFIG));
  configRef.current = config;
  watchedEntitiesRef.current = collectWatchedEntities(config);

  // Load config from backend
  useEffect(() => {
    let active = true;
    fetch('./api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !data.config) return;
        const loaded: DashboardConfig = data.config;
        const mode: ConnectionMode = data.connectionMode || 'demo';
        setConfig(loaded);
        setConnectionMode(mode);
        setLights(createInitialLights(loaded));
        setSwitches(createInitialSwitches(loaded));
        setTesla(createInitialTesla(loaded));
        const loadedHouseUrl = loaded.energy?.house_image_url;
        setEnergy((prev) => ({
          ...prev,
          houseImageUrl:
            !loadedHouseUrl || loadedHouseUrl === './assets/modern-house-758g1.jpg'
              ? FALLBACK_CONFIG.energy.house_image_url
              : loadedHouseUrl,
        }));
        if (loaded.security) setSecurity(createInitialSecurity(loaded));
        if (loaded.heating) setHeating(createInitialHeating(loaded));
        if (loaded.appliances) setAppliances(createInitialAppliances(loaded));
        if (loaded.water) setWater(createInitialWater(loaded));
        if (loaded.person) setPerson(createInitialPerson(loaded));
        setMoon(createInitialMoon(loaded));
        setWeather(createInitialWeather(loaded));
        setDemoMode(mode === 'demo' ? true : Boolean(loaded.demo_mode));
      })
      .catch(() => {
        // Stay in fallback demo mode
      });
    return () => {
      active = false;
    };
  }, []);

  const applyEntityMapToState = useCallback(() => {
    const map = entityMapRef.current;
    const cfg = configRef.current;

    setLights((prev) => {
      let changed = false;
      const next = prev.map((l) => {
        const e = l.entity_id ? map.get(l.entity_id) : undefined;
        let subChanged = false;
        const nextSubLights = l.subLights?.map((sub) => {
          const se = sub.entity_id ? map.get(sub.entity_id) : undefined;
          const subIsOn = se ? se.state === 'on' : false;
          if (sub.isOn === subIsOn) return sub;
          subChanged = true;
          return { ...sub, isOn: subIsOn };
        });
        const subLights = subChanged ? nextSubLights : l.subLights;

        if (!e) {
          const anySubOn = subLights?.some((s) => s.isOn) ?? false;
          if (l.isOn === anySubOn && !subChanged) return l;
          changed = true;
          return { ...l, isOn: anySubOn, subLights };
        }
        const isOn = e.state === 'on';
        const bri = typeof e.attributes.brightness === 'number' ? Math.round((e.attributes.brightness / 255) * 100) : l.brightness;
        const nextBri = isOn ? Math.max(1, bri) : bri;
        const nextRgb =
          Array.isArray(e.attributes.rgb_color) && e.attributes.rgb_color.length === 3
            ? ([Number(e.attributes.rgb_color[0]), Number(e.attributes.rgb_color[1]), Number(e.attributes.rgb_color[2])] as [number, number, number])
            : l.rgb;
        const rgbSame = l.rgb[0] === nextRgb[0] && l.rgb[1] === nextRgb[1] && l.rgb[2] === nextRgb[2];
        const rgb = rgbSame ? l.rgb : nextRgb;
        const colorTempKelvin = typeof e.attributes.color_temp_kelvin === 'number' ? e.attributes.color_temp_kelvin : l.colorTempKelvin;
        if (l.isOn === isOn && l.brightness === nextBri && rgbSame && l.colorTempKelvin === colorTempKelvin && !subChanged) {
          return l;
        }
        changed = true;
        return { ...l, isOn, brightness: nextBri, rgb, colorTempKelvin, subLights };
      });
      return changed ? next : prev;
    });

    setSwitches((prev) => {
      let changed = false;
      const next = prev.map((s) => {
        const e = s.entity_id ? map.get(s.entity_id) : undefined;
        let isOn = false;
        if (e) {
          const domain = s.entity_id.split('.')[0] || 'switch';
          isOn =
            domain === 'media_player'
              ? e.state !== 'off' && e.state !== 'standby' && e.state !== 'unavailable' && e.state !== 'unknown'
              : e.state === 'on';
        }

        const batteryLevelEntity =
          s.batteryLevelEntity ?? (s.id === 'charger' ? 'sensor.ipad_battery_level' : undefined);
        const batteryStateEntity =
          s.batteryStateEntity ?? (s.id === 'charger' ? 'sensor.ipad_battery_state' : undefined);

        if (!batteryLevelEntity && !batteryStateEntity) {
          if (s.isOn === isOn) return s;
          changed = true;
          return { ...s, isOn };
        }

        const rawLevel = optionalNumFromEntity(map, batteryLevelEntity);
        const batteryLevel = rawLevel !== null ? Math.max(0, Math.min(100, Math.round(rawLevel))) : null;

        const stateEntity = batteryStateEntity ? map.get(batteryStateEntity) : undefined;
        let batteryState: string | null = null;
        let isCharging = false;
        if (stateEntity && stateEntity.state && stateEntity.state !== 'unavailable' && stateEntity.state !== 'unknown') {
          const parsed = parseBatteryState(stateEntity.state);
          batteryState = parsed.batteryState;
          isCharging = parsed.isCharging;
        }

        if (
          s.isOn === isOn &&
          s.batteryLevelEntity === batteryLevelEntity &&
          s.batteryStateEntity === batteryStateEntity &&
          s.batteryLevel === batteryLevel &&
          s.batteryState === batteryState &&
          s.isCharging === isCharging
        ) {
          return s;
        }

        changed = true;
        return {
          ...s,
          isOn,
          batteryLevelEntity,
          batteryStateEntity,
          batteryLevel,
          batteryState,
          isCharging,
        };
      });
      return changed ? next : prev;
    });

    setEnergy((prev) => {
      const solarW = Math.max(0, numFromEntity(map, cfg.energy.pv_power, 0));
      const homeW = Math.max(0, numFromEntity(map, cfg.energy.house_usage, 0));
      const batterySoc = numFromEntity(map, cfg.energy.battery_soc, 0);
      const batteryChargingW = Math.max(0, numFromEntity(map, cfg.energy.battery_charging, 0));
      const batteryDischargingW = Math.max(0, numFromEntity(map, cfg.energy.battery_discharging, 0));
      const batteryTempC = numFromEntity(map, cfg.energy.battery_temp, 0);
      const gridImportW = Math.max(0, numFromEntity(map, cfg.energy.grid_import, 0));
      const gridExportW = Math.max(0, numFromEntity(map, cfg.energy.grid_export, 0));

      const next: EnergyState = {
        ...prev,
        solarW,
        homeW,
        batterySoc,
        batteryChargingW,
        batteryDischargingW,
        batteryW: batteryChargingW - batteryDischargingW,
        batteryTempC,
        gridImportW,
        gridExportW,
        gridW: gridImportW - gridExportW,
        solarTodayKwh: optionalNumFromEntity(map, cfg.energy.solar_today),
        homeTodayKwh: optionalNumFromEntity(map, cfg.energy.home_today),
        gridImportTodayKwh: optionalNumFromEntity(map, cfg.energy.grid_import_today),
        gridExportTodayKwh: optionalNumFromEntity(map, cfg.energy.grid_export_today),
        forecastTodayKwh: optionalNumFromEntity(map, cfg.energy.forecast_today),
        forecastTomorrowKwh: optionalNumFromEntity(map, cfg.energy.forecast_tomorrow),
        co2Intensity: optionalNumFromEntity(map, cfg.energy.co2_intensity),
        batterySoh: optionalNumFromEntity(map, cfg.energy.battery_soh),
        batteryCycles: optionalNumFromEntity(map, cfg.energy.battery_cycles),
        backupReservePct: optionalNumFromEntity(map, cfg.energy.backup_reserve),
      };
      return shallowEqualObject(prev, next) ? prev : next;
    });

    setTesla((prev) => {
      const normalizeTpmsBar = (raw: number): number => {
        if (!Number.isFinite(raw) || raw < 0) return 0;
        const bar = raw > 12 ? raw / 14.5038 : raw;
        return Number(bar.toFixed(1));
      };

      const rawPower = numFromEntity(map, cfg.tesla.charging_power, 0);
      const chargingPowerKw = Math.max(0, rawPower > 100 ? rawPower / 1000 : rawPower);

      const chargerEntity = cfg.tesla.charger_connected ? map.get(cfg.tesla.charger_connected) : undefined;
      const chargerConnected =
        chargerEntity && chargerEntity.state !== 'unavailable' && chargerEntity.state !== 'unknown'
          ? chargerEntity.state === 'on' ||
            chargerEntity.state === 'true' ||
            chargerEntity.state === 'connected' ||
            chargerEntity.state === 'plugged_in'
          : false;

      const chargeStateRaw = cfg.tesla.charging_state ? map.get(cfg.tesla.charging_state)?.state?.trim() : undefined;
      let chargingState: TeslaChargingState = 'Disconnected';
      if (chargeStateRaw && chargeStateRaw !== 'unavailable' && chargeStateRaw !== 'unknown') {
        if (/charging|^on$|^true$|starting/i.test(chargeStateRaw)) chargingState = 'Charging';
        else if (/complete|full/i.test(chargeStateRaw)) chargingState = 'Complete';
        else if (/disconnected|unplugged/i.test(chargeStateRaw)) chargingState = 'Disconnected';
        else if (/stopped|^off$|^false$|no_?power/i.test(chargeStateRaw)) chargingState = 'Stopped';
        else if (chargingPowerKw >= 0.3) chargingState = 'Charging';
      } else if (cfg.tesla.charging_power && map.has(cfg.tesla.charging_power)) {
        chargingState = chargingPowerKw >= 0.3 ? 'Charging' : chargerConnected ? 'Stopped' : 'Disconnected';
      }
      if (
        chargerEntity &&
        chargerEntity.state !== 'unavailable' &&
        chargerEntity.state !== 'unknown' &&
        !chargerConnected &&
        chargingPowerKw < 0.2
      ) {
        chargingState = 'Disconnected';
      }

      const rawBattery = numFromEntity(map, cfg.tesla.battery_soc, 0);
      const batterySoc = Math.max(0, Math.min(100, rawBattery));
      const energyAddedKwh = Math.max(0, numFromEntity(map, cfg.tesla.energy_added, 0));
      const brakeEntity = cfg.tesla.parking_brake ? map.get(cfg.tesla.parking_brake) : undefined;
      const parkingBrakeOn =
        brakeEntity && brakeEntity.state !== 'unavailable' && brakeEntity.state !== 'unknown'
          ? brakeEntity.state === 'on' || brakeEntity.state === 'true' || brakeEntity.state === 'engaged'
          : false;

      const nextTpms = {
        fl: normalizeTpmsBar(numFromEntity(map, cfg.tesla.tpms_front_left, 0)),
        fr: normalizeTpmsBar(numFromEntity(map, cfg.tesla.tpms_front_right, 0)),
        rl: normalizeTpmsBar(numFromEntity(map, cfg.tesla.tpms_rear_left, 0)),
        rr: normalizeTpmsBar(numFromEntity(map, cfg.tesla.tpms_rear_right, 0)),
      };
      const tpms = shallowEqualObject(prev.tpms, nextTpms) ? prev.tpms : nextTpms;

      const climateEntity = cfg.tesla.climate_entity ? map.get(cfg.tesla.climate_entity) : undefined;
      const lockEntity = cfg.tesla.lock_entity ? map.get(cfg.tesla.lock_entity) : undefined;
      const sentryEntity = cfg.tesla.sentry_entity ? map.get(cfg.tesla.sentry_entity) : undefined;
      const frunkEntity = cfg.tesla.frunk_entity ? map.get(cfg.tesla.frunk_entity) : undefined;
      const trunkEntity = cfg.tesla.trunk_entity ? map.get(cfg.tesla.trunk_entity) : undefined;
      const next: TeslaState = {
        ...prev,
        batterySoc,
        rangeKm: optionalNumFromEntity(map, cfg.tesla.range),
        chargerConnected,
        chargingPowerKw: Number(chargingPowerKw.toFixed(1)),
        energyAddedKwh: Number(energyAddedKwh.toFixed(2)),
        parkingBrakeOn,
        timeToFullHours: optionalNumFromEntity(map, cfg.tesla.time_to_full),
        chargingRateKmh: optionalNumFromEntity(map, cfg.tesla.charging_rate),
        tpms,
        chargeLimit: optionalNumFromEntity(map, cfg.tesla.charge_limit),
        insideTempC: numFromEntity(map, cfg.tesla.inside_temp, 0),
        targetTempC: numFromEntity(map, cfg.tesla.target_temp, 0),
        chargingState,
        climateOn: climateEntity ? climateEntity.state !== 'off' : false,
        locked: lockEntity ? lockEntity.state === 'locked' : false,
        sentryOn: sentryEntity ? sentryEntity.state === 'on' : false,
        frunkOpen: frunkEntity ? frunkEntity.state === 'open' : false,
        trunkOpen: trunkEntity ? trunkEntity.state === 'open' : false,
      };
      return shallowEqualObject(prev, next) ? prev : next;
    });

    setSecurity((prev) => {
      const alarmEntity = cfg.security.alarm_entity ? map.get(cfg.security.alarm_entity) : undefined;
      const alarmRaw = alarmEntity?.state;
      let alarmMode: AlarmMode | null = null;
      let hasAlarmEntity = false;
      if (alarmRaw === 'disarmed' || alarmRaw === 'armed_home' || alarmRaw === 'armed_away') {
        alarmMode = alarmRaw;
        hasAlarmEntity = true;
      }
      const garageRaw = cfg.security.garage_entity ? map.get(cfg.security.garage_entity)?.state : undefined;
      let garageDoor = prev.garageDoor;
      if (garageRaw === 'open' || garageRaw === 'closed' || garageRaw === 'opening' || garageRaw === 'closing') {
        garageDoor = garageRaw;
      }
      let camChanged = false;
      const nextCameras = prev.cameras.map((c) => {
        const e = c.entity_id ? map.get(c.entity_id) : undefined;
        const online = e ? e.state !== 'unavailable' : false;
        if (c.online === online) return c;
        camChanged = true;
        return { ...c, online };
      });
      let sensorChanged = false;
      const nextSensors = prev.sensors.map((s) => {
        const e = s.entity_id ? map.get(s.entity_id) : undefined;
        const triggered = e ? e.state === 'on' || e.state === 'open' || e.state === 'wet' : false;
        if (s.triggered === triggered) return s;
        sensorChanged = true;
        return { ...s, triggered };
      });
      if (
        prev.alarmMode === alarmMode &&
        prev.hasAlarmEntity === hasAlarmEntity &&
        prev.garageDoor === garageDoor &&
        !camChanged &&
        !sensorChanged
      ) {
        return prev;
      }
      return {
        ...prev,
        alarmMode,
        hasAlarmEntity,
        garageDoor,
        cameras: camChanged ? nextCameras : prev.cameras,
        sensors: sensorChanged ? nextSensors : prev.sensors,
      };
    });

    setHeating((prev) => {
      const climate = cfg.heating.climate_entity ? map.get(cfg.heating.climate_entity) : undefined;
      let mode: HeatPumpMode = cfg.heating.climate_entity ? prev.mode : 'off';
      if (climate?.state === 'heat') mode = 'heating';
      else if (climate?.state === 'cool') mode = 'cooling';
      else if (climate?.state === 'auto' || climate?.state === 'heat_cool') mode = 'eco';
      else if (climate?.state === 'off') mode = 'off';

      const targetFromClimate = typeof climate?.attributes.temperature === 'number' ? climate.attributes.temperature : prev.targetTempC;
      const indoorFromClimate =
        typeof climate?.attributes.current_temperature === 'number' ? climate.attributes.current_temperature : prev.indoorTempC;

      const dhwTargetEntity = cfg.heating.dhw_target_entity ? map.get(cfg.heating.dhw_target_entity) : undefined;
      const isWaterHeater = Boolean(cfg.heating.dhw_target_entity?.startsWith('water_heater.'));
      let dhwTempC = optionalNumFromEntity(map, cfg.heating.dhw_temp);
      let dhwTargetC: number | null = null;
      let dhwBoost = false;
      let hasDhwControl = false;

      if (isWaterHeater && dhwTargetEntity) {
        if (dhwTempC === null && typeof dhwTargetEntity.attributes.current_temperature === 'number') {
          dhwTempC = dhwTargetEntity.attributes.current_temperature;
        }
        dhwTargetC = typeof dhwTargetEntity.attributes.temperature === 'number' ? dhwTargetEntity.attributes.temperature : null;
        dhwBoost = dhwTargetEntity.state === 'performance';
        hasDhwControl = true;
      } else {
        dhwTargetC = optionalNumFromEntity(map, cfg.heating.dhw_target_entity);
        hasDhwControl = Boolean(dhwTargetEntity);
      }

      const nextRooms = (cfg.heating.rooms || []).map((r) => ({
        id: r.id,
        name: r.name,
        tempC: optionalNumFromEntity(map, r.temp_entity),
        humidity: optionalNumFromEntity(map, r.humidity_entity),
      }));
      const rooms =
        prev.rooms && shallowEqualArrayOfObjects(prev.rooms, nextRooms)
          ? prev.rooms
          : nextRooms;

      const next: HeatingState = {
        ...prev,
        mode,
        targetTempC: targetFromClimate,
        indoorTempC: numFromEntity(map, cfg.heating.indoor_temp, indoorFromClimate),
        outdoorTempC: numFromEntity(map, cfg.heating.outdoor_temp, prev.outdoorTempC),
        supplyTempC: optionalNumFromEntity(map, cfg.heating.supply_temp),
        returnTempC: optionalNumFromEntity(map, cfg.heating.return_temp),
        dhwTempC,
        dhwTargetC,
        dhwBoost,
        hasDhwControl,
        powerW: optionalNumFromEntity(map, cfg.heating.power_entity),
        cop: optionalNumFromEntity(map, cfg.heating.cop_entity),
        dailyEnergyKwh: optionalNumFromEntity(map, cfg.heating.daily_energy_entity),
        dhwDailyEnergyKwh: optionalNumFromEntity(map, cfg.heating.dhw_daily_energy_entity),
        rooms,
      };
      return shallowEqualObject(prev, next) ? prev : next;
    });

    setAppliances((prev) => {
      const next = prev.map((a) => {
        const aCfg = cfg.appliances.find((c) => c.id === a.id);
        if (!aCfg) return a;
        const powerW = optionalNumFromEntity(map, aCfg.power_entity) ?? 0;
        const todayKwh = optionalNumFromEntity(map, aCfg.today_energy_entity);
        const hasProgressSensor = Boolean(aCfg.progress_entity && map.has(aCfg.progress_entity));
        const rawState = aCfg.state_entity ? map.get(aCfg.state_entity)?.state?.toLowerCase() : undefined;
        let status: ApplianceStatus = 'standby';
        if (rawState && rawState !== 'unavailable' && rawState !== 'unknown') {
          if (/run|wash|dry|active|spin|rinse/.test(rawState)) status = 'running';
          else if (/done|finish|complete/.test(rawState)) status = 'done';
          else status = 'standby';
        } else if (aCfg.power_entity && map.has(aCfg.power_entity)) {
          status = powerW >= 15 ? 'running' : powerW >= 3 ? 'done' : 'standby';
        }
        const progress = hasProgressSensor
          ? numFromEntity(map, aCfg.progress_entity, 0)
          : status === 'done'
            ? 100
            : status === 'standby'
              ? 0
              : Math.min(100, Math.max(18, Math.round((powerW / (a.icon === 'dryer' ? 1800 : 2000)) * 100)));
        const remainingMinutes = aCfg.remaining_entity && map.has(aCfg.remaining_entity)
          ? numFromEntity(map, aCfg.remaining_entity, 0)
          : 0;
        const programRaw = aCfg.program_entity ? map.get(aCfg.program_entity)?.state : undefined;
        const program =
          programRaw && programRaw !== 'unavailable' && programRaw !== 'unknown'
            ? programRaw
            : status === 'running'
              ? 'Active'
              : status === 'done'
                ? 'Finished'
                : 'Standby';
        const phase = hasProgressSensor
          ? status === 'running'
            ? 'Active'
            : status === 'done'
              ? 'Completed'
              : 'Standby'
          : todayKwh !== null
            ? `${todayKwh.toFixed(2)} kWh today`
            : status === 'running'
              ? 'Live load'
              : 'Idle';
        const nextItem: ApplianceState = {
          ...a,
          status,
          powerW,
          todayKwh,
          hasProgressSensor,
          progress,
          remainingMinutes,
          program,
          phase,
        };
        return shallowEqualObject(a, nextItem) ? a : nextItem;
      });
      return shallowEqualArrayOfObjects(prev, next) ? prev : next;
    });

    setWater((prev) => {
      const todayM3 = Math.max(0, optionalNumFromEntity(map, cfg.water.today_m3_entity) ?? 0);
      const leakEntity = cfg.water.leak_entity ? map.get(cfg.water.leak_entity) : undefined;
      const leakDetected = leakEntity ? leakEntity.state === 'on' || leakEntity.state === 'wet' : false;
      const next: WaterState = {
        ...prev,
        todayM3,
        todayLiters: Math.round(todayM3 * 1000),
        leakDetected,
        flowLMin: optionalNumFromEntity(map, cfg.water.flow_entity),
        monthM3: optionalNumFromEntity(map, cfg.water.month_m3_entity),
      };
      return shallowEqualObject(prev, next) ? prev : next;
    });

    if (cfg.person) {
      setPerson((prev) => {
        const personEntity = map.get(cfg.person.person_entity);
        let location = prev.location;
        let isHome = prev.isHome;
        if (personEntity && personEntity.state && personEntity.state !== 'unavailable' && personEntity.state !== 'unknown') {
          const rawLoc = personEntity.state.trim();
          const lowLoc = rawLoc.toLowerCase();
          if (lowLoc === 'home') {
            location = 'Home';
            isHome = true;
          } else if (lowLoc === 'not_home' || lowLoc === 'away') {
            location = 'Away';
            isHome = false;
          } else {
            location = rawLoc.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
            isHome = false;
          }
        }

        const rawLevel = numFromEntity(map, cfg.person.battery_level_entity, prev.batteryLevel);
        const batteryLevel = Math.max(0, Math.min(100, Math.round(rawLevel)));

        const stateEntity = map.get(cfg.person.battery_state_entity);
        let batteryState = prev.batteryState;
        let isCharging = prev.isCharging;
        if (stateEntity && stateEntity.state && stateEntity.state !== 'unavailable' && stateEntity.state !== 'unknown') {
          const parsed = parseBatteryState(stateEntity.state);
          batteryState = parsed.batteryState;
          isCharging = parsed.isCharging;
        }

        const next: PersonState = {
          ...prev,
          name:
            typeof personEntity?.attributes?.friendly_name === 'string' && personEntity.attributes.friendly_name.trim()
              ? personEntity.attributes.friendly_name.trim()
              : prev.name,
          location,
          isHome,
          batteryLevel,
          batteryState,
          isCharging,
        };
        return shallowEqualObject(prev, next) ? prev : next;
      });
    }

    const moonEntityId = cfg.moon?.phase_entity || 'sensor.moon_phase';
    setMoon((prev) => {
      const moonEntity = moonEntityId ? map.get(moonEntityId) : undefined;
      const raw = moonEntity?.state?.trim().toLowerCase().replace(/[\s-]+/g, '_');
      if (raw && raw !== 'unavailable' && raw !== 'unknown' && raw in MOON_PHASE_META) {
        const phase = raw as MoonPhaseId;
        const meta = MOON_PHASE_META[phase];
        const next: MoonState = {
          phase,
          label: meta.label,
          illuminationPct: meta.illuminationPct,
          entityId: moonEntityId,
        };
        return shallowEqualObject(prev, next) ? prev : next;
      }
      return prev;
    });

    const weatherEntityId = cfg.weather?.entity_id || 'weather.forecast_home';
    setWeather((prev) => {
      const wEntity = weatherEntityId ? map.get(weatherEntityId) : undefined;
      const rawCond = wEntity?.state?.trim().toLowerCase().replace(/_/g, '-');
      const condition: WeatherCondition =
        rawCond && rawCond in WEATHER_META
          ? (rawCond as WeatherCondition)
          : prev.condition;
      const tempAttr = typeof wEntity?.attributes?.temperature === 'number'
        ? wEntity.attributes.temperature
        : numFromEntity(map, cfg.heating.outdoor_temp, prev.tempC);
      const humidity = typeof wEntity?.attributes?.humidity === 'number' ? wEntity.attributes.humidity : null;
      const windSpeedKmh = typeof wEntity?.attributes?.wind_speed === 'number' ? Math.round(wEntity.attributes.wind_speed) : null;
      const pressureHpa = typeof wEntity?.attributes?.pressure === 'number' ? Math.round(wEntity.attributes.pressure) : null;
      const next: WeatherState = {
        condition,
        label: WEATHER_META[condition].label,
        tempC: tempAttr,
        humidity,
        windSpeedKmh,
        pressureHpa,
        entityId: weatherEntityId,
      };
      return shallowEqualObject(prev, next) ? prev : next;
    });

    const sunEntityId = cfg.sun?.entity_id || 'sun.sun';
    setSun((prev) => {
      const sunEntity = sunEntityId ? map.get(sunEntityId) : undefined;
      const attrElev = typeof sunEntity?.attributes?.elevation === 'number'
        ? sunEntity.attributes.elevation
        : null;
      const fallbackElev = optionalNumFromEntity(map, cfg.sun?.elevation_entity);
      const elevation = attrElev ?? fallbackElev ?? prev.elevation;
      const azimuth = typeof sunEntity?.attributes?.azimuth === 'number'
        ? sunEntity.attributes.azimuth
        : prev.azimuth;
      const rising = typeof sunEntity?.attributes?.rising === 'boolean'
        ? sunEntity.attributes.rising
        : azimuth < 180;
      const aboveHorizon = sunEntity
        ? sunEntity.state === 'above_horizon'
        : elevation > 0;
      const { phase, phaseLabel } = computeSunPhase(elevation, rising);
      const next: SunState = {
        elevation,
        azimuth,
        rising,
        aboveHorizon,
        phase,
        phaseLabel,
        entityId: sunEntityId,
      };
      return shallowEqualObject(prev, next) ? prev : next;
    });

    const motionEntities = cfg.kiosk?.motion_entities?.length
      ? cfg.kiosk.motion_entities
      : (cfg.security?.sensors || []).filter((s) => s.kind === 'motion').map((s) => s.entity_id);
    const motionDetected = motionEntities.some((id) => {
      const e = id ? map.get(id) : undefined;
      return e ? e.state === 'on' || e.state === 'detected' : false;
    });
    setAnyMotionActive((prev) => (prev === motionDetected ? prev : motionDetected));
    if (motionDetected) {
      setLastMotionAt(Date.now());
    }
  }, []);

  const callService = useCallback((domain: string, service: string, serviceData: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(
      JSON.stringify({
        id: msgIdRef.current++,
        type: 'call_service',
        domain,
        service,
        service_data: serviceData,
      })
    );
  }, []);

  // Live HA WebSocket connection
  useEffect(() => {
    if (demoMode || connectionMode === 'demo') {
      setHaConnected(false);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      return;
    }

    let closed = false;
    let flushTimer: number | null = null;
    const ws = new WebSocket(getWsUrl());
    wsRef.current = ws;

    const scheduleFlush = () => {
      if (flushTimer !== null) return;
      flushTimer = window.setTimeout(() => {
        flushTimer = null;
        if (!closed) {
          applyEntityMapToState();
        }
      }, 120);
    };

    ws.onmessage = (event) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.type === 'demo_mode') {
        setHaConnected(false);
        setDemoMode(true);
        return;
      }

      if (msg.type === 'ha_ready') {
        setHaConnected(true);
        ws.send(JSON.stringify({ id: msgIdRef.current++, type: 'get_states' }));
        ws.send(JSON.stringify({ id: msgIdRef.current++, type: 'subscribe_events', event_type: 'state_changed' }));
        return;
      }

      if (msg.type === 'ha_disconnected' || msg.type === 'ha_error') {
        setHaConnected(false);
        return;
      }

      if (msg.type === 'result' && Array.isArray(msg.result)) {
        const nextMap = new Map<string, HAEntity>();
        for (const item of msg.result as HAEntity[]) {
          if (item && item.entity_id) nextMap.set(item.entity_id, item);
        }
        entityMapRef.current = nextMap;
        applyEntityMapToState();
        return;
      }

      if (msg.type === 'event') {
        const evt = msg.event as { data?: { new_state?: HAEntity } } | undefined;
        const newState = evt?.data?.new_state;
        if (newState && newState.entity_id && watchedEntitiesRef.current.has(newState.entity_id)) {
          entityMapRef.current.set(newState.entity_id, newState);
          scheduleFlush();
        }
      }
    };

    ws.onclose = () => {
      if (flushTimer !== null) {
        window.clearTimeout(flushTimer);
        flushTimer = null;
      }
      if (!closed) setHaConnected(false);
    };

    return () => {
      closed = true;
      if (flushTimer !== null) {
        window.clearTimeout(flushTimer);
        flushTimer = null;
      }
      ws.close();
      wsRef.current = null;
    };
  }, [demoMode, connectionMode, applyEntityMapToState]);

  // Live Demo Simulator tick
  useEffect(() => {
    if (!demoMode) return;
    const timer = window.setInterval(() => {
      setEnergy((prev) => stepDemoEnergy(prev, demoScenario));
      setHeating((prev) => stepDemoHeating(prev));
      setAppliances((prev) => stepDemoAppliances(prev));
      setTesla((prev) => stepDemoTesla(prev));
    }, 2000);
    return () => window.clearInterval(timer);
  }, [demoMode, demoScenario]);

  useEffect(() => {
    return () => {
      if (garageTimerRef.current !== null) window.clearTimeout(garageTimerRef.current);
    };
  }, []);

  // Re-seed clean demo state whenever switching into demo mode
  const prevDemoRef = useRef<boolean>(demoMode);
  useEffect(() => {
    const enteredDemo = demoMode && !prevDemoRef.current;
    prevDemoRef.current = demoMode;
    if (!enteredDemo) return;
    const cfg = configRef.current;
    setLights(createInitialLights(cfg));
    setSwitches(createInitialSwitches(cfg));
    setEnergy({
      houseImageUrl: cfg.energy?.house_image_url || FALLBACK_CONFIG.energy.house_image_url,
      ...SCENARIO_BASE[demoScenario],
    });
    setTesla(createInitialTesla(cfg));
    setSecurity(createInitialSecurity(cfg));
    setHeating(createInitialHeating(cfg));
    setAppliances(createInitialAppliances(cfg));
    setWater(createInitialWater(cfg));
    setPerson(createInitialPerson(cfg));
    setMoon(createInitialMoon(cfg));
    setWeather(createInitialWeather(cfg));
    setSun(createInitialSun(cfg));
  }, [demoMode, demoScenario]);

  const setDemoScenario = useCallback((scenario: DemoScenario) => {
    setDemoScenarioState(scenario);
    setEnergy((prev) => ({
      houseImageUrl: prev.houseImageUrl,
      ...SCENARIO_BASE[scenario],
    }));
    const presetKey: 'dawn' | 'noon' | 'golden' | 'dusk' | 'night' =
      scenario === 'sunny'
        ? 'noon'
        : scenario === 'evening'
          ? 'golden'
          : scenario === 'battery'
            ? 'dusk'
            : 'night';
    const preset = SUN_DEMO_PRESETS[presetKey];
    const { phase, phaseLabel } = computeSunPhase(preset.elevation, preset.rising);
    setSun((prev) => ({
      ...prev,
      elevation: preset.elevation,
      azimuth: preset.azimuth,
      rising: preset.rising,
      aboveHorizon: preset.elevation > 0,
      phase,
      phaseLabel,
    }));
  }, []);

  const toggleLight = useCallback(
    (id: string) => {
      setLights((prev) =>
        prev.map((l) => {
          if (l.id !== id) return l;
          const nextOn = !l.isOn;
          if (!demoMode && haConnected) {
            callService('light', nextOn ? 'turn_on' : 'turn_off', { entity_id: l.entity_id });
          }
          const subLights = l.subLights?.map((s) => ({ ...s, isOn: nextOn }));
          return { ...l, isOn: nextOn, subLights };
        })
      );
    },
    [demoMode, haConnected, callService]
  );

  const toggleSubLight = useCallback(
    (lightId: string, subId: string) => {
      setLights((prev) =>
        prev.map((l) => {
          if (l.id !== lightId || !l.subLights) return l;
          const subLights = l.subLights.map((sub) => {
            if (sub.id !== subId) return sub;
            const nextOn = !sub.isOn;
            if (!demoMode && haConnected) {
              callService('light', nextOn ? 'turn_on' : 'turn_off', { entity_id: sub.entity_id });
            }
            return { ...sub, isOn: nextOn };
          });
          const anyOn = subLights.some((s) => s.isOn);
          return { ...l, isOn: anyOn, subLights };
        })
      );
    },
    [demoMode, haConnected, callService]
  );

  const updateLight = useCallback(
    (id: string, patch: Partial<Pick<LightState, 'isOn' | 'brightness' | 'rgb' | 'colorTempKelvin'>>) => {
      setLights((prev) =>
        prev.map((l) => {
          if (l.id !== id) return l;
          const updated = { ...l, ...patch };
          if (patch.isOn !== undefined && l.subLights) {
            updated.subLights = l.subLights.map((s) => ({ ...s, isOn: patch.isOn! }));
          }
          if (!demoMode && haConnected) {
            if (patch.isOn === false) {
              callService('light', 'turn_off', { entity_id: l.entity_id });
            } else {
              const serviceData: Record<string, unknown> = { entity_id: l.entity_id };
              if (patch.brightness !== undefined) serviceData.brightness = Math.round((patch.brightness / 100) * 255);
              if (patch.rgb !== undefined) serviceData.rgb_color = patch.rgb;
              if (patch.colorTempKelvin !== undefined) serviceData.color_temp_kelvin = patch.colorTempKelvin;
              callService('light', 'turn_on', serviceData);
            }
          }
          return updated;
        })
      );
    },
    [demoMode, haConnected, callService]
  );

  const toggleSwitch = useCallback(
    (id: string) => {
      setSwitches((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          const nextOn = !s.isOn;
          if (!demoMode && haConnected) {
            const domain = s.entity_id.split('.')[0] || 'switch';
            callService(domain, nextOn ? 'turn_on' : 'turn_off', { entity_id: s.entity_id });
          }
          const hasBattery = Boolean(s.batteryLevelEntity || s.batteryStateEntity);
          return {
            ...s,
            isOn: nextOn,
            lastChanged: Date.now(),
            ...(demoMode && hasBattery
              ? {
                  isCharging: nextOn,
                  batteryState: nextOn ? 'Charging' : 'Not Charging',
                }
              : {}),
          };
        })
      );
    },
    [demoMode, haConnected, callService]
  );

  const updateSwitchAutoOff = useCallback((id: string, minutes: number | null) => {
    setSwitches((prev) => prev.map((s) => (s.id === id ? { ...s, autoOffMinutes: minutes } : s)));
  }, []);

  const updateTesla = useCallback(
    (action: {
      toggleLock?: boolean;
      toggleClimate?: boolean;
      toggleSentry?: boolean;
      toggleCharging?: boolean;
      toggleChargerConnected?: boolean;
      toggleFrunk?: boolean;
      toggleTrunk?: boolean;
      toggleParkingBrake?: boolean;
      toggleLowTireDemo?: boolean;
      chargeLimit?: number;
      targetTempC?: number;
    }) => {
      setTesla((prev) => {
        const next = { ...prev };
        if (action.toggleLock) {
          next.locked = !prev.locked;
          if (!demoMode && haConnected) callService('lock', next.locked ? 'lock' : 'unlock', { entity_id: config.tesla.lock_entity });
        }
        if (action.toggleClimate) {
          next.climateOn = !prev.climateOn;
          if (!demoMode && haConnected) callService('climate', next.climateOn ? 'turn_on' : 'turn_off', { entity_id: config.tesla.climate_entity });
        }
        if (action.toggleSentry) {
          next.sentryOn = !prev.sentryOn;
          if (!demoMode && haConnected) callService('switch', next.sentryOn ? 'turn_on' : 'turn_off', { entity_id: config.tesla.sentry_entity });
        }
        if (action.toggleChargerConnected) {
          const nextConnected = !prev.chargerConnected;
          next.chargerConnected = nextConnected;
          if (!nextConnected) {
            next.chargingState = 'Disconnected';
            next.chargingPowerKw = 0;
          } else {
            next.chargingState = 'Charging';
            next.chargingPowerKw = 7.4;
          }
        }
        if (action.toggleCharging) {
          if (prev.chargingState === 'Charging') {
            next.chargingState = prev.chargerConnected ? 'Stopped' : 'Disconnected';
            next.chargingPowerKw = 0;
          } else {
            next.chargerConnected = true;
            next.chargingState = 'Charging';
            next.chargingPowerKw = 7.4;
          }
        }
        if (action.toggleParkingBrake) {
          next.parkingBrakeOn = !prev.parkingBrakeOn;
        }
        if (action.toggleLowTireDemo) {
          next.tpms = {
            ...prev.tpms,
            rl: prev.tpms.rl < 2.4 ? 2.8 : 2.1,
          };
        }
        if (action.toggleFrunk) {
          next.frunkOpen = !prev.frunkOpen;
          if (!demoMode && haConnected) callService('cover', next.frunkOpen ? 'open_cover' : 'close_cover', { entity_id: config.tesla.frunk_entity });
        }
        if (action.toggleTrunk) {
          next.trunkOpen = !prev.trunkOpen;
          if (!demoMode && haConnected) callService('cover', next.trunkOpen ? 'open_cover' : 'close_cover', { entity_id: config.tesla.trunk_entity });
        }
        if (action.chargeLimit !== undefined) {
          next.chargeLimit = Math.max(50, Math.min(100, action.chargeLimit));
          if (!demoMode && haConnected) callService('number', 'set_value', { entity_id: config.tesla.charge_limit, value: next.chargeLimit });
        }
        if (action.targetTempC !== undefined) {
          next.targetTempC = Math.max(15, Math.min(28, Math.round(action.targetTempC * 2) / 2));
          if (!demoMode && haConnected) {
            callService('climate', 'set_temperature', { entity_id: config.tesla.climate_entity, temperature: next.targetTempC });
          }
        }
        return next;
      });
    },
    [demoMode, haConnected, callService, config.tesla]
  );

  // Security actions
  const toggleGarageDoor = useCallback(() => {
    setSecurity((prev) => {
      if (prev.garageDoor === 'opening' || prev.garageDoor === 'closing') return prev;
      const shouldOpen = prev.garageDoor === 'closed';
      if (!demoMode && haConnected && config.security.garage_entity) {
        callService('cover', shouldOpen ? 'open_cover' : 'close_cover', { entity_id: config.security.garage_entity });
        return {
          ...prev,
          garageDoor: shouldOpen ? 'opening' : 'closing',
        };
      }
      if (garageTimerRef.current !== null) window.clearTimeout(garageTimerRef.current);
      garageTimerRef.current = window.setTimeout(() => {
        setSecurity((curr) => ({
          ...curr,
          garageDoor: shouldOpen ? 'open' : 'closed',
        }));
      }, 1800);
      return {
        ...prev,
        garageDoor: shouldOpen ? 'opening' : 'closing',
      };
    });
  }, [demoMode, haConnected, callService, config.security.garage_entity]);

  const setAlarmMode = useCallback(
    (mode: AlarmMode) => {
      if (!demoMode && haConnected && config.security.alarm_entity) {
        const svc = mode === 'disarmed' ? 'alarm_disarm' : mode === 'armed_home' ? 'alarm_arm_home' : 'alarm_arm_away';
        callService('alarm_control_panel', svc, { entity_id: config.security.alarm_entity });
      }
      setSecurity((prev) => ({ ...prev, alarmMode: mode }));
    },
    [demoMode, haConnected, callService, config.security.alarm_entity]
  );

  const toggleDemoSensor = useCallback((sensorId: string) => {
    setSecurity((prev) => {
      const sensors = prev.sensors.map((s) =>
        s.id === sensorId ? { ...s, triggered: !s.triggered, lastChanged: Date.now() } : s
      );
      const leakSensor = sensors.find((s) => s.kind === 'leak');
      if (leakSensor) {
        setWater((w) => ({ ...w, leakDetected: leakSensor.triggered }));
      }
      return { ...prev, sensors };
    });
  }, []);

  // Heating actions
  const updateHeating = useCallback(
    (patch: { mode?: HeatPumpMode; targetTempC?: number; dhwTargetC?: number; dhwBoost?: boolean }) => {
      setHeating((prev) => {
        const next = { ...prev };
        if (patch.mode !== undefined) {
          next.mode = patch.mode;
          if (!demoMode && haConnected && config.heating.climate_entity) {
            const hvacMode = patch.mode === 'heating' ? 'heat' : patch.mode === 'cooling' ? 'cool' : patch.mode === 'eco' ? 'auto' : 'off';
            callService('climate', 'set_hvac_mode', { entity_id: config.heating.climate_entity, hvac_mode: hvacMode });
          }
        }
        if (patch.targetTempC !== undefined) {
          next.targetTempC = Math.max(16, Math.min(26, Math.round(patch.targetTempC * 2) / 2));
          if (!demoMode && haConnected && config.heating.climate_entity) {
            callService('climate', 'set_temperature', { entity_id: config.heating.climate_entity, temperature: next.targetTempC });
          }
        }
        if (patch.dhwTargetC !== undefined) {
          next.dhwTargetC = Math.max(40, Math.min(60, Math.round(patch.dhwTargetC)));
          if (!demoMode && haConnected && config.heating.dhw_target_entity) {
            if (config.heating.dhw_target_entity.startsWith('water_heater.')) {
              callService('water_heater', 'set_temperature', { entity_id: config.heating.dhw_target_entity, temperature: next.dhwTargetC });
            } else {
              callService('number', 'set_value', { entity_id: config.heating.dhw_target_entity, value: next.dhwTargetC });
            }
          }
        }
        if (patch.dhwBoost !== undefined) {
          next.dhwBoost = patch.dhwBoost;
          if (!demoMode && haConnected && config.heating.dhw_target_entity?.startsWith('water_heater.')) {
            callService('water_heater', 'set_operation_mode', {
              entity_id: config.heating.dhw_target_entity,
              operation_mode: next.dhwBoost ? 'performance' : 'heat_pump',
            });
          }
        }
        return next;
      });
    },
    [demoMode, haConnected, callService, config.heating]
  );

  // Appliance demo state switcher
  const setDemoApplianceStatus = useCallback((id: string, status: ApplianceStatus) => {
    setAppliances((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        if (status === 'running') {
          return {
            ...a,
            status,
            progress: a.icon === 'washer' ? 64 : 38,
            remainingMinutes: a.icon === 'washer' ? 24 : 52,
            phase: a.icon === 'washer' ? 'Rinse' : 'Drying',
            powerW: a.icon === 'dryer' ? 680 : 410,
          };
        }
        if (status === 'done') {
          return { ...a, status, progress: 100, remainingMinutes: 0, phase: 'Completed', powerW: 4 };
        }
        return { ...a, status, progress: 0, remainingMinutes: 0, phase: 'Ready', powerW: 2 };
      })
    );
  }, []);

  // Person & iPhone demo toggles
  const toggleDemoPersonHome = useCallback(() => {
    setPerson((prev) => ({
      ...prev,
      isHome: !prev.isHome,
      location: prev.isHome ? 'Away' : 'Home',
    }));
  }, []);

  const toggleDemoPhoneCharging = useCallback(() => {
    setPerson((prev) => {
      const nextCharging = !prev.isCharging;
      return {
        ...prev,
        isCharging: nextCharging,
        batteryState: nextCharging ? 'Charging' : 'Not Charging',
      };
    });
  }, []);

  const cycleDemoMoonPhase = useCallback((targetPhase?: MoonPhaseId) => {
    const order: MoonPhaseId[] = [
      'new_moon',
      'waxing_crescent',
      'first_quarter',
      'waxing_gibbous',
      'full_moon',
      'waning_gibbous',
      'last_quarter',
      'waning_crescent',
    ];
    setMoon((prev) => {
      const nextPhase =
        targetPhase && targetPhase in MOON_PHASE_META
          ? targetPhase
          : order[(order.indexOf(prev.phase) + 1) % order.length];
      const meta = MOON_PHASE_META[nextPhase];
      return {
        ...prev,
        phase: nextPhase,
        label: meta.label,
        illuminationPct: meta.illuminationPct,
      };
    });
  }, []);

  const cycleDemoWeatherCondition = useCallback((targetCond?: WeatherCondition) => {
    const order: WeatherCondition[] = [
      'sunny',
      'partlycloudy',
      'cloudy',
      'rainy',
      'pouring',
      'snowy',
      'lightning',
      'clear-night',
      'fog',
      'windy',
    ];
    setWeather((prev) => {
      const nextCond =
        targetCond && targetCond in WEATHER_META
          ? targetCond
          : order[(order.indexOf(prev.condition) + 1) % order.length];
      return {
        ...prev,
        condition: nextCond,
        label: WEATHER_META[nextCond].label,
      };
    });
  }, []);

  const effectiveSun: SunState =
    sunPreviewOverride === 'auto'
      ? sun
      : (() => {
          const preset = SUN_DEMO_PRESETS[sunPreviewOverride];
          const { phase, phaseLabel } = computeSunPhase(preset.elevation, preset.rising);
          return {
            ...sun,
            elevation: preset.elevation,
            azimuth: preset.azimuth,
            rising: preset.rising,
            aboveHorizon: preset.elevation > 0,
            phase,
            phaseLabel,
          };
        })();

  return {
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
    sun: effectiveSun,
    sunPreviewOverride,
    setSunPreviewOverride,
    lastMotionAt,
    anyMotionActive,
  };
}
