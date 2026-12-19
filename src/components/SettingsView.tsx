import React, { useRef } from 'react';
import { Settings, DollarSign, Percent, Globe, Bell, Download, Upload, ShieldCheck, Moon, Flame } from 'lucide-react';
import { UserSettings, PayType, TaxType, Shift } from '../types/shift';
import { SUPPORTED_LANGUAGES, t } from '../i18n/languages';
import { exportBackupJSON, importBackupJSON } from '../services/storage';

interface SettingsViewProps {
  settings: UserSettings;
  activeEmployeeName?: string;
  onUpdateSettings: (newSettings: UserSettings) => void;
  shifts: Shift[];
  onImportShifts: (shifts: Shift[], importedSettings: UserSettings) => void;
  lang: string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  activeEmployeeName,
  onUpdateSettings,
  shifts,
  onImportShifts,
  lang,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePayTypeChange = (type: PayType) => {
    onUpdateSettings({ ...settings, payType: type });
  };

  const handleTaxTypeChange = (type: TaxType) => {
    let customVal = settings.customTaxPercent;
    if (type === 'ndfl_13') customVal = 13;
    if (type === 'self_employed_4') customVal = 4;
    if (type === 'self_employed_6') customVal = 6;
    if (type === 'none') customVal = 0;
    onUpdateSettings({ ...settings, taxType: type, customTaxPercent: customVal });
  };

