import React, { useState } from 'react';
import { Wand2, Trash2, Pencil, Eraser, ChevronLeft, ChevronRight } from 'lucide-react';
import { Shift, ShiftType, UserSettings, Employee } from '../types/shift';
import { calculateShiftEarnings } from '../services/calculator';
import { getLocalDateStr } from '../utils/date';

export type DayStampMode = 'edit' | ShiftType | 'clear';

interface CalendarViewProps {
  currentDate: Date;
  shifts: Shift[];
  allShifts?: Shift[];
  employees?: Employee[];
  activeEmployeeId?: string;
  settings: UserSettings;
  onSelectDay: (dateStr: string, existingShift?: Shift) => void;
  onQuickStampDay?: (dateStr: string, stamp: ShiftType | 'clear', existingShift?: Shift) => void;
  onOpenScheduleModal?: () => void;
  onClearMonth?: () => void;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  lang: string;
}

const WEEKDAYS_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const MONTH_NAMES_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const STAMP_OPTIONS: { id: DayStampMode; label: string; emoji: string; activeClass: string }[] = [
  { id: 'edit', label: 'Открыть', emoji: '✏️', activeClass: 'bg-[#4A56E8] text-white border-[#4A56E8] shadow-sm' },
  { id: 'day', label: 'День', emoji: '☀️', activeClass: 'bg-[#FACC15] text-[#1E2436] border-[#EAB308] shadow-sm' },
  { id: 'night', label: 'Ночь', emoji: '🌙', activeClass: 'bg-[#3B4BE8] text-white border-[#3B4BE8] shadow-sm' },
  { id: 'daily_24', label: '24ч', emoji: '⏰', activeClass: 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-sm' },
  { id: 'part_time', label: 'Подр.', emoji: '⚡', activeClass: 'bg-[#0EA5E9] text-white border-[#0EA5E9] shadow-sm' },
  { id: 'day_off', label: 'Вых', emoji: '🏖️', activeClass: 'bg-[#64748B] text-white border-[#64748B] shadow-sm' },
  { id: 'vacation', label: 'Отп.', emoji: '🌴', activeClass: 'bg-[#10B981] text-white border-[#10B981] shadow-sm' },
  { id: 'sick', label: 'Больн.', emoji: '🏥', activeClass: 'bg-[#EF4444] text-white border-[#EF4444] shadow-sm' },
  { id: 'clear', label: 'Стереть', emoji: '🧹', activeClass: 'bg-[#FEE2E2] text-[#DC2626] border-[#F87171]' },
];

export const CalendarView: React.FC<CalendarViewProps> = ({
  currentDate,
  shifts,
  allShifts = [],
  employees = [],
  settings,
  onSelectDay,
  onQuickStampDay,
  onOpenScheduleModal,
  onClearMonth,
  onPrevMonth,
  onNextMonth,
}) => {
  const [stampMode, setStampMode] = useState<DayStampMode>('edit');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7;

  const todayStr = getLocalDateStr();

  const shiftMap = new Map<string, Shift>();
  let currentMonthShiftCount = 0;
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;

  shifts.forEach(s => {
    shiftMap.set(s.date, s);
    if (s.date.startsWith(monthPrefix)) {
      currentMonthShiftCount++;
    }
  });

  const teamWorkingMap = new Map<string, Employee[]>();
  if (employees.length > 1 && allShifts.length > 0) {
    allShifts.forEach(s => {
      if (s.type !== 'day_off' && s.type !== 'vacation' && s.type !== 'sick') {
        const emp = employees.find(e => e.id === s.employeeId);
        if (emp) {
          const list = teamWorkingMap.get(s.date) || [];
          if (!list.some(e => e.id === emp.id)) list.push(emp);
          teamWorkingMap.set(s.date, list);
        }
      }
    });
  }

  const handleDayTap = (dateStr: string, shift?: Shift) => {
    if (navigator.vibrate) navigator.vibrate(12);
    if (stampMode === 'edit' || !onQuickStampDay) {
      onSelectDay(dateStr, shift);
    } else {
      onQuickStampDay(dateStr, stampMode, shift);
    }
  };

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(<div key={`pad-${i}`} className="min-h-[58px]" />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const shift = shiftMap.get(dateStr);
    const isToday = dateStr === todayStr;
    const teamWorkingToday = teamWorkingMap.get(dateStr) || [];
    const dow = (firstDayOfWeek + day - 1) % 7;
    const isWeekend = dow >= 5;

    let tileStyle = 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#4A56E8]/50 text-[#1E2436]';
    let badge = null;
    let earnedText = '';

    if (shift) {
      const breakdown = calculateShiftEarnings(shift, settings);

      if (shift.type === 'day') {
        tileStyle = 'bg-[#FEF3C7] border-[#FACC15] text-[#1E2436]';
        badge = <span className="text-[9px] font-extrabold text-[#92400E] leading-none">☀️{shift.hoursWorked}ч</span>;
        earnedText = `${breakdown.netTotal}`;
      } else if (shift.type === 'night') {
        tileStyle = 'bg-[#EEF2FF] border-[#6366F1] text-[#1E2436]';
        badge = <span className="text-[9px] font-extrabold text-[#3730A3] leading-none">🌙{shift.hoursWorked}ч</span>;
        earnedText = `${breakdown.netTotal}`;
      } else if (shift.type === 'daily_24') {
        tileStyle = 'bg-[#F3E8FF] border-[#A855F7] text-[#1E2436]';
        badge = <span className="text-[9px] font-extrabold text-[#6B21A8] leading-none">⏰24ч</span>;
        earnedText = `${breakdown.netTotal}`;
      } else if (shift.type === 'part_time') {
        tileStyle = 'bg-[#E0F2FE] border-[#38BDF8] text-[#1E2436]';
        badge = <span className="text-[9px] font-extrabold text-[#0369A1] leading-none">⚡{shift.hoursWorked}ч</span>;
        earnedText = `${breakdown.netTotal}`;
      } else if (shift.type === 'day_off') {
        tileStyle = 'bg-[#F1F5F9] border-transparent text-[#94A3B8]';
        badge = <span className="text-[9px] font-semibold text-[#94A3B8] leading-none">вых</span>;
      } else if (shift.type === 'vacation') {
        tileStyle = 'bg-[#ECFDF5] border-[#34D399] text-[#065F46]';
        badge = <span className="text-[9px] font-bold text-[#059669] leading-none">отп</span>;
      } else if (shift.type === 'sick') {
        tileStyle = 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]';
        badge = <span className="text-[9px] font-bold text-[#DC2626] leading-none">бол</span>;
      }

      if (shift.isHoliday) {
        tileStyle += ' ring-2 ring-[#EF4444]';
      }
    }

    cells.push(
      <button
        type="button"
        key={dateStr}
        onClick={() => handleDayTap(dateStr, shift)}
        className={`min-h-[60px] p-1 rounded-2xl border flex flex-col justify-between items-start text-left transition-all active:scale-90 relative overflow-hidden cursor-pointer ${tileStyle} ${
          isToday ? 'ring-2 ring-[#4A56E8] ring-offset-1' : ''
        }`}
      >
        <div className="flex items-center justify-between w-full">
          <span className={`text-[11px] font-extrabold tabular-nums leading-none ${
            isToday ? 'text-[#3B4BE8]' : isWeekend && !shift ? 'text-[#EF4444]' : ''
          }`}>
            {day}
          </span>
          {shift?.isHoliday && (
            <span className="text-[8px] font-black text-white bg-[#EF4444] px-1 rounded leading-tight">
              ×2
            </span>
          )}
        </div>

        <div className="my-0.5">{badge || <span className="text-[10px] text-[#CBD5E1] font-bold">+</span>}</div>

        <div className="flex items-center justify-between w-full">
          <span className="text-[8.5px] font-bold tabular-nums text-[#334155] truncate leading-none">
            {earnedText}
          </span>
          {teamWorkingToday.length > 0 && (
            <div className="flex -space-x-1 shrink-0">
              {teamWorkingToday.slice(0, 2).map(emp => (
                <span
                  key={emp.id}
                  className="w-3 h-3 rounded-full text-[7px] flex items-center justify-center border border-white"
                  style={{ backgroundColor: emp.color }}
                >
                  {emp.avatarEmoji}
                </span>
              ))}
            </div>
          )}
        </div>
      </button>
    );
  }

  return (
    <div className="bank-card overflow-hidden mb-4">
      {/* Solid Royal-Blue Calendar Header Strip (exact echo of reference screen #8!) */}
      <div className="bg-gradient-to-r from-[#3664F4] to-[#4B42E0] px-4 py-2.5 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black bg-white/20 px-2.5 py-0.5 rounded-full tabular-nums">
            {year}
          </span>
          <span className="text-sm font-extrabold">{MONTH_NAMES_RU[month]}</span>
        </div>

        <div className="flex items-center gap-1">
          {onPrevMonth && (
            <button
              type="button"
              onClick={onPrevMonth}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-90 transition-all"
              aria-label="Предыдущий месяц"
            >
              <ChevronLeft size={16} strokeWidth={2.5} />
            </button>
          )}
          {onNextMonth && (
            <button
              type="button"
              onClick={onNextMonth}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-90 transition-all"
              aria-label="Следующий месяц"
            >
              <ChevronRight size={16} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>

      <div className="p-3.5">
        {/* 1-Tap Quick Stamp Bar */}
        <div className="mb-2.5">
          <div className="flex items-center justify-between mb-1.5 px-0.5">
            <span className="text-[11px] font-bold text-[#475569] flex items-center gap-1">
              {stampMode === 'edit' ? (
                <>
                  <Pencil size={11} className="text-[#4A56E8]" />
                  <span>Нажмите на любой день для редактирования</span>
                </>
              ) : stampMode === 'clear' ? (
                <>
                  <Eraser size={11} className="text-[#EF4444]" />
                  <span className="text-[#DC2626]">Режим удаления: жмите по дням</span>
                </>
              ) : (
                <span className="text-[#3B4BE8]">⚡ Быстрая отметка: нажимайте прямо по дням!</span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar smooth-scroll">
            {STAMP_OPTIONS.map(opt => {
              const isActive = stampMode === opt.id;
              return (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(10);
                    setStampMode(opt.id);
                  }}
                  className={`px-2.5 py-1.5 rounded-full border text-[11px] font-bold shrink-0 flex items-center gap-1 transition-all active:scale-95 ${
                    isActive
                      ? opt.activeClass
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#94A3B8]'
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Weekdays */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
          {WEEKDAYS_RU.map((wd, i) => (
            <div
              key={wd}
              className={`text-[11px] font-extrabold py-0.5 ${
                i >= 5 ? 'text-[#EF4444]' : 'text-[#64748B]'
              }`}
            >
              {wd}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7 gap-1">{cells}</div>

        {/* Bottom Golden Yellow CTA button matching reference screen #8! */}
        <div className="flex items-center gap-2 mt-3.5 pt-3 border-t border-[#F1F5F9]">
          {onOpenScheduleModal && (
            <button
              type="button"
              onClick={onOpenScheduleModal}
              className="flex-1 py-2.5 px-3 rounded-full btn-yellow text-xs uppercase tracking-wide flex items-center justify-center gap-1.5"
            >
              <Wand2 size={14} />
              <span>ЗАПОЛНИТЬ ПО ГРАФИКУ</span>
            </button>
          )}

          {onClearMonth && currentMonthShiftCount > 0 && (
            <button
              type="button"
              onClick={() => {
                if (confirm('Очистить все смены активного сотрудника за этот месяц?')) {
                  onClearMonth();
                }
              }}
              className="w-10 h-10 rounded-full bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#EF4444] border border-[#FECACA] flex items-center justify-center active:scale-95 transition-all shrink-0"
              title="Очистить месяц"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
