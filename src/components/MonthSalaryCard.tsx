import React from 'react';
import { CheckCircle2, Plus, Wand2, ChevronDown, Settings2 } from 'lucide-react';
import { MonthCalculation, UserSettings, Shift, Employee } from '../types/shift';
import { formatCurrency, getTaxPercentage } from '../services/calculator';

interface MonthSalaryCardProps {
  calc: MonthCalculation;
  settings: UserSettings;
  activeEmployee?: Employee;
  todayShift?: Shift;
  isCurrentMonth?: boolean;
  monthTitle?: string;
  onQuickMarkToday: () => void;
  onAddShiftInMonth?: () => void;
  onOpenQuickSetup?: () => void;
  onOpenScheduleModal?: () => void;
  onOpenEmployees?: () => void;
  lang: string;
}

export const MonthSalaryCard: React.FC<MonthSalaryCardProps> = ({
  calc,
  settings,
  activeEmployee,
  todayShift,
  isCurrentMonth = true,
  monthTitle,
  onQuickMarkToday,
  onAddShiftInMonth,
  onOpenQuickSetup,
  onOpenScheduleModal,
  onOpenEmployees,
}) => {
  const isTodayWorked = todayShift && todayShift.type !== 'day_off' && todayShift.isCompleted;
  const taxPct = getTaxPercentage(settings);

  const isFuturePreview = !isCurrentMonth && calc.netEarned === 0 && calc.forecastNetTotal > 0;
  const primaryAmount = isFuturePreview ? calc.forecastNetTotal : calc.netEarned;

  const payTypeBadge = () => {
    let base = '';
    if (settings.payType === 'hourly') {
      base = `${settings.hourlyRate} ${settings.currency}/ч`;
    } else if (settings.payType === 'shift') {
      base = `${settings.shiftRate} ${settings.currency}/см`;
    } else {
      base = `${settings.monthlySalary.toLocaleString('ru-RU')} ${settings.currency}/мес`;
    }
    return taxPct > 0 ? `${base} · -${taxPct}%` : `${base} · чист.`;
  };

  const displayProgress =
    calc.targetEarnings > 0
      ? Math.min(100, Math.round((primaryAmount / calc.targetEarnings) * 100))
      : 0;

  return (
    <div className="bank-card p-5 mb-4">
      {/* Top profile & balance row (echoing the "KARINA BUYS / BALANCE" hero card!) */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Tappable Employee Avatar (replaces bloated employee row!) */}
          <button
            type="button"
            onClick={onOpenEmployees}
            className="relative w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-md shrink-0 active:scale-95 transition-transform"
            style={{ backgroundColor: activeEmployee?.color || '#4A56E8' }}
            title="Сменить или добавить сотрудника"
          >
            <span>{activeEmployee?.avatarEmoji || '👤'}</span>
            <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white text-[#3B4BE8] border border-[#E2E8F0] flex items-center justify-center shadow-sm">
              <ChevronDown size={11} strokeWidth={3} />
            </span>
          </button>

          <div className="min-w-0">
            <button
              type="button"
              onClick={onOpenEmployees}
              className="text-[11px] font-extrabold uppercase tracking-wider text-[#3B4BE8] hover:underline truncate block max-w-full"
            >
              {activeEmployee?.name || 'Сотрудник'} · {monthTitle}
            </button>
            <div className="text-[11px] text-[#64748B] font-semibold">
              {isFuturePreview ? 'ПО ПЛАНУ НА РУКИ' : 'ЗАРПЛАТА НА РУКИ'}
            </div>
            <div className="text-3xl font-black tracking-tight text-[#1E2436] tabular-nums leading-tight">
              {formatCurrency(primaryAmount, settings.currency)}
            </div>
          </div>
        </div>

        {/* Clickable rate pill */}
        <button
          type="button"
          onClick={onOpenQuickSetup}
          className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#3B4BE8] flex items-center gap-1 shrink-0 active:scale-95 transition-all"
          title="Изменить ставку или налог"
        >
          <span>{payTypeBadge()}</span>
          <Settings2 size={11} />
        </button>
      </div>

      {/* Advance / Final / Forecast mini row */}
      <div className="grid grid-cols-3 gap-2 mb-3.5 text-center">
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] py-2 px-1.5">
          <div className="text-[10px] font-semibold text-[#64748B]">Аванс 1–15</div>
          <div className="text-xs font-extrabold text-[#3B4BE8] tabular-nums mt-0.5 truncate">
            {formatCurrency(calc.advanceNet, settings.currency)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] py-2 px-1.5">
          <div className="text-[10px] font-semibold text-[#64748B]">Остаток 16+</div>
          <div className="text-xs font-extrabold text-[#1E2436] tabular-nums mt-0.5 truncate">
            {formatCurrency(calc.finalPayNet, settings.currency)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#FEF9C3]/60 border border-[#FACC15]/60 py-2 px-1.5">
          <div className="text-[10px] font-semibold text-[#92400E]">Прогноз</div>
          <div className="text-xs font-extrabold text-[#1E2436] tabular-nums mt-0.5 truncate">
            {formatCurrency(calc.forecastNetTotal, settings.currency)}
          </div>
        </div>
      </div>

      {/* Progress toward Monthly Goal */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-[11px] font-bold mb-1">
          <span className="text-[#64748B]">
            Цель {formatCurrency(calc.targetEarnings, settings.currency)} · {calc.completedShifts}/{calc.totalShifts} см.
          </span>
          <span className="text-[#3B4BE8] tabular-nums">{displayProgress}%</span>
        </div>
        <div className="w-full h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-[#4A56E8] to-[#FACC15]"
            style={{ width: `${Math.min(100, Math.max(4, displayProgress))}%` }}
          />
        </div>
      </div>

      {/* Side-by-side Yellow & Royal-Blue Pill Buttons (echoing TRANSFER / REQUEST!) */}
      <div className="grid grid-cols-2 gap-2.5">
        {isCurrentMonth ? (
          <button
            type="button"
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate(20);
              onQuickMarkToday();
            }}
            className="py-2.5 px-3 rounded-full btn-yellow text-xs uppercase tracking-wide flex items-center justify-center gap-1.5"
          >
            {isTodayWorked ? (
              <>
                <CheckCircle2 size={15} />
                <span>ИЗМЕНИТЬ</span>
              </>
            ) : (
              <>
                <span>⚡</span>
                <span>ОТМЕТИТЬ СМЕНУ</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate(15);
              if (onAddShiftInMonth) onAddShiftInMonth();
              else onQuickMarkToday();
            }}
            className="py-2.5 px-3 rounded-full btn-yellow text-xs uppercase tracking-wide flex items-center justify-center gap-1.5"
          >
            <Plus size={15} strokeWidth={2.8} />
            <span>ДОБАВИТЬ СМЕНУ</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            if (navigator.vibrate) navigator.vibrate(15);
            if (onOpenScheduleModal) onOpenScheduleModal();
          }}
          className="py-2.5 px-3 rounded-full btn-indigo text-xs uppercase tracking-wide flex items-center justify-center gap-1.5"
        >
          <Wand2 size={14} />
          <span>ГРАФИК</span>
        </button>
      </div>
    </div>
  );
};
