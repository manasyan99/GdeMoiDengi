import { Shift, UserSettings, ShiftEarningsBreakdown, MonthCalculation } from '../types/shift';
import { getLocalDateStr, getYearMonthFromDateStr } from '../utils/date';

export function getEffectiveHourlyRate(settings: UserSettings): number {
  if (settings.payType === 'hourly') {
    return settings.hourlyRate;
  }
  if (settings.payType === 'shift') {
    const hours = settings.defaultShiftHours || 12;
    return settings.shiftRate / hours;
  }
  // monthly_salary
  const standardHours = settings.standardMonthlyHours || 168;
  return settings.monthlySalary / standardHours;
}

export function getTaxPercentage(settings: UserSettings): number {
  switch (settings.taxType) {
    case 'ndfl_13':
      return 13;
    case 'self_employed_4':
      return 4;
    case 'self_employed_6':
      return 6;
    case 'custom':
      return settings.customTaxPercent || 0;
    case 'none':
    default:
      return 0;
  }
}

export function calculateShiftEarnings(shift: Shift, settings: UserSettings): ShiftEarningsBreakdown {
  if (shift.type === 'day_off' || shift.type === 'vacation' || shift.type === 'sick') {
    return {
      basePay: 0,
      nightPay: 0,
      overtimePay: 0,
      holidayPay: 0,
      bonus: shift.bonus || 0,
      deduction: shift.deduction || 0,
      tips: shift.tips || 0,
      grossTotal: Math.max(0, (shift.bonus || 0) - (shift.deduction || 0)),
      tax: 0,
      netTotal: Math.max(0, (shift.bonus || 0) - (shift.deduction || 0)) + (shift.tips || 0),
    };
  }

  const effectiveHourly = getEffectiveHourlyRate(settings);
  const taxPercent = getTaxPercentage(settings);

  let basePay = 0;
  if (shift.customRate && shift.customRate > 0) {
    basePay = shift.customRate;
  } else if (settings.payType === 'hourly') {
    const regularHours = Math.max(0, shift.hoursWorked - (shift.overtimeHours || 0));
    basePay = regularHours * settings.hourlyRate;
  } else if (settings.payType === 'shift') {
    basePay = settings.shiftRate;
  } else {
    // monthly_salary
    const regularHours = Math.max(0, shift.hoursWorked - (shift.overtimeHours || 0));
    basePay = regularHours * effectiveHourly;
  }

  // Holiday multiplier (usually 2x base pay)
  let holidayPay = 0;
  if (shift.isHoliday) {
    holidayPay = basePay * ((settings.holidayMultiplier || 2.0) - 1.0);
  }

  // Overtime pay
  const overtimePay = (shift.overtimeHours || 0) * effectiveHourly * (settings.overtimeMultiplier || 1.5);

  // Night hours supplement (+20% or custom)
  const nightBonusRatio = (settings.nightBonusPercent || 20) / 100;
  const nightPay = (shift.nightHours || 0) * effectiveHourly * nightBonusRatio;

  const bonus = shift.bonus || 0;
  const deduction = shift.deduction || 0;
  const tips = shift.tips || 0;

  const grossTotal = Math.max(0, basePay + holidayPay + overtimePay + nightPay + bonus - deduction);

  // Tax calculation
  const taxableAmount = settings.taxIncludesTips ? (grossTotal + tips) : grossTotal;
  const tax = Math.round(taxableAmount * (taxPercent / 100));

  const netTotal = Math.max(0, grossTotal - tax) + (settings.taxIncludesTips ? 0 : tips);

  return {
    basePay: Math.round(basePay),
    nightPay: Math.round(nightPay),
    overtimePay: Math.round(overtimePay),
    holidayPay: Math.round(holidayPay),
    bonus,
    deduction,
    tips,
    grossTotal: Math.round(grossTotal),
    tax,
    netTotal: Math.round(netTotal),
  };
}

export function calculateMonthTotals(
  year: number,
  month: number, // 0-11
  shifts: Shift[],
  settings: UserSettings
): MonthCalculation {
  const monthShifts = shifts.filter(s => {
    const parsed = getYearMonthFromDateStr(s.date);
    return parsed.year === year && parsed.month === month;
  });

  const todayStr = getLocalDateStr();

  let totalShifts = 0;
  let completedShifts = 0;
  let plannedShifts = 0;
  let totalHours = 0;
  let nightHours = 0;
  let overtimeHours = 0;
  let holidayShiftsCount = 0;

  let grossEarned = 0;
  let taxAmount = 0;
  let netEarned = 0;
  let totalTips = 0;

  let plannedGrossEarned = 0;
  let plannedNetEarned = 0;

  let advanceNet = 0; // 1-15 day
  let finalPayNet = 0; // 16-31 day

  for (const shift of monthShifts) {
    const isWorkShift = shift.type !== 'day_off' && shift.type !== 'vacation' && shift.type !== 'sick';
    if (isWorkShift) {
      totalShifts++;
      totalHours += shift.hoursWorked || 0;
      nightHours += shift.nightHours || 0;
      overtimeHours += shift.overtimeHours || 0;
      if (shift.isHoliday) holidayShiftsCount++;
    }

    const breakdown = calculateShiftEarnings(shift, settings);
    const { day: dayNum } = getYearMonthFromDateStr(shift.date);

    const isDone = shift.isCompleted !== undefined ? shift.isCompleted : shift.date <= todayStr;

    if (isDone) {
      if (isWorkShift) completedShifts++;
      grossEarned += breakdown.grossTotal;
      taxAmount += breakdown.tax;
      netEarned += breakdown.netTotal;
      totalTips += breakdown.tips;
    } else {
      if (isWorkShift) plannedShifts++;
      plannedGrossEarned += breakdown.grossTotal;
      plannedNetEarned += breakdown.netTotal;
    }

    // Advance vs Final Pay (includes all shifts planned and completed for clarity)
    if (dayNum <= 15) {
      advanceNet += breakdown.netTotal;
    } else {
      finalPayNet += breakdown.netTotal;
    }
  }

  // If monthly_salary mode and all standard hours worked or anticipated:
  const forecastGrossTotal = grossEarned + plannedGrossEarned;
  const forecastNetTotal = netEarned + plannedNetEarned;

  const targetEarnings = settings.monthlyTargetEarnings || 80000;
  const targetProgressPercent = targetEarnings > 0 ? Math.min(100, Math.round((netEarned / targetEarnings) * 100)) : 0;

  const effectiveShifts = completedShifts > 0 ? completedShifts : (totalShifts > 0 ? totalShifts : 1);
  const effectiveHours = totalHours > 0 ? totalHours : 1;

  const averagePerShift = Math.round(netEarned / effectiveShifts);
  const averagePerHour = Math.round(netEarned / effectiveHours);

  return {
    year,
    month,
    totalShifts,
    completedShifts,
    plannedShifts,
    totalHours,
    nightHours,
    overtimeHours,
    holidayShiftsCount,
    grossEarned,
    taxAmount,
    netEarned,
    totalTips,
    plannedGrossEarned,
    plannedNetEarned,
    forecastGrossTotal,
    forecastNetTotal,
    advanceNet,
    finalPayNet,
    targetEarnings,
    targetProgressPercent,
    averagePerShift,
    averagePerHour,
  };
}

export function formatCurrency(amount: number, currency: string = '₽'): string {
  return `${amount.toLocaleString('ru-RU')} ${currency}`;
}
