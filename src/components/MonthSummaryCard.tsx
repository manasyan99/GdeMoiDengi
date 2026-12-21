import React from 'react';
import { DollarSign, Percent, Coffee, Clock } from 'lucide-react';
import { MonthCalculation, UserSettings } from '../types/shift';
import { formatCurrency, getTaxPercentage } from '../services/calculator';

interface MonthSummaryCardProps {
  calc: MonthCalculation;
  settings: UserSettings;
  lang: string;
}

export const MonthSummaryCard: React.FC<MonthSummaryCardProps> = ({ calc, settings }) => {
  const taxPct = getTaxPercentage(settings);

  return (
    <div className="bank-card p-4 mb-4">
      <div className="grid grid-cols-2 gap-3">
        {/* Gross Pay */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#3B4BE8] flex items-center justify-center shrink-0">
            <DollarSign size={18} strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-semibold text-[#64748B]">Начислено</div>
            <div className="text-sm font-extrabold text-[#1E2436] tabular-nums truncate">
              {formatCurrency(calc.grossEarned, settings.currency)}
            </div>
          </div>
        </div>

        {/* Tax */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#FEF2F2] text-[#EF4444] flex items-center justify-center shrink-0">
            <Percent size={17} strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-semibold text-[#64748B]">Налог ({taxPct}%)</div>
            <div className="text-sm font-extrabold text-[#EF4444] tabular-nums truncate">
              -{formatCurrency(calc.taxAmount, settings.currency)}
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#FEF9C3] text-[#B45309] flex items-center justify-center shrink-0">
            <Coffee size={17} strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-semibold text-[#64748B]">Чаевые</div>
            <div className="text-sm font-extrabold text-[#B45309] tabular-nums truncate">
              +{formatCurrency(calc.totalTips, settings.currency)}
            </div>
          </div>
        </div>

        {/* Hours */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
            <Clock size={17} strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-semibold text-[#64748B]">Часы</div>
            <div className="text-sm font-extrabold text-[#1E2436] tabular-nums truncate">
              {calc.totalHours} ч
              {calc.nightHours > 0 && <span className="text-[10px] text-[#4A56E8] font-bold"> · н:{calc.nightHours}</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
