export interface LanguageInfo {
  code: string;
  name: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'pl', name: 'Polski', flag: '🇵🇱' },
  { code: 'uk', name: 'Українська', flag: '🇺🇦' },
  { code: 'kz', name: 'Қазақша', flag: '🇰🇿' },
  { code: 'uz', name: 'Oʻzbekcha', flag: '🇺🇿' },
  { code: 'az', name: 'Azərbaycan', flag: '🇦🇿' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'th', name: 'ไทย', flag: '🇹🇭' },
  { code: 'nl', name: 'Nederlands', flag: '🇳🇱' },
  { code: 'sv', name: 'Svenska', flag: '🇸🇪' },
  { code: 'no', name: 'Norsk', flag: '🇳🇴' },
  { code: 'da', name: 'Dansk', flag: '🇩🇰' },
  { code: 'fi', name: 'Suomi', flag: '🇫🇮' },
  { code: 'el', name: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'cs', name: 'Čeština', flag: '🇨🇿' },
  { code: 'ro', name: 'Română', flag: '🇷🇴' },
  { code: 'hu', name: 'Magyar', flag: '🇭🇺' },
];

export type TranslationKey = 
  | 'appName'
  | 'appTagline'
  | 'tabDashboard'
  | 'tabCalendar'
  | 'tabStats'
  | 'tabReports'
  | 'tabSettings'
  | 'markShiftNow'
  | 'shiftMarkedToday'
  | 'quickMark'
  | 'monthSalary'
  | 'factEarned'
  | 'plannedEarned'
  | 'forecastMonthEnd'
  | 'advancePay'
  | 'finalPay'
  | 'netIncome'
  | 'grossIncome'
  | 'tax'
  | 'tips'
  | 'workedHours'
  | 'workedShifts'
  | 'averageShift'
  | 'averageHour'
  | 'targetGoal'
  | 'shiftsTitle'
  | 'noShiftsThisMonth'
  | 'addShift'
  | 'editShift'
  | 'deleteShift'
  | 'generateSchedule'
  | 'schedulePatterns'
  | 'pattern22'
  | 'pattern52'
  | 'pattern33'
  | 'pattern13'
  | 'pattern12'
  | 'patternCustom'
  | 'fillMonthInSecond'
  | 'startDate'
  | 'shiftDay'
  | 'shiftNight'
  | 'shiftDaily'
  | 'shiftPartTime'
  | 'shiftDayOff'
  | 'shiftVacation'
  | 'shiftSick'
  | 'holiday2x'
  | 'overtime'
  | 'nightHours'
  | 'bonus'
  | 'deduction'
  | 'exportExcel'
  | 'reportForBoss'
  | 'copyReport'
  | 'copied'
  | 'settings'
  | 'rateType'
  | 'hourly'
  | 'perShift'
  | 'monthlySalaryFixed'
  | 'taxSettings'
  | 'taxNDFL'
  | 'taxSelfEmployed4'
  | 'taxSelfEmployed6'
  | 'taxNone'
  | 'taxCustom'
  | 'currency'
  | 'save'
  | 'cancel'
  | 'confirmDelete'
  | 'backupTitle'
  | 'exportBackup'
  | 'importBackup'
  | 'reminder'
  | 'reminderDesc'
  | 'language'
  | 'privacyNote';

