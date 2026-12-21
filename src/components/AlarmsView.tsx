import React, { useState } from 'react';
import { AlarmClock, Plus, Trash2, Volume2, Vibrate, CalendarPlus, Bell, Play, X, Check } from 'lucide-react';
import { AlarmItem, AlarmMode, AlarmSound, Shift } from '../types/shift';
import {
  getAlarmModeLabel,
  getSoundLabel,
  getNextUpcomingAlarm,
  playAlarmBeep,
  exportAlarmsToICS,
  requestAlarmPermission,
} from '../services/alarmService';

interface AlarmsViewProps {
  alarms: AlarmItem[];
  shifts: Shift[];
  onChangeAlarms: (alarms: AlarmItem[]) => void;
  onTestAlarm: (alarm: AlarmItem) => void;
}

const WEEKDAYS = [
  { day: 1, label: 'Пн' },
  { day: 2, label: 'Вт' },
  { day: 3, label: 'Ср' },
  { day: 4, label: 'Чт' },
  { day: 5, label: 'Пт' },
  { day: 6, label: 'Сб' },
  { day: 0, label: 'Вс' },
];

export const AlarmsView: React.FC<AlarmsViewProps> = ({
  alarms,
  shifts,
  onChangeAlarms,
  onTestAlarm,
}) => {
  const [editing, setEditing] = useState<AlarmItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const nextAlarm = getNextUpcomingAlarm(alarms, shifts);

  const handleToggle = async (id: string) => {
    const target = alarms.find(a => a.id === id);
    if (!target) return;
    if (!target.enabled) {
      await requestAlarmPermission();
    }
    if (navigator.vibrate) navigator.vibrate(12);
    onChangeAlarms(alarms.map(a => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
  };

  const openAdd = () => {
    setIsNew(true);
    setEditing({
      id: `alarm_${Date.now()}`,
      label: 'Мой будильник',
      time: '06:30',
      enabled: true,
      mode: 'before_day_shift',
      days: [1, 2, 3, 4, 5],
      sound: 'classic',
      vibrate: true,
      snoozeMinutes: 10,
    });
  };

  const openEdit = (alarm: AlarmItem) => {
    setIsNew(false);
    setEditing({ ...alarm, days: [...alarm.days] });
  };

  const handleSave = async () => {
    if (!editing) return;
    if (editing.enabled) {
      await requestAlarmPermission();
    }
    if (isNew) {
      onChangeAlarms([...alarms, editing]);
    } else {
      onChangeAlarms(alarms.map(a => (a.id === editing.id ? editing : a)));
    }
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Удалить этот будильник?')) {
      onChangeAlarms(alarms.filter(a => a.id !== id));
      setEditing(null);
    }
  };

  const toggleDay = (day: number) => {
    if (!editing) return;
    const exists = editing.days.includes(day);
    const nextDays = exists ? editing.days.filter(d => d !== day) : [...editing.days, day];
    setEditing({ ...editing, days: nextDays.length > 0 ? nextDays : [day] });
  };

  return (
    <div className="space-y-3.5 pb-6">
      {/* Next Alarm Hero White Card */}
      <div className="bank-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
              nextAlarm
                ? 'bg-gradient-to-br from-[#2D6CF6] to-[#4B42E0] text-[#FACC15] shadow-lg'
                : 'bg-[#F1F5F9] text-[#94A3B8]'
            }`}>
              <AlarmClock size={28} strokeWidth={2.2} />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Ближайший сигнал
              </div>
              {nextAlarm ? (
                <>
                  <div className="text-3xl font-black text-[#3B4BE8] tabular-nums leading-tight">
                    {nextAlarm.alarm.time}
                  </div>
                  <div className="text-xs font-semibold text-[#1E2436] mt-0.5">
                    {nextAlarm.labelShort} ·{' '}
                    <span className="text-[#64748B]">
                      через {nextAlarm.diffHours > 0 ? `${nextAlarm.diffHours} ч ` : ''}{nextAlarm.diffMinutes} м
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-sm font-bold text-[#64748B] mt-1">
                  Нет активных будильников
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <button
            type="button"
            onClick={openAdd}
            className="py-2.5 px-3 rounded-full btn-yellow text-xs flex items-center justify-center gap-1.5"
          >
            <Plus size={15} strokeWidth={2.8} />
            <span>ДОБАВИТЬ</span>
          </button>

          <button
            type="button"
            onClick={() => exportAlarmsToICS(alarms, shifts)}
            className="py-2.5 px-3 rounded-full btn-indigo text-xs flex items-center justify-center gap-1.5"
            title="Экспортировать в календарь iPhone / Android"
          >
            <CalendarPlus size={15} />
            <span>В КАЛЕНДАРЬ</span>
          </button>
        </div>
      </div>

      {/* Alarm Cards List */}
      <div className="space-y-2.5">
        {alarms.map(alarm => {
          const isSmart = alarm.mode === 'before_day_shift' || alarm.mode === 'before_night_shift';
          return (
            <div
              key={alarm.id}
              onClick={() => openEdit(alarm)}
              className="bank-card-sm p-4 cursor-pointer active:scale-[0.99] transition-all"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl font-black tabular-nums leading-none ${
                      alarm.enabled ? 'text-[#1E2436]' : 'text-[#94A3B8]'
                    }`}>
                      {alarm.time}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isSmart
                        ? 'bg-[#EEF2FF] text-[#3B4BE8]'
                        : alarm.mode === 'log_reminder'
                        ? 'bg-[#FEF9C3] text-[#92400E]'
                        : 'bg-[#F1F5F9] text-[#475569]'
                    }`}>
                      {alarm.mode === 'before_day_shift'
                        ? '☀️ День'
                        : alarm.mode === 'before_night_shift'
                        ? '🌙 Ночь'
                        : alarm.mode === 'log_reminder'
                        ? '⚡ Отметка'
                        : 'Свой'}
                    </span>
                  </div>
                  <div className={`text-xs font-bold mt-1 truncate ${alarm.enabled ? 'text-[#334155]' : 'text-[#94A3B8]'}`}>
                    {alarm.label}
                  </div>
                  <div className="text-[10px] text-[#64748B] mt-0.5 flex items-center gap-2">
                    <span>{getAlarmModeLabel(alarm.mode)}</span>
                    <span>· {alarm.vibrate ? 'вибро' : 'без вибро'}</span>
                  </div>
                </div>

                {/* iOS/Bank style Toggle Switch */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggle(alarm.id);
                  }}
                  aria-label={alarm.enabled ? 'Выключить будильник' : 'Включить будильник'}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                    alarm.enabled ? 'bg-[#4A56E8]' : 'bg-[#CBD5E1]'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      alarm.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#F1F5F9]">
                <div className="flex items-center gap-1">
                  {alarm.mode === 'before_day_shift' || alarm.mode === 'before_night_shift' ? (
                    <span className="text-[10px] font-semibold text-[#10B981]">
                      ✓ Не звенит в выходные и отпуск
                    </span>
                  ) : (
                    WEEKDAYS.map(w => {
                      const on = alarm.days.includes(w.day);
                      return (
                        <span
                          key={w.day}
                          className={`w-5 h-5 rounded-full text-[9px] font-bold flex items-center justify-center ${
                            on ? 'bg-[#FACC15] text-[#1E2436]' : 'bg-[#F1F5F9] text-[#94A3B8]'
                          }`}
                        >
                          {w.label[0]}
                        </span>
                      );
                    })
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTestAlarm(alarm);
                  }}
                  className="text-[10px] font-bold text-[#3B4BE8] bg-[#EEF2FF] hover:bg-[#E0E7FF] px-2.5 py-1 rounded-full flex items-center gap-1"
                >
                  <Play size={10} fill="currentColor" />
                  <span>Тест</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info card for iOS / Android reliability */}
      <div className="rounded-2xl bg-white/15 border border-white/25 backdrop-blur-md p-3.5 text-white text-[11px] leading-relaxed flex items-start gap-2.5">
        <Bell size={16} className="text-[#FACC15] shrink-0 mt-0.5" />
        <div>
          <b>Надёжность срабатывания:</b> на Android APK будильник работает в фоне через системный <code>AlarmManager</code>. На iPhone / Safari нажмите кнопку <b>«В КАЛЕНДАРЬ»</b> — добавится файл <code>.ics</code> со всеми сигналами на 30 дней вперёд прямо в системный календарь!
        </div>
      </div>

      {/* Edit / Add Alarm Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B1437]/60 backdrop-blur-sm animate-fadeIn"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden shadow-2xl max-h-[92vh] overflow-y-auto smooth-scroll"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#2D6CF6] to-[#4B42E0] px-5 py-4 text-white flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                {isNew ? 'Новый будильник' : 'Настроить будильник'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Giant Time Picker */}
              <div className="flex flex-col items-center bg-[#F8FAFC] border-2 border-[#E2E8F0] rounded-3xl py-4">
                <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                  Время сигнала
                </span>
                <input
                  type="time"
                  value={editing.time}
                  onChange={(e) => setEditing({ ...editing, time: e.target.value })}
                  className="text-5xl font-black text-[#3B4BE8] bg-transparent tabular-nums focus:outline-none text-center"
                />
              </div>

              {/* Label */}
              <div>
                <label className="text-xs font-bold text-[#334155] block mb-1">Название</label>
                <input
                  type="text"
                  value={editing.label}
                  onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                  placeholder="Например: Подъём на смену"
                  className="w-full bank-input px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>

              {/* Alarm Mode */}
              <div>
                <label className="text-xs font-bold text-[#334155] block mb-1.5">Когда срабатывать</label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { id: 'before_day_shift', label: '☀️ Дневная / Сутки' },
                    { id: 'before_night_shift', label: '🌙 Ночная смена' },
                    { id: 'log_reminder', label: '⚡ Отметить смену' },
                    { id: 'custom', label: '🔔 По дням недели' },
                  ] as { id: AlarmMode; label: string }[]).map(opt => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setEditing({ ...editing, mode: opt.id })}
                      className={`py-2.5 px-2 rounded-2xl border-2 text-xs font-bold transition-all ${
                        editing.mode === opt.id
                          ? 'bg-[#EEF2FF] border-[#4A56E8] text-[#3B4BE8]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Days picker for custom / log_reminder */}
              {(editing.mode === 'custom' || editing.mode === 'log_reminder') && (
                <div>
                  <label className="text-xs font-bold text-[#334155] block mb-1.5">Дни недели</label>
                  <div className="grid grid-cols-7 gap-1.5">
                    {WEEKDAYS.map(w => {
                      const active = editing.days.includes(w.day);
                      return (
                        <button
                          type="button"
                          key={w.day}
                          onClick={() => toggleDay(w.day)}
                          className={`py-2 rounded-xl text-xs font-extrabold transition-all ${
                            active
                              ? 'bg-[#FACC15] text-[#1E2436] shadow-sm'
                              : 'bg-[#F1F5F9] text-[#64748B]'
                          }`}
                        >
                          {w.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sound selector with live preview */}
              <div>
                <label className="text-xs font-bold text-[#334155] flex items-center gap-1.5 mb-1.5">
                  <Volume2 size={14} className="text-[#4A56E8]" />
                  Мелодия
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['classic', 'gentle', 'urgent'] as AlarmSound[]).map(snd => (
                    <button
                      type="button"
                      key={snd}
                      onClick={() => {
                        setEditing({ ...editing, sound: snd });
                        playAlarmBeep(snd);
                      }}
                      className={`py-2 px-1.5 rounded-xl border-2 text-[11px] font-bold transition-all ${
                        editing.sound === snd
                          ? 'bg-[#4A56E8] border-[#4A56E8] text-white'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      {getSoundLabel(snd).split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vibrate & Snooze */}
              <div className="flex items-center justify-between gap-3 bg-[#F8FAFC] p-3 rounded-2xl border border-[#E2E8F0]">
                <label className="flex items-center gap-2 text-xs font-bold text-[#334155] cursor-pointer">
                  <Vibrate size={16} className="text-[#4A56E8]" />
                  <span>Вибрация</span>
                  <input
                    type="checkbox"
                    checked={editing.vibrate}
                    onChange={(e) => setEditing({ ...editing, vibrate: e.target.checked })}
                    className="w-4 h-4 accent-[#4A56E8]"
                  />
                </label>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[#64748B] font-semibold">Повтор:</span>
                  {[5, 10, 15].map(m => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setEditing({ ...editing, snoozeMinutes: m })}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                        editing.snoozeMinutes === m
                          ? 'bg-[#FACC15] text-[#1E2436]'
                          : 'bg-white border border-[#CBD5E1] text-[#64748B]'
                      }`}
                    >
                      {m}м
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center gap-2 pt-2">
                {!isNew && (
                  <button
                    type="button"
                    onClick={() => handleDelete(editing.id)}
                    className="p-3 rounded-2xl bg-[#FEF2F2] text-[#EF4444] border border-[#FECACA]"
                    title="Удалить"
                  >
                    <Trash2 size={18} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="flex-1 py-3 rounded-full bg-[#F1F5F9] text-[#475569] text-xs font-bold"
                >
                  Отмена
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  className="flex-[2] py-3 rounded-full btn-yellow text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <Check size={16} strokeWidth={2.8} />
                  <span>Сохранить</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
