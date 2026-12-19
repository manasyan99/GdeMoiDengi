import React, { useState } from 'react';
import { Wand2, Trash2, Pencil, Eraser } from 'lucide-react';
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
  lang: string;
}

const WEEKDAYS_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const STAMP_OPTIONS: { id: DayStampMode; label: string; emoji: string; activeClass: string }[] = [
  { id: 'edit', label: 'Открыть', emoji: '✏️', activeClass: 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold' },
  { id: 'day', label: 'День', emoji: '☀️', activeClass: 'bg-amber-500/30 text-amber-200 border-amber-400 font-bold ring-1 ring-amber-400/50' },
  { id: 'night', label: 'Ночь', emoji: '🌙', activeClass: 'bg-indigo-500/30 text-indigo-200 border-indigo-400 font-bold ring-1 ring-indigo-400/50' },
  { id: 'daily_24', label: '24ч', emoji: '⏰', activeClass: 'bg-purple-500/30 text-purple-200 border-purple-400 font-bold ring-1 ring-purple-400/50' },
  { id: 'part_time', label: 'Подр.', emoji: '⚡', activeClass: 'bg-sky-500/30 text-sky-200 border-sky-400 font-bold ring-1 ring-sky-400/50' },
  { id: 'day_off', label: 'Вых', emoji: '🏖️', activeClass: 'bg-slate-600/50 text-slate-100 border-slate-400 font-bold' },
  { id: 'vacation', label: 'Отп.', emoji: '🌴', activeClass: 'bg-emerald-500/30 text-emerald-200 border-emerald-400 font-bold' },
  { id: 'sick', label: 'Больн.', emoji: '🏥', activeClass: 'bg-rose-500/30 text-rose-200 border-rose-400 font-bold' },
  { id: 'clear', label: 'Стереть', emoji: '🧹', activeClass: 'bg-rose-600/30 text-rose-200 border-rose-400 font-bold' },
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
}) => {
  const [stampMode, setStampMode] = useState<DayStampMode>('edit');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7; // 0 = Mon, 6 = Sun

  const todayStr = getLocalDateStr();

  // Map of date string to active employee shift
  const shiftMap = new Map<string, Shift>();
  let currentMonthShiftCount = 0;
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;

  shifts.forEach(s => {
    shiftMap.set(s.date, s);
    if (s.date.startsWith(monthPrefix)) {
      currentMonthShiftCount++;
    }
  });

  // Map of date to other employees working
  const teamWorkingMap = new Map<string, Employee[]>();
  if (employees.length > 1 && allShifts.length > 0) {
    allShifts.forEach(s => {
      if (s.type !== 'day_off' && s.type !== 'vacation' && s.type !== 'sick') {
        const emp = employees.find(e => e.id === s.employeeId);
        if (emp) {
          const list = teamWorkingMap.get(s.date) || [];
          if (!list.some(e => e.id === emp.id)) {
            list.push(emp);
          }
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
    cells.push(<div key={`pad-${i}`} className="min-h-[64px] rounded-xl bg-transparent" />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const shift = shiftMap.get(dateStr);
    const isToday = dateStr === todayStr;
    const teamWorkingToday = teamWorkingMap.get(dateStr) || [];

    let bgStyle = 'bg-slate-900/50 border-slate-800/70 hover:border-slate-600';
    let typeBadge = null;
    let earnedText = null;

    if (shift) {
      const breakdown = calculateShiftEarnings(shift, settings);

      if (shift.type === 'day') {
        bgStyle = 'bg-amber-950/25 border-amber-500/40 hover:border-amber-400';
        typeBadge = (
          <span className="text-[10px] font-semibold text-amber-300 bg-amber-500/15 px-1 rounded flex items-center gap-0.5 leading-tight">
            ☀️{shift.hoursWorked}ч
          </span>
        );
        earnedText = `${breakdown.netTotal}`;
      } else if (shift.type === 'night') {
        bgStyle = 'bg-indigo-950/30 border-indigo-500/40 hover:border-indigo-400';
        typeBadge = (
          <span className="text-[10px] font-semibold text-indigo-300 bg-indigo-500/15 px-1 rounded flex items-center gap-0.5 leading-tight">
            🌙{shift.hoursWorked}ч
          </span>
        );
        earnedText = `${breakdown.netTotal}`;
      } else if (shift.type === 'daily_24') {
        bgStyle = 'bg-purple-950/30 border-purple-500/40 hover:border-purple-400';
        typeBadge = (
          <span className="text-[10px] font-semibold text-purple-300 bg-purple-500/15 px-1 rounded leading-tight">
            ⏰24ч
          </span>
        );
        earnedText = `${breakdown.netTotal}`;
      } else if (shift.type === 'part_time') {
        bgStyle = 'bg-sky-950/25 border-sky-500/40 hover:border-sky-400';
        typeBadge = (
          <span className="text-[10px] font-semibold text-sky-300 bg-sky-500/15 px-1 rounded leading-tight">
            ⚡{shift.hoursWorked}ч
          </span>
        );
        earnedText = `${breakdown.netTotal}`;
      } else if (shift.type === 'day_off') {
        bgStyle = 'bg-slate-900/30 border-slate-800/50';
        typeBadge = <span className="text-[9px] text-slate-500">вых</span>;
      } else if (shift.type === 'vacation') {
        bgStyle = 'bg-emerald-950/25 border-emerald-500/40';
        typeBadge = <span className="text-[9px] text-emerald-400 font-semibold">🌴отп</span>;
      } else if (shift.type === 'sick') {
        bgStyle = 'bg-rose-950/25 border-rose-500/40';
        typeBadge = <span className="text-[9px] text-rose-400 font-semibold">🏥бол</span>;
      }

      if (shift.isHoliday) {
        bgStyle += ' ring-1 ring-rose-500/60';
      }
    }

    cells.push(
      <button
        type="button"
        key={dateStr}
        onClick={() => handleDayTap(dateStr, shift)}
        className={`min-h-[66px] p-1.5 rounded-2xl border flex flex-col justify-between transition-all active:scale-90 text-left relative overflow-hidden cursor-pointer ${bgStyle} ${
          isToday ? 'ring-2 ring-emerald-400 shadow-md shadow-emerald-500/15' : ''
        }`}
      >
        {isToday && (
          <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        )}

        <div className="flex items-center justify-between w-full">
          <span className={`text-xs font-bold font-mono ${isToday ? 'text-emerald-400' : 'text-slate-100'}`}>
            {day}
          </span>
          {shift?.isHoliday && (
            <span className="text-[8px] font-bold text-rose-400 bg-rose-500/20 px-1 rounded">
              ×2
            </span>
          )}
        </div>

        <div className="my-0.5">{typeBadge || <span className="text-[9px] text-slate-600">+</span>}</div>

        <div className="flex items-center justify-between w-full">
          <span className="text-[9px] font-mono font-semibold text-slate-300 truncate">
            {earnedText ? `${earnedText}` : ''}
          </span>

          {/* Team member avatars working on this day */}
          {teamWorkingToday.length > 0 && (
            <div className="flex items-center -space-x-1 shrink-0">
              {teamWorkingToday.slice(0, 2).map(emp => (
                <span
                  key={emp.id}
                  title={`${emp.name} (${emp.role})`}
                  className="w-3.5 h-3.5 rounded-full text-[8px] flex items-center justify-center border border-slate-900"
                  style={{ backgroundColor: emp.color }}
                >
                  {emp.avatarEmoji}
                </span>
              ))}
              {teamWorkingToday.length > 2 && (
                <span className="text-[8px] text-slate-400 pl-0.5">+{teamWorkingToday.length - 2}</span>
              )}
            </div>
          )}
        </div>
      </button>
    );
  }

  return (
    <div className="rounded-3xl bg-slate-900/70 border border-slate-800/90 p-3.5 mb-4 shadow-xl">
      {/* Quick Tap Stamp Bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5 px-0.5">
          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
            {stampMode === 'edit' ? (
              <>
                <Pencil size={12} className="text-emerald-400" />
                <span>Нажмите на любой день, чтобы изменить</span>
              </>
            ) : stampMode === 'clear' ? (
              <>
                <Eraser size={12} className="text-rose-400" />
                <span className="text-rose-300">Режим стирания: нажимайте по дням</span>
              </>
            ) : (
              <>
                <span className="text-amber-300">⚡ Быстрая отметка в 1 касание: нажимайте по дням!</span>
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 smooth-scroll">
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
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] shrink-0 flex items-center gap-1 transition-all active:scale-95 ${
                  isActive
                    ? opt.activeClass
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {WEEKDAYS_RU.map((wd, i) => (
          <div
            key={wd}
            className={`text-[11px] font-bold py-1 ${
              i >= 5 ? 'text-rose-400' : 'text-slate-400'
            }`}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">{cells}</div>

      {/* Quick Month Actions under Calendar */}
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-800/70">
        {onOpenScheduleModal && (
          <button
            type="button"
            onClick={onOpenScheduleModal}
            className="flex-1 py-2 px-3 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
          >
            <Wand2 size={14} />
            <span>Заполнить по графику (2/2, 3/3, 5/2)</span>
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
            className="py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 text-xs font-semibold flex items-center justify-center gap-1 active:scale-95 transition-all"
            title="Очистить месяц"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-2.5 text-[10px] text-slate-400">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-400" /> День
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-indigo-400" /> Ночь
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-purple-400" /> Сутки
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-rose-400" /> ×2 Праздник
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-slate-600" /> Выходной
        </span>
      </div>
    </div>
  );
};
