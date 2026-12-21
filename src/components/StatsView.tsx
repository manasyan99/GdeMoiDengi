import React, { useState } from 'react';
import { Shift, UserSettings } from '../types/shift';
import { calculateMonthTotals, formatCurrency } from '../services/calculator';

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
  const [mode, setMode] = useState<'year' | 'chart'>('year');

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
      tax: calc.taxAmount,
    };
  });

  const maxEarned = Math.max(...monthlyData.map(d => d.displayNet), 10000);

  const yearNetEarned = monthlyData.reduce((acc, m) => acc + m.displayNet, 0);
  const yearShifts = monthlyData.reduce((acc, m) => acc + m.shifts, 0);
  const yearHours = monthlyData.reduce((acc, m) => acc + m.hours, 0);
  const yearTips = monthlyData.reduce((acc, m) => acc + m.tips, 0);
  const yearTax = monthlyData.reduce((acc, m) => acc + m.tax, 0);
  const yearAvgShift = yearShifts > 0 ? Math.round(yearNetEarned / yearShifts) : 0;
  const yearAvgHour = yearHours > 0 ? Math.round(yearNetEarned / yearHours) : 0;

  const yearGoal = (settings.monthlyTargetEarnings || 85000) * 12;
  const goalPct = yearGoal > 0 ? Math.min(100, Math.round((yearNetEarned / yearGoal) * 100)) : 0;
  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (goalPct / 100) * ringCircumference;

  const bestMonth = [...monthlyData].sort((a, b) => b.displayNet - a.displayNet)[0];

  return (
    <div className="space-y-4 pb-6">
      {/* Main White Analytics Card matching reference screens #6 & #7! */}
      <div className="bank-card p-5">
        {/* Title & Year pills */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-[#3B4BE8]">Доход и аналитика</h3>
          <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-full">
            {[selectedYear - 1, selectedYear, selectedYear + 1].map(yr => (
              <button
                type="button"
                key={yr}
                onClick={() => setSelectedYear(yr)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums transition-all ${
                  selectedYear === yr
                    ? 'bg-[#4A56E8] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#1E2436]'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>

        {/* Golden Yellow Donut Ring (exact echo of reference screen #7!) */}
        <div className="flex flex-col items-center my-2">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r={ringRadius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="16"
              />
              <circle
                cx="70"
                cy="70"
                r={ringRadius}
                fill="none"
                stroke="#FACC15"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-[#3B4BE8] tabular-nums leading-none">
                {goalPct}%
              </span>
              <span className="text-[10px] font-semibold text-[#64748B] mt-1">
                годовой цели
              </span>
            </div>
          </div>

          <div className="text-center mt-2">
            <div className="text-2xl font-black text-[#1E2436] tabular-nums">
              {formatCurrency(yearNetEarned, settings.currency)}
            </div>
            <div className="text-[11px] font-semibold text-[#64748B]">
              за {selectedYear} год (факт + план)
            </div>
          </div>
        </div>

        {/* Segmented Toggle matching reference */}
        <div className="grid grid-cols-2 gap-1 bg-[#F1F5F9] p-1 rounded-full my-4">
          <button
            type="button"
            onClick={() => setMode('year')}
            className={`py-2 rounded-full text-xs font-bold transition-all ${
              mode === 'year'
                ? 'bg-[#4A56E8] text-white shadow-sm'
                : 'text-[#64748B]'
            }`}
          >
            Сводка
          </button>
          <button
            type="button"
            onClick={() => setMode('chart')}
            className={`py-2 rounded-full text-xs font-bold transition-all ${
              mode === 'chart'
                ? 'bg-[#4A56E8] text-white shadow-sm'
                : 'text-[#64748B]'
            }`}
          >
            По месяцам
          </button>
        </div>

        {mode === 'year' ? (
          /* Colored Dots Breakdown List (echoing reference screen #7!) */
          <div className="divide-y divide-[#F1F5F9]">
            {[
              { dot: 'bg-[#FACC15]', label: 'Отработано смен', sub: `${yearHours} часов всего`, value: `${yearShifts} см.`, color: 'text-[#1E2436]' },
              { dot: 'bg-[#0D96F2]', label: 'Чаевые за год', sub: 'Дополнительный доход', value: `+${formatCurrency(yearTips, settings.currency)}`, color: 'text-[#0284C7]' },
              { dot: 'bg-[#10B981]', label: 'Средняя за смену', sub: `${formatCurrency(yearAvgHour, settings.currency)} / час`, value: formatCurrency(yearAvgShift, settings.currency), color: 'text-[#059669]' },
              { dot: 'bg-[#EF4444]', label: 'Удержано налогов', sub: 'Сумма за год', value: `-${formatCurrency(yearTax, settings.currency)}`, color: 'text-[#DC2626]' },
              ...(bestMonth && bestMonth.displayNet > 0
                ? [{ dot: 'bg-[#4A56E8]', label: `Лучший месяц: ${bestMonth.monthName}`, sub: `${bestMonth.shifts} смен`, value: formatCurrency(bestMonth.displayNet, settings.currency), color: 'text-[#3B4BE8]' }]
                : []),
            ].map((row, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`w-4 h-4 rounded-full shrink-0 ${row.dot}`} />
                  <div>
                    <div className="text-xs font-extrabold text-[#1E2436]">{row.label}</div>
                    <div className="text-[10px] text-[#64748B]">{row.sub}</div>
                  </div>
                </div>
                <div className={`text-sm font-black tabular-nums ${row.color}`}>
                  {row.value}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Horizontal & vertical clean bars matching reference screen #6 */
          <div>
            <p className="text-[11px] text-[#64748B] text-center mb-3">
              Нажмите на месяц, чтобы открыть его табель
            </p>
            <div className="grid grid-cols-12 gap-1 items-end h-40 pt-4 px-0.5">
              {monthlyData.map((m) => {
                const heightPct = Math.max(8, Math.round((m.displayNet / maxEarned) * 100));
                const isCurrentMonth = m.monthIndex === new Date().getMonth() && selectedYear === currentYear;

                return (
                  <button
                    type="button"
                    key={m.monthIndex}
                    onClick={() => onSelectMonth && onSelectMonth(selectedYear, m.monthIndex)}
                    className="flex flex-col items-center h-full justify-end group cursor-pointer"
                    title={`${m.monthName}: ${formatCurrency(m.displayNet, settings.currency)}`}
                  >
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg transition-all ${
                        isCurrentMonth
                          ? 'bg-[#FACC15]'
                          : m.isPlannedOnly
                          ? 'bg-[#93C5FD]'
                          : m.displayNet > 0
                          ? 'bg-[#4A56E8]'
                          : 'bg-[#E2E8F0]'
                      }`}
                    />
                    <span className={`text-[9px] mt-1.5 font-bold ${
                      isCurrentMonth ? 'text-[#3B4BE8]' : 'text-[#64748B]'
                    }`}>
                      {m.monthName}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-4 mt-3 text-[10px] font-semibold text-[#64748B]">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#FACC15]" /> Текущий</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#4A56E8]" /> Факт</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#93C5FD]" /> План</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
