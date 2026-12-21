import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AlarmClock, Wand2, Users, FileSpreadsheet } from 'lucide-react';
import { Shift, ShiftType, UserSettings, Employee, AlarmItem } from './types/shift';
import {
  getSavedSettings,
  saveSettings,
  getSavedShifts,
  saveShifts,
  getSavedEmployees,
  saveEmployees,
  getActiveEmployeeId,
  setActiveEmployeeId,
} from './services/storage';
import {
  getSavedAlarms,
  saveAlarms,
  getNextUpcomingAlarm,
  shouldAlarmFireOnDate,
  syncAlarmsWithNative,
  startAlarmRing,
  stopAlarmRing,
  showBrowserNotification,
} from './services/alarmService';
import { calculateMonthTotals } from './services/calculator';
import { getLocalDateStr, getYearMonthFromDateStr } from './utils/date';
import { Header } from './components/Header';
import { Navigation, ActiveTab } from './components/Navigation';
import { MonthSalaryCard } from './components/MonthSalaryCard';
import { MonthSummaryCard } from './components/MonthSummaryCard';
import { CalendarView } from './components/CalendarView';
import { ShiftList } from './components/ShiftList';
import { AlarmsView } from './components/AlarmsView';
import { AlarmRingModal } from './components/AlarmRingModal';
import { StatsView } from './components/StatsView';
import { SettingsView } from './components/SettingsView';
import { QuickShiftModal } from './components/QuickShiftModal';
import { SchedulePatternModal } from './components/SchedulePatternModal';
import { QuickSetupModal } from './components/QuickSetupModal';
import { LanguageModal } from './components/LanguageModal';
import { EmployeeSheetModal } from './components/EmployeeSheetModal';
import { AddEmployeeModal } from './components/AddEmployeeModal';

const MONTH_NAMES_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

