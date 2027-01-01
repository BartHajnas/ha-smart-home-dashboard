# Changelog

## 0.5.10
- Added Home Assistant add-on `icon.png` (512×512) and `logo.png` (256×256).
- Updated the Energy Flow house image URL (`house_image_url`).

## 0.5.9
- Added iPad battery level (`sensor.ipad_battery_level`) and charging state (`sensor.ipad_battery_state`) telemetry to the **Charger** switch card and details popup.

## 0.5.8
- **Smart Battery & GPU Optimization** (preserving all Liquid Glass styles, solar sky, and icon/energy animations):
  - Set default automatic screen sleep to **2 minutes (`120s`)** with **True Deep-Sleep Unmount**: when asleep, the dashboard unmounts all cards, SVG `<animateMotion>`, `backdrop-filter` glass layers, and live camera streams, rendering only an OLED-black `#000000` sleep screen with a dim static clock while keeping instant PIR motion / touch wake-up.
  - Stopped imperceptible background `.orb-1/2/3` drift under 16+ `backdrop-filter` glass layers so WebKit/iPadOS caches frosted glass instead of recomputing blur at 60–120 FPS continuously.
  - Added `visibilitychange` background pause (`.power-paused`) to freeze animations and pause camera polling whenever the app/tab is minimized.
  - Replaced React `setState` loops inside `requestAnimationFrame` (`AnimatedNumber`, `EnergyFlowCard` `PowerValue`) with direct DOM `textContent` updates (zero React re-renders per frame) and replaced the 5-second `idleTick` re-render interval with event-driven `setTimeout` timers.
  - Tuned overview camera thumbnail polling from `4s` to `12s` (3× less Wi-Fi/JPEG decode power; full `MJPEG Stream` / `1s` remains instant when tapping a camera).

## 0.5.7
- Elevated all popups to a 2026 Apple Liquid Glass showcase standard:
  - **WeatherPopup**: Condition-reactive atmospheric hero (animated CSS rain, drifting snow, clear-night stars, sunny glow) with Dew Point + **3 SVG Instruments** (Humidity circular ring, Wind Compass, Semi-Circular Analog Barometer).
  - **MoonPhasePopup**: Celestial starfield hero + **29.5-Day Lunar Cycle** progress track alongside Illumination.
  - **TeslaPopup**: **Model Y Showroom Hero** with **10-Cell Segmented EV Battery Bar**, rear-left Charge Port induction dot, and `Nominal 2.9 bar` TPMS reference.
  - **EnergyPopup**: **Dual Concentric Ring** (Self-Sufficiency + EcoFlow SoC), live **Now** vertical hairline on the 24h chart, and **Grid Cleanliness** tier (`Clean` / `Moderate` / `High`).
  - **HeatingPopup**: **28-Tick Precision Thermostat Dial** with active target dot, DHW luminous slider thumb, and single-line BTHome room humidity cards.
  - **SecurityPopup, LightPopup, SwitchPopup, WaterPopup & PersonPopup**: Camera viewfinder reticle corners, Garage Door position bar, dynamic Light Cone Beam + slider thumbs, pulsing Switch aura, dual drifting Water waves, and Presence Radar Rings.

## 0.5.6
- Redesigned every dashboard popup with a unified, GPU-safe **Apple Liquid Glass** design system (`Modal` accent washes, header icon badges, and live status pills):
  - **EnergyPopup**: Self-Sufficiency radial SVG ring, EcoFlow SoC/health bar, icon-enhanced KPIs, and enhanced 24h solar vs. home chart.
  - **TeslaPopup**: Battery & Range hero strip, zero-blur SVG chassis/brake glow, icon KPIs, and collapsible ESP32 entity drawer.
  - **SecurityPopup**: Live alert count badge, dynamic Garage Door state card, and rich icon-badged sensor tiles.
  - **HeatingPopup**: Interactive circular Thermostat Dial hero with integrated steppers, HomeKit-style luminous DHW target slider, and BTHome room humidity bars.
  - **AppliancePopup & WaterPopup**: Circular SVG progress ring + connected step timeline for Washer/Dryer, and liquid-wave hero + daily usage benchmark bar for Water.
  - **LightPopup & SwitchPopup**: Luminous HomeKit-style pill sliders for brightness and color temperature, tactile 4-card scene presets, and glowing halo rings.
  - **WeatherPopup, MoonPhasePopup, PersonPopup & ConfigInfoPopup**: Progress/battery meters, sky color swatches, and collapsible entity mapping drawers.

## 0.5.5
- Added a subtle, GPU-safe **Solar-Position Atmospheric Sky Backdrop** (`SolarSkyBackdrop`) driven by Home Assistant `sun.sun` (`elevation`, `azimuth`, `rising`) and fallback `sensor.kitchen_led_sun_elevation`, smoothly shifting horizon glow, sky tint, and stars across Night, Dawn, Morning, Noon, Golden Hour, and Dusk without any `filter: blur`.
- Added **Solar Sky Atmosphere** live readout and phase preview buttons (`Auto`, `Dawn`, `Noon`, `Golden`, `Dusk`, `Night`) inside the Connection & Settings popup.

