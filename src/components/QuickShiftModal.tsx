import React, { useState, useEffect } from 'react';
import { X, Sun, Moon, Clock, Sparkles, Check, Trash2, HeartPulse, Palmtree, Coffee, Flame, Calendar } from 'lucide-react';
import { Shift, ShiftType, UserSettings } from '../types/shift';
import { calculateShiftEarnings, formatCurrency } from '../services/calculator';
import { t } from '../i18n/languages';
import { getLocalDateStr, formatDateRu } from '../utils/date';

interface QuickShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveShift: (shift: Shift) => void;
  onDeleteShift?: (shiftId: string) => void;
  initialDate: string; // YYYY-MM-DD
  existingShift?: Shift;
  settings: UserSettings;
  lang: string;
}

export const QuickShiftModal: React.FC<QuickShiftModalProps> = ({
  isOpen,
  onClose,
  onSaveShift,
  onDeleteShift,
  initialDate,
  existingShift,
  settings,
  lang,
}) => {
  const [date, setDate] = useState(initialDate);
  const [type, setType] = useState<ShiftType>('day');
  const [isCompleted, setIsCompleted] = useState(true);
  const [hoursWorked, setHoursWorked] = useState(settings.defaultShiftHours || 12);
  const [nightHours, setNightHours] = useState(0);
  const [overtimeHours, setOvertimeHours] = useState(0);
  const [isHoliday, setIsHoliday] = useState(false);
  const [tips, setTips] = useState<number>(0);
  const [bonus, setBonus] = useState<number>(0);
  const [deduction, setDeduction] = useState<number>(0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (existingShift) {
      setDate(existingShift.date);
      setType(existingShift.type);
      setIsCompleted(existingShift.isCompleted);
      setHoursWorked(existingShift.hoursWorked);
      setNightHours(existingShift.nightHours);
      setOvertimeHours(existingShift.overtimeHours);
      setIsHoliday(existingShift.isHoliday);
      setTips(existingShift.tips || 0);
      setBonus(existingShift.bonus || 0);
      setDeduction(existingShift.deduction || 0);
      setNotes(existingShift.notes || '');
    } else {
      const today = getLocalDateStr();
      setDate(initialDate);
      setType('day');
      setIsCompleted(initialDate <= today);
      setHoursWorked(settings.defaultShiftHours || 12);
      setNightHours(0);
      setOvertimeHours(0);
      setIsHoliday(false);
      setTips(0);
      setBonus(0);
      setDeduction(0);
      setNotes('');
    }
  }, [existingShift, initialDate, settings.defaultShiftHours, isOpen]);

  if (!isOpen) return null;

  const currentShiftState: Shift = {
    id: existingShift?.id || 'temp',
    date,
    type,
    isCompleted,
    hoursWorked,
    nightHours,
    overtimeHours,
    isHoliday,
    bonus,
    deduction,
    tips,
    notes,
  };

  const preview = calculateShiftEarnings(currentShiftState, settings);

  const shiftTypes: { id: ShiftType; label: string; icon: any; color: string }[] = [
    { id: 'day', label: 'Дневная', icon: Sun, color: 'text-amber-400 bg-amber-500/15 border-amber-500/30' },
    { id: 'night', label: 'Ночная', icon: Moon, color: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30' },
    { id: 'daily_24', label: 'Сутки (24ч)', icon: Clock, color: 'text-purple-400 bg-purple-500/15 border-purple-500/30' },
    { id: 'part_time', label: 'Подработка', icon: Sparkles, color: 'text-sky-400 bg-sky-500/15 border-sky-500/30' },
    { id: 'day_off', label: 'Выходной', icon: Coffee, color: 'text-slate-300 bg-slate-500/20 border-slate-400/40' },
    { id: 'sick', label: 'Больничный', icon: HeartPulse, color: 'text-red-400 bg-red-500/15 border-red-500/30' },
    { id: 'vacation', label: 'Отпуск', icon: Palmtree, color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' },
  ];

  const handleSelectType = (selectedType: ShiftType) => {
    setType(selectedType);
    if (selectedType === 'day_off' || selectedType === 'sick' || selectedType === 'vacation') {
      setHoursWorked(0);
      setNightHours(0);
      setOvertimeHours(0);
    } else if (selectedType === 'daily_24') {
      setHoursWorked(24);
      setNightHours(8);
    } else if (selectedType === 'night') {
      setHoursWorked(settings.defaultShiftHours || 12);
      setNightHours(settings.defaultNightHours || 8);
    } else {
      setHoursWorked(settings.defaultShiftHours || 12);
      setNightHours(0);
    }
  };

  const handleSave = () => {
    const shiftToSave: Shift = {
      id: existingShift?.id || `shift-${date}-${Date.now()}`,
      date,
      type,
      isCompleted,
      hoursWorked: Number(hoursWorked) || 0,
      nightHours: Number(nightHours) || 0,
      overtimeHours: Number(overtimeHours) || 0,
      isHoliday,
      bonus: Number(bonus) || 0,
      deduction: Number(deduction) || 0,
      tips: Number(tips) || 0,
      notes,
    };
    if (navigator.vibrate) navigator.vibrate(18);
    onSaveShift(shiftToSave);
    onClose();
  };

  const isWork = type !== 'day_off' && type !== 'sick' && type !== 'vacation';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#0e1626] border-t sm:border border-slate-700/80 rounded-t-3xl sm:rounded-3xl p-5 max-h-[92vh] overflow-y-auto smooth-scroll shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with editable Date */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              {existingShift ? t('editShift', lang) : t('addShift', lang)}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-semibold text-emerald-400">{formatDateRu(date)}</span>
              <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-[11px] text-slate-300 cursor-pointer hover:border-emerald-500/50">
                <Calendar size={11} className="text-slate-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    if (e.target.value) setDate(e.target.value);
                  }}
                  className="bg-transparent text-slate-200 text-[11px] font-mono focus:outline-none w-[104px]"
                />
              </label>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Live Preview Earnings Banner */}
        {isWork && (
          <div className="my-3 p-3 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-emerald-300 font-medium block">За эту смену на руки:</span>
              <span className="text-xl font-bold text-emerald-400 font-mono">
                {formatCurrency(preview.netTotal, settings.currency)}
              </span>
            </div>
            <div className="text-right text-[11px] text-slate-400">
              <div>База: {formatCurrency(preview.basePay, settings.currency)}</div>
              {preview.tips > 0 && <div className="text-amber-400 font-medium">Чаевые: +{preview.tips}</div>}
              {preview.bonus > 0 && <div className="text-emerald-400 font-medium">Премия: +{preview.bonus}</div>}
              {preview.holidayPay > 0 && <div className="text-rose-400 font-medium">Праздник: +{preview.holidayPay}</div>}
            </div>
          </div>
        )}

        {/* Shift Type Pills */}
        <div className="my-3">
          <label className="text-xs font-semibold text-slate-300 mb-2 block">Тип смены</label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {shiftTypes.map(st => {
              const Icon = st.icon;
              const isSelected = type === st.id;
              return (
                <button
                  type="button"
                  key={st.id}
                  onClick={() => handleSelectType(st.id)}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-medium transition-all active:scale-95 ${
                    isSelected
                      ? `${st.color} ring-2 ring-emerald-500/50 shadow-md`
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon size={18} className="mb-1" />
                  <span className="text-[11px]">{st.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {isWork && (
          <>
            {/* Status Toggle: Worked vs Planned */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                type="button"
                onClick={() => setIsCompleted(true)}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  isCompleted
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400'
                }`}
              >
                <Check size={14} />
                <span>Отработана (факт)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCompleted(false)}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  !isCompleted
                    ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400'
                }`}
              >
                <Clock size={14} />
                <span>По плану (прогноз)</span>
              </button>
            </div>

            {/* Hours & Overtime Controls */}
            <div className="grid grid-cols-2 gap-2.5 mb-2.5">
              <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">Отработано часов</span>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setHoursWorked(Math.max(1, hoursWorked - 1))}
                    className="w-8 h-8 rounded-lg bg-slate-800 text-slate-200 font-bold hover:bg-slate-700 active:scale-95"
                  >
                    -
                  </button>
                  <span className="text-lg font-bold font-mono text-white">{hoursWorked} ч</span>
                  <button
                    type="button"
                    onClick={() => setHoursWorked(hoursWorked + 1)}
                    className="w-8 h-8 rounded-lg bg-slate-800 text-slate-200 font-bold hover:bg-slate-700 active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">
                  Переработка ({settings.overtimeMultiplier || 1.5}×)
                </span>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setOvertimeHours(Math.max(0, overtimeHours - 1))}
                    className="w-8 h-8 rounded-lg bg-slate-800 text-slate-200 font-bold hover:bg-slate-700 active:scale-95"
                  >
                    -
                  </button>
                  <span className="text-lg font-bold font-mono text-sky-400">{overtimeHours} ч</span>
                  <button
                    type="button"
                    onClick={() => setOvertimeHours(overtimeHours + 1)}
                    className="w-8 h-8 rounded-lg bg-slate-800 text-slate-200 font-bold hover:bg-slate-700 active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Night Hours & Tips */}
            <div className="grid grid-cols-2 gap-2.5 mb-2.5">
              <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">
                  Ночные (+{settings.nightBonusPercent || 20}%)
                </span>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setNightHours(Math.max(0, nightHours - 1))}
                    className="w-8 h-8 rounded-lg bg-slate-800 text-slate-200 font-bold hover:bg-slate-700 active:scale-95"
                  >
                    -
                  </button>
                  <span className="text-lg font-bold font-mono text-indigo-400">{nightHours} ч</span>
                  <button
                    type="button"
                    onClick={() => setNightHours(nightHours + 1)}
                    className="w-8 h-8 rounded-lg bg-slate-800 text-slate-200 font-bold hover:bg-slate-700 active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">Чаевые за смену</span>
                <div className="relative">
                  <input
                    type="number"
                    value={tips || ''}
                    placeholder="0"
                    onChange={(e) => setTips(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-amber-300 font-mono font-bold text-base focus:outline-none focus:border-amber-400"
                  />
                  <span className="absolute right-2 top-1.5 text-xs text-slate-500 font-bold">{settings.currency}</span>
                </div>
              </div>
            </div>

            {/* Bonus & Deduction */}
            <div className="grid grid-cols-2 gap-2.5 mb-2.5">
              <div className="bg-slate-900/80 p-2.5 rounded-2xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-1 font-medium">Премия (+)</span>
                <div className="relative">
                  <input
                    type="number"
                    value={bonus || ''}
                    placeholder="0"
                    onChange={(e) => setBonus(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-emerald-300 font-mono font-bold text-sm focus:outline-none focus:border-emerald-400"
                  />
                  <span className="absolute right-2 top-1 text-[11px] text-slate-500 font-bold">{settings.currency}</span>
                </div>
              </div>

              <div className="bg-slate-900/80 p-2.5 rounded-2xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-1 font-medium">Удержание (-)</span>
                <div className="relative">
                  <input
                    type="number"
                    value={deduction || ''}
                    placeholder="0"
                    onChange={(e) => setDeduction(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-rose-300 font-mono font-bold text-sm focus:outline-none focus:border-rose-400"
                  />
                  <span className="absolute right-2 top-1 text-[11px] text-slate-500 font-bold">{settings.currency}</span>
                </div>
              </div>
            </div>

            {/* Holiday Toggle */}
            <button
              type="button"
              onClick={() => setIsHoliday(!isHoliday)}
              className={`w-full p-3 rounded-2xl border flex items-center justify-between mb-3 transition-all ${
                isHoliday
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 shadow-md'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2">
                <Flame size={18} className={isHoliday ? 'text-rose-400' : 'text-slate-500'} />
                <span className="text-xs font-semibold">
                  Праздничная смена (ставка ×{settings.holidayMultiplier || 2})
                </span>
              </div>
              <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                isHoliday ? 'bg-rose-500 border-rose-400 text-white' : 'border-slate-600'
              }`}>
                {isHoliday && <Check size={14} />}
              </div>
            </button>
          </>
        )}

        {/* Note input */}
        <div className="mb-4">
          <input
            type="text"
            value={notes}
            placeholder="Заметка к смене (необязательно)..."
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
          {existingShift && onDeleteShift && (
            <button
              type="button"
              onClick={() => {
                if (confirm(t('confirmDelete', lang))) {
                  onDeleteShift(existingShift.id);
                  onClose();
                }
              }}
              className="p-3 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 active:scale-95 transition-all"
              title="Удалить смену"
            >
              <Trash2 size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 active:scale-95 transition-all"
          >
            {t('cancel', lang)}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex-[2] py-3 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Check size={16} />
            <span>{t('save', lang)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
