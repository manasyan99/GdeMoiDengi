import React, { useState } from 'react';
import { FileSpreadsheet, Send, Copy, Check, ShieldCheck, Printer } from 'lucide-react';
import { Shift, UserSettings, Employee } from '../types/shift';
import { calculateMonthTotals, formatCurrency } from '../services/calculator';
import { exportTimesheetToExcel, generateBossReportText } from '../services/excelExport';
import { t } from '../i18n/languages';

interface ReportsViewProps {
  currentDate: Date;
  shifts: Shift[];
  settings: UserSettings;
  employee?: Employee;
  lang: string;
}

const MONTH_NAMES_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

export const ReportsView: React.FC<ReportsViewProps> = ({
  currentDate,
  shifts,
  settings,
  employee,
  lang,
}) => {
  const [copied, setCopied] = useState(false);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = MONTH_NAMES_RU[month];

  const totals = calculateMonthTotals(year, month, shifts, settings);
  const reportText = generateBossReportText(year, month, shifts, settings, employee);

  const handleCopyReport = () => {
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    if (navigator.vibrate) navigator.vibrate(20);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleExportExcel = () => {
    exportTimesheetToExcel(year, month, shifts, settings, employee);
    if (navigator.vibrate) navigator.vibrate(25);
  };

  return (
    <div className="space-y-4 mb-8">
      {/* Excel Export Card */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-teal-950/80 border border-emerald-500/30 p-5 shadow-xl">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
            <FileSpreadsheet size={22} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Выгрузка табеля в Excel</h3>
            <p className="text-[11px] text-slate-400">Готовый профессиональный файл .xlsx со всеми формулами</p>
          </div>
        </div>

        <p className="text-xs text-slate-300 my-3 leading-relaxed">
          Таблица содержит детальный поминутный/почасовой табель за <b>{monthName} {year}</b> с расчетом переработок, ночных часов, праздничных коэффициентов, чаевых и налогов.
        </p>

        <button
          onClick={handleExportExcel}
          className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-300 active:scale-98 transition-all flex items-center justify-center gap-2"
        >
          <FileSpreadsheet size={16} />
          <span>{t('exportExcel', lang)}</span>
        </button>
      </div>

      {/* Report for Boss Card */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <Send size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{t('reportForBoss', lang)}</h3>
              <p className="text-[11px] text-slate-400">Готовое сообщение для отправки в Telegram или WhatsApp</p>
            </div>
          </div>
        </div>

        {/* Message preview box */}
        <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800/80 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed select-text mb-4">
          {reportText}
        </div>

        {/* Copy Button */}
        <button
          onClick={handleCopyReport}
          className={`w-full py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-98 shadow-md ${
            copied
              ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/20'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
          }`}
        >
          {copied ? (
            <>
              <Check size={16} />
              <span>{t('copied', lang)}</span>
            </>
          ) : (
            <>
              <Copy size={16} />
              <span>{t('copyReport', lang)}</span>
            </>
          )}
        </button>
      </div>

      {/* Privacy info banner */}
      <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/60 flex items-start gap-2.5 text-xs text-slate-400">
        <ShieldCheck size={18} className="text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {t('privacyNote', lang)}
        </p>
      </div>
    </div>
  );
};
