export function calculateEstimate(input) {
  const {
    monthlyBill, monthlyUnits, roofArea, tariff,
    peakSunHours = 4.8, performanceRatio = 0.78,
    installationCostPerKw = 55000, gridEmissionFactor = 0.716,
    subsidyEnabled = true
  } = input;

  const numbers = [monthlyBill, monthlyUnits, roofArea, tariff, peakSunHours,
    performanceRatio, installationCostPerKw, gridEmissionFactor];
  if (numbers.some(n => !Number.isFinite(Number(n)) || Number(n) < 0)) {
    throw new Error('Please provide valid non-negative numbers.');
  }
  if (tariff <= 0 || peakSunHours <= 0 || performanceRatio <= 0) {
    throw new Error('Tariff, sun hours and performance ratio must be greater than zero.');
  }

  // A practical roof-area planning assumption: approximately 100 sq.ft per kW.
  const roofCapacity = roofArea / 100;
  const billCapacity = monthlyUnits / (peakSunHours * 30 * performanceRatio);
  const systemKw = Math.max(0, Math.min(roofCapacity, billCapacity));
  const generationMonthly = systemKw * peakSunHours * 30 * performanceRatio;
  const unitsOffset = Math.min(monthlyUnits, generationMonthly);
  const monthlySavings = Math.min(monthlyBill, unitsOffset * tariff);
  const installationCost = systemKw * installationCostPerKw;
  // Illustrative central subsidy cap; eligibility and current rules must be verified.
  const subsidy = subsidyEnabled ? Math.min(78000, systemKw * 30000) : 0;
  const netCost = Math.max(0, installationCost - subsidy);
  const yearlySavings = monthlySavings * 12;
  const paybackYears = yearlySavings > 0 ? netCost / yearlySavings : null;
  const co2AvoidedMonthly = unitsOffset * gridEmissionFactor;

  return {
    systemKw: round(systemKw, 2),
    generationMonthly: round(generationMonthly, 1),
    monthlySavings: round(monthlySavings, 0),
    yearlySavings: round(yearlySavings, 0),
    installationCost: round(installationCost, 0),
    subsidy: round(subsidy, 0),
    netCost: round(netCost, 0),
    paybackYears: paybackYears === null ? null : round(paybackYears, 1),
    co2AvoidedMonthly: round(co2AvoidedMonthly, 1),
    assumptions: { peakSunHours, performanceRatio, installationCostPerKw, gridEmissionFactor }
  };
}
function round(value, digits) {
  return Number(value.toFixed(digits));
}
