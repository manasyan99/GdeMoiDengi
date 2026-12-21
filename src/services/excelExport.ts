import * as XLSX from 'xlsx';
import { Shift, UserSettings, Employee } from '../types/shift';
import { calculateShiftEarnings, calculateMonthTotals, getTaxPercentage } from './calculator';
import { getYearMonthFromDateStr, parseLocalDate } from '../utils/date';

const MONTH_NAMES_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const DAY_OF_WEEK_RU = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export function exportTimesheetToExcel(
  year: number,
  month: number, // 0-11
  shifts: Shift[],
  settings: UserSettings,
  employee?: Employee
): void {
  const monthName = MONTH_NAMES_RU[month];
  const monthShifts = shifts
    .filter(s => {
      const parsed = getYearMonthFromDateStr(s.date);
      return parsed.year === year && parsed.month === month;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const totals = calculateMonthTotals(year, month, shifts, settings);

  // 1. Prepare detailed rows
  const tableData: (string | number)[][] = [
    [
      'Дата',
      'День нед.',
      'Тип смены',
      'Часы',
      'Ночные ч.',
      'Переработка',
      'Праздник (×2)',
      'Базовая оплата',
      'Надбавки / Ночные',
      'Премия',
      'Штраф/Вычет',
      'Чаевые',
      'Налог',
      'К выплате (на руки)',
      'Заметки',
    ],
  ];

  let sumHours = 0;
  let sumNight = 0;
  let sumOvertime = 0;
  let sumBase = 0;
  let sumSupplements = 0;
  let sumBonus = 0;
  let sumDeduction = 0;
  let sumTips = 0;
  let sumTax = 0;
  let sumNet = 0;

  monthShifts.forEach(shift => {
    const d = parseLocalDate(shift.date);
    const dayOfWeek = DAY_OF_WEEK_RU[d.getDay()];
    const breakdown = calculateShiftEarnings(shift, settings);

    const typeLabel = getShiftLabel(shift.type);

    sumHours += shift.hoursWorked || 0;
    sumNight += shift.nightHours || 0;
    sumOvertime += shift.overtimeHours || 0;
    sumBase += breakdown.basePay;
    sumSupplements += breakdown.nightPay + breakdown.overtimePay + breakdown.holidayPay;
    sumBonus += breakdown.bonus;
    sumDeduction += breakdown.deduction;
    sumTips += breakdown.tips;
    sumTax += breakdown.tax;
    sumNet += breakdown.netTotal;

    tableData.push([
      shift.date,
      dayOfWeek,
      typeLabel,
      shift.hoursWorked || 0,
      shift.nightHours || 0,
      shift.overtimeHours || 0,
      shift.isHoliday ? 'Да (×2)' : 'Нет',
      breakdown.basePay,
      breakdown.nightPay + breakdown.overtimePay + breakdown.holidayPay,
      breakdown.bonus,
      breakdown.deduction,
      breakdown.tips,
      breakdown.tax,
      breakdown.netTotal,
      shift.notes || '',
    ]);
  });

  // Summary Row
  tableData.push([
    'ИТОГО ЗА МЕСЯЦ',
    '',
    `${totals.completedShifts} отработано / ${totals.totalShifts} всего`,
    sumHours,
    sumNight,
    sumOvertime,
    `${totals.holidayShiftsCount} праздн.`,
    sumBase,
    sumSupplements,
    sumBonus,
    sumDeduction,
    sumTips,
    sumTax,
    sumNet,
    `Налог: ${getTaxPercentage(settings)}% | Валюта: ${settings.currency}`,
  ]);

  // Create worksheet
  const wsDetail = XLSX.utils.aoa_to_sheet(tableData);

  // Column widths
  wsDetail['!cols'] = [
    { wch: 12 }, // Дата
    { wch: 10 }, // День нед.
    { wch: 18 }, // Тип смены
    { wch: 8 },  // Часы
    { wch: 10 }, // Ночные
    { wch: 12 }, // Переработка
    { wch: 14 }, // Праздник
    { wch: 14 }, // Базовая оплата
    { wch: 16 }, // Надбавки
    { wch: 10 }, // Премия
    { wch: 12 }, // Вычет
    { wch: 10 }, // Чаевые
    { wch: 10 }, // Налог
    { wch: 18 }, // На руки
    { wch: 25 }, // Заметки
  ];

  // 2. Summary Sheet for Manager
  const summaryData = [
    ['ТАБЕЛЬ УЧЁТА РАБОЧЕГО ВРЕМЕНИ И РАСЧЁТ ВЫПЛАТ'],
    ['Приложение:', '«ГдеМоиДеньги»'],
    ['Сотрудник:', employee ? `${employee.name} (${employee.role})` : 'Основной сотрудник'],
    ['График смен:', employee?.schedulePatternId || '2/2'],
    ['Период:', `${monthName} ${year}`],
    ['Дата выгрузки:', new Date().toLocaleDateString('ru-RU')],
    [''],
    ['ПАРАМЕТР', 'ЗНАЧЕНИЕ'],
    ['Отработано смен (факт):', totals.completedShifts],
    ['Запланировано смен:', totals.plannedShifts],
    ['Всего часов отработано:', totals.totalHours],
    ['Ночные часы:', totals.nightHours],
    ['Сверхурочные часы (переработки):', totals.overtimeHours],
    ['Смен в праздничные дни (×2):', totals.holidayShiftsCount],
    [''],
    ['ФИНАНСОВЫЙ РАСЧЁТ', 'СУММА'],
    ['Начислено всего (грязно):', `${totals.forecastGrossTotal} ${settings.currency}`],
    ['Удержано налога:', `${totals.taxAmount} ${settings.currency}`],
    ['Чаевые (наличные/безнал):', `${totals.totalTips} ${settings.currency}`],
    ['ИТОГО НА РУКИ (ФАКТ):', `${totals.netEarned} ${settings.currency}`],
    ['ПРОГНОЗ ДО КОНЦА МЕСЯЦА (НА РУКИ):', `${totals.forecastNetTotal} ${settings.currency}`],
    [''],
    ['РАЗБИВКА ПО ВЫПЛАТАМ:', ''],
    ['Аванс (1-15 число):', `${totals.advanceNet} ${settings.currency}`],
    ['Окончательный расчет (16-31 число):', `${totals.finalPayNet} ${settings.currency}`],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  wsSummary['!cols'] = [{ wch: 38 }, { wch: 25 }];

  // Build workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsDetail, `Табель ${monthName}`);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Сводка руководству');

  // Trigger download
  const safeName = (employee?.name || 'Tabel').replace(/[^a-zA-Zа-яА-Я0-9_-]/g, '_');
  const filename = `Tabel_${safeName}_${monthName}_${year}.xlsx`;
  XLSX.writeFile(wb, filename);
}

function getShiftLabel(type: string): string {
  switch (type) {
    case 'day': return 'Дневная смена';
    case 'night': return 'Ночная смена';
    case 'daily_24': return 'Суточная (24ч)';
    case 'part_time': return 'Подработка';
    case 'day_off': return 'Выходной';
    case 'vacation': return 'Отпуск';
    case 'sick': return 'Больничный';
    default: return type;
  }
}

export function generateBossReportText(
  year: number,
  month: number,
  shifts: Shift[],
  settings: UserSettings,
  employee?: Employee
): string {
  const monthName = MONTH_NAMES_RU[month];
  const totals = calculateMonthTotals(year, month, shifts, settings);

  const employeeHeader = employee ? `Сотрудник: ${employee.name} (${employee.role})\nГрафик: ${employee.schedulePatternId}\n` : '';

  return `Здравствуйте!
${employeeHeader}Направляю табель учёта смен за ${monthName} ${year} г.:

• Отработано смен: ${totals.completedShifts} (всего в графике: ${totals.totalShifts})
• Отработано часов: ${totals.totalHours} ч.
${totals.nightHours > 0 ? `• В том числе ночных часов: ${totals.nightHours} ч.\n` : ''}${totals.overtimeHours > 0 ? `• Сверхурочные переработки: ${totals.overtimeHours} ч.\n` : ''}${totals.holidayShiftsCount > 0 ? `• Праздничные смены (×2): ${totals.holidayShiftsCount}\n` : ''}
💰 Финансовый итог:
• Начислено (до вычетов): ${totals.grossEarned.toLocaleString('ru-RU')} ${settings.currency}
• Налог (${getTaxPercentage(settings)}%): ${totals.taxAmount.toLocaleString('ru-RU')} ${settings.currency}
• К выплате на руки: ${totals.netEarned.toLocaleString('ru-RU')} ${settings.currency}
${totals.plannedShifts > 0 ? `• Ожидается до конца месяца: ${totals.forecastNetTotal.toLocaleString('ru-RU')} ${settings.currency}\n` : ''}
Сформировано через приложение «ГдеМоиДеньги».`;
}
