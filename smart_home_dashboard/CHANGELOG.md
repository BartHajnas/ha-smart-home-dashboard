# Changelog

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
