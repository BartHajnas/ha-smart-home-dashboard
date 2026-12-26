import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outFile = path.join(rootDir, '.energy-flow-test-bundle.mjs');

// Bundle the actual production TypeScript solver with Vite's bundled esbuild
execFileSync(
  path.join(rootDir, 'node_modules', '.bin', 'esbuild'),
  [
    path.join(rootDir, 'src', 'utils', 'energyFlow.ts'),
    '--bundle',
    '--format=esm',
    '--platform=node',
    `--outfile=${outFile}`,
  ],
  { stdio: 'inherit' }
);

try {
  const { computeEnergyFlows } = await import(pathToFileURL(outFile).href);

  const cases = [
    {
      name: '1. Sunny Surplus (PV -> House + Battery Charge + Grid Export)',
      input: { solarW: 5420, homeW: 2150, batteryChargingW: 2150, batteryDischargingW: 0, gridImportW: 0, gridExportW: 1120 },
      expected: {
        pvToHomeW: 2150,
        pvToBatteryW: 2150,
        pvToGridW: 1120,
        battToHomeW: 0,
        gridToHomeW: 0,
        gridToBattW: 0,
        solarPct: 100,
        battPct: 0,
        gridPct: 0,
        selfSufficiency: 100,
      },
    },
    {
      name: '2. PV Full Battery Export Only (PV -> House + Grid Export, Battery idle)',
      input: { solarW: 4500, homeW: 1500, batteryChargingW: 0, batteryDischargingW: 0, gridImportW: 0, gridExportW: 3000 },
      expected: {
        pvToHomeW: 1500,
        pvToBatteryW: 0,
        pvToGridW: 3000,
        battToHomeW: 0,
        gridToHomeW: 0,
        gridToBattW: 0,
        solarPct: 100,
        battPct: 0,
        gridPct: 0,
        selfSufficiency: 100,
      },
    },
    {
      name: '3. Evening Peak (PV + EcoFlow Discharge + Grid Import -> House)',
      input: { solarW: 420, homeW: 3220, batteryChargingW: 0, batteryDischargingW: 1860, gridImportW: 940, gridExportW: 0 },
      expected: {
        pvToHomeW: 420,
        pvToBatteryW: 0,
        pvToGridW: 0,
        battToHomeW: 1860,
        gridToHomeW: 940,
        gridToBattW: 0,
        solarPct: 13,
        battPct: 58,
        gridPct: 29,
        selfSufficiency: 71,
      },
    },
    {
      name: '4. Night Battery Only (EcoFlow Discharge -> House, Grid 0 W)',
      input: { solarW: 0, homeW: 1480, batteryChargingW: 0, batteryDischargingW: 1480, gridImportW: 0, gridExportW: 0 },
      expected: {
        pvToHomeW: 0,
        pvToBatteryW: 0,
        pvToGridW: 0,
        battToHomeW: 1480,
        gridToHomeW: 0,
        gridToBattW: 0,
        solarPct: 0,
        battPct: 100,
        gridPct: 0,
        selfSufficiency: 100,
      },
    },
    {
      name: '5. Night Grid Charging (Grid Import -> House + Battery Charge)',
      input: { solarW: 0, homeW: 3530, batteryChargingW: 1650, batteryDischargingW: 0, gridImportW: 5180, gridExportW: 0 },
      expected: {
        pvToHomeW: 0,
        pvToBatteryW: 0,
        pvToGridW: 0,
        battToHomeW: 0,
        gridToHomeW: 3530,
        gridToBattW: 1650,
        solarPct: 0,
        battPct: 0,
        gridPct: 100,
        selfSufficiency: 0,
      },
    },
    {
      name: '6. Cloudy Day + Forced Grid Charging (PV -> House, Grid -> House + Battery Charge)',
      input: { solarW: 600, homeW: 1200, batteryChargingW: 1500, batteryDischargingW: 0, gridImportW: 2100, gridExportW: 0 },
      expected: {
        pvToHomeW: 600,
        pvToBatteryW: 0,
        pvToGridW: 0,
        battToHomeW: 0,
        gridToHomeW: 600,
        gridToBattW: 1500,
        solarPct: 50,
        battPct: 0,
        gridPct: 50,
        selfSufficiency: 50,
      },
    },
    {
      name: '7. Partial PV + Grid Assisting Fast Battery Charge (PV -> House + Batt, Grid -> Batt)',
      input: { solarW: 2500, homeW: 1000, batteryChargingW: 2200, batteryDischargingW: 0, gridImportW: 700, gridExportW: 0 },
      expected: {
        pvToHomeW: 1000,
        pvToBatteryW: 1500,
        pvToGridW: 0,
        battToHomeW: 0,
        gridToHomeW: 0,
        gridToBattW: 700,
        solarPct: 100,
        battPct: 0,
        gridPct: 0,
        selfSufficiency: 100,
      },
    },
    {
      name: '8. Zero Load / Idle Sensor Edge Case (No NaN or div-by-zero)',
      input: { solarW: 0, homeW: 0, batteryChargingW: 0, batteryDischargingW: 0, gridImportW: 0, gridExportW: 0 },
      expected: {
        pvToHomeW: 0,
        pvToBatteryW: 0,
        pvToGridW: 0,
        battToHomeW: 0,
        gridToHomeW: 0,
        gridToBattW: 0,
        solarPct: 0,
        battPct: 0,
        gridPct: 0,
        selfSufficiency: 100,
      },
    },
  ];

  for (const tc of cases) {
    const res = computeEnergyFlows(tc.input);
    for (const [key, val] of Object.entries(tc.expected)) {
      assert.equal(res[key], val, `${tc.name} -> expected ${key}=${val}, got ${res[key]}`);
    }
    if (tc.input.homeW >= 30) {
      assert.equal(res.solarPct + res.battPct + res.gridPct, 100, `${tc.name} -> percentages must sum to 100`);
    }
    console.log(`PASS: ${tc.name}`);
  }
  console.log(`\nAll ${cases.length} energy flow physical scenarios verified!`);
} finally {
  if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
}
