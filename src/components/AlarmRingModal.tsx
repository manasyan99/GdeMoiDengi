import React from 'react';
import { AlarmClock, Clock, CheckCircle2, X } from 'lucide-react';
import { AlarmItem } from '../types/shift';

interface AlarmRingModalProps {
  alarm: AlarmItem | null;
  onDismiss: () => void;
  onSnooze: () => void;
  onOpenShiftLog?: () => void;
}

export const AlarmRingModal: React.FC<AlarmRingModalProps> = ({
  alarm,
  onDismiss,
  onSnooze,
  onOpenShiftLog,
}) => {
  if (!alarm) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between p-6 text-white app-gradient-bg animate-fadeIn">
      <div className="w-full flex justify-end">
        <button
          type="button"
          onClick={onDismiss}
          className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
        >
          <X size={20} />
        </button>
      </div>

      {/* Center Pulsing Alarm Clock */}
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-8">
          <div className="absolute inset-0 rounded-full border-2 border-[#FACC15] animate-ring" />
          <div className="absolute inset-0 rounded-full border-2 border-white/60 animate-ring" style={{ animationDelay: '0.5s' }} />
          <div className="relative w-28 h-28 rounded-full bg-white text-[#3B4BE8] flex items-center justify-center shadow-2xl animate-alarm">
            <AlarmClock size={54} strokeWidth={2.2} />
          </div>
        </div>

        <div className="text-6xl font-black tracking-tight tabular-nums drop-shadow-md">
          {alarm.time}
        </div>
        <h2 className="text-xl font-extrabold mt-3">{alarm.label}</h2>
        <p className="text-sm text-white/80 mt-1">
          {alarm.mode === 'log_reminder'
            ? 'Пора отметить смену, чтобы зарплата посчиталась точно'
            : 'Будильник по вашему графику смен'}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="w-full max-w-sm space-y-3 pb-4">
        <button
          type="button"
          onClick={onDismiss}
          className="w-full py-4 rounded-full btn-yellow text-base uppercase tracking-wider shadow-xl"
        >
          Выключить
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onSnooze}
            className="py-3 px-4 rounded-full bg-white text-[#3B4BE8] font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition-all"
          >
            <Clock size={16} />
            <span>Отложить +{alarm.snoozeMinutes || 10}м</span>
          </button>

          {onOpenShiftLog && (
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenShiftLog();
              }}
              className="py-3 px-4 rounded-full bg-white/20 border border-white/40 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            >
              <CheckCircle2 size={16} />
              <span>Отметить смену</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
