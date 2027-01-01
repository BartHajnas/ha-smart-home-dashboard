export type LightType = 'rgb' | 'warm' | 'ct';
export type LightIconType = 'hob' | 'sink' | 'strip' | 'night' | 'ceiling';
export type SwitchIconType = 'lava' | 'pump' | 'fan' | 'aroma' | 'charger' | 'tv';
export type ApplianceIconType = 'washer' | 'dryer';
export type SensorKind = 'door' | 'motion' | 'leak';
export type ConnectionMode = 'supervisor' | 'external' | 'demo';
export type DemoScenario = 'sunny' | 'evening' | 'battery' | 'night';

export type GarageDoorState = 'closed' | 'opening' | 'open' | 'closing';
export type AlarmMode = 'disarmed' | 'armed_home' | 'armed_away';
export type HeatPumpMode = 'heating' | 'cooling' | 'eco' | 'off';
export type ApplianceStatus = 'running' | 'done' | 'standby';

export interface SubLightConfig {
  id: string;
  name: string;
  entity_id: string;
}

export interface LightConfig {
  id: string;
  name: string;
  entity_id: string;
  type: LightType;
  icon: LightIconType;
  sub_lights?: SubLightConfig[];
}

export interface SwitchConfig {
  id: string;
  name: string;
  entity_id: string;
  icon: SwitchIconType;
  battery_level_entity?: string;
  battery_state_entity?: string;
}

export interface EnergyConfig {
  house_image_url: string;
  pv_power: string;
  house_usage: string;
  battery_soc: string;
  battery_charging: string;
  battery_discharging: string;
  battery_temp: string;
  grid_import: string;
  grid_export: string;
  solar_today: string;
  home_today: string;
  grid_import_today: string;
  grid_export_today: string;
  forecast_today?: string;
  forecast_tomorrow?: string;
  co2_intensity?: string;
  battery_soh?: string;
  battery_cycles?: string;
  backup_reserve?: string;
}

export interface TeslaConfig {
  name: string;
  subtitle: string;
  image_url: string;
  battery_soc: string;
  range: string;
  charging_state: string;
  charger_connected: string;
  charging_power: string;
  energy_added: string;
  parking_brake: string;
  time_to_full?: string;
  charging_rate?: string;
  tpms_front_left: string;
  tpms_front_right: string;
  tpms_rear_left: string;
  tpms_rear_right: string;
  charge_limit: string;
  inside_temp: string;
  target_temp: string;
  climate_entity: string;
  lock_entity: string;
  sentry_entity: string;
  frunk_entity: string;
  trunk_entity: string;
}

export interface CameraConfig {
  id: string;
  name: string;
  entity_id: string;
  preview_url: string;
}

export interface SensorConfig {
  id: string;
  name: string;
  entity_id: string;
  kind: SensorKind;
}

export interface SecurityConfig {
  alarm_entity: string;
  garage_entity: string;
  cameras: CameraConfig[];
  sensors: SensorConfig[];
}

export interface RoomClimateConfig {
  id: string;
  name: string;
  temp_entity: string;
  humidity_entity: string;
}

export interface HeatingConfig {
  name: string;
  climate_entity: string;
  indoor_temp: string;
  outdoor_temp: string;
  supply_temp: string;
  return_temp: string;
  dhw_temp: string;
  dhw_target_entity: string;
  power_entity: string;
  cop_entity: string;
  daily_energy_entity?: string;
  dhw_daily_energy_entity?: string;
  rooms?: RoomClimateConfig[];
}

export interface ApplianceConfig {
  id: string;
  name: string;
  icon: ApplianceIconType;
  state_entity: string;
  progress_entity: string;
  remaining_entity: string;
  power_entity: string;
  program_entity: string;
  today_energy_entity?: string;
}

export interface WaterConfig {
  today_m3_entity: string;
  leak_entity: string;
  flow_entity?: string;
  month_m3_entity?: string;
}

export interface PersonConfig {
  name: string;
  person_entity: string;
  battery_level_entity: string;
  battery_state_entity: string;
}

export type MoonPhaseId =
  | 'new_moon'
  | 'waxing_crescent'
  | 'first_quarter'
  | 'waxing_gibbous'
  | 'full_moon'
  | 'waning_gibbous'
  | 'last_quarter'
  | 'waning_crescent';

export interface MoonConfig {
  phase_entity: string;
}

export type WeatherCondition =
  | 'sunny'
  | 'partlycloudy'
  | 'cloudy'
  | 'rainy'
  | 'pouring'
  | 'snowy'
  | 'lightning'
  | 'clear-night'
  | 'fog'
  | 'windy';

export interface WeatherConfig {
  entity_id: string;
}

export interface SunConfig {
  entity_id: string;
  elevation_entity?: string;
}

export interface KioskConfig {
  popup_idle_seconds: number;
  night_dim_enabled: boolean;
  night_start_hour: number;
  night_end_hour: number;
  night_dim_opacity: number;
  motion_sleep_enabled: boolean;
  motion_sleep_seconds: number;
  motion_entities: string[];
}

export interface DashboardConfig {
  demo_mode: boolean;
  title: string;
  lights: LightConfig[];
  switches: SwitchConfig[];
  energy: EnergyConfig;
  tesla: TeslaConfig;
  security: SecurityConfig;
  heating: HeatingConfig;
  appliances: ApplianceConfig[];
  water: WaterConfig;
  person: PersonConfig;
  moon?: MoonConfig;
  weather?: WeatherConfig;
  sun?: SunConfig;
  kiosk?: KioskConfig;
}

