// Estimates for AY 2026-27. The portal's own computation is final.
export const RULES = {
  year: '2026-2027',
  slabs: [
    [400000, 0],
    [300000, 0.10],
    [400000, 0.15],
    [500000, 0.20],
    [2000000, 0.25],
    [Infinity, 0.30],
  ],
  salaryExemptMax: 500000,
  salaryExemptFraction: 1 / 3,
  rebateRateOnInvestment: 0.10,
  rebateCapOfTaxable: 0.03,
  rebateMax: 750000,
  dpsAnnualCap: 120000,
  minimumTax: 5000,
};

export function slabTax(income, slabs = RULES.slabs) {
  let left = Math.max(0, income), tax = 0;
  for (const [width, rate] of slabs) {
    const part = Math.min(left, width);
    tax += part * rate;
    left -= part;
    if (left <= 0) break;
  }
  return Math.round(tax);
}

const CRORE = 10000000;
// Vehicles that are not a "motor car" for the surcharges and the car advance tax.
const notMotorCar = v => /motor ?cycle|bike|truck|rickshaw|\bbus\b|^pickup/i.test(v.type || '');
const flatRateVehicle = v => /micro ?bus|double.?cabin/i.test(v.type || '');
const byBand = (bands, n) => bands.find(([max]) => n <= max)[1];

export const motorCars = vehicles => (vehicles || []).filter(v => !notMotorCar(v));

// Net wealth surcharge, as a fraction of the income tax payable.
// shortcut: no minimum surcharge is modelled, the sources read give none; add one if the Act has it.
export function netWealthSurchargeRate(netWealth, carCount = 0, housePropertySqft = 0) {
  if (netWealth > 50 * CRORE) return 0.35;
  if (netWealth > 20 * CRORE) return 0.30;
  if (netWealth > 10 * CRORE) return 0.20;
  if (netWealth > 4 * CRORE || carCount > 1 || housePropertySqft > 8000) return 0.10;
  return 0;
}

// Advance tax for one vehicle for one year (section 153). Credited in the return when paid.
// shortcut: one flat table, no higher rate for a second car; check section 153 if you own two.
export function carAdvanceTax(v) {
  if (flatRateVehicle(v)) return 40000;
  if (notMotorCar(v)) return 0;
  if (v.kw) return byBand([[200, 25000], [300, 50000], [400, 75000], [Infinity, 100000]], v.kw);
  return byBand([[1500, 25000], [2000, 50000], [2500, 75000], [3000, 200000], [3500, 250000], [4500, 400000], [Infinity, 500000]], v.cc || 0);
}

// Environmental surcharge: second and further motor cars, the lowest-rate car left out, electric cars not charged.
// Collected at registration or fitness renewal; not part of the return's tax.
export function environmentalSurcharge(vehicles) {
  const cars = motorCars(vehicles);
  if (cars.length < 2) return 0;
  const rates = cars.map(v => v.kw ? 0 : byBand([[1500, 25000], [2000, 50000], [2500, 75000], [3000, 150000], [3500, 200000], [Infinity, 350000]], v.cc || 0));
  return rates.reduce((s, x) => s + x, 0) - Math.min(...rates);
}
