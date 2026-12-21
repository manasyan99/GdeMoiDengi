import React, { useState, useEffect } from 'react';
import { X, Wand2, Calendar, Check, Sparkles, Clock } from 'lucide-react';
import { Shift, ShiftType, UserSettings } from '../types/shift';
import { PRESET_PATTERNS, generateScheduleForMonth } from '../services/scheduleGenerator';

interface SchedulePatternModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentYear: number;
  currentMonth: number;
  existingShifts: Shift[];
  activeEmployeeId: string;
  activeEmployeeName?: string;
  onApplySchedule: (newShifts: Shift[]) => void;
  settings: UserSettings;
  lang: string;
}

const MONTH_NAMES_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

export const SchedulePatternModal: React.FC<SchedulePatternModalProps> = ({
  isOpen,
  onClose,
  currentYear,
  currentMonth,
  existingShifts,
  activeEmployeeId,
  activeEmployeeName,
  onApplySchedule,
  settings,
}) => {
  const firstDayOfMonth = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`;

  const [selectedPatternId, setSelectedPatternId] = useState('2_2');
  const [startDate, setStartDate] = useState(firstDayOfMonth);
  const [monthsCount, setMonthsCount] = useState<number>(1);
  const [customPattern, setCustomPattern] = useState<ShiftType[]>(['day', 'night', 'day_off', 'day_off']);
  const [shiftHours, setShiftHours] = useState(settings.defaultShiftHours || 12);

  useEffect(() => {
    if (isOpen) {
      setStartDate(`${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`);
      setShiftHours(settings.defaultShiftHours || 12);
    }
  }, [isOpen, currentYear, currentMonth, settings.defaultShiftHours]);

  if (!isOpen) return null;

  const handleApply = () => {
    let patternTypes: ShiftType[] = [];
    if (selectedPatternId === 'custom') {
      patternTypes = customPattern;
    } else {
      const preset = PRESET_PATTERNS.find(p => p.id === selectedPatternId);
      patternTypes = preset ? preset.pattern : ['day', 'day', 'day_off', 'day_off'];
    }

    const generated = generateScheduleForMonth({
      startDate,
      targetYear: currentYear,
      targetMonth: currentMonth,
      pattern: patternTypes,
      patternId: selectedPatternId,
      monthsCount,
      shiftHours,
      nightHours: settings.defaultNightHours || 8,
      existingShifts,
      employeeId: activeEmployeeId,
    });

    if (navigator.vibrate) navigator.vibrate(25);
    onApplySchedule(generated);
    onClose();
  };

  const addCustomType = (type: ShiftType) => setCustomPattern([...customPattern, type]);
  const removeCustomType = (index: number) => {
    if (customPattern.length > 1) setCustomPattern(customPattern.filter((_, i) => i !== index));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B1437]/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden max-h-[92vh] overflow-y-auto smooth-scroll shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#2D6CF6] to-[#4B42E0] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <Wand2 size={18} />
            </div>
            <div>
              <h3 className="text-base font-extrabold">Автозаполнение графика</h3>
              <p className="text-[11px] text-white/80">
                {MONTH_NAMES_RU[currentMonth]} {currentYear}
                {activeEmployeeName ? ` · ${activeEmployeeName}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          {/* Period & Hours */}
          <div className="bg-[#F8FAFC] p-3.5 rounded-2xl border border-[#E2E8F0] space-y-2.5">
            <div>
              <label className="text-xs font-bold text-[#334155] mb-1.5 block">Период заполнения</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { count: 1, label: 'Этот месяц' },
                  { count: 3, label: '3 месяца' },
                  { count: 12, label: 'Весь год' },
                ].map(opt => (
                  <button
                    type="button"
                    key={opt.count}
                    onClick={() => setMonthsCount(opt.count)}
                    className={`py-2 rounded-xl border-2 text-xs font-bold ${
                      monthsCount === opt.count
                        ? 'bg-[#4A56E8] border-[#4A56E8] text-white'
                        : 'bg-white border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {selectedPatternId !== '5_2' && (
              <div>
                <label className="text-xs font-bold text-[#334155] mb-1 flex items-center gap-1.5">
                  <Calendar size={13} className="text-[#4A56E8]" />
                  <span>День 1-й смены цикла</span>
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bank-input px-3 py-2 text-sm font-bold"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-[#334155] mb-1 flex items-center gap-1.5">
                <Clock size={13} className="text-[#4A56E8]" />
                <span>Часов в смене</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[8, 10, 12, 24].map(h => (
                  <button
                    type="button"
                    key={h}
                    onClick={() => setShiftHours(h)}
                    className={`py-1.5 rounded-xl border-2 text-xs font-extrabold tabular-nums ${
                      shiftHours === h
                        ? 'bg-[#FACC15] border-[#EAB308] text-[#1E2436]'
                        : 'bg-white border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {h}ч
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Presets */}
          <div className="space-y-2">
            {PRESET_PATTERNS.map((preset) => {
              const isSelected = selectedPatternId === preset.id;
              return (
                <button
                  type="button"
                  key={preset.id}
                  onClick={() => {
                    setSelectedPatternId(preset.id);
                    setShiftHours(preset.defaultHours);
                  }}
                  className={`w-full p-3 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-[#EEF2FF] border-[#4A56E8]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#CBD5E1]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-extrabold text-[#1E2436]">{preset.name}</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">{preset.description}</div>
                  </div>
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 shrink-0 ${
                    isSelected ? 'bg-[#4A56E8] border-[#4A56E8] text-white' : 'border-[#CBD5E1]'
                  }`}>
                    {isSelected && <Check size={12} strokeWidth={3} />}
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelectedPatternId('custom')}
              className={`w-full p-3 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
                selectedPatternId === 'custom'
                  ? 'bg-[#EEF2FF] border-[#4A56E8]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0]'
              }`}
            >
              <div>
                <div className="text-xs font-extrabold text-[#1E2436] flex items-center gap-1.5">
                  <Sparkles size={13} className="text-[#EAB308]" />
                  <span>Свой цикл</span>
                </div>
                <div className="text-[11px] text-[#64748B]">Любая последовательность смен и выходных</div>
              </div>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 shrink-0 ${
                selectedPatternId === 'custom' ? 'bg-[#4A56E8] border-[#4A56E8] text-white' : 'border-[#CBD5E1]'
              }`}>
                {selectedPatternId === 'custom' && <Check size={12} strokeWidth={3} />}
              </div>
            </button>
          </div>

          {selectedPatternId === 'custom' && (
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="flex flex-wrap gap-1.5 mb-3">
                {customPattern.map((type, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => removeCustomType(idx)}
                    className="px-2.5 py-1 rounded-full bg-white border border-[#CBD5E1] text-xs font-bold text-[#1E2436] flex items-center gap-1"
                  >
                    <span>{idx + 1}. {type === 'day' ? '☀️' : type === 'night' ? '🌙' : type === 'daily_24' ? '⏰' : '🏖️'}</span>
                    <X size={11} className="text-[#EF4444]" />
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <button type="button" onClick={() => addCustomType('day')} className="py-1.5 rounded-xl bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold">+ День</button>
                <button type="button" onClick={() => addCustomType('night')} className="py-1.5 rounded-xl bg-[#EEF2FF] text-[#3B4BE8] text-[11px] font-bold">+ Ночь</button>
                <button type="button" onClick={() => addCustomType('daily_24')} className="py-1.5 rounded-xl bg-[#F3E8FF] text-[#6B21A8] text-[11px] font-bold">+ 24ч</button>
                <button type="button" onClick={() => addCustomType('day_off')} className="py-1.5 rounded-xl bg-[#E2E8F0] text-[#475569] text-[11px] font-bold">+ Вых</button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-full bg-[#F1F5F9] text-[#475569] text-xs font-bold"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex-[2] py-3 rounded-full btn-yellow text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
            >
              <Sparkles size={15} />
              <span>
                {monthsCount === 1 ? 'Заполнить месяц' : monthsCount === 3 ? 'Заполнить 3 мес.' : 'Заполнить год'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
