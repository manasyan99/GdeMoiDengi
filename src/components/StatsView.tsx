import React, { useState } from 'react';
import { BarChart3, TrendingUp, Clock, Coffee, DollarSign, Award } from 'lucide-react';
import { Shift, UserSettings } from '../types/shift';
import { calculateMonthTotals, formatCurrency } from '../services/calculator';
import { t } from '../i18n/languages';

interface StatsViewProps {
  shifts: Shift[];
  settings: UserSettings;
  onSelectMonth?: (year: number, month: number) => void;
  lang: string;
}

const MONTH_SHORT_RU = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];

export const StatsView: React.FC<StatsViewProps> = ({ shifts, settings, onSelectMonth }) => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  // Calculate stats for each month of the year
  const monthlyData = MONTH_SHORT_RU.map((monthName, mIndex) => {
    const calc = calculateMonthTotals(selectedYear, mIndex, shifts, settings);
    const displayNet = calc.netEarned > 0 ? calc.netEarned : calc.forecastNetTotal;
    return {
      monthIndex: mIndex,
      monthName,
      netEarned: calc.netEarned,
      forecastNet: calc.forecastNetTotal,
      displayNet,
      isPlannedOnly: calc.netEarned === 0 && calc.forecastNetTotal > 0,
      hours: calc.totalHours,
      shifts: calc.totalShifts,
      tips: calc.totalTips,
    };
  });

  const maxEarned = Math.max(...monthlyData.map(d => d.displayNet), 10000);

  // Total Year sums
  const yearNetEarned = monthlyData.reduce((acc, m) => acc + m.displayNet, 0);
  const yearShifts = monthlyData.reduce((acc, m) => acc + m.shifts, 0);
  const yearHours = monthlyData.reduce((acc, m) => acc + m.hours, 0);
  const yearTips = monthlyData.reduce((acc, m) => acc + m.tips, 0);
  const yearAvgShift = yearShifts > 0 ? Math.round(yearNetEarned / yearShifts) : 0;
  const yearAvgHour = yearHours > 0 ? Math.round(yearNetEarned / yearHours) : 0;

  // Best month
  const bestMonth = [...monthlyData].sort((a, b) => b.displayNet - a.displayNet)[0];

  return (
    <div className="space-y-4 mb-8">
      {/* Year Selector */}
      <div className="flex items-center justify-between bg-slate-900/70 border border-slate-800 p-2 rounded-2xl">
        <span className="text-xs font-bold text-slate-300 ml-2">Статистика за год:</span>
        <div className="flex items-center gap-1">
          {[selectedYear - 1, selectedYear, selectedYear + 1].map(yr => (
            <button
              type="button"
              key={yr}
              onClick={() => setSelectedYear(yr)}
              className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all ${
                selectedYear === yr
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Annual Summary Hero Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-emerald-950/40 border border-emerald-500/30 p-5 shadow-xl">
        <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
          <span>Доход за {selectedYear} год (факт + план):</span>
          <span className="text-emerald-400 font-semibold">{yearShifts} смен</span>
        </div>
        <div className="text-3xl font-extrabold text-white font-mono mb-4">
          {formatCurrency(yearNetEarned, settings.currency)}
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-850/60 p-2.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Всего часов:</span>
            <span className="text-sm font-bold text-slate-100 font-mono">{yearHours} ч</span>
          </div>
          <div className="bg-slate-850/60 p-2.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Сумма чаевых:</span>
            <span className="text-sm font-bold text-amber-400 font-mono">+{formatCurrency(yearTips, settings.currency)}</span>
          </div>
          <div className="bg-slate-850/60 p-2.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Средняя за смену:</span>
            <span className="text-sm font-bold text-teal-300 font-mono">{formatCurrency(yearAvgShift, settings.currency)}</span>
          </div>
          <div className="bg-slate-850/60 p-2.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Средняя за час:</span>
            <span className="text-sm font-bold text-teal-300 font-mono">{formatCurrency(yearAvgHour, settings.currency)}</span>
          </div>
        </div>
      </div>

      {/* 12-Month Bar Chart (Tap any month to open it!) */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-4">
        <div className="flex items-center justify-between mb-1">
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <BarChart3 size={15} className="text-emerald-400" />
            Доход по месяцам ({selectedYear})
          </h4>
          {bestMonth && bestMonth.displayNet > 0 && (
            <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full font-medium">
              Топ: {bestMonth.monthName} ({formatCurrency(bestMonth.displayNet, settings.currency)})
            </span>
          )}
        </div>
        <p className="text-[10px] text-slate-500 mb-3">Нажмите на любой месяц, чтобы открыть его табель</p>

        <div className="grid grid-cols-12 gap-1 items-end h-40 pt-6 px-1">
          {monthlyData.map((m) => {
            const heightPercent = Math.max(6, Math.round((m.displayNet / maxEarned) * 100));
            const isCurrentMonth = m.monthIndex === new Date().getMonth() && selectedYear === currentYear;

            return (
              <button
                type="button"
                key={m.monthIndex}
                onClick={() => onSelectMonth && onSelectMonth(selectedYear, m.monthIndex)}
                className="flex flex-col items-center h-full justify-end group cursor-pointer"
                title={`${m.monthName}: ${formatCurrency(m.displayNet, settings.currency)} (${m.shifts} смен)`}
              >
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-md transition-all group-hover:opacity-90 relative ${
                    isCurrentMonth
                      ? 'bg-gradient-to-t from-emerald-600 to-teal-400 ring-1 ring-emerald-300 shadow-lg shadow-emerald-500/20'
                      : m.isPlannedOnly
                      ? 'bg-indigo-500/45 hover:bg-indigo-500/70'
                      : m.displayNet > 0
                      ? 'bg-emerald-500/45 hover:bg-emerald-500/70'
                      : 'bg-slate-800 hover:bg-slate-700'
                  }`}
                >
                  {m.displayNet > 0 && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-950 text-white text-[9px] font-mono py-0.5 px-1.5 rounded border border-slate-700 whitespace-nowrap z-20">
                      {Math.round(m.displayNet / 1000)}k
                    </div>
                  )}
                </div>
                <span className={`text-[10px] mt-1.5 font-medium ${
                  isCurrentMonth ? 'text-emerald-400 font-bold' : 'text-slate-400 group-hover:text-white'
                }`}>
                  {m.monthName.slice(0, 3)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
