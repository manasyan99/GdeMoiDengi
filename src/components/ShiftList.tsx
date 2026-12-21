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

const DAY_NAMES_RU = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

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
      <div className="bank-card p-5 text-center mb-6">
        <div className="text-2xl mb-1.5">📅</div>
        <p className="text-sm font-extrabold text-[#1E2436] mb-1">
          {t('noShiftsThisMonth', lang)}
        </p>
        <p className="text-xs text-[#64748B] mb-3.5">
          Нажмите на любое число в календаре выше или заполните месяц по графику за секунду.
        </p>
        <div className="flex items-center justify-center gap-2">
          {onAddShift && (
            <button
              type="button"
              onClick={onAddShift}
              className="py-2.5 px-4 rounded-full btn-yellow text-xs flex items-center gap-1.5"
            >
              <Plus size={14} strokeWidth={2.8} />
              <span>Добавить смену</span>
            </button>
          )}
          {onOpenScheduleModal && (
            <button
              type="button"
              onClick={onOpenScheduleModal}
              className="py-2.5 px-4 rounded-full btn-indigo text-xs flex items-center gap-1.5"
            >
              <Wand2 size={14} />
              <span>График</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const sorted = [...shifts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="bank-card overflow-hidden mb-6">
      <div className="px-4 py-3 border-b border-[#F1F5F9] flex items-center justify-between">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#3B4BE8]">
          Смены ({shifts.length})
        </h3>
        <span className="text-[11px] font-medium text-[#94A3B8]">нажмите для правки</span>
      </div>

      <div className="divide-y divide-[#F1F5F9]">
        {sorted.map(shift => {
          const d = parseLocalDate(shift.date);
          const dayName = DAY_NAMES_RU[d.getDay()];
          const breakdown = calculateShiftEarnings(shift, settings);
          const isWork = shift.type !== 'day_off' && shift.type !== 'sick' && shift.type !== 'vacation';

          const getIconBadge = () => {
            switch (shift.type) {
              case 'day': return { bg: 'bg-[#FEF3C7] text-[#D97706]', icon: <Sun size={17} /> };
              case 'night': return { bg: 'bg-[#EEF2FF] text-[#3B4BE8]', icon: <Moon size={17} /> };
              case 'daily_24': return { bg: 'bg-[#F3E8FF] text-[#7C3AED]', icon: <Clock size={17} /> };
              case 'part_time': return { bg: 'bg-[#E0F2FE] text-[#0284C7]', icon: <Sparkles size={17} /> };
              case 'day_off': return { bg: 'bg-[#F1F5F9] text-[#94A3B8]', icon: <Coffee size={16} /> };
              case 'sick': return { bg: 'bg-[#FEF2F2] text-[#EF4444]', icon: <HeartPulse size={16} /> };
              case 'vacation': return { bg: 'bg-[#ECFDF5] text-[#10B981]', icon: <Palmtree size={16} /> };
              default: return { bg: 'bg-[#F1F5F9] text-[#64748B]', icon: <Clock size={16} /> };
            }
          };

          const badge = getIconBadge();

          return (
            <div
              key={shift.id}
              onClick={() => onEditShift(shift)}
              className={`px-4 py-3 flex items-center justify-between cursor-pointer active:bg-[#F8FAFC] transition-colors ${
                !isWork ? 'opacity-65' : !shift.isCompleted ? 'opacity-85' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${badge.bg}`}>
                  {badge.icon}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold text-[#1E2436] tabular-nums">
                      {shift.date.slice(8, 10)}.{shift.date.slice(5, 7)}
                    </span>
                    <span className="text-xs font-semibold text-[#64748B]">{dayName}</span>
                    {shift.isHoliday && (
                      <span className="text-[9px] font-black text-white bg-[#EF4444] px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                        <Flame size={9} /> ×2
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                    {isWork ? (
                      <>
                        {shift.hoursWorked} ч
                        {shift.nightHours > 0 ? ` · ночь ${shift.nightHours}ч` : ''}
                        {shift.overtimeHours > 0 ? ` · +${shift.overtimeHours}ч` : ''}
                        {shift.tips > 0 ? ` · чай +${shift.tips}` : ''}
                        {shift.bonus > 0 ? ` · прем +${shift.bonus}` : ''}
                      </>
                    ) : (
                      shift.type === 'day_off' ? 'Выходной' : shift.type === 'vacation' ? 'Отпуск' : 'Больничный'
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 ml-2">
                {isWork && (
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-[#1E2436] tabular-nums">
                      {formatCurrency(breakdown.netTotal, settings.currency)}
                    </div>
                    <div className="text-[10px] font-semibold text-[#64748B]">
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
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                      shift.isCompleted
                        ? 'bg-[#4A56E8] border-[#4A56E8] text-white'
                        : 'border-[#CBD5E1] bg-white text-transparent hover:border-[#4A56E8]'
                    }`}
                    title={shift.isCompleted ? 'Отработано' : 'Отметить как отработанную'}
                  >
                    <Check size={14} strokeWidth={3} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