export interface SubLightState {
  id: string;
  name: string;
  entity_id: string;
  isOn: boolean;
}

export interface LightState {
  id: string;
  name: string;
  entity_id: string;
  type: LightType;
  icon: LightIconType;
  isOn: boolean;
  brightness: number; // 0..100
  rgb: [number, number, number];
  colorTempKelvin: number; // 2200..6500
  subLights?: SubLightState[];
}

export interface SwitchState {
  id: string;
  name: string;
  entity_id: string;
  icon: SwitchIconType;
  isOn: boolean;
  lastChanged: number; // timestamp ms
  autoOffMinutes: number | null;
  batteryLevelEntity?: string;
  batteryStateEntity?: string;
  batteryLevel?: number | null;
  batteryState?: string | null;
  isCharging?: boolean;
}

export interface EnergyState {
  houseImageUrl: string;
  solarW: number; // sensor.pv_power (>= 0)
  batteryChargingW: number; // sensor.ecoflow_charging (>= 0)
  batteryDischargingW: number; // sensor.ef_discharge (>= 0)
  batteryW: number; // net: charging - discharging
  batterySoc: number; // sensor.ecoflow_battery (0..100)
  batteryTempC: number; // sensor.ef_temp (°C)
  gridImportW: number; // sensor.grid_import (>= 0)
  gridExportW: number; // sensor.grid_export (>= 0)
  gridW: number; // net: import - export
  homeW: number; // sensor.house_usage (>= 0)
  solarTodayKwh: number | null;
  homeTodayKwh: number | null;
  gridImportTodayKwh: number | null;
  gridExportTodayKwh: number | null;
  forecastTodayKwh?: number | null;
  forecastTomorrowKwh?: number | null;
  co2Intensity?: number | null;
  batterySoh?: number | null;
  batteryCycles?: number | null;
  backupReservePct?: number | null;
}

export type TeslaChargingState = 'Charging' | 'Complete' | 'Disconnected' | 'Stopped';

export interface TeslaTpmsState {
  fl: number;
  fr: number;
  rl: number;
  rr: number;
}

export interface TeslaState {
  name: string;
  subtitle: string;
  imageUrl: string;
  batterySoc: number;
  rangeKm: number | null;
  chargingState: TeslaChargingState;
  chargerConnected: boolean;
  chargingPowerKw: number;
  energyAddedKwh: number;
  parkingBrakeOn: boolean;
  timeToFullHours: number | null;
  chargingRateKmh: number | null;
  tpms: TeslaTpmsState;
  chargeLimit: number | null;
  insideTempC: number;
  targetTempC: number;
  climateOn: boolean;
  locked: boolean;
  sentryOn: boolean;
  frunkOpen: boolean;
  trunkOpen: boolean;
}

export interface CameraState {
  id: string;
  name: string;
  entity_id: string;
  previewUrl: string;
  online: boolean;
}

export interface SensorState {
  id: string;
  name: string;
  entity_id: string;
  kind: SensorKind;
  triggered: boolean; // open for door, motion for motion, wet/leak for leak
  lastChanged: number;
}

export interface SecurityState {
  alarmMode: AlarmMode | null;
  hasAlarmEntity: boolean;
  garageDoor: GarageDoorState;
  cameras: CameraState[];
  sensors: SensorState[];
}

export interface RoomClimateState {
  id: string;
  name: string;
  tempC: number | null;
  humidity: number | null;
}

export interface HeatingState {
  name: string;
  mode: HeatPumpMode;
  indoorTempC: number;
  targetTempC: number;
  outdoorTempC: number;
  supplyTempC: number | null;
  returnTempC: number | null;
  dhwTempC: number | null;
  dhwTargetC: number | null;
  dhwBoost: boolean;
  hasDhwControl: boolean;
  powerW: number | null;
  cop: number | null;
  dailyEnergyKwh: number | null;
  dhwDailyEnergyKwh: number | null;
  rooms?: RoomClimateState[];
}

export interface ApplianceState {
  id: string;
  name: string;
  icon: ApplianceIconType;
  status: ApplianceStatus;
  program: string;
  phase: string;
  progress: number; // 0..100
  remainingMinutes: number;
  powerW: number;
  todayKwh: number | null;
  hasProgressSensor: boolean;
}

export interface WaterState {
  todayM3: number;
  todayLiters: number;
  leakDetected: boolean;
  flowLMin: number | null;
  monthM3: number | null;
  entityId: string;
  leakEntity: string;
}

export interface PersonState {
  name: string;
  location: string;
  isHome: boolean;
  batteryLevel: number;
  batteryState: string;
  isCharging: boolean;
  personEntity: string;
  batteryLevelEntity: string;
  batteryStateEntity: string;
}

export interface MoonState {
  phase: MoonPhaseId;
  label: string;
  illuminationPct: number;
  entityId: string;
}

export interface WeatherState {
  condition: WeatherCondition;
  label: string;
  tempC: number;
  humidity: number | null;
  windSpeedKmh: number | null;
  pressureHpa: number | null;
  entityId: string;
}

export type SunPhase =
  | 'night'
  | 'twilight'
  | 'dawn'
  | 'morning'
  | 'noon'
  | 'afternoon'
  | 'golden'
  | 'dusk';

export interface SunState {
  elevation: number;
  azimuth: number;
  rising: boolean;
  aboveHorizon: boolean;
  phase: SunPhase;
  phaseLabel: string;
  entityId: string;
}
