export type ShiftType = 
  | 'day'         // Дневная смена
  | 'night'       // Ночная смена
  | 'daily_24'    // Суточная смена (24ч)
  | 'part_time'   // Подработка / короткая
  | 'day_off'     // Выходной
  | 'vacation'    // Отпуск
  | 'sick';       // Больничный

export type PayType = 'hourly' | 'shift' | 'monthly_salary';

export type TaxType = 'none' | 'ndfl_13' | 'self_employed_4' | 'self_employed_6' | 'custom';

export interface Shift {
  id: string;
  date: string; // YYYY-MM-DD
  type: ShiftType;
  isCompleted: boolean; // Отработана или запланирована
  hoursWorked: number;
  nightHours: number;
  overtimeHours: number;
  isHoliday: boolean; // 2x оплата
  customRate?: number; // Индивидуальная ставка для этой смены
  bonus: number; // Премия
  deduction: number; // Штраф / вычет
  tips: number; // Чаевые
  notes: string; // Заметка
  startTime?: string; // Например "08:00"
  endTime?: string;   // Например "20:00"
  employeeId?: string; // ID сотрудника
}

export interface UserSettings {
  payType: PayType;
  hourlyRate: number;
  shiftRate: number;
  monthlySalary: number; // Фиксированный оклад в месяц
  standardMonthlyHours: number; // Норма часов в месяц (по умолчанию 168)
  defaultShiftHours: number;
  defaultNightHours: number;
  nightBonusPercent: number; // +20% к ночным часам
  overtimeMultiplier: number; // 1.5x
  holidayMultiplier: number; // 2.0x
  taxType: TaxType;
  customTaxPercent: number;
  taxIncludesTips: boolean;
  currency: string;
  monthlyTargetEarnings: number; // Финансовая цель (план)
  language: string;
  reminderEnabled: boolean;
  reminderTime: string; // "20:00"
}

export interface ShiftEarningsBreakdown {
  basePay: number;
  nightPay: number;
  overtimePay: number;
  holidayPay: number;
  bonus: number;
  deduction: number;
  tips: number;
  grossTotal: number;
  tax: number;
  netTotal: number; // На руки
}

export interface MonthCalculation {
  year: number;
  month: number; // 0-11
  totalShifts: number;
  completedShifts: number;
  plannedShifts: number;
  totalHours: number;
  nightHours: number;
  overtimeHours: number;
  holidayShiftsCount: number;
  
  // Фактические доходы (по завершенным сменам)
  grossEarned: number;
  taxAmount: number;
  netEarned: number; // На руки
  totalTips: number;

  // Плановые доходы (будущие смены в этом месяце)
  plannedGrossEarned: number;
  plannedNetEarned: number;

  // Прогноз зарплаты к концу месяца
  forecastGrossTotal: number;
  forecastNetTotal: number;

  // Выплаты за месяц
  advanceNet: number; // 1-15 число
  finalPayNet: number; // 16-31 число

  // Цель
  targetEarnings: number;
  targetProgressPercent: number;

  // Средние показатели
  averagePerShift: number;
  averagePerHour: number;
}

export interface SchedulePattern {
  id: string;
  name: string;
  description: string;
  pattern: ShiftType[]; // e.g. ['day', 'day', 'day_off', 'day_off'] for 2/2
  defaultHours: number;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  color: string;
  avatarEmoji: string;
  payType: PayType;
  rate: number;
  monthlySalary?: number;
  taxType: TaxType;
  schedulePatternId: string; // '2_2' | '3_3' | '5_2' | '1_3' | '1_2' | 'custom'
  scheduleStartDate: string; // YYYY-MM-DD
}

export type AlarmMode =
  | 'before_day_shift'    // Только в дни дневной/суточной смены
  | 'before_night_shift'  // Только в дни ночной смены
  | 'log_reminder'        // Напоминание отметить смену (если не отмечена)
  | 'custom';             // Произвольный будильник по дням недели

export type AlarmSound = 'classic' | 'gentle' | 'urgent';

export interface AlarmItem {
  id: string;
  label: string;
  time: string;           // "HH:MM"
  enabled: boolean;
  mode: AlarmMode;
  days: number[];         // 0=Вс, 1=Пн ... 6=Сб (for custom / log_reminder)
  sound: AlarmSound;
  vibrate: boolean;
  snoozeMinutes: number;  // e.g. 5, 10, 15
  lastTriggeredDate?: string; // YYYY-MM-DD to avoid double trigger same minute
}
