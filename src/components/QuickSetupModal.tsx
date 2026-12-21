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
              <SlidersHorizontal size={17} />
            </div>
            <div>
              <h3 className="text-base font-extrabold">Быстрая настройка</h3>
              <p className="text-[11px] text-white/80">
                {activeEmployeeName ? `Профиль: ${activeEmployeeName}` : 'Ставка, налог и график'}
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
          {/* Step 1: Pay */}
          <div className="bg-[#F8FAFC] p-3.5 rounded-2xl border border-[#E2E8F0]">
            <label className="text-xs font-extrabold text-[#3B4BE8] flex items-center gap-1.5 mb-2">
              <DollarSign size={14} /> 1. Оплата труда
            </label>

            <div className="grid grid-cols-3 gap-1.5 mb-2.5">
              {[
                { id: 'shift' as PayType, label: 'За смену' },
                { id: 'hourly' as PayType, label: 'За час' },
                { id: 'monthly_salary' as PayType, label: 'Оклад' },
              ].map(pt => (
                <button
                  type="button"
                  key={pt.id}
                  onClick={() => setPayType(pt.id)}
                  className={`py-2 rounded-xl border-2 text-xs font-bold transition-all ${
                    payType === pt.id
                      ? 'bg-[#4A56E8] border-[#4A56E8] text-white'
                      : 'bg-white border-[#E2E8F0] text-[#475569]'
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
                placeholder="Сумма"
                className="w-full bank-input px-3.5 py-2.5 text-lg font-black tabular-nums"
              />
              <span className="absolute right-3 top-3 text-xs font-bold text-[#64748B]">
                {currency} {payType === 'shift' ? '/ см' : payType === 'hourly' ? '/ ч' : '/ мес'}
              </span>
            </div>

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
                  className="px-2.5 py-1 rounded-full bg-white border border-[#CBD5E1] text-[#334155] text-[11px] font-bold tabular-nums active:scale-95"
                >
                  {amt.toLocaleString('ru-RU')} {currency}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Hours & Currency */}
          <div className="bg-[#F8FAFC] p-3.5 rounded-2xl border border-[#E2E8F0]">
            <label className="text-xs font-extrabold text-[#3B4BE8] flex items-center gap-1.5 mb-2">
              <Clock size={14} /> 2. Часы и валюта
            </label>
            <div className="grid grid-cols-4 gap-1.5 mb-2.5">
              {[8, 10, 12, 24].map(h => (
                <button
                  type="button"
                  key={h}
                  onClick={() => setDefaultShiftHours(h)}
                  className={`py-2 rounded-xl border-2 text-xs font-extrabold tabular-nums ${
                    defaultShiftHours === h
                      ? 'bg-[#FACC15] border-[#EAB308] text-[#1E2436]'
                      : 'bg-white border-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  {h}ч
                </button>
              ))}
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {CURRENCIES.map(cur => (
                <button
                  type="button"
                  key={cur}
                  onClick={() => setCurrency(cur)}
                  className={`px-3 py-1 rounded-full border text-xs font-bold shrink-0 ${
                    currency === cur
                      ? 'bg-[#4A56E8] border-[#4A56E8] text-white'
                      : 'bg-white border-[#CBD5E1] text-[#475569]'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Tax */}
          <div className="bg-[#F8FAFC] p-3.5 rounded-2xl border border-[#E2E8F0]">
            <label className="text-xs font-extrabold text-[#3B4BE8] flex items-center gap-1.5 mb-2">
              <Percent size={14} /> 3. Налог
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'none' as TaxType, label: '0% Чист.' },
                { id: 'ndfl_13' as TaxType, label: '13% НДФЛ' },
                { id: 'self_employed_4' as TaxType, label: '4% Сам.' },
                { id: 'self_employed_6' as TaxType, label: '6% ИП' },
                { id: 'custom' as TaxType, label: 'Свой %' },
              ].map(tx => (
                <button
                  type="button"
                  key={tx.id}
                  onClick={() => setTaxType(tx.id)}
                  className={`py-2 px-2 rounded-xl border-2 text-[11px] font-bold ${
                    taxType === tx.id
                      ? 'bg-[#4A56E8] border-[#4A56E8] text-white'
                      : 'bg-white border-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  {tx.label}
                </button>
              ))}
            </div>
            {taxType === 'custom' && (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs font-bold text-[#475569]">Свой %:</span>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={customTaxPercent}
                  onChange={(e) => setCustomTaxPercent(Number(e.target.value))}
                  className="w-20 bank-input px-2.5 py-1 text-sm font-bold tabular-nums"
                />
              </div>
            )}
          </div>

          {/* Step 4: Optional Auto-Fill */}
          <div className="bg-[#EEF2FF] p-3.5 rounded-2xl border border-[#4A56E8]/25">
            <label className="text-xs font-extrabold text-[#3B4BE8] flex items-center gap-1.5 mb-1.5">
              <Wand2 size={14} /> 4. Заполнить график (по желанию)
            </label>
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              {[
                { id: '', label: 'Не менять' },
                { id: '2_2', label: '2/2' },
                { id: '3_3', label: '3/3' },
                { id: '5_2', label: '5/2' },
                { id: '1_3', label: '1/3' },
                { id: '1_2', label: '1/2' },
              ].map(p => (
                <button
                  type="button"
                  key={p.id || 'none'}
                  onClick={() => setFillPatternId(p.id)}
                  className={`py-1.5 rounded-xl border text-xs font-bold ${
                    fillPatternId === p.id
                      ? 'bg-[#FACC15] border-[#EAB308] text-[#1E2436]'
                      : 'bg-white border-[#CBD5E1] text-[#475569]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {fillPatternId && (
              <div className="space-y-2 pt-2 border-t border-[#4A56E8]/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#334155]">1-я смена цикла:</span>
                  <input
                    type="date"
                    value={fillStartDate}
                    onChange={(e) => setFillStartDate(e.target.value)}
                    className="bank-input px-2 py-1 text-xs font-bold"
                  />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { count: 1, label: '1 мес' },
                    { count: 3, label: '3 мес' },
                    { count: 12, label: '12 мес' },
                  ].map(opt => (
                    <button
                      type="button"
                      key={opt.count}
                      onClick={() => setFillMonthsCount(opt.count)}
                      className={`py-1.5 rounded-xl text-[11px] font-bold ${
                        fillMonthsCount === opt.count
                          ? 'bg-[#4A56E8] text-white'
                          : 'bg-white border border-[#CBD5E1] text-[#475569]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Goal */}
          <div className="bg-[#F8FAFC] p-3 rounded-2xl border border-[#E2E8F0] flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#334155] flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#EAB308]" /> Цель за месяц ({currency})
            </span>
            <input
              type="number"
              value={monthlyTarget || ''}
              onChange={(e) => setMonthlyTarget(Number(e.target.value))}
              className="w-28 bank-input px-3 py-1.5 text-sm font-extrabold tabular-nums text-right text-[#3B4BE8]"
            />
          </div>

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
              onClick={handleSave}
              className="flex-[2] py-3 rounded-full btn-yellow text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
            >
              <Check size={16} strokeWidth={2.8} />
              <span>Применить</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
