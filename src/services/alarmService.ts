import { AlarmItem, AlarmSound, Shift } from '../types/shift';
import { getLocalDateStr } from '../utils/date';

const STORAGE_ALARMS_KEY = 'gdemoidengi_alarms_v1';

declare global {
  interface Window {
    AndroidAlarm?: {
      scheduleAlarm: (id: string, triggerAtMillis: number, title: string, message: string, sound: string) => void;
      cancelAlarm: (id: string) => void;
      cancelAll: () => void;
      requestNotificationPermission: () => void;
    };
  }
}

export const DEFAULT_ALARMS: AlarmItem[] = [
  {
    id: 'alarm_day_shift',
    label: 'Подъём на дневную смену',
    time: '07:00',
    enabled: true,
    mode: 'before_day_shift',
    days: [1, 2, 3, 4, 5, 6, 0],
    sound: 'classic',
    vibrate: true,
    snoozeMinutes: 10,
  },
  {
    id: 'alarm_night_shift',
    label: 'Выход на ночную смену',
    time: '18:30',
    enabled: false,
    mode: 'before_night_shift',
    days: [1, 2, 3, 4, 5, 6, 0],
    sound: 'gentle',
    vibrate: true,
    snoozeMinutes: 10,
  },
  {
    id: 'alarm_log_reminder',
    label: 'Не забудь отметить смену!',
    time: '20:30',
    enabled: true,
    mode: 'log_reminder',
    days: [1, 2, 3, 4, 5, 6, 0],
    sound: 'gentle',
    vibrate: true,
    snoozeMinutes: 15,
  },
];

export function getSavedAlarms(): AlarmItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_ALARMS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load alarms:', e);
  }
  return DEFAULT_ALARMS;
}

export function saveAlarms(alarms: AlarmItem[]): void {
  try {
    localStorage.setItem(STORAGE_ALARMS_KEY, JSON.stringify(alarms));
  } catch (e) {
    console.error('Failed to save alarms:', e);
  }
}

export function getAlarmModeLabel(mode: AlarmItem['mode']): string {
  switch (mode) {
    case 'before_day_shift':
      return 'По графику · День / Сутки';
    case 'before_night_shift':
      return 'По графику · Ночь';
    case 'log_reminder':
      return 'Напоминание отметить смену';
    case 'custom':
    default:
      return 'Свой будильник';
  }
}

export function getSoundLabel(sound: AlarmSound): string {
  switch (sound) {
    case 'classic':
      return 'Классический звонок';
    case 'gentle':
      return 'Мягкий рассвет';
    case 'urgent':
      return 'Бодрый сигнал';
  }
}

// Check if an alarm should fire on a specific Date given user's shifts
export function shouldAlarmFireOnDate(alarm: AlarmItem, date: Date, shifts: Shift[]): boolean {
  if (!alarm.enabled) return false;
  const dateStr = getLocalDateStr(date);
  const shift = shifts.find(s => s.date === dateStr);

  if (alarm.mode === 'before_day_shift') {
    if (!shift) return false;
    return shift.type === 'day' || shift.type === 'daily_24' || shift.type === 'part_time';
  }

  if (alarm.mode === 'before_night_shift') {
    if (!shift) return false;
    return shift.type === 'night';
  }

  if (alarm.mode === 'log_reminder') {
    if (!alarm.days.includes(date.getDay())) return false;
    // Skip reminder if shift is already completed or explicitly marked as day off
    if (shift && shift.isCompleted) return false;
    return true;
  }

  // custom
  return alarm.days.includes(date.getDay());
}

export interface NextAlarmInfo {
  alarm: AlarmItem;
  triggerDate: Date;
  labelShort: string; // e.g., "Сегодня в 20:30" or "Завтра в 07:00"
  diffHours: number;
  diffMinutes: number;
}

