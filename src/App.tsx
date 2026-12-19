import React, { useState, useEffect, useMemo } from 'react';
import { Shift, ShiftType, UserSettings, Employee } from './types/shift';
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
import { calculateMonthTotals } from './services/calculator';
import { getLocalDateStr, getYearMonthFromDateStr } from './utils/date';
import { Header } from './components/Header';
import { Navigation, ActiveTab } from './components/Navigation';
import { MonthSalaryCard } from './components/MonthSalaryCard';
import { MonthSummaryCard } from './components/MonthSummaryCard';
import { CalendarView } from './components/CalendarView';
import { ShiftList } from './components/ShiftList';
import { StatsView } from './components/StatsView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { QuickShiftModal } from './components/QuickShiftModal';
import { SchedulePatternModal } from './components/SchedulePatternModal';
import { QuickSetupModal } from './components/QuickSetupModal';
import { LanguageModal } from './components/LanguageModal';
import { EmployeeSelector } from './components/EmployeeSelector';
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
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Modals state
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isQuickSetupOpen, setIsQuickSetupOpen] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | undefined>(undefined);
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateStr());
  const [editingShift, setEditingShift] = useState<Shift | undefined>(undefined);

  // Sync to localStorage
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveShifts(shifts);
  }, [shifts]);

  useEffect(() => {
    saveEmployees(employees);
  }, [employees]);

  useEffect(() => {
    setActiveEmployeeId(activeEmployeeId);
  }, [activeEmployeeId]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const now = new Date();
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const monthTitle = `${MONTH_NAMES_RU[month]} ${year}`;

  // Active employee
  const activeEmployee = useMemo(() => {
    return employees.find(e => e.id === activeEmployeeId) || employees[0];
  }, [employees, activeEmployeeId]);

  // Personalized settings for active employee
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

  // Update both global settings AND active employee pay/tax fields so changes always apply immediately!
  const handleUpdateSettings = (nextSettings: UserSettings) => {
    setSettings(nextSettings);
    if (activeEmployee) {
      const nextRate =
        nextSettings.payType === 'hourly'
          ? nextSettings.hourlyRate
          : nextSettings.shiftRate;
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

  // Shifts of active employee
  const activeEmployeeShifts = useMemo(() => {
    return shifts.filter(
      s => s.employeeId === activeEmployeeId || (!s.employeeId && activeEmployeeId === 'emp_default')
    );
  }, [shifts, activeEmployeeId]);

  // Current month calculation for active employee
  const calc = useMemo(() => {
    return calculateMonthTotals(year, month, activeEmployeeShifts, effectiveSettings);
  }, [year, month, activeEmployeeShifts, effectiveSettings]);

  const todayStr = getLocalDateStr();
  const todayShift = activeEmployeeShifts.find(s => s.date === todayStr);

  // Shifts in the selected month for active employee (timezone-safe)
  const monthShifts = useMemo(() => {
    return activeEmployeeShifts.filter(s => {
      const parsed = getYearMonthFromDateStr(s.date);
      return parsed.year === year && parsed.month === month;
    });
  }, [activeEmployeeShifts, year, month]);

  const handlePrevMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleSelectMonthYear = (targetYear: number, targetMonth: number) => {
    setCurrentDate(new Date(targetYear, targetMonth, 1));
  };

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
    // Pick the first day of the currently viewed month without a shift, or day 1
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

  // Instant 1-tap day stamping on calendar!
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

    const newShift: Shift = {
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
    };

    handleSaveShift(newShift);
  };

  const handleClearMonth = () => {
    setShifts(prev =>
      prev.filter(s => {
        const belongsToActive =
          s.employeeId === activeEmployeeId || (!s.employeeId && activeEmployeeId === 'emp_default');
        if (!belongsToActive) return true;
        const parsed = getYearMonthFromDateStr(s.date);
        return !(parsed.year === year && parsed.month === month);
      })
    );
  };

  const handleSaveShift = (savedShift: Shift) => {
    const shiftWithEmp: Shift = {
      ...savedShift,
      employeeId: activeEmployeeId,
    };

    setShifts(prev => {
      // Remove old shift if date changed during editing
      const filtered = editingShift && editingShift.id === shiftWithEmp.id && editingShift.date !== shiftWithEmp.date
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
      } else {
        return [...filtered, shiftWithEmp].sort((a, b) => a.date.localeCompare(b.date));
      }
    });
  };

  const handleDeleteShift = (shiftId: string) => {
    setShifts(prev => prev.filter(s => s.id !== shiftId));
  };

  const handleToggleComplete = (shift: Shift) => {
    setShifts(prev =>
      prev.map(s => (s.id === shift.id ? { ...s, isCompleted: !s.isCompleted } : s))
    );
  };

  const handleApplySchedule = (newShifts: Shift[]) => {
    setShifts(newShifts);
  };

  const handleImportShifts = (impShifts: Shift[], impSettings: UserSettings) => {
    setShifts(impShifts);
    handleUpdateSettings(impSettings);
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
      if (exists) {
        return prev.map(e => (e.id === savedEmployee.id ? savedEmployee : e));
      } else {
        return [...prev, savedEmployee];
      }
    });

    if (newShifts) {
      setShifts(newShifts);
    }

    setActiveEmployeeIdState(savedEmployee.id);
  };

  const handleDeleteEmployee = (empId: string) => {
    setEmployees(prev => prev.filter(e => e.id !== empId));
    setShifts(prev => prev.filter(s => s.employeeId !== empId));
    setActiveEmployeeIdState('emp_default');
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Header with Month/Year Picker and Quick Actions */}
      <Header
        currentDate={currentDate}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onSelectMonthYear={handleSelectMonthYear}
        onToday={handleToday}
        onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
        onOpenQuickSetup={() => setIsQuickSetupOpen(true)}
        onOpenLanguageModal={() => setIsLanguageModalOpen(true)}
        shifts={activeEmployeeShifts}
        lang={settings.language}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-lg w-full mx-auto px-4 py-3 pb-24">
        {/* Employee Switcher */}
        <EmployeeSelector
          employees={employees}
          activeEmployeeId={activeEmployeeId}
          onSelectEmployee={setActiveEmployeeIdState}
          onOpenAddModal={handleOpenAddEmployee}
          onEditEmployee={handleOpenEditEmployee}
          onDeleteEmployee={handleDeleteEmployee}
        />

        {activeTab === 'dashboard' && (
          <div>
            <MonthSalaryCard
              calc={calc}
              settings={effectiveSettings}
              todayShift={todayShift}
              isCurrentMonth={isCurrentMonth}
              monthTitle={monthTitle}
              onQuickMarkToday={handleQuickMarkToday}
              onAddShiftInMonth={handleAddShiftInMonth}
              onOpenQuickSetup={() => setIsQuickSetupOpen(true)}
              onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
              lang={settings.language}
            />

            {/* Interactive Calendar right on the main screen so every day is 1-tap clickable! */}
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
              lang={settings.language}
            />
            <MonthSalaryCard
              calc={calc}
              settings={effectiveSettings}
              todayShift={todayShift}
              isCurrentMonth={isCurrentMonth}
              monthTitle={monthTitle}
              onQuickMarkToday={handleQuickMarkToday}
              onAddShiftInMonth={handleAddShiftInMonth}
              onOpenQuickSetup={() => setIsQuickSetupOpen(true)}
              onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
              lang={settings.language}
            />
            <MonthSummaryCard calc={calc} settings={effectiveSettings} lang={settings.language} />
          </div>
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

        {activeTab === 'reports' && (
          <ReportsView
            currentDate={currentDate}
            shifts={activeEmployeeShifts}
            settings={effectiveSettings}
            employee={activeEmployee}
            lang={settings.language}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={effectiveSettings}
            activeEmployeeName={activeEmployee?.name}
            onUpdateSettings={handleUpdateSettings}
            shifts={shifts}
            onImportShifts={handleImportShifts}
            lang={settings.language}
          />
        )}
      </main>

      {/* Bottom Mobile Navigation */}
      <Navigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        lang={settings.language}
      />

      {/* Quick Setup Modal (1-screen easy setup) */}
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
        onApplySchedule={handleApplySchedule}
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

      {/* Schedule Pattern Auto-Generator Modal */}
      <SchedulePatternModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        currentYear={year}
        currentMonth={month}
        existingShifts={shifts}
        activeEmployeeId={activeEmployeeId}
        activeEmployeeName={activeEmployee?.name}
        onApplySchedule={handleApplySchedule}
        settings={effectiveSettings}
        lang={settings.language}
      />

      {/* Add / Edit Employee Modal (with 2/2, 3/3, 5/2 schedule presets) */}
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
