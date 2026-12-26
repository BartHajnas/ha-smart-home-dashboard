# Smart Home Dashboard Documentation

## Quick Start
1. Install the **Smart Home Dashboard** add-on.
2. Enable **Start on boot**, **Watchdog**, and **Show in sidebar**.
3. Click **Start** and open **Smart Home** from the Home Assistant sidebar.

By default (`demo_mode: false`), the add-on automatically connects to Home Assistant Core via the Supervisor WebSocket API (`SUPERVISOR_TOKEN`) and works seamlessly over both local LAN and remote access through **Home Assistant Ingress** (`ingress: true`).

## Configuration
All entity mappings are pre-configured in the **Configuration** tab (YAML mode) and merged over `default-config.json`. You can customize any entity ID (lights, switches, PV/EcoFlow/grid sensors, Tesla ESP32 sensors, cameras, garage door, Altherma heat pump, water meter, person & iPhone battery) and restart the add-on.

To preview with simulated data at any time, either set `demo_mode: true` in Configuration or click the connection badge in the top-right header.