const WEEKDAY_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export function getNextUpcomingAlarm(alarms: AlarmItem[], shifts: Shift[], now: Date = new Date()): NextAlarmInfo | null {
  const enabled = alarms.filter(a => a.enabled);
  if (enabled.length === 0) return null;

  let best: { alarm: AlarmItem; date: Date } | null = null;

  // Look ahead up to 14 days
  for (let offset = 0; offset < 14; offset++) {
    const checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    for (const alarm of enabled) {
      const [hh, mm] = alarm.time.split(':').map(Number);
      if (isNaN(hh) || isNaN(mm)) continue;

      const candidate = new Date(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate(), hh, mm, 0, 0);
      if (candidate.getTime() <= now.getTime()) continue;

      if (shouldAlarmFireOnDate(alarm, candidate, shifts)) {
        if (!best || candidate.getTime() < best.date.getTime()) {
          best = { alarm, date: candidate };
        }
      }
    }
    if (best && offset >= 0 && best.date.getDate() === checkDate.getDate() && best.date.getMonth() === checkDate.getMonth()) {
      break;
    }
  }

  if (!best) return null;

  const todayStr = getLocalDateStr(now);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrowStr = getLocalDateStr(tomorrow);
  const targetStr = getLocalDateStr(best.date);

  let dayWord = `${WEEKDAY_SHORT[best.date.getDay()]} ${best.date.getDate()}.${String(best.date.getMonth() + 1).padStart(2, '0')}`;
  if (targetStr === todayStr) dayWord = 'Сегодня';
  else if (targetStr === tomorrowStr) dayWord = 'Завтра';

  const diffMs = Math.max(0, best.date.getTime() - now.getTime());
  const totalMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(totalMin / 60);
  const diffMinutes = totalMin % 60;

  return {
    alarm: best.alarm,
    triggerDate: best.date,
    labelShort: `${dayWord} в ${best.alarm.time}`,
    diffHours,
    diffMinutes,
  };
}

// Sync alarms with native Android AlarmManager if running inside APK
export function syncAlarmsWithNative(alarms: AlarmItem[], shifts: Shift[]): void {
  if (!window.AndroidAlarm) return;
  try {
    window.AndroidAlarm.cancelAll();
    const now = new Date();
    for (const alarm of alarms) {
      if (!alarm.enabled) continue;
      // Find next trigger within 14 days for each alarm
      const info = getNextUpcomingAlarm([alarm], shifts, now);
      if (info) {
        const message =
          alarm.mode === 'log_reminder'
            ? 'Отметьте сегодняшнюю смену в «ГдеМоиДеньги»'
            : `Смена скоро начнётся (${info.alarm.time})`;
        window.AndroidAlarm.scheduleAlarm(
          alarm.id,
          info.triggerDate.getTime(),
          alarm.label || 'ГдеМоиДеньги — Будильник',
          message,
          alarm.sound
        );
      }
    }
  } catch (e) {
    console.warn('Native alarm sync error:', e);
  }
}

// Request notification permission safely (Web + Android)
export async function requestAlarmPermission(): Promise<boolean> {
  if (window.AndroidAlarm?.requestNotificationPermission) {
    try {
      window.AndroidAlarm.requestNotificationPermission();
    } catch {}
  }
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') return true;
    try {
      const res = await Notification.requestPermission();
      return res === 'granted';
    } catch {
      return false;
    }
  }
  return false;
}

export function showBrowserNotification(title: string, body: string): void {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: './apple-touch-icon.png',
        tag: 'gdemoidengi-alarm',
      });
    } catch (e) {
      console.warn('Notification failed:', e);
    }
  }
}

// Web Audio API synthesized alarm sound player
let activeAudioCtx: AudioContext | null = null;
let activeLoopTimer: number | null = null;

