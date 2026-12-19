import React, { useState, useEffect } from 'react';
import { X, SlidersHorizontal, Check, Sparkles, DollarSign, Percent, Clock, Wand2 } from 'lucide-react';
import { UserSettings, PayType, TaxType, Shift } from '../types/shift';
import { PRESET_PATTERNS, generateScheduleForMonth } from '../services/scheduleGenerator';

interface QuickSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
  currentYear: number;
  currentMonth: number;
  existingShifts: Shift[];
  activeEmployeeId: string;
  activeEmployeeName?: string;
  onApplySchedule: (newShifts: Shift[]) => void;
}

const CURRENCIES = ['₽', '$', '€', '₸', '₴', 'сум', 'zł', '₺'];

export const QuickSetupModal: React.FC<QuickSetupModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  currentYear,
  currentMonth,
  existingShifts,
  activeEmployeeId,
  activeEmployeeName,
  onApplySchedule,
}) => {
  const [payType, setPayType] = useState<PayType>(settings.payType);
  const [shiftRate, setShiftRate] = useState<number>(settings.shiftRate);
  const [hourlyRate, setHourlyRate] = useState<number>(settings.hourlyRate);
  const [monthlySalary, setMonthlySalary] = useState<number>(settings.monthlySalary);
  const [defaultShiftHours, setDefaultShiftHours] = useState<number>(settings.defaultShiftHours);
  const [taxType, setTaxType] = useState<TaxType>(settings.taxType);
  const [customTaxPercent, setCustomTaxPercent] = useState<number>(settings.customTaxPercent);
  const [currency, setCurrency] = useState<string>(settings.currency);
  const [monthlyTarget, setMonthlyTarget] = useState<number>(settings.monthlyTargetEarnings);

  // Optional 1-tap schedule fill right from Quick Setup
  const [fillPatternId, setFillPatternId] = useState<string>('');
  const [fillMonthsCount, setFillMonthsCount] = useState<number>(3);
  const [fillStartDate, setFillStartDate] = useState<string>(
    `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`
  );

  useEffect(() => {
    if (isOpen) {
      setPayType(settings.payType);
      setShiftRate(settings.shiftRate);
      setHourlyRate(settings.hourlyRate);
      setMonthlySalary(settings.monthlySalary);
      setDefaultShiftHours(settings.defaultShiftHours);
      setTaxType(settings.taxType);
      setCustomTaxPercent(settings.customTaxPercent);
      setCurrency(settings.currency);
      setMonthlyTarget(settings.monthlyTargetEarnings);
      setFillPatternId('');
      setFillStartDate(`${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`);
    }
  }, [isOpen, settings, currentYear, currentMonth]);

  if (!isOpen) return null;

  const handleSave = () => {
    const nextSettings: UserSettings = {
      ...settings,
      payType,
      shiftRate: Math.max(0, Number(shiftRate) || 0),
      hourlyRate: Math.max(0, Number(hourlyRate) || 0),
      monthlySalary: Math.max(0, Number(monthlySalary) || 0),
      defaultShiftHours: Math.max(1, Number(defaultShiftHours) || 12),
      taxType,
      customTaxPercent: Math.max(0, Math.min(99, Number(customTaxPercent) || 0)),
      currency,
      monthlyTargetEarnings: Math.max(0, Number(monthlyTarget) || 0),
    };

    onUpdateSettings(nextSettings);

    if (fillPatternId) {
      const preset = PRESET_PATTERNS.find(p => p.id === fillPatternId);
      if (preset) {
        const generated = generateScheduleForMonth({
          startDate: fillStartDate,
          targetYear: currentYear,
          targetMonth: currentMonth,
          pattern: preset.pattern,
          patternId: preset.id,
          monthsCount: fillMonthsCount,
          shiftHours: preset.id === '5_2' ? 8 : preset.id === '1_3' || preset.id === '1_2' ? 24 : nextSettings.defaultShiftHours,
          nightHours: nextSettings.defaultNightHours || 8,
          existingShifts,
          employeeId: activeEmployeeId,
        });
        onApplySchedule(generated);
      }
    }

    if (navigator.vibrate) navigator.vibrate(20);
    onClose();
  };

  const quickRates =
    payType === 'shift'
      ? [2500, 3500, 4000, 5000, 6000]
      : payType === 'hourly'
      ? [250, 350, 450, 600, 800]
      : [50000, 70000, 90000, 120000];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#0e1626] border-t sm:border border-emerald-500/40 rounded-t-3xl sm:rounded-3xl p-5 max-h-[92vh] overflow-y-auto smooth-scroll shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <SlidersHorizontal size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Быстрая настройка</h3>
              <p className="text-[11px] text-slate-400">
                {activeEmployeeName ? `Для: ${activeEmployeeName}` : 'Ставка, налог и график за 10 секунд'}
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

        <div className="space-y-4 my-4">
          {/* Step 1: Pay Type & Rate */}
          <div className="bg-slate-900/70 p-3.5 rounded-2xl border border-slate-800">
            <label className="text-xs font-bold text-emerald-300 flex items-center gap-1.5 mb-2.5">
              <DollarSign size={14} />
              1. Как вам платят?
            </label>

            <div className="grid grid-cols-3 gap-2 mb-3">
              {[
                { id: 'shift' as PayType, label: 'За смену' },
                { id: 'hourly' as PayType, label: 'За час' },
                { id: 'monthly_salary' as PayType, label: 'Оклад' },
              ].map(pt => (
                <button
                  type="button"
                  key={pt.id}
                  onClick={() => setPayType(pt.id)}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all active:scale-95 ${
                    payType === pt.id
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/30'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>

            <div className="relative mb-2">
              <input
                type="number"
                value={
                  payType === 'shift'
                    ? shiftRate || ''
                    : payType === 'hourly'
                    ? hourlyRate || ''
                    : monthlySalary || ''
                }
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (payType === 'shift') setShiftRate(val);
                  else if (payType === 'hourly') setHourlyRate(val);
                  else setMonthlySalary(val);
                }}
                placeholder="Введите сумму"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-lg font-mono text-white font-extrabold focus:outline-none focus:border-emerald-500"
              />
              <span className="absolute right-3 top-3 text-xs text-slate-400 font-bold">
                {currency} {payType === 'shift' ? '/ смена' : payType === 'hourly' ? '/ час' : '/ мес'}
              </span>
            </div>

            {/* Quick preset amounts */}
            <div className="flex flex-wrap gap-1.5">
              {quickRates.map(amt => (
                <button
                  type="button"
                  key={amt}
                  onClick={() => {
                    if (payType === 'shift') setShiftRate(amt);
                    else if (payType === 'hourly') setHourlyRate(amt);
                    else setMonthlySalary(amt);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-mono font-semibold active:scale-95 transition-all"
                >
                  {amt.toLocaleString('ru-RU')} {currency}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Default Hours & Currency */}
          <div className="bg-slate-900/70 p-3.5 rounded-2xl border border-slate-800">
            <label className="text-xs font-bold text-sky-300 flex items-center gap-1.5 mb-2">
              <Clock size={14} />
              2. Длительность смены и валюта
            </label>

            <div className="grid grid-cols-4 gap-1.5 mb-3">
              {[8, 10, 12, 24].map(h => (
                <button
                  type="button"
                  key={h}
                  onClick={() => setDefaultShiftHours(h)}
                  className={`py-2 rounded-xl border text-xs font-mono font-bold transition-all active:scale-95 ${
                    defaultShiftHours === h
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  {h} ч
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {CURRENCIES.map(cur => (
                <button
                  type="button"
                  key={cur}
                  onClick={() => setCurrency(cur)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold shrink-0 transition-all ${
                    currency === cur
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Tax */}
          <div className="bg-slate-900/70 p-3.5 rounded-2xl border border-slate-800">
            <label className="text-xs font-bold text-rose-300 flex items-center gap-1.5 mb-2">
              <Percent size={14} />
              3. Налог (чтобы сразу видеть «на руки»)
            </label>
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              {[
                { id: 'none' as TaxType, label: '0% Чистыми' },
                { id: 'ndfl_13' as TaxType, label: '13% НДФЛ' },
                { id: 'self_employed_4' as TaxType, label: '4% Самоз.' },
                { id: 'self_employed_6' as TaxType, label: '6% ИП' },
                { id: 'custom' as TaxType, label: 'Свой %' },
              ].map(tx => (
                <button
                  type="button"
                  key={tx.id}
                  onClick={() => setTaxType(tx.id)}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition-all active:scale-95 ${
                    taxType === tx.id
                      ? 'bg-rose-500/20 border-rose-500 text-rose-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  {tx.label}
                </button>
              ))}
            </div>

            {taxType === 'custom' && (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-slate-400">Ваш % налога:</span>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={customTaxPercent}
                  onChange={(e) => setCustomTaxPercent(Number(e.target.value))}
                  className="w-24 bg-slate-950 border border-rose-500/50 rounded-xl px-3 py-1.5 text-sm font-mono font-bold text-white"
                />
                <span className="text-xs text-slate-400 font-bold">%</span>
              </div>
            )}
          </div>

          {/* Step 4: Optional 1-Tap Schedule Auto-Fill */}
          <div className="bg-indigo-950/30 p-3.5 rounded-2xl border border-indigo-500/30">
            <label className="text-xs font-bold text-indigo-300 flex items-center gap-1.5 mb-1">
              <Wand2 size={14} />
              4. Заполнить график сразу (по желанию)
            </label>
            <p className="text-[11px] text-slate-400 mb-2.5">
              Выберите график — и мы сами заполним смены вперёд, или оставьте «Не менять», чтобы нажимать по дням вручную.
            </p>

            <div className="grid grid-cols-3 gap-1.5 mb-2.5">
              {[
                { id: '', label: 'Вручную' },
                { id: '2_2', label: '2/2' },
                { id: '3_3', label: '3/3' },
                { id: '5_2', label: '5/2 (Пн-Пт)' },
                { id: '1_3', label: '1/3 Сутки' },
                { id: '1_2', label: '1/2 Сутки' },
              ].map(p => (
                <button
                  type="button"
                  key={p.id || 'none'}
                  onClick={() => setFillPatternId(p.id)}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all active:scale-95 ${
                    fillPatternId === p.id
                      ? 'bg-indigo-500/30 border-indigo-400 text-white'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {fillPatternId && (
              <div className="space-y-2 pt-2 border-t border-indigo-500/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-300">1-я смена цикла:</span>
                  <input
                    type="date"
                    value={fillStartDate}
                    onChange={(e) => setFillStartDate(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1 text-xs text-white font-mono"
                  />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { count: 1, label: '1 месяц' },
                    { count: 3, label: '3 месяца' },
                    { count: 12, label: 'Весь год' },
                  ].map(opt => (
                    <button
                      type="button"
                      key={opt.count}
                      onClick={() => setFillMonthsCount(opt.count)}
                      className={`py-1.5 rounded-xl border text-[11px] font-semibold ${
                        fillMonthsCount === opt.count
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 5: Monthly Goal */}
          <div className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-400 shrink-0" />
              <span className="text-xs font-semibold text-slate-300">Цель за месяц ({currency}):</span>
            </div>
            <input
              type="number"
              value={monthlyTarget || ''}
              onChange={(e) => setMonthlyTarget(Number(e.target.value))}
              className="w-32 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-sm font-mono font-bold text-amber-300 text-right focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Save Footer */}
        <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-[2] py-3 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-extrabold shadow-lg shadow-emerald-500/25 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Check size={16} />
            <span>Сохранить и применить</span>
          </button>
        </div>
      </div>
    </div>
  );
};
