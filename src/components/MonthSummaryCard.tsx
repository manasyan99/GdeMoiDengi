import React from 'react';
import { DollarSign, Percent, Coffee, Clock, Sparkles } from 'lucide-react';
import { MonthCalculation, UserSettings } from '../types/shift';
import { formatCurrency } from '../services/calculator';
import { t } from '../i18n/languages';

interface MonthSummaryCardProps {
  calc: MonthCalculation;
  settings: UserSettings;
  lang: string;
}

export const MonthSummaryCard: React.FC<MonthSummaryCardProps> = ({ calc, settings, lang }) => {
  return (
    <div className="grid grid-cols-2 gap-2.5 mb-4">
      {/* Gross Pay */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-3.5">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
          <DollarSign size={14} className="text-blue-400" />
          <span>{t('grossIncome', lang)}</span>
        </div>
        <div className="text-lg font-bold text-slate-100 font-mono">
          {formatCurrency(calc.grossEarned, settings.currency)}
        </div>
        <div className="text-[10px] text-slate-500 mt-0.5">
          до вычета налогов
        </div>
      </div>

      {/* Tax */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-3.5">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
          <Percent size={14} className="text-rose-400" />
          <span>{t('tax', lang)} ({settings.taxType === 'ndfl_13' ? '13%' : settings.taxType})</span>
        </div>
        <div className="text-lg font-bold text-rose-300 font-mono">
          -{formatCurrency(calc.taxAmount, settings.currency)}
        </div>
        <div className="text-[10px] text-slate-500 mt-0.5">
          удержано в бюджет
        </div>
      </div>

      {/* Tips */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-3.5">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
          <Coffee size={14} className="text-amber-400" />
          <span>{t('tips', lang)}</span>
        </div>
        <div className="text-lg font-bold text-amber-300 font-mono">
          +{formatCurrency(calc.totalTips, settings.currency)}
        </div>
        <div className="text-[10px] text-slate-500 mt-0.5">
          {calc.totalTips > 0 ? 'наличные и перевод' : 'без чаевых'}
        </div>
      </div>

      {/* Hours */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-3.5">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
          <Clock size={14} className="text-purple-400" />
          <span>{t('workedHours', lang)}</span>
        </div>
        <div className="text-lg font-bold text-purple-300 font-mono">
          {calc.totalHours} ч
        </div>
        <div className="text-[10px] text-slate-500 mt-0.5">
          {calc.nightHours > 0 ? `ночные: ${calc.nightHours}ч` : ''}
          {calc.overtimeHours > 0 ? ` · перераб: ${calc.overtimeHours}ч` : ''}
          {calc.nightHours === 0 && calc.overtimeHours === 0 ? 'по графику' : ''}
        </div>
      </div>
    </div>
  );
};