## 0.5.4
- Added **Moon Phase** (`sensor.moon_phase`) and **Mini-Weather** (`weather.forecast_home`) Liquid Glass capsules in the top header with animated zero-filter SVG icons and detail popups.
- Rebuilt the Bento grid on a unified **20-column** layout (`12/8`, `8/6/6`, `5 × 4`) so all vertical section dividers align within `0.0–0.4 px` on iPad Pro.
- Redesigned the **Charger** switch icon as a single sleek 3D circular fast-charge emblem and gently enlarged icons across cards (`42px–48px`).
- Added **Garage Door 1s hold-to-toggle** protection, **Smart Alerts** strip (0 px when clear), **45s popup idle auto-close**, **Night Dimmer**, and **PIR + iPad Camera Motion Sleep** (`binary_sensor.ipad_camera_motion` + 4 PIR sensors).
- Added `/api/camera_stream/:entityId` **MJPEG Stream / 1s Snapshots** toggle in the Security camera popup and dark Liquid Glass styling for `.mini-action-btn`.
- Wired real HA entities in popups: **PV Forecast Today/Tomorrow, Grid CO₂, EcoFlow SoH/Cycles/Reserve** (`EnergyPopup`), **BTHome Room Sensors** (`HeatingPopup`), and **Tesla Time to Full & Charge Rate** (`TeslaPopup`).

## 0.5.3
- Stabilized all dashboard card callbacks in `App.tsx` with `useCallback` and updated `LightCard`/`SwitchCard` callback signatures so `React.memo` prevents unnecessary re-renders when unrelated state or the header clock updates.
- Removed the remaining main-screen SVG `<feGaussianBlur>` filter from `EnergyFlowCard.tsx` (`FiberCometConduit`) and replaced it with a zero-filter layered optical bloom for consistent WebKit/iPadOS GPU stability.
- Updated `ConfigInfoPopup` version label to `v0.5.3`.

## 0.5.2
- Eliminated iPad/WebKit card flickering and Heat Pump orange glow drop-outs by removing SVG `<feGaussianBlur>` from `HeatingCard`, replacing it with a zero-filter layered glow arc, removing `anim-soft-pulse` opacity cycling in `RealisticHeatPumpIcon`, and isolating `.liquid-card`, `.heating-aura`, and `.heating-inner` onto dedicated GPU layers (`isolation: isolate`, `contain: layout paint style`, `translateZ(0)`).
- Replaced continuous `filter: blur(110px)` on `.ambient-orb` elements with soft multi-stop radial gradients and tuned `.liquid-card` backdrop blur (`16px`) to eliminate tablet GPU tile eviction during long-running kiosk sessions.
- Filtered incoming Home Assistant WebSocket `state_changed` events to configured dashboard entities only (`collectWatchedEntities`), coalesced rapid event bursts (`120ms`), preserved `heating.mode` across transient `unavailable`/`unknown` states, and added shallow-equality bailouts + `React.memo` on all dashboard cards.

## 0.5.1
- Fixed Supervisor camera proxy URL construction (`buildHaApiUrl`) so `/api/camera_proxy/:entityId` preserves the `/core` path prefix under `http://supervisor/core` instead of hitting `http://supervisor/api/camera_proxy/...` (404), and added upstream HTTP status logging plus a 15s snapshot timeout.
- Replaced overlapping `setInterval` polling in `LiveCameraImage` with chained `setTimeout` scheduling so slow camera snapshots are never cancelled mid-flight.
- Added honest `LIVE`, `CONNECTING`, `OFFLINE`, and `DEMO` status pills and a dark Liquid Glass offline placeholder instead of showing static stock demo photos when a live camera is unavailable.

## 0.5.0
- Added authenticated `/api/camera/:entityId` proxy endpoint using native Node HTTP/HTTPS for live Home Assistant camera snapshots (`camera.front`, `camera.foscam_garden`) with zero-flicker preloaded polling.
- Updated `default-config.json` and `config.yaml` with verified live HA entities: Dryer (`sensor.tasmota_energy_power` + `sensor.tasmota_energy_today`), Washer (`sensor.pralka_energy_today`), Altherma (`leaving_water_temperature`, `tank_temperature`, `water_heater.altherma`, daily kWh), Tesla (`sensor.tesla_esp32_range`), Bedroom light group, Bathroom Fan (`switch.tasmota`), and Water Meter live flow & monthly totals.
- Eliminated silent demo fallbacks when connected to live HA (missing/unconfigured entities now render cleanly or `—` instead of simulated numbers).
- Switched `default-config.json` to `demo_mode: false` with optional `DEMO_MODE` env override so live HA connections boot directly into `Live HA`.
- Added realistic animated `fan` switch icon and fixed EcoFlow node temperature pill spacing.

## 0.4.5
- Verified Kirchhoff energy-flow solver (`computeEnergyFlows`) across all 8 physical scenarios (including mixed PV + grid battery charging) with automated unit tests.
- Added 4th Energy Demo scenario (`Battery Only`).
- Harmonized Row 1 hero card typography, padding, and status badge sizing across all cards.
- Replaced hardcoded SVG/entity IDs in `HeatingCard`, `EnergyPopup`, `SecurityPopup`, and `WaterPopup`.
- Improved power-only washer/dryer live status display when no remaining-time sensor is configured.
- Packaged as an official Home Assistant Add-on Repository (`demo_mode: false` default for live HA).

## 0.4.4
- Redesigned Energy Flow card with fiber-optic comet streams, 4 realistic 3D animated icons, clearer New House 758 G1 visibility, and live House Power Sources balance bar.
- Removed diagonal sweep overlay from Tesla card while keeping underbody induction glow and rising energy particles.

## 0.4.3
- Added `binary_sensor.tesla_esp32_charger` charger connection sensor.
- Replaced Tesla bottom dock with live ESP32 telemetry (`Plugged / Parked / TPMS`) and illuminated top-down HV battery pack visualization.

## 0.4.2
- Wired 9 Tesla ESP32 telemetry sensors (`battery`, `charging`, `charger_power`, `energy_added`, `parking_brake`, 4-wheel `tpms`).

## 0.4.1
- Added header presence & iPhone battery capsule (`person.mrjelly`, `sensor.bart_hajnass_iphone_battery_level`, `sensor.bart_hajnass_iphone_battery_state`).
