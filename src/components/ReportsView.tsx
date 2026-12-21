import React, { useState } from 'react';
import { FileSpreadsheet, Send, Copy, Check, ShieldCheck } from 'lucide-react';
import { Shift, UserSettings, Employee } from '../types/shift';
import { exportTimesheetToExcel, generateBossReportText } from '../services/excelExport';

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
}) => {
  const [copied, setCopied] = useState(false);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = MONTH_NAMES_RU[month];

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
    <div className="space-y-3.5 pb-4">
      {/* Excel Export Card */}
      <div className="bank-card p-5">
        <div className="flex items-center gap-3 mb-2.5">
          <div className="w-11 h-11 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
            <FileSpreadsheet size={22} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#1E2436]">Выгрузка в Excel (.xlsx)</h3>
            <p className="text-[11px] text-[#64748B]">Детальный табель за {monthName} {year}</p>
          </div>
        </div>

        <p className="text-xs text-[#475569] mb-4 leading-relaxed">
          Включает часы, ночные, переработки, праздники ×2, чаевые, налог и итоговую сумму на руки.
        </p>

        <button
          type="button"
          onClick={handleExportExcel}
          className="w-full py-3 px-4 rounded-full btn-yellow text-xs uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <FileSpreadsheet size={16} />
          <span>СКАЧАТЬ ТАБЕЛЬ EXCEL</span>
        </button>
      </div>

      {/* Report for Boss */}
      <div className="bank-card p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#3B4BE8] flex items-center justify-center shrink-0">
            <Send size={18} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#1E2436]">Отчёт для начальника</h3>
            <p className="text-[11px] text-[#64748B]">Готовое сообщение для Telegram / WhatsApp</p>
          </div>
        </div>

        <div className="bg-[#F8FAFC] rounded-2xl p-3.5 border border-[#E2E8F0] font-mono text-[11px] text-[#334155] whitespace-pre-wrap leading-relaxed select-text mb-3.5">
          {reportText}
        </div>

        <button
          type="button"
          onClick={handleCopyReport}
          className={`w-full py-3 px-4 rounded-full text-xs uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 transition-all active:scale-95 ${
            copied ? 'bg-[#10B981] text-white shadow-md' : 'btn-indigo'
          }`}
        >
          {copied ? (
            <>
              <Check size={16} />
              <span>СКОПИРОВАНО!</span>
            </>
          ) : (
            <>
              <Copy size={16} />
              <span>СКОПИРОВАТЬ ОТЧЁТ</span>
            </>
          )}
        </button>
      </div>

      <div className="rounded-2xl bg-white/15 border border-white/25 backdrop-blur-md p-3.5 flex items-start gap-2.5 text-[11px] text-white">
        <ShieldCheck size={18} className="text-[#FACC15] shrink-0 mt-0.5" />
        <span>Все данные хранятся только у вас на телефоне — без рекламы и регистрации.</span>
      </div>
    </div>
  );
};