export function App() {
  const [settings, setSettings] = useState<UserSettings>(getSavedSettings);
  const [shifts, setShifts] = useState<Shift[]>(getSavedShifts);
  const [employees, setEmployees] = useState<Employee[]>(getSavedEmployees);
  const [activeEmployeeId, setActiveEmployeeIdState] = useState<string>(getActiveEmployeeId);
  const [alarms, setAlarms] = useState<AlarmItem[]>(getSavedAlarms);
  const [ringingAlarm, setRingingAlarm] = useState<AlarmItem | null>(null);
  const [snoozeTarget, setSnoozeTarget] = useState<{ alarm: AlarmItem; atMs: number } | null>(null);

  const [currentDate, setCurrentDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [moreSection, setMoreSection] = useState<'settings' | 'reports'>('settings');

  // Modals state
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isQuickSetupOpen, setIsQuickSetupOpen] = useState(false);
  const [isEmployeeSheetOpen, setIsEmployeeSheetOpen] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | undefined>(undefined);
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateStr());
  const [editingShift, setEditingShift] = useState<Shift | undefined>(undefined);

  // Minute tick so "next alarm" badge stays fresh
  const [clockTick, setClockTick] = useState(() => Date.now());
  const triggeredKeysRef = useRef<Set<string>>(new Set());

  // Persist to localStorage
  useEffect(() => { saveSettings(settings); }, [settings]);
  useEffect(() => { saveShifts(shifts); }, [shifts]);
  useEffect(() => { saveEmployees(employees); }, [employees]);
  useEffect(() => { setActiveEmployeeId(activeEmployeeId); }, [activeEmployeeId]);
  useEffect(() => { saveAlarms(alarms); }, [alarms]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const now = new Date();
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const monthTitle = `${MONTH_NAMES_RU[month]} ${year}`;

  const activeEmployee = useMemo(() => {
    return employees.find(e => e.id === activeEmployeeId) || employees[0];
  }, [employees, activeEmployeeId]);

  const effectiveSettings = useMemo((): UserSettings => {
    if (!activeEmployee) return settings;
    return {
      ...settings,
      payType: activeEmployee.payType,
      shiftRate: activeEmployee.payType === 'shift' ? activeEmployee.rate : settings.shiftRate,
      hourlyRate: activeEmployee.payType === 'hourly' ? activeEmployee.rate : settings.hourlyRate,
      monthlySalary: activeEmployee.monthlySalary ?? settings.monthlySalary,
      taxType: activeEmployee.taxType || settings.taxType,
    };
  }, [settings, activeEmployee]);

  const activeEmployeeShifts = useMemo(() => {
    return shifts.filter(
      s => s.employeeId === activeEmployeeId || (!s.employeeId && activeEmployeeId === 'emp_default')
    );
  }, [shifts, activeEmployeeId]);

  // Sync alarms to native Android AlarmManager whenever alarms or shifts change
  useEffect(() => {
    syncAlarmsWithNative(alarms, activeEmployeeShifts);
  }, [alarms, activeEmployeeShifts]);

  // In-app Alarm Checker (every 10 seconds)
  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = new Date();
      setClockTick(current.getTime());

      // Check snoozed alarm first
      if (snoozeTarget && current.getTime() >= snoozeTarget.atMs) {
        const a = snoozeTarget.alarm;
        setSnoozeTarget(null);
        setRingingAlarm(a);
        startAlarmRing(a.sound, a.vibrate);
        showBrowserNotification(a.label, 'Отложенный будильник ГдеМоиДеньги');
        return;
      }

      const hh = String(current.getHours()).padStart(2, '0');
      const mm = String(current.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const todayKey = getLocalDateStr(current);

      for (const alarm of alarms) {
        if (!alarm.enabled || alarm.time !== currentHHMM) continue;
        const triggerKey = `${alarm.id}_${todayKey}_${currentHHMM}`;
        if (triggeredKeysRef.current.has(triggerKey)) continue;

        if (shouldAlarmFireOnDate(alarm, current, activeEmployeeShifts)) {
          triggeredKeysRef.current.add(triggerKey);
          setRingingAlarm(alarm);
          startAlarmRing(alarm.sound, alarm.vibrate);
          showBrowserNotification(
            alarm.label,
            alarm.mode === 'log_reminder'
              ? 'Отметьте сегодняшнюю смену в «ГдеМоиДеньги»'
              : `Время смены: ${alarm.time}`
          );
          break;
        }
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [alarms, activeEmployeeShifts, snoozeTarget]);

  const nextAlarm = useMemo(() => {
    return getNextUpcomingAlarm(alarms, activeEmployeeShifts, new Date(clockTick));
  }, [alarms, activeEmployeeShifts, clockTick]);

  const handleTestAlarm = (alarm: AlarmItem) => {
    setRingingAlarm(alarm);
    startAlarmRing(alarm.sound, alarm.vibrate);
  };

  const handleDismissAlarm = () => {
    stopAlarmRing();
    setRingingAlarm(null);
  };

  const handleSnoozeAlarm = () => {
    if (!ringingAlarm) return;
    const mins = ringingAlarm.snoozeMinutes || 10;
    const alarmToSnooze = ringingAlarm;
    stopAlarmRing();
    setRingingAlarm(null);
    setSnoozeTarget({ alarm: alarmToSnooze, atMs: Date.now() + mins * 60000 });
  };

  const handleUpdateSettings = (nextSettings: UserSettings) => {
    setSettings(nextSettings);
    if (activeEmployee) {
      const nextRate = nextSettings.payType === 'hourly' ? nextSettings.hourlyRate : nextSettings.shiftRate;
      setEmployees(prev =>
        prev.map(emp =>
          emp.id === activeEmployee.id
            ? {
                ...emp,
                payType: nextSettings.payType,
                rate: nextRate,
                monthlySalary: nextSettings.monthlySalary,
                taxType: nextSettings.taxType,
              }
            : emp
        )
      );
    }
  };

  const calc = useMemo(() => {
    return calculateMonthTotals(year, month, activeEmployeeShifts, effectiveSettings);
  }, [year, month, activeEmployeeShifts, effectiveSettings]);

  const todayStr = getLocalDateStr();
  const todayShift = activeEmployeeShifts.find(s => s.date === todayStr);

  const monthShifts = useMemo(() => {
    return activeEmployeeShifts.filter(s => {
      const parsed = getYearMonthFromDateStr(s.date);
      return parsed.year === year && parsed.month === month;
    });
  }, [activeEmployeeShifts, year, month]);

  const handlePrevMonth = () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  const handleSelectMonthYear = (targetYear: number, targetMonth: number) => setCurrentDate(new Date(targetYear, targetMonth, 1));
  const handleToday = () => {
    const n = new Date();
    setCurrentDate(new Date(n.getFullYear(), n.getMonth(), 1));
  };

  const handleQuickMarkToday = () => {
    setSelectedDate(todayStr);
    setEditingShift(todayShift);
    setIsShiftModalOpen(true);
  };

  const handleAddShiftInMonth = () => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let targetDateStr = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    for (let d = 1; d <= daysInMonth; d++) {
      const candidate = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (!activeEmployeeShifts.some(s => s.date === candidate)) {
        targetDateStr = candidate;
        break;
      }
    }
    const existing = activeEmployeeShifts.find(s => s.date === targetDateStr);
    setSelectedDate(targetDateStr);
    setEditingShift(existing);
    setIsShiftModalOpen(true);
  };

  const handleSelectDay = (dateStr: string, existing?: Shift) => {
    setSelectedDate(dateStr);
    setEditingShift(existing);
    setIsShiftModalOpen(true);
  };

  const handleQuickStampDay = (dateStr: string, stamp: ShiftType | 'clear', existingShift?: Shift) => {
    if (stamp === 'clear' || (existingShift && existingShift.type === stamp)) {
      if (existingShift) {
        setShifts(prev => prev.filter(s => s.id !== existingShift.id));
      }
      return;
    }

    const isWork = stamp !== 'day_off' && stamp !== 'vacation' && stamp !== 'sick';
    const isNight = stamp === 'night';
    const isDaily = stamp === 'daily_24';

    const hours = isWork
      ? isDaily
        ? 24
        : stamp === 'part_time'
        ? Math.min(6, effectiveSettings.defaultShiftHours || 6)
        : effectiveSettings.defaultShiftHours || 12
      : 0;
    const nightHrs = isNight
      ? effectiveSettings.defaultNightHours || 8
      : isDaily
      ? 8
      : 0;

    handleSaveShift({
      id: existingShift?.id || `shift-${activeEmployeeId}-${dateStr}-${Date.now()}`,
      date: dateStr,
      type: stamp,
      isCompleted: dateStr <= todayStr,
      hoursWorked: hours,
      nightHours: nightHrs,
      overtimeHours: existingShift?.overtimeHours || 0,
      isHoliday: existingShift?.isHoliday || false,
      bonus: existingShift?.bonus || 0,
      deduction: existingShift?.deduction || 0,
      tips: existingShift?.tips || 0,
      notes: existingShift?.notes || '',
      employeeId: activeEmployeeId,
    });
  };

  const handleClearMonth = () => {
    setShifts(prev =>
      prev.filter(s => {
        const belongsToActive = s.employeeId === activeEmployeeId || (!s.employeeId && activeEmployeeId === 'emp_default');
        if (!belongsToActive) return true;
        const parsed = getYearMonthFromDateStr(s.date);
        return !(parsed.year === year && parsed.month === month);
      })
    );
  };

  const handleSaveShift = (savedShift: Shift) => {
    const shiftWithEmp: Shift = { ...savedShift, employeeId: activeEmployeeId };
    setShifts(prev => {
      const filtered =
        editingShift && editingShift.id === shiftWithEmp.id && editingShift.date !== shiftWithEmp.date
          ? prev.filter(s => s.id !== editingShift.id)
          : prev;
      const idx = filtered.findIndex(
        s =>
          s.date === shiftWithEmp.date &&
          (s.employeeId === activeEmployeeId || (!s.employeeId && activeEmployeeId === 'emp_default'))
      );
      if (idx >= 0) {
        const next = [...filtered];
        next[idx] = shiftWithEmp;
        return next;
      }
      return [...filtered, shiftWithEmp].sort((a, b) => a.date.localeCompare(b.date));
    });
  };

  const handleDeleteShift = (shiftId: string) => setShifts(prev => prev.filter(s => s.id !== shiftId));
  const handleToggleComplete = (shift: Shift) => {
    setShifts(prev => prev.map(s => (s.id === shift.id ? { ...s, isCompleted: !s.isCompleted } : s)));
  };

  const handleOpenAddEmployee = () => {
    setEditingEmployee(undefined);
    setIsAddEmployeeModalOpen(true);
  };

  const handleOpenEditEmployee = (emp: Employee) => {
    setEditingEmployee(emp);
    setIsAddEmployeeModalOpen(true);
  };

  const handleSaveEmployee = (savedEmployee: Employee, newShifts?: Shift[]) => {
    setEmployees(prev => {
      const exists = prev.some(e => e.id === savedEmployee.id);
      return exists ? prev.map(e => (e.id === savedEmployee.id ? savedEmployee : e)) : [...prev, savedEmployee];
    });
    if (newShifts) setShifts(newShifts);
    setActiveEmployeeIdState(savedEmployee.id);
  };

  const handleDeleteEmployee = (empId: string) => {
    setEmployees(prev => prev.filter(e => e.id !== empId));
    setShifts(prev => prev.filter(s => s.employeeId !== empId));
    setActiveEmployeeIdState('emp_default');
  };

  return (
    <div className="min-h-screen app-gradient-bg flex flex-col overflow-x-hidden relative">
      {/* Subtle decorative translucent rings echoing the Eight Bank reference */}
      <div className="pointer-events-none fixed -top-24 -right-24 w-72 h-72 rounded-full border border-white/15" />
      <div className="pointer-events-none fixed top-48 -left-20 w-56 h-56 rounded-full border border-white/10" />
      <div className="pointer-events-none fixed bottom-28 -right-16 w-48 h-48 rounded-full border border-white/10" />

      {/* Compact 1-row transparent Header */}
      <Header
        currentDate={currentDate}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onSelectMonthYear={handleSelectMonthYear}
        onToday={handleToday}
        onOpenAlarms={() => setActiveTab('alarms')}
        onOpenQuickSetup={() => setIsQuickSetupOpen(true)}
        nextAlarm={nextAlarm}
        shifts={activeEmployeeShifts}
        lang={settings.language}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-lg w-full mx-auto px-4 pt-3 pb-24">
        {activeTab === 'dashboard' && (
          <div>
            {/* Crisp White Hero Balance Card */}
            <MonthSalaryCard
              calc={calc}
              settings={effectiveSettings}
              activeEmployee={activeEmployee}
              todayShift={todayShift}
              isCurrentMonth={isCurrentMonth}
              monthTitle={monthTitle}
              onQuickMarkToday={handleQuickMarkToday}
              onAddShiftInMonth={handleAddShiftInMonth}
              onOpenQuickSetup={() => setIsQuickSetupOpen(true)}
              onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
              onOpenEmployees={() => setIsEmployeeSheetOpen(true)}
              lang={settings.language}
            />

            {/* Circular Quick-Action Buttons Row (exact echo of reference screen #4!) */}
            <div className="grid grid-cols-4 gap-2 mb-4 px-1">
              <button
                type="button"
                onClick={() => setActiveTab('alarms')}
                className="flex flex-col items-center gap-1.5 text-white"
              >
                <div className="relative w-14 h-14 rounded-full quick-circle flex items-center justify-center shadow-md">
                  <AlarmClock size={22} className={nextAlarm ? 'text-[#FACC15]' : 'text-white'} />
                  {nextAlarm && (
                    <span className="absolute -bottom-1 px-1.5 py-0.5 rounded-full bg-[#FACC15] text-[#1E2436] text-[9px] font-black tabular-nums leading-none shadow">
                      {nextAlarm.alarm.time}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold">Будильник</span>
              </button>

              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(true)}
                className="flex flex-col items-center gap-1.5 text-white"
              >
                <div className="w-14 h-14 rounded-full quick-circle flex items-center justify-center shadow-md">
                  <Wand2 size={22} />
                </div>
                <span className="text-[11px] font-semibold">График</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEmployeeSheetOpen(true)}
                className="flex flex-col items-center gap-1.5 text-white"
              >
                <div className="relative w-14 h-14 rounded-full quick-circle flex items-center justify-center shadow-md">
                  <Users size={22} />
                  {employees.length > 1 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#FACC15] text-[#1E2436] text-[10px] font-black flex items-center justify-center">
                      {employees.length}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold">Люди</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreSection('reports');
                  setActiveTab('settings');
                }}
                className="flex flex-col items-center gap-1.5 text-white"
              >
                <div className="w-14 h-14 rounded-full quick-circle flex items-center justify-center shadow-md">
                  <FileSpreadsheet size={22} />
                </div>
                <span className="text-[11px] font-semibold">Excel</span>
              </button>
            </div>

            {/* White Interactive Calendar Card */}
            <CalendarView
              currentDate={currentDate}
              shifts={activeEmployeeShifts}
              allShifts={shifts}
              employees={employees}
              activeEmployeeId={activeEmployeeId}
              settings={effectiveSettings}
              onSelectDay={handleSelectDay}
              onQuickStampDay={handleQuickStampDay}
              onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
              onClearMonth={handleClearMonth}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              lang={settings.language}
            />

            <MonthSummaryCard calc={calc} settings={effectiveSettings} lang={settings.language} />

            <ShiftList
              shifts={monthShifts}
              settings={effectiveSettings}
              onEditShift={(s) => handleSelectDay(s.date, s)}
              onToggleComplete={handleToggleComplete}
              onAddShift={handleAddShiftInMonth}
              onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
              lang={settings.language}
            />
          </div>
        )}

        {activeTab === 'calendar' && (
          <div>
            <CalendarView
              currentDate={currentDate}
              shifts={activeEmployeeShifts}
              allShifts={shifts}
              employees={employees}
              activeEmployeeId={activeEmployeeId}
              settings={effectiveSettings}
              onSelectDay={handleSelectDay}
              onQuickStampDay={handleQuickStampDay}
              onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
              onClearMonth={handleClearMonth}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              lang={settings.language}
            />
            <MonthSummaryCard calc={calc} settings={effectiveSettings} lang={settings.language} />
            <ShiftList
              shifts={monthShifts}
              settings={effectiveSettings}
              onEditShift={(s) => handleSelectDay(s.date, s)}
              onToggleComplete={handleToggleComplete}
              onAddShift={handleAddShiftInMonth}
              onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
              lang={settings.language}
            />
          </div>
        )}

        {activeTab === 'alarms' && (
          <AlarmsView
            alarms={alarms}
            shifts={activeEmployeeShifts}
            onChangeAlarms={setAlarms}
            onTestAlarm={handleTestAlarm}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            shifts={activeEmployeeShifts}
            settings={effectiveSettings}
            onSelectMonth={(y, m) => {
              handleSelectMonthYear(y, m);
              setActiveTab('dashboard');
            }}
            lang={settings.language}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            key={moreSection}
            settings={effectiveSettings}
            activeEmployeeName={activeEmployee?.name}
            activeEmployee={activeEmployee}
            currentDate={currentDate}
            activeEmployeeShifts={activeEmployeeShifts}
            onUpdateSettings={handleUpdateSettings}
            shifts={shifts}
            onImportShifts={(impShifts, impSettings) => {
              setShifts(impShifts);
              handleUpdateSettings(impSettings);
            }}
            initialSection={moreSection}
            lang={settings.language}
          />
        )}
      </main>

      {/* Solid Royal-Indigo Bottom Navigation Bar */}
      <Navigation
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'settings') setMoreSection('settings');
          setActiveTab(tab);
        }}
        hasActiveAlarm={!!nextAlarm}
        lang={settings.language}
      />

      {/* Fullscreen Ringing Alarm Modal */}
      <AlarmRingModal
        alarm={ringingAlarm}
        onDismiss={handleDismissAlarm}
        onSnooze={handleSnoozeAlarm}
        onOpenShiftLog={handleQuickMarkToday}
      />

      {/* Employee Switcher Bottom Sheet */}
      <EmployeeSheetModal
        isOpen={isEmployeeSheetOpen}
        onClose={() => setIsEmployeeSheetOpen(false)}
        employees={employees}
        activeEmployeeId={activeEmployeeId}
        currency={settings.currency}
        onSelectEmployee={setActiveEmployeeIdState}
        onOpenAddModal={handleOpenAddEmployee}
        onEditEmployee={handleOpenEditEmployee}
        onDeleteEmployee={handleDeleteEmployee}
      />

      {/* Quick Setup Modal */}
      <QuickSetupModal
        isOpen={isQuickSetupOpen}
        onClose={() => setIsQuickSetupOpen(false)}
        settings={effectiveSettings}
        onUpdateSettings={handleUpdateSettings}
        currentYear={year}
        currentMonth={month}
        existingShifts={shifts}
        activeEmployeeId={activeEmployeeId}
        activeEmployeeName={activeEmployee?.name}
        onApplySchedule={setShifts}
      />

      {/* Quick Shift Modal */}
      <QuickShiftModal
        isOpen={isShiftModalOpen}
        onClose={() => setIsShiftModalOpen(false)}
        onSaveShift={handleSaveShift}
        onDeleteShift={handleDeleteShift}
        initialDate={selectedDate}
        existingShift={editingShift}
        settings={effectiveSettings}
        lang={settings.language}
      />

      {/* Schedule Generator Modal */}
      <SchedulePatternModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        currentYear={year}
        currentMonth={month}
        existingShifts={shifts}
        activeEmployeeId={activeEmployeeId}
        activeEmployeeName={activeEmployee?.name}
        onApplySchedule={setShifts}
        settings={effectiveSettings}
        lang={settings.language}
      />

      {/* Add / Edit Employee Modal */}
      <AddEmployeeModal
        isOpen={isAddEmployeeModalOpen}
        onClose={() => setIsAddEmployeeModalOpen(false)}
        employeeToEdit={editingEmployee}
        onSaveEmployee={handleSaveEmployee}
        onDeleteEmployee={handleDeleteEmployee}
        existingShifts={shifts}
        currentYear={year}
        currentMonth={month}
        currency={settings.currency}
      />

      {/* 30 Languages Modal */}
      <LanguageModal
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
        currentLang={settings.language}
        onSelectLang={(code) => setSettings({ ...settings, language: code })}
      />
    </div>
  );
}

export default App;
