import React, { useState, useEffect } from 'react';
import { X, Sun, Moon, Clock, Sparkles, Check, Trash2, HeartPulse, Palmtree, Coffee, Flame, Calendar, type LucideIcon } from 'lucide-react';
import { Shift, ShiftType, UserSettings } from '../types/shift';
import { calculateShiftEarnings, formatCurrency } from '../services/calculator';
import { getLocalDateStr, formatDateRu } from '../utils/date';

interface QuickShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveShift: (shift: Shift) => void;
  onDeleteShift?: (shiftId: string) => void;
  initialDate: string;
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

  const shiftTypes: { id: ShiftType; label: string; icon: LucideIcon; activeStyle: string }[] = [
    { id: 'day', label: 'Дневная', icon: Sun, activeStyle: 'bg-[#FACC15] border-[#EAB308] text-[#1E2436]' },
    { id: 'night', label: 'Ночная', icon: Moon, activeStyle: 'bg-[#3B4BE8] border-[#3B4BE8] text-white' },
    { id: 'daily_24', label: 'Сутки 24ч', icon: Clock, activeStyle: 'bg-[#7C3AED] border-[#7C3AED] text-white' },
    { id: 'part_time', label: 'Подработка', icon: Sparkles, activeStyle: 'bg-[#0EA5E9] border-[#0EA5E9] text-white' },
    { id: 'day_off', label: 'Выходной', icon: Coffee, activeStyle: 'bg-[#64748B] border-[#64748B] text-white' },
    { id: 'sick', label: 'Больнич.', icon: HeartPulse, activeStyle: 'bg-[#EF4444] border-[#EF4444] text-white' },
    { id: 'vacation', label: 'Отпуск', icon: Palmtree, activeStyle: 'bg-[#10B981] border-[#10B981] text-white' },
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B1437]/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden max-h-[92vh] overflow-y-auto smooth-scroll shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Blue Header */}
        <div className="bg-gradient-to-r from-[#2D6CF6] to-[#4B42E0] px-5 py-4 text-white flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base font-extrabold">
              {existingShift ? 'Редактировать смену' : 'Новая смена'}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold text-[#FACC15]">{formatDateRu(date)}</span>
              <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[11px] text-white cursor-pointer">
                <Calendar size={11} />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    if (e.target.value) setDate(e.target.value);
                  }}
                  className="bg-transparent text-white text-[11px] font-bold focus:outline-none w-[98px]"
                />
              </label>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          {/* Live Preview Banner */}
          {isWork && (
            <div className="p-3.5 rounded-2xl bg-[#EEF2FF] border border-[#4A56E8]/25 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#3B4BE8] block">За смену на руки</span>
                <span className="text-2xl font-black text-[#1E2436] tabular-nums">
                  {formatCurrency(preview.netTotal, settings.currency)}
                </span>
              </div>
              <div className="text-right text-[11px] font-semibold text-[#475569]">
                <div>База: {formatCurrency(preview.basePay, settings.currency)}</div>
                {preview.tips > 0 && <div className="text-[#B45309]">Чаевые: +{preview.tips}</div>}
                {preview.bonus > 0 && <div className="text-[#059669]">Премия: +{preview.bonus}</div>}
                {preview.holidayPay > 0 && <div className="text-[#DC2626]">Праздник: +{preview.holidayPay}</div>}
              </div>
            </div>
          )}

          {/* Shift Types */}
          <div>
            <label className="text-xs font-bold text-[#334155] mb-1.5 block">Тип смены</label>
            <div className="grid grid-cols-4 gap-1.5">
              {shiftTypes.map(st => {
                const Icon = st.icon;
                const isSelected = type === st.id;
                return (
                  <button
                    type="button"
                    key={st.id}
                    onClick={() => handleSelectType(st.id)}
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-2xl border-2 text-[10px] font-bold transition-all active:scale-95 ${
                      isSelected
                        ? `${st.activeStyle} shadow-sm`
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    <Icon size={16} className="mb-0.5" />
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {isWork && (
            <>
              {/* Status Toggle */}
              <div className="grid grid-cols-2 gap-1.5 bg-[#F1F5F9] p-1 rounded-full">
                <button
                  type="button"
                  onClick={() => setIsCompleted(true)}
                  className={`py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    isCompleted ? 'bg-[#4A56E8] text-white shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  <Check size={13} />
                  <span>Отработана</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCompleted(false)}
                  className={`py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    !isCompleted ? 'bg-[#FACC15] text-[#1E2436] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  <Clock size={13} />
                  <span>По плану</span>
                </button>
              </div>

              {/* Hours & Overtime */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#F8FAFC] p-2.5 rounded-2xl border border-[#E2E8F0]">
                  <span className="text-[11px] font-bold text-[#64748B] block mb-1">Отработано часов</span>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setHoursWorked(Math.max(1, hoursWorked - 1))}
                      className="w-8 h-8 rounded-full bg-white border border-[#CBD5E1] text-[#1E2436] font-black active:scale-90"
                    >
                      −
                    </button>
                    <span className="text-lg font-black tabular-nums text-[#1E2436]">{hoursWorked}ч</span>
                    <button
                      type="button"
                      onClick={() => setHoursWorked(hoursWorked + 1)}
                      className="w-8 h-8 rounded-full bg-[#4A56E8] text-white font-black active:scale-90"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] p-2.5 rounded-2xl border border-[#E2E8F0]">
                  <span className="text-[11px] font-bold text-[#64748B] block mb-1">Переработка (×{settings.overtimeMultiplier || 1.5})</span>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setOvertimeHours(Math.max(0, overtimeHours - 1))}
                      className="w-8 h-8 rounded-full bg-white border border-[#CBD5E1] text-[#1E2436] font-black active:scale-90"
                    >
                      −
                    </button>
                    <span className="text-lg font-black tabular-nums text-[#0284C7]">{overtimeHours}ч</span>
                    <button
                      type="button"
                      onClick={() => setOvertimeHours(overtimeHours + 1)}
                      className="w-8 h-8 rounded-full bg-[#0284C7] text-white font-black active:scale-90"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Night Hours & Tips */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#F8FAFC] p-2.5 rounded-2xl border border-[#E2E8F0]">
                  <span className="text-[11px] font-bold text-[#64748B] block mb-1">Ночные (+{settings.nightBonusPercent || 20}%)</span>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setNightHours(Math.max(0, nightHours - 1))}
                      className="w-8 h-8 rounded-full bg-white border border-[#CBD5E1] text-[#1E2436] font-black active:scale-90"
                    >
                      −
                    </button>
                    <span className="text-lg font-black tabular-nums text-[#3B4BE8]">{nightHours}ч</span>
                    <button
                      type="button"
                      onClick={() => setNightHours(nightHours + 1)}
                      className="w-8 h-8 rounded-full bg-[#3B4BE8] text-white font-black active:scale-90"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] p-2.5 rounded-2xl border border-[#E2E8F0]">
                  <span className="text-[11px] font-bold text-[#64748B] block mb-1">Чаевые ({settings.currency})</span>
                  <input
                    type="number"
                    value={tips || ''}
                    placeholder="0"
                    onChange={(e) => setTips(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bank-input px-2.5 py-1.5 text-base font-extrabold tabular-nums text-[#B45309]"
                  />
                </div>
              </div>

              {/* Bonus & Deduction */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#F8FAFC] p-2.5 rounded-2xl border border-[#E2E8F0]">
                  <span className="text-[11px] font-bold text-[#64748B] block mb-1">Премия (+)</span>
                  <input
                    type="number"
                    value={bonus || ''}
                    placeholder="0"
                    onChange={(e) => setBonus(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bank-input px-2.5 py-1.5 text-sm font-extrabold tabular-nums text-[#059669]"
                  />
                </div>
                <div className="bg-[#F8FAFC] p-2.5 rounded-2xl border border-[#E2E8F0]">
                  <span className="text-[11px] font-bold text-[#64748B] block mb-1">Удержание (−)</span>
                  <input
                    type="number"
                    value={deduction || ''}
                    placeholder="0"
                    onChange={(e) => setDeduction(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bank-input px-2.5 py-1.5 text-sm font-extrabold tabular-nums text-[#DC2626]"
                  />
                </div>
              </div>

              {/* Holiday */}
              <button
                type="button"
                onClick={() => setIsHoliday(!isHoliday)}
                className={`w-full p-3 rounded-2xl border-2 flex items-center justify-between transition-all ${
                  isHoliday
                    ? 'bg-[#FEF2F2] border-[#EF4444] text-[#DC2626]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Flame size={17} />
                  <span className="text-xs font-extrabold">
                    Праздничная смена (ставка ×{settings.holidayMultiplier || 2})
                  </span>
                </div>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                  isHoliday ? 'bg-[#EF4444] border-[#EF4444] text-white' : 'border-[#CBD5E1]'
                }`}>
                  {isHoliday && <Check size={12} strokeWidth={3} />}
                </div>
              </button>
            </>
          )}

          {/* Note */}
          <input
            type="text"
            value={notes}
            placeholder="Заметка к смене..."
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bank-input px-3.5 py-2.5 text-xs font-medium"
          />

          {/* Footer Buttons */}
          <div className="flex items-center gap-2 pt-2">
            {existingShift && onDeleteShift && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Удалить эту смену?')) {
                    onDeleteShift(existingShift.id);
                    onClose();
                  }
                }}
                className="p-3 rounded-full bg-[#FEF2F2] text-[#EF4444] border border-[#FECACA]"
                title="Удалить смену"
              >
                <Trash2 size={18} />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-full bg-[#F1F5F9] text-[#475569] text-xs font-bold"
            >
              Отмена
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="flex-[2] py-3 rounded-full btn-yellow text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
            >
              <Check size={16} strokeWidth={2.8} />
              <span>Сохранить</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