export function playAlarmBeep(sound: AlarmSound = 'classic'): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!activeAudioCtx || activeAudioCtx.state === 'closed') {
      activeAudioCtx = new AudioCtx();
    }
    if (activeAudioCtx.state === 'suspended') {
      activeAudioCtx.resume().catch(() => {});
    }

    const ctx = activeAudioCtx;
    const now = ctx.currentTime;

    const pattern: { freq: number; start: number; dur: number; type: OscillatorType; gain: number }[] =
      sound === 'gentle'
        ? [
            { freq: 523.25, start: 0, dur: 0.25, type: 'sine', gain: 0.18 },
            { freq: 659.25, start: 0.28, dur: 0.25, type: 'sine', gain: 0.18 },
            { freq: 783.99, start: 0.56, dur: 0.45, type: 'sine', gain: 0.2 },
          ]
        : sound === 'urgent'
        ? [
            { freq: 980, start: 0, dur: 0.12, type: 'square', gain: 0.15 },
            { freq: 1240, start: 0.15, dur: 0.12, type: 'square', gain: 0.15 },
            { freq: 980, start: 0.3, dur: 0.12, type: 'square', gain: 0.15 },
            { freq: 1240, start: 0.45, dur: 0.18, type: 'square', gain: 0.18 },
          ]
        : [
            { freq: 880, start: 0, dur: 0.18, type: 'triangle', gain: 0.24 },
            { freq: 880, start: 0.24, dur: 0.18, type: 'triangle', gain: 0.24 },
            { freq: 1046.5, start: 0.48, dur: 0.32, type: 'triangle', gain: 0.24 },
          ];

    for (const note of pattern) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, now + note.start);
      gain.gain.setValueAtTime(0.001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(note.gain, now + note.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.02);
    }
  } catch (e) {
    console.warn('Audio playback error:', e);
  }
}

export function startAlarmRing(sound: AlarmSound, vibrate: boolean): void {
  stopAlarmRing();
  playAlarmBeep(sound);
  if (vibrate && navigator.vibrate) {
    navigator.vibrate([400, 200, 400, 200, 600]);
  }
  activeLoopTimer = window.setInterval(() => {
    playAlarmBeep(sound);
    if (vibrate && navigator.vibrate) {
      navigator.vibrate([400, 200, 400]);
    }
  }, 1500);
}

export function stopAlarmRing(): void {
  if (activeLoopTimer !== null) {
    clearInterval(activeLoopTimer);
    activeLoopTimer = null;
  }
  if (navigator.vibrate) {
    try {
      navigator.vibrate(0);
    } catch {}
  }
}

// Export upcoming shift alarms to .ics calendar file (works on iOS iPhone & Android!)
export function exportAlarmsToICS(alarms: AlarmItem[], shifts: Shift[]): void {
  const now = new Date();
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GdeMoiDengi//Shift Alarms//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:ГдеМоиДеньги — Смены',
  ];

  const pad = (n: number) => String(n).padStart(2, '0');
  const fmtICS = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

  let count = 0;
  for (let offset = 0; offset < 30; offset++) {
    const checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    for (const alarm of alarms) {
      if (!alarm.enabled) continue;
      if (!shouldAlarmFireOnDate(alarm, checkDate, shifts)) continue;
      const [hh, mm] = alarm.time.split(':').map(Number);
      if (isNaN(hh) || isNaN(mm)) continue;

      const start = new Date(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate(), hh, mm, 0);
      if (start.getTime() <= now.getTime()) continue;
      const end = new Date(start.getTime() + 15 * 60000);

      lines.push(
        'BEGIN:VEVENT',
        `UID:${alarm.id}-${fmtICS(start)}@gdemoidengi.app`,
        `DTSTAMP:${fmtICS(now)}`,
        `DTSTART:${fmtICS(start)}`,
        `DTEND:${fmtICS(end)}`,
        `SUMMARY:${alarm.label}`,
        `DESCRIPTION:Напоминание из приложения ГдеМоиДеньги`,
        'BEGIN:VALARM',
        'TRIGGER:PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${alarm.label}`,
        'END:VALARM',
        'END:VEVENT'
      );
      count++;
    }
  }

  lines.push('END:VCALENDAR');

  if (count === 0) {
    alert('На ближайшие 30 дней нет активных будильников под ваши смены. Включите будильник или заполните график.');
    return;
  }

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `GdeMoiDengi_Alarms_${getLocalDateStr(now)}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
