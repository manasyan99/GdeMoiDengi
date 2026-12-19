import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Wand2, Calendar, SlidersHorizontal, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';
import { Shift } from '../types/shift';
import { getYearMonthFromDateStr } from '../utils/date';

interface HeaderProps {
  currentDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectMonthYear: (year: number, month: number) => void;
  onToday: () => void;
  onOpenScheduleModal: () => void;
  onOpenQuickSetup: () => void;
  onOpenLanguageModal: () => void;
  shifts?: Shift[];
  lang: string;
}

const MONTH_NAMES: Record<string, string[]> = {
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
};

const MONTH_SHORT_RU = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];

export const Header: React.FC<HeaderProps> = ({
  currentDate,
  onPrevMonth,
  onNextMonth,
  onSelectMonthYear,
  onToday,
  onOpenScheduleModal,
  onOpenQuickSetup,
  onOpenLanguageModal,
  shifts = [],
  lang,
}) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(currentDate.getFullYear());

  const monthNames = MONTH_NAMES[lang] || MONTH_NAMES.ru;
  const activeYear = currentDate.getFullYear();
  const activeMonth = currentDate.getMonth();
  const monthLabel = monthNames[activeMonth];

  const now = new Date();
  const isCurrentMonth = activeYear === now.getFullYear() && activeMonth === now.getMonth();

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === lang) || SUPPORTED_LANGUAGES[0];

  // Count work shifts per month for pickerYear so user sees which months have shifts
  const shiftsCountByMonth = useMemo(() => {
    const counts = new Array(12).fill(0);
    shifts.forEach(s => {
      if (s.type !== 'day_off') {
        const parsed = getYearMonthFromDateStr(s.date);
        if (parsed.year === pickerYear) {
          counts[parsed.month]++;
        }
      }
    });
    return counts;
  }, [shifts, pickerYear]);

  const openPicker = () => {
    setPickerYear(activeYear);
    setIsPickerOpen(true);
  };

  const handlePickMonth = (mIndex: number) => {
    if (navigator.vibrate) navigator.vibrate(12);
    onSelectMonthYear(pickerYear, mIndex);
    setIsPickerOpen(false);
  };

  const quickYears = [pickerYear - 2, pickerYear - 1, pickerYear, pickerYear + 1, pickerYear + 2];

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-[#090d16]/95 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-lg w-full mx-auto px-4 py-2.5">
          {/* Top row: Brand & Quick Action shortcuts */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-lg shadow-md shadow-emerald-500/20">
                💰
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-white flex items-center gap-1.5 leading-none">
                  ГдеМоиДеньги
                  <span className="text-[9px] uppercase font-semibold tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    PRO
                  </span>
                </h1>
                <p className="text-[10px] text-slate-400 leading-tight mt-0.5">Табель & расчет смен</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenQuickSetup}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-all active:scale-95"
                title="Быстрая настройка ставки, налога и графика"
              >
                <SlidersHorizontal size={13} className="text-emerald-400" />
                <span>Настроить</span>
              </button>

              <button
                type="button"
                onClick={onOpenScheduleModal}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-all active:scale-95"
                title="Автозаполнение графика"
              >
                <Wand2 size={13} className="text-indigo-400" />
                <span>График</span>
              </button>

              <button
                type="button"
                onClick={onOpenLanguageModal}
                className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/50 text-xs font-medium transition-all active:scale-95"
                title="Выбор языка"
              >
                <span className="text-sm leading-none">{currentLangObj.flag}</span>
              </button>
            </div>
          </div>

          {/* Month & Year Navigator Row */}
          <div className="flex items-center justify-between gap-1.5 bg-slate-900/90 border border-slate-700/70 rounded-2xl p-1 shadow-inner">
            <button
              type="button"
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(10);
                onPrevMonth();
              }}
              aria-label="Предыдущий месяц"
              className="h-9 w-11 flex items-center justify-center rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 active:scale-90 transition-all shrink-0"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="flex-1 flex items-center justify-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={openPicker}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-800/80 active:scale-95 transition-all text-white font-bold text-sm"
                title="Нажмите, чтобы выбрать месяц и год"
              >
                <Calendar size={14} className="text-emerald-400 shrink-0" />
                <span className="capitalize truncate">{monthLabel}</span>
                <span className="text-emerald-300 font-mono">{activeYear}</span>
                <ChevronDown size={14} className="text-slate-400 shrink-0" />
              </button>

              {!isCurrentMonth && (
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(10);
                    onToday();
                  }}
                  className="text-[10px] font-bold text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 px-2 py-1 rounded-lg active:scale-95 transition-all shrink-0"
                >
                  Сегодня
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(10);
                onNextMonth();
              }}
              aria-label="Следующий месяц"
              className="h-9 w-11 flex items-center justify-center rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 active:scale-90 transition-all shrink-0"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Month & Year Picker Modal */}
      {isPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsPickerOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#0e1626] border border-slate-700/80 rounded-3xl p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <Calendar size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Выбор месяца и года</h3>
                  <p className="text-[11px] text-slate-400">Нажмите на нужный год и месяц</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPickerOpen(false)}
                className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            {/* Year Stepper */}
            <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-1.5 mb-2.5">
              <button
                type="button"
                onClick={() => setPickerYear(y => y - 1)}
                className="w-10 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center active:scale-90 transition-all"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="text-lg font-extrabold font-mono text-white tracking-wider">
                {pickerYear}
              </span>
              <button
                type="button"
                onClick={() => setPickerYear(y => y + 1)}
                className="w-10 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center active:scale-90 transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Quick Year Chips */}
            <div className="grid grid-cols-5 gap-1.5 mb-4">
              {quickYears.map(yr => (
                <button
                  type="button"
                  key={yr}
                  onClick={() => setPickerYear(yr)}
                  className={`py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                    pickerYear === yr
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'bg-slate-900/70 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            {/* 12 Months Grid */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {monthNames.map((mName, idx) => {
                const isSelected = pickerYear === activeYear && idx === activeMonth;
                const isTodayMonth = pickerYear === now.getFullYear() && idx === now.getMonth();
                const count = shiftsCountByMonth[idx];

                return (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => handlePickMonth(idx)}
                    className={`relative py-2.5 px-2 rounded-2xl border text-center transition-all active:scale-95 ${
                      isSelected
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-500 border-emerald-400 text-slate-950 font-extrabold shadow-lg shadow-emerald-500/25'
                        : isTodayMonth
                        ? 'bg-slate-800/90 border-emerald-500/50 text-emerald-300 font-bold'
                        : 'bg-slate-900/70 border-slate-800 text-slate-200 hover:border-slate-600 hover:bg-slate-800/80 font-semibold'
                    }`}
                  >
                    <div className="text-xs">{lang === 'ru' ? mName : MONTH_SHORT_RU[idx] || mName.slice(0, 3)}</div>
                    <div className={`text-[10px] mt-0.5 font-mono ${isSelected ? 'text-slate-900/80' : 'text-slate-400'}`}>
                      {count > 0 ? `${count} см.` : isTodayMonth ? 'текущий' : '—'}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer Quick Today Button */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onToday();
                  setIsPickerOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all active:scale-95"
              >
                Перейти в сегодня ({MONTH_SHORT_RU[now.getMonth()]} {now.getFullYear()})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