  const handleBackupExport = () => {
    exportBackupJSON(shifts, settings);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const { shifts: impShifts, settings: impSettings } = await importBackupJSON(file);
        onImportShifts(impShifts, impSettings);
        alert('Данные успешно восстановлены из резервной копии!');
      } catch (err) {
        alert('Ошибка при импорте резервной копии');
      }
    }
  };

  return (
    <div className="space-y-4 mb-10">
      {/* Pay Mode Settings */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <DollarSign size={16} className="text-emerald-400" />
            {t('rateType', lang)}
          </h3>
          {activeEmployeeName && (
            <span className="text-[10px] font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              {activeEmployeeName}
            </span>
          )}
        </div>

        {/* Pay Type Selector */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { id: 'shift' as PayType, label: 'Посменная', sub: 'за 1 смену' },
            { id: 'hourly' as PayType, label: 'Почасовая', sub: 'за 1 час' },
            { id: 'monthly_salary' as PayType, label: 'Оклад', sub: 'в месяц' },
          ].map(pt => {
            const isSelected = settings.payType === pt.id;
            return (
              <button
                type="button"
                key={pt.id}
                onClick={() => handlePayTypeChange(pt.id)}
                className={`py-2 px-1.5 rounded-2xl border text-center transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 ring-1 ring-emerald-500/30'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="text-xs font-bold">{pt.label}</div>
                <div className="text-[10px] opacity-70">{pt.sub}</div>
              </button>
            );
          })}
        </div>

        {/* Inputs based on payType */}
        <div className="space-y-3">
          {settings.payType === 'shift' && (
            <div>
              <label className="text-xs text-slate-400 block mb-1">Ставка за смену ({settings.currency}):</label>
              <input
                type="number"
                value={settings.shiftRate || ''}
                onChange={(e) => onUpdateSettings({ ...settings, shiftRate: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-base font-mono text-white font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
          )}

          {settings.payType === 'hourly' && (
            <div>
              <label className="text-xs text-slate-400 block mb-1">Почасовая ставка ({settings.currency}/час):</label>
              <input
                type="number"
                value={settings.hourlyRate || ''}
                onChange={(e) => onUpdateSettings({ ...settings, hourlyRate: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-base font-mono text-white font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
          )}

          {settings.payType === 'monthly_salary' && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Оклад в месяц ({settings.currency}):</label>
                <input
                  type="number"
                  value={settings.monthlySalary || ''}
                  onChange={(e) => onUpdateSettings({ ...settings, monthlySalary: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-white font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Норма часов в месяц:</label>
                <input
                  type="number"
                  value={settings.standardMonthlyHours || ''}
                  onChange={(e) => onUpdateSettings({ ...settings, standardMonthlyHours: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-white font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Часов в смене:</label>
              <div className="flex gap-1">
                {[8, 10, 12, 24].map(h => (
                  <button
                    type="button"
                    key={h}
                    onClick={() => onUpdateSettings({ ...settings, defaultShiftHours: h })}
                    className={`flex-1 py-2 rounded-xl border text-xs font-mono font-bold transition-all ${
                      settings.defaultShiftHours === h
                        ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Валюта:</label>
              <select
                value={settings.currency}
                onChange={(e) => onUpdateSettings({ ...settings, currency: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="₽">₽ (Российский рубль)</option>
                <option value="$">$ (Доллар США)</option>
                <option value="€">€ (Евро)</option>
                <option value="₸">₸ (Казахстанский тенге)</option>
                <option value="сум">сум (Узбекский сум)</option>
                <option value="₴">₴ (Украинская гривна)</option>
                <option value="zł">zł (Польский злотый)</option>
                <option value="₺">₺ (Турецкая лира)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Night, Overtime & Holiday Multipliers */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
          <Flame size={15} className="text-amber-400" />
          Доплаты (ночные, переработки, праздники)
        </h3>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span className="flex items-center gap-1"><Moon size={12} className="text-indigo-400" /> Доплата за ночные часы:</span>
              <span className="font-mono font-bold text-indigo-300">+{settings.nightBonusPercent}%</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[20, 30, 40, 50].map(pct => (
                <button
                  type="button"
                  key={pct}
                  onClick={() => onUpdateSettings({ ...settings, nightBonusPercent: pct })}
                  className={`py-1.5 rounded-xl border text-xs font-mono font-bold ${
                    settings.nightBonusPercent === pct
                      ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  +{pct}%
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <div className="text-[11px] text-slate-400 mb-1">Переработка:</div>
              <div className="grid grid-cols-2 gap-1">
                {[1.5, 2.0].map(m => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => onUpdateSettings({ ...settings, overtimeMultiplier: m })}
                    className={`py-1.5 rounded-xl border text-xs font-mono font-bold ${
                      settings.overtimeMultiplier === m
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    ×{m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] text-slate-400 mb-1">Праздничные:</div>
              <div className="grid grid-cols-2 gap-1">
                {[1.5, 2.0].map(m => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => onUpdateSettings({ ...settings, holidayMultiplier: m })}
                    className={`py-1.5 rounded-xl border text-xs font-mono font-bold ${
                      settings.holidayMultiplier === m
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    ×{m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tax Calculation Settings */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
          <Percent size={16} className="text-rose-400" />
          {t('taxSettings', lang)} (Сумма на руки)
        </h3>

        <div className="grid grid-cols-2 gap-2 mb-3">
          {[
            { id: 'ndfl_13' as TaxType, label: '13% (НДФЛ)' },
            { id: 'self_employed_4' as TaxType, label: '4% (Самозанятый)' },
            { id: 'self_employed_6' as TaxType, label: '6% (ИП / Юрлица)' },
            { id: 'none' as TaxType, label: '0% (Чистыми)' },
            { id: 'custom' as TaxType, label: `Свой % (${settings.customTaxPercent}%)` },
          ].map(tx => {
            const isSelected = settings.taxType === tx.id;
            return (
              <button
                type="button"
                key={tx.id}
                onClick={() => handleTaxTypeChange(tx.id)}
                className={`py-2 px-2.5 rounded-xl border text-xs font-medium text-left transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300 ring-1 ring-rose-500/20'
                    : 'bg-slate-950/40 border-slate-800 text-slate-400'
                }`}
              >
                {tx.label}
              </button>
            );
          })}
        </div>

        {settings.taxType === 'custom' && (
          <div className="mb-3 flex items-center gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-rose-500/30">
            <span className="text-xs text-slate-300">Свой процент налога:</span>
            <input
              type="number"
              min={0}
              max={99}
              value={settings.customTaxPercent}
              onChange={(e) =>
                onUpdateSettings({ ...settings, customTaxPercent: Math.max(0, Math.min(99, Number(e.target.value))) })
              }
              className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-sm font-mono font-bold text-white"
            />
            <span className="text-xs text-slate-400 font-bold">%</span>
          </div>
        )}

        <div>
          <label className="text-xs text-slate-400 block mb-1">Финансовая цель (план заработка на месяц):</label>
          <input
            type="number"
            value={settings.monthlyTargetEarnings || ''}
            onChange={(e) => onUpdateSettings({ ...settings, monthlyTargetEarnings: Number(e.target.value) })}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-amber-300 font-bold focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Language Selector (30 languages) */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
          <Globe size={16} className="text-indigo-400" />
          {t('language', lang)} (30 языков)
        </h3>

        <select
          value={settings.language}
          onChange={(e) => onUpdateSettings({ ...settings, language: e.target.value })}
          className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
        >
          {SUPPORTED_LANGUAGES.map(sl => (
            <option key={sl.code} value={sl.code}>
              {sl.flag} {sl.name} ({sl.code.toUpperCase()})
            </option>
          ))}
        </select>
      </div>

      {/* Reminder Setting */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Bell size={18} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">{t('reminder', lang)}</h4>
              <p className="text-[11px] text-slate-400">{t('reminderDesc', lang)}</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.reminderEnabled}
            onChange={(e) => {
              if (e.target.checked && 'Notification' in window) {
                Notification.requestPermission();
              }
              onUpdateSettings({ ...settings, reminderEnabled: e.target.checked });
            }}
            className="w-5 h-5 accent-emerald-500 cursor-pointer rounded"
          />
        </div>
      </div>

      {/* Backup and Restore */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
          {t('backupTitle', lang)}
        </h3>
        <p className="text-xs text-slate-400 mb-3">
          Все ваши смены хранятся только в этом браузере/телефоне. Сохраните резервную копию, чтобы не потерять данные при смене устройства.
        </p>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <button
            onClick={handleBackupExport}
            className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
          >
            <Download size={14} className="text-emerald-400" />
            <span>Скачать бэкап</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
          >
            <Upload size={14} className="text-indigo-400" />
            <span>Восстановить</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Source Code, APK & iOS Download Links */}
        <div className="pt-3 border-t border-slate-800/80 space-y-3.5">
          {/* iOS Section */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/40 border border-indigo-500/30">
            <div className="text-xs font-bold text-sky-400 mb-1 flex items-center gap-1.5">
              <span>🍏</span> Для iPhone и iPad (iOS):
            </div>
            <p className="text-[11px] text-slate-300 mb-2.5 leading-relaxed">
              <b>Вариант 1 (Рекомендуемый, в 1 клик):</b> скачайте профиль WebClip через Safari на iPhone. Safari предложит загрузить профиль &rarr; перейдите в <i>Настройки &rarr; Профиль загружен &rarr; Установить</i>. Приложение установится на домашний экран с иконкой и полным офлайн-режимом!
            </p>
            <div className="space-y-2">
              <a
                href="/GdeMoiDengi.mobileconfig"
                download="GdeMoiDengi.mobileconfig"
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 active:scale-95 transition-all"
              >
                <Download size={15} />
                <span>Установить на iPhone / iPad (GdeMoiDengi.mobileconfig)</span>
              </a>

              <a
                href="/GdeMoiDengi.ipa"
                download="GdeMoiDengi.ipa"
                className="w-full py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-750 text-sky-300 border border-sky-500/30 text-xs font-medium flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Download size={14} />
                <span>Скачать GdeMoiDengi.ipa (для AltStore / Sideloadly)</span>
              </a>

              <a
                href="/gdemoidengi-ios-source.zip"
                download="gdemoidengi-ios-source.zip"
                className="w-full py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-750 text-indigo-300 border border-indigo-500/20 text-xs font-medium flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Download size={14} />
                <span>Исходники Xcode проекта (gdemoidengi-ios-source.zip)</span>
              </a>
            </div>
          </div>

          {/* Android Section */}
          <div>
            <div className="text-xs font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
              <span>🤖</span> Готовое Android APK приложение:
            </div>
            <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">
              Установочный файл для Android. Работает 100% офлайн, без интернета и рекламы.
            </p>
            <div className="space-y-2">
              <a
                href="/GdeMoiDengi.apk"
                download="GdeMoiDengi.apk"
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
              >
                <Download size={15} />
                <span>Скачать GdeMoiDengi.apk (390 KB)</span>
              </a>

              <a
                href="/gdemoidengi-apk-source.zip"
                download="gdemoidengi-apk-source.zip"
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-emerald-300 border border-emerald-500/30 text-xs font-medium flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Download size={14} />
                <span>Исходники Android APK (gdemoidengi-apk-source.zip)</span>
              </a>
            </div>
          </div>

          {/* Web Source */}
          <div>
            <div className="text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
              <span>📦</span> Исходники веб-приложения (React + Vite + TS):
            </div>
            <a
              href="/gdemoidengi.zip"
              download="gdemoidengi.zip"
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 text-xs font-medium flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <Download size={15} />
              <span>Скачать gdemoidengi.zip (160 KB)</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
