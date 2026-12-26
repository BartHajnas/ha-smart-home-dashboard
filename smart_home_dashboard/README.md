# Smart Home Dashboard — Home Assistant Add-on (v0.4.5)

Apple Liquid Glass single-page Home Assistant dashboard engineered for a wall-mounted **iPad Pro** (zero-scroll Bento grid) and responsive mobile/tablet screens. Runs natively inside Home Assistant via **Ingress** so it works identically on your local network and remotely (Nabu Casa, Cloudflare Tunnel, Reverse Proxy, or VPN).

## Highlights

- **Real-Time Energy Flow (New House 758 G1)** — Fiber-optic animated energy flow linking PV Solar, EcoFlow Battery Storage (SOC & temperature), Smart House Load, and Grid Import/Export with Kirchhoff-verified power routing and speed proportional to live wattage.
- **Tesla Model Y ESP32 Card & Chassis Popup** — Live battery SOC, plug/charging state, charger power, energy added, parking brake, underbody emerald induction glow with rising particles, and a top-down chassis popup with 4-wheel TPMS pressure indicators.
- **Security & Garage** — Live camera feeds (`Front`, `Garden`), animated garage door control, main door sensor, water leak alert, and multi-zone motion telemetry.
- **Altherma Heat Pump** — Indoor/outdoor temperatures, animated thermal gauge, mode control, DHW temperature, power draw, and COP breakdown popup.
- **Appliances & Water** — Washing Machine & Dryer live wattage/status cards plus daily water meter (m³ converted cleanly to liters) and leak status.
- **Animated Lighting & Switches** — Kitchen Hob, Kitchen Sink, Kitchen LED Strip (RGB), Living Room Night Lights (group + individual sub-lights), Hallway Main, plus Lava Lamp, Water Pump, Aroma, Charger, and TV with realistic animated SVG icons and rich detail popups.
- **Header Presence & Phone Status** — Live person presence (`Home` / `Away`) and iPhone battery level & charging capsule.

## Configuration

All Home Assistant entity IDs are pre-configured in the Add-on **Configuration** tab (`options`) with `demo_mode: false` so the dashboard connects directly to your Home Assistant instance via the built-in Supervisor API (`SUPERVISOR_TOKEN`). You can switch `demo_mode: true` at any time to preview all interactive scenarios without live sensors.

See the **Documentation** tab (`DOCS.md`) for full setup instructions.
