import { Shift, UserSettings, Employee } from '../types/shift';

const STORAGE_SHIFTS_KEY = 'gdemoidengi_shifts_v1';
const STORAGE_SETTINGS_KEY = 'gdemoidengi_settings_v1';
const STORAGE_EMPLOYEES_KEY = 'gdemoidengi_employees_v1';
const STORAGE_ACTIVE_EMPLOYEE_KEY = 'gdemoidengi_active_employee_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  payType: 'shift',
  hourlyRate: 350,
  shiftRate: 3800,
  monthlySalary: 75000,
  standardMonthlyHours: 168,
  defaultShiftHours: 12,
  defaultNightHours: 4,
  nightBonusPercent: 20,
  overtimeMultiplier: 1.5,
  holidayMultiplier: 2.0,
  taxType: 'ndfl_13',
  customTaxPercent: 13,
  taxIncludesTips: false,
  currency: '₽',
  monthlyTargetEarnings: 85000,
  language: 'ru',
  reminderEnabled: true,
  reminderTime: '20:30',
};

const currentYear = new Date().getFullYear();
const currentMonthStr = String(new Date().getMonth() + 1).padStart(2, '0');

export const DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: 'emp_default',
    name: 'Я (Основной)',
    role: 'Сотрудник смены',
    color: '#10b981',
    avatarEmoji: '👤',
    payType: 'shift',
    rate: 3800,
    monthlySalary: 75000,
    taxType: 'ndfl_13',
    schedulePatternId: '2_2',
    scheduleStartDate: `${currentYear}-${currentMonthStr}-01`,
  },
];

export function getSavedSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Failed to load settings:', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function getSavedEmployees(): Employee[] {
  try {
    const raw = localStorage.getItem(STORAGE_EMPLOYEES_KEY);
    if (raw) {
      const parsed: Employee[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load employees:', e);
  }
  return DEFAULT_EMPLOYEES;
}

export function saveEmployees(employees: Employee[]): void {
  try {
    localStorage.setItem(STORAGE_EMPLOYEES_KEY, JSON.stringify(employees));
  } catch (e) {
    console.error('Failed to save employees:', e);
  }
}

export function getActiveEmployeeId(): string {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_EMPLOYEE_KEY);
    if (raw) return raw;
  } catch (e) {}
  return 'emp_default';
}

export function setActiveEmployeeId(id: string): void {
  try {
    localStorage.setItem(STORAGE_ACTIVE_EMPLOYEE_KEY, id);
  } catch (e) {}
}

export function getSavedShifts(): Shift[] {
  try {
    const raw = localStorage.getItem(STORAGE_SHIFTS_KEY);
    if (raw) {
      const parsed: Shift[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(s => ({ ...s, employeeId: s.employeeId || 'emp_default' }));
      }
    }
  } catch (e) {
    console.error('Failed to load shifts:', e);
  }

  // Generate nice default sample shifts for the current month
  const sampleShifts = generateInitialSampleShifts();
  saveShifts(sampleShifts);
  return sampleShifts;
}

export function saveShifts(shifts: Shift[]): void {
  try {
    localStorage.setItem(STORAGE_SHIFTS_KEY, JSON.stringify(shifts));
  } catch (e) {
    console.error('Failed to save shifts:', e);
  }
}

function generateInitialSampleShifts(): Shift[] {
  const shifts: Shift[] = [];
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Create a realistic 2/2 schedule sample across the month for default employee
  for (let d = 1; d <= daysInMonth; d++) {
    const cycleDay = (d - 1) % 4; // 0, 1 -> work, 2, 3 -> off
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isPast = d <= today;

    if (cycleDay === 0 || cycleDay === 1) {
      const isNight = cycleDay === 1;
      const isHoliday = d === 1 || d === 7 || d === 23;
      const hasTips = d % 3 === 0;

      shifts.push({
        id: `sample-${dateStr}`,
        date: dateStr,
        type: isNight ? 'night' : 'day',
        isCompleted: isPast,
        hoursWorked: 12,
        nightHours: isNight ? 8 : (d % 2 === 0 ? 3 : 0),
        overtimeHours: d % 5 === 0 ? 2 : 0,
        isHoliday: isHoliday,
        bonus: d === 15 ? 3000 : 0,
        deduction: 0,
        tips: hasTips ? (isPast ? 1200 + (d * 50) : 0) : 0,
        notes: isNight ? 'Ночная смена' : (isHoliday ? 'Праздничный день (×2)' : 'Обычная дневная смена'),
        employeeId: 'emp_default',
      });
    } else {
      shifts.push({
        id: `sample-${dateStr}`,
        date: dateStr,
        type: 'day_off',
        isCompleted: isPast,
        hoursWorked: 0,
        nightHours: 0,
        overtimeHours: 0,
        isHoliday: false,
        bonus: 0,
        deduction: 0,
        tips: 0,
        notes: 'Выходной',
        employeeId: 'emp_default',
      });
    }
  }

  return shifts;
}

export function exportBackupJSON(shifts: Shift[], settings: UserSettings, employees?: Employee[]): void {
  const data = {
    version: '1.1',
    exportDate: new Date().toISOString(),
    settings,
    employees: employees || getSavedEmployees(),
    shifts,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const now = new Date();
  const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  a.download = `GdeMoiDengi_Backup_${localDate}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importBackupJSON(file: File): Promise<{ shifts: Shift[]; settings: UserSettings; employees?: Employee[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (parsed && Array.isArray(parsed.shifts)) {
          resolve({
            shifts: parsed.shifts,
            settings: parsed.settings || DEFAULT_SETTINGS,
            employees: parsed.employees || DEFAULT_EMPLOYEES,
          });
        } else {
          reject(new Error('Неверный формат файла бэкапа'));
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
