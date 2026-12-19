import React, { useState, useEffect } from 'react';
import { X, Wand2, Calendar, Check, Sparkles, Clock } from 'lucide-react';
import { Shift, ShiftType, UserSettings } from '../types/shift';
import { PRESET_PATTERNS, generateScheduleForMonth } from '../services/scheduleGenerator';
import { t } from '../i18n/languages';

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
  lang,
}) => {
  const firstDayOfMonth = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`;

  const [selectedPatternId, setSelectedPatternId] = useState('2_2');
  const [startDate, setStartDate] = useState(firstDayOfMonth);
  const [monthsCount, setMonthsCount] = useState<number>(1);
  const [customPattern, setCustomPattern] = useState<ShiftType[]>(['day', 'night', 'day_off', 'day_off']);
  const [shiftHours, setShiftHours] = useState(settings.defaultShiftHours || 12);

  // Always sync startDate when modal opens or selected month/year changes!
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

  const addCustomType = (type: ShiftType) => {
    setCustomPattern([...customPattern, type]);
  };

  const removeCustomType = (index: number) => {
    if (customPattern.length > 1) {
      setCustomPattern(customPattern.filter((_, i) => i !== index));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#0e1626] border-t sm:border border-indigo-500/30 rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto smooth-scroll shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-indigo-500/20 text-indigo-400">
              <Wand2 size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Автозаполнение графика</h3>
              <p className="text-[11px] text-slate-400">
                {MONTH_NAMES_RU[currentMonth]} {currentYear}
                {activeEmployeeName ? ` · ${activeEmployeeName}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Period & Start Date */}
        <div className="my-3.5 space-y-2.5 bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800">
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
              На сколько месяцев заполнить:
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { count: 1, label: 'Этот месяц' },
                { count: 3, label: '3 месяца' },
                { count: 12, label: 'Весь год (12м)' },
              ].map(opt => (
                <button
                  type="button"
                  key={opt.count}
                  onClick={() => setMonthsCount(opt.count)}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all active:scale-95 ${
                    monthsCount === opt.count
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {selectedPatternId !== '5_2' && (
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <Calendar size={13} className="text-indigo-400" />
                <span>{t('startDate', lang)} (день 1-й смены цикла):</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
              <Clock size={13} className="text-sky-400" />
              <span>Часов в смене:</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[8, 10, 12, 24].map(h => (
                <button
                  type="button"
                  key={h}
                  onClick={() => setShiftHours(h)}
                  className={`py-1.5 rounded-xl border text-xs font-mono font-bold ${
                    shiftHours === h
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {h} ч
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Presets Grid */}
        <div className="mb-4">
          <label className="text-xs font-semibold text-slate-300 mb-2 block">
            {t('schedulePatterns', lang)}
          </label>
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
                  className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-950/60 border-indigo-500/50 shadow-md ring-1 ring-indigo-500/40 text-white'
                      : 'bg-slate-900/50 border-slate-800/80 text-slate-300 hover:bg-slate-850'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                      <span>{preset.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{preset.description}</div>
                  </div>
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                    isSelected ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
                  }`}>
                    {isSelected && <Check size={12} />}
                  </div>
                </button>
              );
            })}

            {/* Custom Pattern Option */}
            <button
              type="button"
              onClick={() => setSelectedPatternId('custom')}
              className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                selectedPatternId === 'custom'
                  ? 'bg-indigo-950/60 border-indigo-500/50 shadow-md ring-1 ring-indigo-500/40 text-white'
                  : 'bg-slate-900/50 border-slate-800/80 text-slate-300 hover:bg-slate-850'
              }`}
            >
              <div>
                <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-amber-400" />
                  <span>{t('patternCustom', lang)} (Конструктор своего цикла)</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Задайте свою последовательность смен и выходных
                </div>
              </div>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                selectedPatternId === 'custom' ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
              }`}>
                {selectedPatternId === 'custom' && <Check size={12} />}
              </div>
            </button>
          </div>
        </div>

        {/* Custom pattern builder tools if 'custom' is selected */}
        {selectedPatternId === 'custom' && (
          <div className="mb-4 p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="text-xs font-semibold text-slate-300 mb-2">Последовательность дней цикла:</div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {customPattern.map((type, idx) => (
                <div
                  key={idx}
                  onClick={() => removeCustomType(idx)}
                  className="px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 flex items-center gap-1 cursor-pointer hover:border-red-400/50"
                  title="Нажмите чтобы удалить день"
                >
                  <span>{idx + 1}.</span>
                  <span>{type === 'day' ? '☀️ День' : type === 'night' ? '🌙 Ночь' : type === 'daily_24' ? '⏰ Сутки' : '🏖️ Вых'}</span>
                  <X size={10} className="text-slate-500 hover:text-red-400 ml-1" />
                </div>
              ))}
            </div>

            <div className="text-[11px] text-slate-400 mb-1.5">Добавить день в цикл:</div>
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => addCustomType('day')}
                className="py-1.5 px-2 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-medium"
              >
                + День
              </button>
              <button
                type="button"
                onClick={() => addCustomType('night')}
                className="py-1.5 px-2 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-[11px] font-medium"
              >
                + Ночь
              </button>
              <button
                type="button"
                onClick={() => addCustomType('daily_24')}
                className="py-1.5 px-2 rounded-lg bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-medium"
              >
                + Сутки
              </button>
              <button
                type="button"
                onClick={() => addCustomType('day_off')}
                className="py-1.5 px-2 rounded-lg bg-slate-700/50 text-slate-300 border border-slate-600 text-[11px] font-medium"
              >
                + Выходной
              </button>
            </div>
          </div>
        )}

        {/* Action button */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
          >
            {t('cancel', lang)}
          </button>

          <button
            type="button"
            onClick={handleApply}
            className="flex-[2] py-3 px-5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Sparkles size={16} />
            <span>
              {monthsCount === 1
                ? 'Заполнить месяц'
                : monthsCount === 3
                ? 'Заполнить на 3 мес.'
                : 'Заполнить на год'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