export const TRANSLATIONS: Record<string, Partial<Record<TranslationKey, string>>> = {
  ru: {
    appName: 'ГдеМоиДеньги',
    appTagline: 'Табель и зарплата смен в одно касание',
    tabDashboard: 'Табель',
    tabCalendar: 'Календарь',
    tabStats: 'Аналитика',
    tabReports: 'Отчёт & Excel',
    tabSettings: 'Настройки',
    markShiftNow: 'Отметить смену',
    shiftMarkedToday: 'Смена сегодня отмечена!',
    quickMark: 'Быстрая смена',
    monthSalary: 'Зарплата месяца',
    factEarned: 'Фактически на руки',
    plannedEarned: 'Запланировано',
    forecastMonthEnd: 'Прогноз к концу месяца',
    advancePay: 'Аванс (1–15 число)',
    finalPay: 'Окончательный расчет (16–31)',
    netIncome: 'На руки',
    grossIncome: 'Начислено',
    tax: 'Налог',
    tips: 'Чаевые',
    workedHours: 'Часов',
    workedShifts: 'Смен',
    averageShift: 'В среднем за смену',
    averageHour: 'В среднем за час',
    targetGoal: 'Цель на месяц',
    shiftsTitle: 'Смены за месяц',
    noShiftsThisMonth: 'В этом месяце пока нет смен. Нажмите «Отметить смену» или заполните график!',
    addShift: 'Добавить смену',
    editShift: 'Редактировать смену',
    deleteShift: 'Удалить смену',
    generateSchedule: 'Заполнить график',
    schedulePatterns: 'Шаблоны графиков',
    pattern22: 'График 2/2',
    pattern52: 'График 5/2',
    pattern33: 'График 3/3',
    pattern13: 'Сутки / Трое (1/3)',
    pattern12: 'Сутки / Двое (1/2)',
    patternCustom: 'Свой цикл',
    fillMonthInSecond: 'Заполнить месяц за 1 секунду',
    startDate: 'Дата начала цикла',
    shiftDay: 'Дневная смена',
    shiftNight: 'Ночная смена',
    shiftDaily: 'Суточная (24ч)',
    shiftPartTime: 'Подработка',
    shiftDayOff: 'Выходной',
    shiftVacation: 'Отпуск',
    shiftSick: 'Больничный',
    holiday2x: 'Праздник (×2 ставка)',
    overtime: 'Переработка (сверхурочно)',
    nightHours: 'Ночные часы',
    bonus: 'Премия',
    deduction: 'Штраф / вычет',
    exportExcel: 'Выгрузить в Excel (.xlsx)',
    reportForBoss: 'Отчёт для начальника',
    copyReport: 'Скопировать отчёт для WhatsApp/Telegram',
    copied: 'Скопировано в буфер обмена!',
    settings: 'Настройки ставок и табеля',
    rateType: 'Тип оплаты',
    hourly: 'Почасовая',
    perShift: 'Посменная',
    monthlySalaryFixed: 'Фиксированный оклад',
    taxSettings: 'Налогообложение',
    taxNDFL: '13% (НДФЛ)',
    taxSelfEmployed4: '4% (Самозанятый физлица)',
    taxSelfEmployed6: '6% (Самозанятый юрлица / ИП)',
    taxNone: '0% (Чистыми на руки)',
    taxCustom: 'Свой процент налога',
    currency: 'Валюта',
    save: 'Сохранить',
    cancel: 'Отмена',
    confirmDelete: 'Удалить эту смену?',
    backupTitle: 'Резервная копия',
    exportBackup: 'Скачать резервную копию (JSON)',
    importBackup: 'Восстановить из файла',
    reminder: 'Напоминание отметить смену',
    reminderDesc: 'Уведомление в телефоне в конце смены',
    language: 'Язык приложения',
    privacyNote: '100% конфиденциально: без рекламы и регистрации, все данные хранятся только в вашем телефоне.',
  },
  en: {
    appName: 'WhereIsMyMoney',
    appTagline: 'One-touch shift & salary tracker',
    tabDashboard: 'Timesheet',
    tabCalendar: 'Calendar',
    tabStats: 'Analytics',
    tabReports: 'Reports & Excel',
    tabSettings: 'Settings',
    markShiftNow: 'Log Shift',
    shiftMarkedToday: 'Today is logged!',
    quickMark: 'Quick Shift',
    monthSalary: 'Month Salary',
    factEarned: 'Actual Net Pay',
    plannedEarned: 'Planned',
    forecastMonthEnd: 'Month-End Forecast',
    advancePay: 'Advance (1st–15th)',
    finalPay: 'Final Pay (16th–end)',
    netIncome: 'Net Pay',
    grossIncome: 'Gross Pay',
    tax: 'Tax',
    tips: 'Tips',
    workedHours: 'Hours',
    workedShifts: 'Shifts',
    averageShift: 'Avg per shift',
    averageHour: 'Avg per hour',
    targetGoal: 'Monthly Goal',
    shiftsTitle: 'Shifts this month',
    noShiftsThisMonth: 'No shifts recorded this month yet. Tap "Log Shift" or auto-fill schedule!',
    addShift: 'Add Shift',
    editShift: 'Edit Shift',
    deleteShift: 'Delete Shift',
    generateSchedule: 'Auto-fill Schedule',
    schedulePatterns: 'Schedule Presets',
    pattern22: '2/2 Schedule',
    pattern52: '5/2 Schedule',
    pattern33: '3/3 Schedule',
    pattern13: '24h on / 72h off (1/3)',
    pattern12: '24h on / 48h off (1/2)',
    patternCustom: 'Custom Pattern',
    fillMonthInSecond: 'Fill month in 1 second',
    startDate: 'Cycle start date',
    shiftDay: 'Day Shift',
    shiftNight: 'Night Shift',
    shiftDaily: '24h Shift',
    shiftPartTime: 'Part-time',
    shiftDayOff: 'Day Off',
    shiftVacation: 'Vacation',
    shiftSick: 'Sick Leave',
    holiday2x: 'Holiday (×2 pay)',
    overtime: 'Overtime hours',
    nightHours: 'Night hours',
    bonus: 'Bonus',
    deduction: 'Deduction',
    exportExcel: 'Export to Excel (.xlsx)',
    reportForBoss: 'Report for Manager',
    copyReport: 'Copy Report for WhatsApp / Telegram',
    copied: 'Copied to clipboard!',
    settings: 'Rates & Settings',
    rateType: 'Pay Type',
    hourly: 'Hourly Rate',
    perShift: 'Per Shift Rate',
    monthlySalaryFixed: 'Fixed Monthly Salary',
    taxSettings: 'Tax Deduction',
    taxNDFL: 'Standard Tax (13%)',
    taxSelfEmployed4: 'Freelance (4%)',
    taxSelfEmployed6: 'Business (6%)',
    taxNone: '0% (Tax-Free Net)',
    taxCustom: 'Custom Tax %',
    currency: 'Currency',
    save: 'Save',
    cancel: 'Cancel',
    confirmDelete: 'Delete this shift?',
    backupTitle: 'Backup & Restore',
    exportBackup: 'Download Backup (JSON)',
    importBackup: 'Restore from JSON file',
    reminder: 'Shift Reminder',
    reminderDesc: 'Local notification at shift end',
    language: 'Language',
    privacyNote: '100% Private: No ads, no sign-up, all data stays only on your device.',
  },
  es: {
    appName: 'DondeEstaMiDinero',
    appTagline: 'Control de turnos y salario al instante',
    tabDashboard: 'Turnos',
    tabCalendar: 'Calendario',
    tabStats: 'Estadísticas',
    tabReports: 'Informe y Excel',
    tabSettings: 'Ajustes',
    markShiftNow: 'Anotar Turno',
    shiftMarkedToday: '¡Turno de hoy registrado!',
    quickMark: 'Turno rápido',
    monthSalary: 'Sueldo del Mes',
    factEarned: 'Neto Cobrado',
    plannedEarned: 'Planificado',
    forecastMonthEnd: 'Previsión Fin de Mes',
    advancePay: 'Anticipo (1–15)',
    finalPay: 'Liquidación (16–fin)',
    netIncome: 'Neto a percibir',
    grossIncome: 'Bruto',
    tax: 'Impuestos',
    tips: 'Propinas',
    workedHours: 'Horas',
    workedShifts: 'Turnos',
    averageShift: 'Promedio por turno',
    averageHour: 'Promedio por hora',
    targetGoal: 'Meta del mes',
    shiftsTitle: 'Turnos del mes',
    noShiftsThisMonth: 'Aún no hay turnos este mes.',
    addShift: 'Añadir Turno',
    editShift: 'Editar Turno',
    deleteShift: 'Eliminar Turno',
    generateSchedule: 'Llenar Horario',
    schedulePatterns: 'Patrones de Turno',
    pattern22: 'Horario 2/2',
    pattern52: 'Horario 5/2',
    pattern33: 'Horario 3/3',
    pattern13: '24h / 72h libres',
    pattern12: '24h / 48h libres',
    patternCustom: 'Ciclo personalizado',
    fillMonthInSecond: 'Rellenar mes en 1 segundo',
    startDate: 'Fecha de inicio del ciclo',
    shiftDay: 'Turno de Día',
    shiftNight: 'Turno de Noche',
    shiftDaily: 'Turno 24h',
    shiftPartTime: 'Media jornada',
    shiftDayOff: 'Día libre',
    shiftVacation: 'Vacaciones',
    shiftSick: 'Baja médica',
    holiday2x: 'Festivo (×2)',
    overtime: 'Horas extras',
    nightHours: 'Horas nocturnas',
    bonus: 'Bonus',
    deduction: 'Deducción',
    exportExcel: 'Descargar Excel (.xlsx)',
    reportForBoss: 'Informe para el jefe',
    copyReport: 'Copiar informe para WhatsApp',
    copied: '¡Copiado al portapapeles!',
    settings: 'Tarifas y Ajustes',
    rateType: 'Tipo de cobro',
    hourly: 'Por horas',
    perShift: 'Por turno',
    monthlySalaryFixed: 'Salario fijo mensual',
    taxSettings: 'Retenciones',
    taxNDFL: 'Impuesto estándar',
    taxSelfEmployed4: 'Autónomo (4%)',
    taxSelfEmployed6: 'Empresa (6%)',
    taxNone: '0% (Neto directo)',
    taxCustom: '% Personalizado',
    currency: 'Moneda',
    save: 'Guardar',
    cancel: 'Cancelar',
    confirmDelete: '¿Eliminar turno?',
    backupTitle: 'Copia de seguridad',
    exportBackup: 'Exportar respaldo (JSON)',
    importBackup: 'Restaurar respaldo',
    reminder: 'Recordatorio de turno',
    reminderDesc: 'Aviso al terminar turno',
    language: 'Idioma',
    privacyNote: '100% Privado: Sin anuncios ni registro, todo en tu móvil.',
  },
  de: {
    appName: 'WoIstMeinGeld',
    appTagline: 'Schichtplaner & Gehaltsrechner',
    tabDashboard: 'Schichten',
    tabCalendar: 'Kalender',
    tabStats: 'Statistiken',
    tabReports: 'Bericht & Excel',
    tabSettings: 'Einstellungen',
    markShiftNow: 'Schicht eintragen',
    shiftMarkedToday: 'Heute eingetragen!',
    monthSalary: 'Monatsgehalt',
    factEarned: 'Bisher netto',
    plannedEarned: 'Geplant',
    forecastMonthEnd: 'Monatsprognose',
    netIncome: 'Netto',
    grossIncome: 'Brutto',
    tax: 'Steuer',
    tips: 'Trinkgeld',
    exportExcel: 'In Excel exportieren (.xlsx)',
    reportForBoss: 'Bericht für Chef',
    copyReport: 'Kopieren',
    copied: 'Kopiert!',
  },
  fr: {
    appName: 'OuEstMonArgent',
    appTagline: 'Suivi des heures et salaire des quarts',
    tabDashboard: 'Planning',
    tabCalendar: 'Calendrier',
    tabStats: 'Statistiques',
    tabReports: 'Rapport & Excel',
    tabSettings: 'Paramètres',
    markShiftNow: 'Noter le quart',
    shiftMarkedToday: 'Quart d’aujourd’hui noté !',
    monthSalary: 'Salaire du Mois',
    factEarned: 'Net perçu',
    plannedEarned: 'Prévu',
    forecastMonthEnd: 'Prévision Fin de Mois',
    netIncome: 'Net',
    grossIncome: 'Brut',
    tax: 'Impôts',
    tips: 'Pourboires',
    exportExcel: 'Exporter vers Excel (.xlsx)',
    reportForBoss: 'Rapport pour le chef',
    copyReport: 'Copier',
    copied: 'Copié !',
  },
  zh: {
    appName: '我的钱在哪',
    appTagline: '一键排班与当月工资计算器',
    tabDashboard: '班表',
    tabCalendar: '日历',
    tabStats: '统计分析',
    tabReports: '报表与Excel',
    tabSettings: '设置',
    markShiftNow: '记录当班',
    shiftMarkedToday: '今日班次已记录！',
    monthSalary: '本月工资',
    factEarned: '实际到手',
    plannedEarned: '计划中',
    forecastMonthEnd: '月末预测到手',
    netIncome: '到手工资',
    grossIncome: '应发工资',
    tax: '税费',
    tips: '小费',
    exportExcel: '导出至Excel (.xlsx)',
    reportForBoss: '工作报表',
    copyReport: '复制报表',
    copied: '已复制！',
  },
  uk: {
    appName: 'ДеМоїГроші',
    appTagline: 'Табель і зарплата змін в один дотик',
    tabDashboard: 'Табель',
    tabCalendar: 'Календар',
    tabStats: 'Аналітика',
    tabReports: 'Звіт & Excel',
    tabSettings: 'Налаштування',
    markShiftNow: 'Відмітити зміну',
    shiftMarkedToday: 'Зміну на сьогодні відмічено!',
    monthSalary: 'Зарплата місяця',
    factEarned: 'Фактично на руки',
    plannedEarned: 'Заплановано',
    forecastMonthEnd: 'Прогноз на кінець місяця',
    netIncome: 'На руки',
    grossIncome: 'Нараховано',
    tax: 'Податок',
    tips: 'Чайові',
    exportExcel: 'Вивантажити в Excel (.xlsx)',
    reportForBoss: 'Звіт для керівника',
    copyReport: 'Скопіювати звіт для месенджера',
    copied: 'Скопійовано!',
  },
  kz: {
    appName: 'АқшамҚайда',
    appTagline: 'Ауысым мен жалақы есебі бір түртумен',
    tabDashboard: 'Табель',
    tabCalendar: 'Күнтізбе',
    tabStats: 'Талдау',
    tabReports: 'Есеп & Excel',
    tabSettings: 'Баптаулар',
    markShiftNow: 'Ауысымды белгілеу',
    shiftMarkedToday: 'Бүгінгі ауысым белгіленді!',
    monthSalary: 'Айлық жалақы',
    factEarned: 'Қолға тиетін',
    plannedEarned: 'Жоспарланған',
    forecastMonthEnd: 'Ай соңындағы болжам',
    netIncome: 'Қолға',
    grossIncome: 'Есептелген',
    tax: 'Салық',
    tips: 'Шайпұл',
    exportExcel: 'Excel-ге жүктеу (.xlsx)',
    reportForBoss: 'Басшыға арналған есеп',
    copyReport: 'Есепті көшіру',
    copied: 'Көшірілді!',
  },
  uz: {
    appName: 'PulingQayerda',
    appTagline: 'Smena va oylik hisobi bir teginishda',
    tabDashboard: 'Tabel',
    tabCalendar: 'Taqvim',
    tabStats: 'Tahlil',
    tabReports: 'Hisobot & Excel',
    tabSettings: 'Sozlamalar',
    markShiftNow: 'Smenani belgilash',
    shiftMarkedToday: 'Bugungi smena belgilandi!',
    monthSalary: 'Oylik maosh',
    factEarned: 'Qo‘lga tegadigan',
    plannedEarned: 'Rejalashtirilgan',
    forecastMonthEnd: 'Oy oxiri prognozi',
    netIncome: 'Qo‘lga',
    grossIncome: 'Hisoblangan',
    tax: 'Soliq',
    tips: 'Choypuli',
    exportExcel: 'Excelga yuklash (.xlsx)',
    reportForBoss: 'Rahbar uchun hisobot',
    copyReport: 'Nusxa olish',
    copied: 'Nusxa olindi!',
  }
};

export function t(key: TranslationKey, lang: string = 'ru'): string {
  if (TRANSLATIONS[lang] && TRANSLATIONS[lang]![key]) {
    return TRANSLATIONS[lang]![key]!;
  }
  // Fallback to Russian, then English
  if (TRANSLATIONS['ru'] && TRANSLATIONS['ru'][key]) {
    return TRANSLATIONS['ru'][key]!;
  }
  if (TRANSLATIONS['en'] && TRANSLATIONS['en'][key]) {
    return TRANSLATIONS['en'][key]!;
  }
  return key;
}
