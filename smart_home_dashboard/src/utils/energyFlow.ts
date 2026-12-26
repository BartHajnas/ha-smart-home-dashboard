import { EnergyState } from '../types';

export const FLOW_THRESHOLD_W = 30;

export interface ComputedEnergyFlows {
  solarActive: boolean;
  batteryCharging: boolean;
  batteryDischarging: boolean;
  gridImporting: boolean;
  gridExporting: boolean;
  // Exact physical directional flows (Watts >= 0)
  pvToHomeW: number;
  pvToBatteryW: number;
  pvToGridW: number;
  battToHomeW: number;
  gridToHomeW: number;
  gridToBattW: number;
  // Live House Power Supply Mix (sums cleanly to 100% when house load >= threshold)
  solarPct: number;
  battPct: number;
  gridPct: number;
  // Live House Self-Sufficiency (% of House Usage covered by PV + EcoFlow)
  selfSufficiency: number;
}

/**
 * Conservation-of-energy waterfall solver for PV, EcoFlow Battery, House Usage, and Grid.
 * Accurately handles every real-world scenario:
 * 1. Sunny surplus (PV -> House + Battery Charge + Grid Export)
 * 2. Evening peak (PV + Battery Discharge + Grid Import -> House)
 * 3. Night battery only (Battery Discharge -> House, Grid 0 W)
 * 4. Night grid charging (Grid Import -> House + Battery Charge)
 * 5. Cloudy day + forced grid battery charging (PV -> House, Grid -> House + Battery Charge)
 * 6. Partial PV surplus + grid assisting fast battery charge (PV -> House + Battery, Grid -> Battery)
 */
export function computeEnergyFlows(
  energy: Pick<
    EnergyState,
    'solarW' | 'homeW' | 'batteryChargingW' | 'batteryDischargingW' | 'gridImportW' | 'gridExportW'
  >
): ComputedEnergyFlows {
  const pv = Math.max(0, energy.solarW);
  const load = Math.max(0, energy.homeW);
  const battChg = Math.max(0, energy.batteryChargingW);
  const battDis = Math.max(0, energy.batteryDischargingW);
  const gridImp = Math.max(0, energy.gridImportW);
  const gridExp = Math.max(0, energy.gridExportW);

  const solarActive = pv >= FLOW_THRESHOLD_W;
  const batteryCharging = battChg >= FLOW_THRESHOLD_W;
  const batteryDischarging = battDis >= FLOW_THRESHOLD_W;
  const gridImporting = gridImp >= FLOW_THRESHOLD_W;
  const gridExporting = gridExp >= FLOW_THRESHOLD_W;

  let pvRem = solarActive ? pv : 0;
  let loadRem = load;
  let chgRem = batteryCharging ? battChg : 0;
  let disRem = batteryDischarging ? battDis : 0;
  let impRem = gridImporting ? gridImp : 0;

  // 1. Solar PV feeds House Usage first
  const pvToHomeW = Math.min(pvRem, loadRem);
  pvRem -= pvToHomeW;
  loadRem -= pvToHomeW;

  // 2. Remaining Solar PV charges EcoFlow Battery
  const pvToBatteryW = Math.min(pvRem, chgRem);
  pvRem -= pvToBatteryW;
  chgRem -= pvToBatteryW;

  // 3. Remaining Solar PV exports to Grid (tolerant of minor async HA sensor polling skew)
  const pvToGridW =
    solarActive && gridExporting
      ? Math.max(Math.min(pvRem, gridExp), !batteryDischarging ? gridExp : 0)
      : 0;

  // 4. EcoFlow Battery Discharge feeds remaining House Usage
  const battToHomeW = Math.min(disRem, loadRem);
  disRem -= battToHomeW;
  loadRem -= battToHomeW;

  // 5. Grid Import feeds remaining House Usage, then remaining EcoFlow Battery Charging
  const gridToHomeW = Math.min(impRem, loadRem);
  impRem -= gridToHomeW;
  loadRem -= gridToHomeW;

  const gridToBattW = gridImporting && batteryCharging ? Math.min(impRem, chgRem) : 0;

  // 6. Live House Power Sources (%) & Self-Sufficiency (%)
  const houseSupplied = pvToHomeW + battToHomeW + gridToHomeW;
  let solarPct = 0;
  let battPct = 0;
  let gridPct = 0;
  let selfSufficiency = 100;

  if (load >= FLOW_THRESHOLD_W && houseSupplied > 0) {
    solarPct = Math.round((pvToHomeW / houseSupplied) * 100);
    battPct = Math.round((battToHomeW / houseSupplied) * 100);
    if (solarPct + battPct > 100) {
      battPct = 100 - solarPct;
    }
    gridPct = Math.max(0, 100 - solarPct - battPct);
    selfSufficiency = Math.max(0, Math.min(100, 100 - gridPct));
  } else if (load >= FLOW_THRESHOLD_W) {
    gridPct = gridImporting ? 100 : 0;
    selfSufficiency = 100 - gridPct;
  }

  return {
    solarActive,
    batteryCharging,
    batteryDischarging,
    gridImporting,
    gridExporting,
    pvToHomeW,
    pvToBatteryW,
    pvToGridW,
    battToHomeW,
    gridToHomeW,
    gridToBattW,
    solarPct,
    battPct,
    gridPct,
    selfSufficiency,
  };
}
