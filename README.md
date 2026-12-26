# Smart Home Dashboard — Home Assistant Add-on Repository

Apple Liquid Glass Home Assistant dashboard engineered for a **wall-mounted iPad Pro** (`1376×1032` zero-scroll 24-column Bento layout), iPad Pro 11", Portrait, and Mobile (`390×844`) — with native Home Assistant Ingress (`ingress: true`) for seamless LAN and remote access.

[![Open your Home Assistant instance and show the add add-on repository dialog with a specific repository URL pre-filled.](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2FBartHajnas%2Fha-smart-home-dashboard)

## Highlights (`v0.4.5`)
- **Header Presence & iPhone Telemetry**: `person.mrjelly` + animated iPhone battery & charging indicator (`sensor.bart_hajnass_iphone_battery_level`, `sensor.bart_hajnass_iphone_battery_state`).
- **Energy Flow Hero (New House 758 G1)**: Kirchhoff-verified live power-flow solver (`PV`, `EcoFlow`, `House`, `Grid`) with fiber-optic comet streams scaled to live wattage, 4 realistic 3D animated icons, and a live House Power Sources balance bar.
- **Tesla Model Y (ESP32 Live Telemetry)**: All 10 `tesla_esp32_*` sensors (`battery`, `charger`, `charging`, `charger_power`, `energy_added`, `parking_brake`, 4-wheel `tpms`), underbody induction glow + rising energy particles, and a top-down Model Y chassis + HV battery pack + TPMS popup.
- **Security & Access**: Dual camera feeds (`camera.front`, `camera.foscam_garden`), animated New House 758 G1 garage door (`cover.drzwi_garazowe`), and 6 door/motion/leak sensors.
- **Altherma Heat Pump**: Draggable circular SVG thermostat dial (`climate.altherma_room_temperature`), indoor/outdoor temps, flow/return, COP, and DHW tank controls.
- **Appliances & Water**: Washer (`sensor.pralka_energy_power`), Dryer, and Water Today (`sensor.watermeter_water_today` converted from m³ to Liters + `binary_sensor.watermeter_water_leak`).
- **Lighting & Devices**: 5 drag-to-dim Liquid Glass light cards (including grouped `Living Room Night 1 & 2`) and 5 realistic animated device cards (metaball Lava Lamp, Water Pump, Aroma, Charger, TV).

## Installation in Home Assistant

1. Open Home Assistant → **Settings → Add-ons → Add-on Store** (or **Settings → Apps → Install app**).
2. Click the **⋮** menu in the top-right corner → **Repositories**.
3. Paste this repository URL and click **Add**:
   ```text
   https://github.com/BartHajnas/ha-smart-home-dashboard
   ```
4. Refresh the store, open **Smart Home Dashboard**, and click **Install** (first Docker build takes ~1–2 minutes).
5. Enable **Start on boot**, **Watchdog**, and **Show in sidebar**, then click **Start** and **Open Web UI**.

## Local Development

```bash
cd smart_home_dashboard
npm install
npm run build
npm start
```

Run the 8-scenario energy-flow physics test suite:

```bash
cd smart_home_dashboard
node scripts/test-energy-flow.mjs
```
