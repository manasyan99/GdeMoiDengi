import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Bell, SlidersHorizontal, X } from 'lucide-react';
import { Shift } from '../types/shift';
import { getYearMonthFromDateStr } from '../utils/date';
import { NextAlarmInfo } from '../services/alarmService';

interface HeaderProps {
  currentDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectMonthYear: (year: number, month: number) => void;
  onToday: () => void;
  onOpenAlarms: () => void;
  onOpenQuickSetup: () => void;
  nextAlarm?: NextAlarmInfo | null;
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
  onOpenAlarms,
  onOpenQuickSetup,
  nextAlarm,
  shifts = [],
  lang,
}) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(currentDate.getFullYear());

  const monthNames = MONTH_NAMES[lang] || MONTH_NAMES.ru;
  const activeYear = currentDate.getFullYear();
  const activeMonth = currentDate.getMonth();
  const monthShortLabel = lang === 'ru' ? MONTH_SHORT_RU[activeMonth] : monthNames[activeMonth].slice(0, 3);

  const now = new Date();
  const isCurrentMonth = activeYear === now.getFullYear() && activeMonth === now.getMonth();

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
      {/* Ultra-compact 1-row transparent header on blue gradient */}
      <header className="sticky top-0 z-30 w-full backdrop-blur-md bg-[#0D96F2]/80 border-b border-white/15">
        <div className="max-w-lg w-full mx-auto px-4 h-14 flex items-center justify-between gap-2">
          {/* Left: Compact Brand mark + Month/Year Pill */}
          <div className="flex items-center gap-1.5 min-w-0">
            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#3B4BE8] items-center justify-center font-black text-sm sm:text-base shadow-sm shrink-0 ${
              isCurrentMonth ? 'flex' : 'hidden min-[400px]:flex'
            }`}>
              ₽
            </div>

            <div className="flex items-center bg-white/18 border border-white/25 rounded-full p-0.5 shadow-sm">
              <button
                type="button"
                onClick={() => {
                  if (navigator.vibrate) navigator.vibrate(10);
                  onPrevMonth();
                }}
                aria-label="Предыдущий месяц"
                className="w-7 h-7 rounded-full flex items-center justify-center text-white hover:bg-white/20 active:scale-90 transition-all"
              >
                <ChevronLeft size={16} strokeWidth={2.5} />
              </button>

              <button
                type="button"
                onClick={openPicker}
                className="px-2 h-7 flex items-center gap-1 text-white font-bold text-xs sm:text-sm rounded-full hover:bg-white/15 active:scale-95 transition-all whitespace-nowrap"
                title="Выбрать месяц и год"
              >
                <span>{monthShortLabel}</span>
                <span className="font-semibold opacity-95 tabular-nums">{activeYear}</span>
                <ChevronDown size={13} className="opacity-80" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (navigator.vibrate) navigator.vibrate(10);
                  onNextMonth();
                }}
                aria-label="Следующий месяц"
                className="w-7 h-7 rounded-full flex items-center justify-center text-white hover:bg-white/20 active:scale-90 transition-all"
              >
                <ChevronRight size={16} strokeWidth={2.5} />
              </button>
            </div>

            {!isCurrentMonth && (
              <button
                type="button"
                onClick={() => {
                  if (navigator.vibrate) navigator.vibrate(10);
                  onToday();
                }}
                className="text-[10px] font-extrabold text-[#1E2436] bg-[#FACC15] px-2 py-1 rounded-full shadow-sm active:scale-95 transition-all shrink-0"
              >
                Сег.
              </button>
            )}
          </div>

          {/* Right: Alarm Bell & Quick Setup Icons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(10);
                onOpenAlarms();
              }}
              className="relative h-9 px-2.5 rounded-full bg-white/18 hover:bg-white/28 border border-white/25 text-white flex items-center gap-1 active:scale-95 transition-all"
              title="Будильник и напоминания"
            >
              <Bell size={16} className={nextAlarm ? 'text-[#FACC15]' : 'text-white'} />
              {nextAlarm && (
                <span className="text-[11px] font-bold tabular-nums leading-none">
                  {nextAlarm.alarm.time}
                </span>
              )}
              {nextAlarm && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#FACC15] border-2 border-[#0D96F2]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(10);
                onOpenQuickSetup();
              }}
              className="w-9 h-9 rounded-full bg-white/18 hover:bg-white/28 border border-white/25 text-white flex items-center justify-center active:scale-95 transition-all"
              title="Быстрая настройка"
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Crisp White Month & Year Picker Modal */}
      {isPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1437]/60 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsPickerOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-[26px] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Blue Header matching reference calendar */}
            <div className="bg-gradient-to-r from-[#2D6CF6] to-[#4B42E0] px-5 py-4 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold">Месяц и год</h3>
                <p className="text-[11px] text-white/80">Выберите период табеля</p>
              </div>
              <button
                type="button"
                onClick={() => setIsPickerOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4">
              {/* Year Stepper */}
              <div className="flex items-center justify-between bg-[#F1F5F9] rounded-2xl p-1.5 mb-2.5">
                <button
                  type="button"
                  onClick={() => setPickerYear(y => y - 1)}
                  className="w-10 h-9 rounded-xl bg-white text-[#3B4BE8] shadow-sm flex items-center justify-center active:scale-90 transition-all"
                >
                  <ChevronLeft size={18} strokeWidth={2.5} />
                </button>
                <span className="text-lg font-extrabold text-[#1E2436] tabular-nums">
                  {pickerYear}
                </span>
                <button
                  type="button"
                  onClick={() => setPickerYear(y => y + 1)}
                  className="w-10 h-9 rounded-xl bg-white text-[#3B4BE8] shadow-sm flex items-center justify-center active:scale-90 transition-all"
                >
                  <ChevronRight size={18} strokeWidth={2.5} />
                </button>
              </div>

              {/* Quick Year Chips */}
              <div className="grid grid-cols-5 gap-1.5 mb-3.5">
                {quickYears.map(yr => (
                  <button
                    type="button"
                    key={yr}
                    onClick={() => setPickerYear(yr)}
                    className={`py-1.5 rounded-xl text-xs font-bold tabular-nums transition-all ${
                      pickerYear === yr
                        ? 'bg-[#4A56E8] text-white shadow-sm'
                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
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
                      className={`py-2.5 px-2 rounded-2xl border text-center transition-all active:scale-95 ${
                        isSelected
                          ? 'bg-[#FACC15] border-[#EAB308] text-[#1E2436] font-extrabold shadow-md'
                          : isTodayMonth
                          ? 'bg-[#EEF2FF] border-[#4A56E8]/40 text-[#3B4BE8] font-bold'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8] font-semibold'
                      }`}
                    >
                      <div className="text-xs">{lang === 'ru' ? mName : MONTH_SHORT_RU[idx] || mName.slice(0, 3)}</div>
                      <div className={`text-[10px] mt-0.5 tabular-nums ${isSelected ? 'text-[#1E2436]/75' : 'text-[#64748B]'}`}>
                        {count > 0 ? `${count} см.` : isTodayMonth ? 'текущий' : '—'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  onToday();
                  setIsPickerOpen(false);
                }}
                className="w-full py-2.5 rounded-2xl btn-indigo text-xs font-bold"
              >
                Перейти в текущий ({MONTH_SHORT_RU[now.getMonth()]} {now.getFullYear()})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
