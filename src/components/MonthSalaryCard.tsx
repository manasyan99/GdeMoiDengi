import React from 'react';
import { TrendingUp, Award, CalendarDays, Wallet, Sparkles, CheckCircle2, Settings2, Plus, Wand2 } from 'lucide-react';
import { MonthCalculation, UserSettings, Shift } from '../types/shift';
import { formatCurrency, getTaxPercentage } from '../services/calculator';
import { t } from '../i18n/languages';

interface MonthSalaryCardProps {
  calc: MonthCalculation;
  settings: UserSettings;
  todayShift?: Shift;
  isCurrentMonth?: boolean;
  monthTitle?: string;
  onQuickMarkToday: () => void;
  onAddShiftInMonth?: () => void;
  onOpenQuickSetup?: () => void;
  onOpenScheduleModal?: () => void;
  lang: string;
}

export const MonthSalaryCard: React.FC<MonthSalaryCardProps> = ({
  calc,
  settings,
  todayShift,
  isCurrentMonth = true,
  monthTitle,
  onQuickMarkToday,
  onAddShiftInMonth,
  onOpenQuickSetup,
  onOpenScheduleModal,
  lang,
}) => {
  const isTodayWorked = todayShift && todayShift.type !== 'day_off' && todayShift.isCompleted;
  const taxPct = getTaxPercentage(settings);

  // If viewing future month with 0 completed shifts but planned shifts exist, highlight forecast nicely
  const isFuturePreview = !isCurrentMonth && calc.netEarned === 0 && calc.forecastNetTotal > 0;
  const primaryAmount = isFuturePreview ? calc.forecastNetTotal : calc.netEarned;

  const payTypeBadge = () => {
    let base = '';
    if (settings.payType === 'hourly') {
      base = `${settings.hourlyRate} ${settings.currency}/ч`;
    } else if (settings.payType === 'shift') {
      base = `${settings.shiftRate} ${settings.currency}/см`;
    } else {
      base = `Оклад ${settings.monthlySalary.toLocaleString('ru-RU')} ${settings.currency}`;
    }
    return taxPct > 0 ? `${base} · -${taxPct}%` : `${base} · чистыми`;
  };

  const displayProgress =
    calc.targetEarnings > 0
      ? Math.min(100, Math.round((primaryAmount / calc.targetEarnings) * 100))
      : 0;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 border border-emerald-500/25 p-4 sm:p-5 shadow-2xl shadow-emerald-950/20 mb-4">
      {/* Background ambient glow */}
      <div className="absolute -top-16 -right-16 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top row: Title and Clickable Pay Rate badge */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="p-1 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
            <Wallet size={15} />
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 truncate">
            {monthTitle ? `Зарплата · ${monthTitle}` : t('monthSalary', lang)}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenQuickSetup}
          className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 active:scale-95 transition-all shrink-0"
          title="Нажмите, чтобы изменить ставку или налог"
        >
          <span>{payTypeBadge()}</span>
          <Settings2 size={11} className="text-emerald-400" />
        </button>
      </div>

      {/* Main Earned Display (Big number) */}
      <div className="mb-3.5">
        <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
          <span>{isFuturePreview ? 'По плану на руки:' : t('factEarned', lang)}</span>
          <span className="text-emerald-400 font-medium flex items-center gap-1">
            <TrendingUp size={12} />
            {isFuturePreview
              ? `${calc.totalShifts} смен по плану`
              : `${calc.completedShifts} из ${calc.totalShifts} смен`}
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-mono">
            {formatCurrency(primaryAmount, settings.currency)}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
          {isFuturePreview ? (
            <>
              <span>Отработано по факту:</span>
              <span className="font-semibold text-slate-300">
                {formatCurrency(calc.netEarned, settings.currency)}
              </span>
            </>
          ) : (
            <>
              <span>{t('forecastMonthEnd', lang)}:</span>
              <span className="font-semibold text-slate-200">
                {formatCurrency(calc.forecastNetTotal, settings.currency)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Advance vs Final Pay Split (Аванс 1-15 и Окончательный расчет 16-31) */}
      <div className="grid grid-cols-2 gap-2 mb-3.5">
        <div className="rounded-2xl bg-slate-800/50 border border-slate-700/40 p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-0.5">
            <CalendarDays size={12} className="text-teal-400" />
            <span>{t('advancePay', lang)}</span>
          </div>
          <div className="text-base font-bold text-teal-300 font-mono">
            {formatCurrency(calc.advanceNet, settings.currency)}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-800/50 border border-slate-700/40 p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-0.5">
            <Award size={12} className="text-emerald-400" />
            <span>{t('finalPay', lang)}</span>
          </div>
          <div className="text-base font-bold text-emerald-300 font-mono">
            {formatCurrency(calc.finalPayNet, settings.currency)}
          </div>
        </div>
      </div>

      {/* Monthly Target Goal Progress Bar */}
      <div className="mb-3.5 bg-slate-900/80 rounded-2xl p-2.5 border border-slate-800/80">
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          <span className="text-slate-400 flex items-center gap-1">
            <Sparkles size={11} className="text-amber-400" />
            {t('targetGoal', lang)} ({formatCurrency(calc.targetEarnings, settings.currency)})
          </span>
          <span className="font-bold text-amber-400 font-mono">
            {displayProgress}%
          </span>
        </div>
        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden p-0.5">
          <div
            className="h-full bg-gradient-to-r from-teal-500 via-emerald-400 to-amber-400 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(3, displayProgress))}%` }}
          />
        </div>
      </div>

      {/* Contextual Action Buttons */}
      {isCurrentMonth ? (
        <button
          type="button"
          onClick={() => {
            if (navigator.vibrate) navigator.vibrate(20);
            onQuickMarkToday();
          }}
          className={`w-full py-3 px-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm tracking-wide transition-all shadow-lg active:scale-95 ${
            isTodayWorked
              ? 'bg-slate-800 hover:bg-slate-750 text-emerald-400 border border-emerald-500/40 shadow-emerald-950/30'
              : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 shadow-emerald-500/25 active:shadow-none'
          }`}
        >
          {isTodayWorked ? (
            <>
              <CheckCircle2 size={18} className="text-emerald-400" />
              <span>{t('shiftMarkedToday', lang)} (изменить)</span>
            </>
          ) : (
            <>
              <span className="text-base">⚡</span>
              <span>{t('markShiftNow', lang)}</span>
            </>
          )}
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate(15);
              if (onAddShiftInMonth) onAddShiftInMonth();
              else onQuickMarkToday();
            }}
            className="py-3 px-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Plus size={16} />
            <span>Добавить смену</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate(15);
              if (onOpenScheduleModal) onOpenScheduleModal();
            }}
            className="py-3 px-3 rounded-2xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-500/40 font-bold text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Wand2 size={15} />
            <span>Заполнить месяц</span>
          </button>
        </div>
      )}
    </div>
  );
};
