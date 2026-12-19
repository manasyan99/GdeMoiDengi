import { Shift, ShiftType, SchedulePattern } from '../types/shift';
import { getLocalDateStr, parseLocalDate } from '../utils/date';

export const PRESET_PATTERNS: SchedulePattern[] = [
  {
    id: '2_2',
    name: '2/2 (Два через два)',
    description: '2 рабочих смены по 12ч, 2 выходных',
    pattern: ['day', 'day', 'day_off', 'day_off'],
    defaultHours: 12,
  },
  {
    id: '2_2_dn',
    name: '2/2 (День / Ночь / 2 выходных)',
    description: '1 день (12ч), 1 ночь (12ч), 2 выходных',
    pattern: ['day', 'night', 'day_off', 'day_off'],
    defaultHours: 12,
  },
  {
    id: '3_3',
    name: '3/3 (Три через три)',
    description: '3 смены подряд по 12ч, 3 выходных',
    pattern: ['day', 'day', 'day', 'day_off', 'day_off', 'day_off'],
    defaultHours: 12,
  },
  {
    id: '5_2',
    name: '5/2 (Пятидневка Пн–Пт)',
    description: '5 рабочих дней по 8ч (Пн–Пт), Сб–Вс выходные',
    pattern: ['day', 'day', 'day', 'day', 'day', 'day_off', 'day_off'],
    defaultHours: 8,
  },
  {
    id: '1_3',
    name: '1/3 (Сутки через трое)',
    description: '24 часа смена, 3 суток отдыха',
    pattern: ['daily_24', 'day_off', 'day_off', 'day_off'],
    defaultHours: 24,
  },
  {
    id: '1_2',
    name: '1/2 (Сутки через двое)',
    description: '24 часа смена, 2 суток отдыха',
    pattern: ['daily_24', 'day_off', 'day_off'],
    defaultHours: 24,
  },
  {
    id: '4_2',
    name: '4/2 (Четыре через два)',
    description: '4 рабочих дня, 2 выходных',
    pattern: ['day', 'day', 'day', 'day', 'day_off', 'day_off'],
    defaultHours: 10,
  },
];

export interface GenerateScheduleParams {
  startDate: string; // YYYY-MM-DD
  targetYear: number;
  targetMonth: number; // 0-11
  pattern: ShiftType[];
  patternId?: string;
  monthsCount?: number; // 1, 3, 6, 12
  shiftHours: number;
  nightHours: number;
  existingShifts: Shift[];
  employeeId?: string;
}

export function generateScheduleForMonth(params: GenerateScheduleParams): Shift[] {
  const {
    startDate,
    targetYear,
    targetMonth,
    pattern,
    patternId,
    monthsCount = 1,
    shiftHours,
    nightHours,
    existingShifts,
    employeeId = 'emp_default',
  } = params;

  if (pattern.length === 0) return existingShifts;

  const cycleStart = parseLocalDate(startDate);
  cycleStart.setHours(0, 0, 0, 0);

  const patternLength = pattern.length;
  const updatedShifts = [...existingShifts];
  const todayStr = getLocalDateStr();

  for (let mOffset = 0; mOffset < Math.max(1, monthsCount); mOffset++) {
    const monthDate = new Date(targetYear, targetMonth + mOffset, 1);
    const y = monthDate.getFullYear();
    const m = monthDate.getMonth();
    const daysInMonth = new Date(y, m + 1, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(y, m, day);
      currentDate.setHours(0, 0, 0, 0);

      const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      let shiftType: ShiftType;
      if (patternId === '5_2') {
        // Real Mon–Fri work, Sat–Sun day_off
        const dayOfWeek = currentDate.getDay(); // 0 = Sun, 6 = Sat
        shiftType = dayOfWeek === 0 || dayOfWeek === 6 ? 'day_off' : 'day';
      } else {
        // Calculate offset in days from cycleStart
        const diffTime = currentDate.getTime() - cycleStart.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        const patternIndex = ((diffDays % patternLength) + patternLength) % patternLength;
        shiftType = pattern[patternIndex];
      }

      const isWork = shiftType !== 'day_off' && shiftType !== 'vacation' && shiftType !== 'sick';
      const isNight = shiftType === 'night';
      const isDaily = shiftType === 'daily_24';

      const hours = isWork ? (isDaily ? 24 : shiftHours) : 0;
      const nightHrs = isNight ? (nightHours > 0 ? nightHours : 8) : (isDaily ? 8 : 0);

      const existingIndex = updatedShifts.findIndex(
        s => s.date === dateStr && (s.employeeId === employeeId || (!s.employeeId && employeeId === 'emp_default'))
      );

      const newShift: Shift = {
        id: existingIndex >= 0 ? updatedShifts[existingIndex].id : `shift-${employeeId}-${dateStr}`,
        date: dateStr,
        type: shiftType,
        isCompleted: dateStr <= todayStr,
        hoursWorked: hours,
        nightHours: nightHrs,
        overtimeHours: 0,
        isHoliday: false,
        bonus: 0,
        deduction: 0,
        tips: existingIndex >= 0 ? (updatedShifts[existingIndex].tips || 0) : 0,
        notes: existingIndex >= 0 ? updatedShifts[existingIndex].notes : '',
        employeeId,
      };

      if (existingIndex >= 0) {
        updatedShifts[existingIndex] = newShift;
      } else {
        updatedShifts.push(newShift);
      }
    }
  }

  return updatedShifts.sort((a, b) => a.date.localeCompare(b.date));
}
