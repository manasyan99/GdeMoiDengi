import React from 'react';
import { Sun, Moon, Clock, Sparkles, Coffee, HeartPulse, Palmtree, Check, Flame, Plus, Wand2 } from 'lucide-react';
import { Shift, UserSettings } from '../types/shift';
import { calculateShiftEarnings, formatCurrency } from '../services/calculator';
import { t } from '../i18n/languages';
import { parseLocalDate } from '../utils/date';

interface ShiftListProps {
  shifts: Shift[];
  settings: UserSettings;
  onEditShift: (shift: Shift) => void;
  onToggleComplete: (shift: Shift) => void;
  onAddShift?: () => void;
  onOpenScheduleModal?: () => void;
  lang: string;
}

const DAY_NAMES_RU = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

export const ShiftList: React.FC<ShiftListProps> = ({
  shifts,
  settings,
  onEditShift,
  onToggleComplete,
  onAddShift,
  onOpenScheduleModal,
  lang,
}) => {
  if (shifts.length === 0) {
    return (
      <div className="rounded-3xl bg-slate-900/50 border border-slate-800 p-5 text-center mb-6">
        <div className="text-2xl mb-1.5">📅</div>
        <p className="text-xs font-semibold text-slate-200 mb-1">
          {t('noShiftsThisMonth', lang)}
        </p>
        <p className="text-[11px] text-slate-400 mb-3.5">
          Нажмите на любое число в календаре выше или заполните весь месяц по графику за 1 секунду.
        </p>
        <div className="flex items-center justify-center gap-2">
          {onAddShift && (
            <button
              type="button"
              onClick={onAddShift}
              className="py-2 px-3.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Plus size={14} />
              <span>Добавить смену</span>
            </button>
          )}
          {onOpenScheduleModal && (
            <button
              type="button"
              onClick={onOpenScheduleModal}
              className="py-2 px-3.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Wand2 size={14} />
              <span>Заполнить график</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Sorted ascending or descending — descending puts latest shifts on top
  const sorted = [...shifts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-2 mb-6">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {t('shiftsTitle', lang)} ({shifts.length})
        </h3>
        <span className="text-[11px] text-slate-500">нажмите для редактирования</span>
      </div>

      {sorted.map(shift => {
        const d = parseLocalDate(shift.date);
        const dayName = DAY_NAMES_RU[d.getDay()];
        const breakdown = calculateShiftEarnings(shift, settings);

        const isWork = shift.type !== 'day_off' && shift.type !== 'sick' && shift.type !== 'vacation';

        const getIcon = () => {
          switch (shift.type) {
            case 'day': return <Sun size={18} className="text-amber-400" />;
            case 'night': return <Moon size={18} className="text-indigo-400" />;
            case 'daily_24': return <Clock size={18} className="text-purple-400" />;
            case 'part_time': return <Sparkles size={18} className="text-sky-400" />;
            case 'day_off': return <Coffee size={18} className="text-slate-500" />;
            case 'sick': return <HeartPulse size={18} className="text-red-400" />;
            case 'vacation': return <Palmtree size={18} className="text-emerald-400" />;
            default: return <Clock size={18} />;
          }
        };

        return (
          <div
            key={shift.id}
            onClick={() => onEditShift(shift)}
            className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer active:scale-98 ${
              isWork
                ? shift.isCompleted
                  ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  : 'bg-slate-900/40 border-slate-800/60 opacity-85'
                : 'bg-slate-950/40 border-slate-900 text-slate-500'
            }`}
          >
            {/* Left: Icon & Date info */}
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl flex items-center justify-center ${
                isWork ? 'bg-slate-800/80' : 'bg-slate-900/40'
              }`}>
                {getIcon()}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-100 font-mono">
                    {shift.date.slice(8, 10)}.{shift.date.slice(5, 7)}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {dayName}
                  </span>
                  {shift.isHoliday && (
                    <span className="text-[10px] font-bold text-rose-400 bg-rose-500/15 border border-rose-500/30 px-1 rounded flex items-center gap-0.5">
                      <Flame size={10} /> ×2
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400 flex-wrap">
                  {isWork ? (
                    <>
                      <span>{shift.hoursWorked} ч</span>
                      {shift.nightHours > 0 && <span className="text-indigo-400 font-medium">· ночь: {shift.nightHours}ч</span>}
                      {shift.overtimeHours > 0 && <span className="text-sky-400 font-medium">· перераб: +{shift.overtimeHours}ч</span>}
                      {shift.tips > 0 && <span className="text-amber-400 font-medium">· чаевые: +{shift.tips}</span>}
                      {shift.bonus > 0 && <span className="text-emerald-400 font-medium">· премия: +{shift.bonus}</span>}
                    </>
                  ) : (
                    <span>{shift.type === 'day_off' ? 'Выходной' : shift.type === 'vacation' ? 'Отпуск' : 'Больничный'}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Net Earnings & Complete Checkbox */}
            <div className="flex items-center gap-3">
              {isWork && (
                <div className="text-right">
                  <div className="text-sm font-bold font-mono text-emerald-400">
                    {formatCurrency(breakdown.netTotal, settings.currency)}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {shift.isCompleted ? 'на руки' : 'по плану'}
                  </div>
                </div>
              )}

              {isWork && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (navigator.vibrate) navigator.vibrate(15);
                    onToggleComplete(shift);
                  }}
                  className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-all ${
                    shift.isCompleted
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                      : 'border-slate-700 bg-slate-900 text-transparent hover:border-slate-500'
                  }`}
                  title={shift.isCompleted ? 'Отработано' : 'Отметить как отработанную'}
                >
                  <Check size={16} className={shift.isCompleted ? 'opacity-100' : 'opacity-0'} />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
