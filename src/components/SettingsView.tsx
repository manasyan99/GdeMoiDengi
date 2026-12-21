import React, { useRef, useState } from 'react';
import { DollarSign, Percent, Globe, Download, Upload, Moon, Flame, FileSpreadsheet, SlidersHorizontal, Info } from 'lucide-react';
import { UserSettings, PayType, TaxType, Shift, Employee } from '../types/shift';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';
import { exportBackupJSON, importBackupJSON } from '../services/storage';
import { ReportsView } from './ReportsView';
import { APP_VERSION_LABEL } from '../constants/version';

interface SettingsViewProps {
  settings: UserSettings;
  activeEmployeeName?: string;
  activeEmployee?: Employee;
  currentDate: Date;
  activeEmployeeShifts: Shift[];
  onUpdateSettings: (newSettings: UserSettings) => void;
  shifts: Shift[];
  onImportShifts: (shifts: Shift[], importedSettings: UserSettings) => void;
  initialSection?: 'settings' | 'reports';
  lang: string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  activeEmployeeName,
  activeEmployee,
  currentDate,
  activeEmployeeShifts,
  onUpdateSettings,
  shifts,
  onImportShifts,
  initialSection = 'settings',
  lang,
}) => {
  const [section, setSection] = useState<'settings' | 'reports'>(initialSection);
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
      } catch {
        alert('Ошибка при импорте резервной копии');
      }
    }
  };

  return (
    <div className="space-y-3.5 pb-6">
      {/* Top Segmented Toggle: Settings vs Reports/Excel */}
      <div className="bank-card-sm p-1.5 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setSection('settings')}
          className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
            section === 'settings'
              ? 'bg-[#4A56E8] text-white shadow-sm'
              : 'text-[#64748B] hover:text-[#1E2436]'
          }`}
        >
          <SlidersHorizontal size={14} />
          <span>Настройки</span>
        </button>

        <button
          type="button"
          onClick={() => setSection('reports')}
          className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
            section === 'reports'
              ? 'bg-[#4A56E8] text-white shadow-sm'
              : 'text-[#64748B] hover:text-[#1E2436]'
          }`}
        >
          <FileSpreadsheet size={14} />
          <span>Отчёты / Excel</span>
        </button>
      </div>

      {section === 'reports' ? (
        <ReportsView
          currentDate={currentDate}
          shifts={activeEmployeeShifts}
          settings={settings}
          employee={activeEmployee}
          lang={lang}
        />
      ) : (
        <>
          {/* Pay Mode Card */}
          <div className="bank-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#3B4BE8] flex items-center gap-1.5">
                <DollarSign size={16} />
                Оплата труда
              </h3>
              {activeEmployeeName && (
                <span className="text-[10px] font-bold text-[#3B4BE8] bg-[#EEF2FF] px-2.5 py-0.5 rounded-full">
                  {activeEmployeeName}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1.5 mb-3.5">
              {[
                { id: 'shift' as PayType, label: 'Посменная', sub: 'за смену' },
                { id: 'hourly' as PayType, label: 'Почасовая', sub: 'за час' },
                { id: 'monthly_salary' as PayType, label: 'Оклад', sub: 'в месяц' },
              ].map(pt => {
                const isSelected = settings.payType === pt.id;
                return (
                  <button
                    type="button"
                    key={pt.id}
                    onClick={() => handlePayTypeChange(pt.id)}
                    className={`py-2 px-1 rounded-2xl border-2 text-center transition-all active:scale-95 ${
                      isSelected
                        ? 'bg-[#4A56E8] border-[#4A56E8] text-white shadow-sm'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    <div className="text-xs font-bold">{pt.label}</div>
                    <div className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-[#94A3B8]'}`}>{pt.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              {settings.payType === 'shift' && (
                <div>
                  <label className="text-xs font-bold text-[#475569] block mb-1">Ставка за смену ({settings.currency})</label>
                  <input
                    type="number"
                    value={settings.shiftRate || ''}
                    onChange={(e) => onUpdateSettings({ ...settings, shiftRate: Number(e.target.value) })}
                    className="w-full bank-input px-3.5 py-2.5 text-base font-extrabold tabular-nums"
                  />
                </div>
              )}

              {settings.payType === 'hourly' && (
                <div>
                  <label className="text-xs font-bold text-[#475569] block mb-1">Почасовая ставка ({settings.currency}/час)</label>
                  <input
                    type="number"
                    value={settings.hourlyRate || ''}
                    onChange={(e) => onUpdateSettings({ ...settings, hourlyRate: Number(e.target.value) })}
                    className="w-full bank-input px-3.5 py-2.5 text-base font-extrabold tabular-nums"
                  />
                </div>
              )}

              {settings.payType === 'monthly_salary' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-bold text-[#475569] block mb-1">Оклад ({settings.currency})</label>
                    <input
                      type="number"
                      value={settings.monthlySalary || ''}
                      onChange={(e) => onUpdateSettings({ ...settings, monthlySalary: Number(e.target.value) })}
                      className="w-full bank-input px-3 py-2 text-sm font-extrabold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#475569] block mb-1">Норма часов</label>
                    <input
                      type="number"
                      value={settings.standardMonthlyHours || ''}
                      onChange={(e) => onUpdateSettings({ ...settings, standardMonthlyHours: Number(e.target.value) })}
                      className="w-full bank-input px-3 py-2 text-sm font-extrabold tabular-nums"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-bold text-[#475569] block mb-1">Часов в смене</label>
                  <div className="flex gap-1">
                    {[8, 10, 12, 24].map(h => (
                      <button
                        type="button"
                        key={h}
                        onClick={() => onUpdateSettings({ ...settings, defaultShiftHours: h })}
                        className={`flex-1 py-2 rounded-xl border text-xs font-bold tabular-nums transition-all ${
                          settings.defaultShiftHours === h
                            ? 'bg-[#FACC15] border-[#EAB308] text-[#1E2436]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#475569] block mb-1">Валюта</label>
                  <select
                    value={settings.currency}
                    onChange={(e) => onUpdateSettings({ ...settings, currency: e.target.value })}
                    className="w-full bank-input px-3 py-2 text-xs font-bold"
                  >
                    <option value="₽">₽ (Рубль)</option>
                    <option value="$">$ (Доллар)</option>
                    <option value="€">€ (Евро)</option>
                    <option value="₸">₸ (Тенге)</option>
                    <option value="сум">сум (Узб. сум)</option>
                    <option value="₴">₴ (Гривна)</option>
                    <option value="zł">zł (Злотый)</option>
                    <option value="₺">₺ (Лира)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Supplements */}
          <div className="bank-card p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#3B4BE8] mb-3 flex items-center gap-1.5">
              <Flame size={15} className="text-[#F59E0B]" />
              Доплаты и коэффициенты
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#475569] mb-1.5">
                  <span className="flex items-center gap-1"><Moon size={13} className="text-[#4A56E8]" /> Ночные часы</span>
                  <span className="text-[#3B4BE8] tabular-nums">+{settings.nightBonusPercent}%</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[20, 30, 40, 50].map(pct => (
                    <button
                      type="button"
                      key={pct}
                      onClick={() => onUpdateSettings({ ...settings, nightBonusPercent: pct })}
                      className={`py-1.5 rounded-xl border text-xs font-bold tabular-nums ${
                        settings.nightBonusPercent === pct
                          ? 'bg-[#4A56E8] border-[#4A56E8] text-white'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      +{pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <div className="text-[11px] font-bold text-[#475569] mb-1">Переработка</div>
                  <div className="grid grid-cols-2 gap-1">
                    {[1.5, 2.0].map(m => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => onUpdateSettings({ ...settings, overtimeMultiplier: m })}
                        className={`py-1.5 rounded-xl border text-xs font-bold tabular-nums ${
                          settings.overtimeMultiplier === m
                            ? 'bg-[#FACC15] border-[#EAB308] text-[#1E2436]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        ×{m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-[#475569] mb-1">Праздничные</div>
                  <div className="grid grid-cols-2 gap-1">
                    {[1.5, 2.0].map(m => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => onUpdateSettings({ ...settings, holidayMultiplier: m })}
                        className={`py-1.5 rounded-xl border text-xs font-bold tabular-nums ${
                          settings.holidayMultiplier === m
                            ? 'bg-[#EF4444] border-[#EF4444] text-white'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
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

          {/* Tax & Monthly Goal */}
          <div className="bank-card p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#3B4BE8] mb-3 flex items-center gap-1.5">
              <Percent size={15} className="text-[#EF4444]" />
              Налог и цель на месяц
            </h3>

            <div className="grid grid-cols-2 gap-1.5 mb-3">
              {[
                { id: 'ndfl_13' as TaxType, label: '13% (НДФЛ)' },
                { id: 'self_employed_4' as TaxType, label: '4% (Самозанятый)' },
                { id: 'self_employed_6' as TaxType, label: '6% (ИП / Юрлица)' },
                { id: 'none' as TaxType, label: '0% (Чистыми)' },
                { id: 'custom' as TaxType, label: `Свой (${settings.customTaxPercent}%)` },
              ].map(tx => {
                const isSelected = settings.taxType === tx.id;
                return (
                  <button
                    type="button"
                    key={tx.id}
                    onClick={() => handleTaxTypeChange(tx.id)}
                    className={`py-2 px-2.5 rounded-xl border-2 text-xs font-bold text-left transition-all ${
                      isSelected
                        ? 'bg-[#EEF2FF] border-[#4A56E8] text-[#3B4BE8]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {tx.label}
                  </button>
                );
              })}
            </div>

            {settings.taxType === 'custom' && (
              <div className="mb-3 flex items-center gap-2 bg-[#F8FAFC] p-2.5 rounded-xl border border-[#CBD5E1]">
                <span className="text-xs font-bold text-[#475569]">Свой %:</span>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={settings.customTaxPercent}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, customTaxPercent: Math.max(0, Math.min(99, Number(e.target.value))) })
                  }
                  className="w-20 bank-input px-2.5 py-1 text-sm font-extrabold tabular-nums"
                />
                <span className="text-xs font-bold text-[#64748B]">%</span>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-[#475569] block mb-1">Финансовая цель на месяц ({settings.currency})</label>
              <input
                type="number"
                value={settings.monthlyTargetEarnings || ''}
                onChange={(e) => onUpdateSettings({ ...settings, monthlyTargetEarnings: Number(e.target.value) })}
                className="w-full bank-input px-3.5 py-2.5 text-sm font-extrabold tabular-nums text-[#3B4BE8]"
              />
            </div>
          </div>

          {/* Language */}
          <div className="bank-card p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#3B4BE8] mb-2.5 flex items-center gap-1.5">
              <Globe size={15} />
              Язык интерфейса (30 языков)
            </h3>
            <select
              value={settings.language}
              onChange={(e) => onUpdateSettings({ ...settings, language: e.target.value })}
              className="w-full bank-input px-3 py-2.5 text-xs font-bold"
            >
              {SUPPORTED_LANGUAGES.map(sl => (
                <option key={sl.code} value={sl.code}>
                  {sl.flag} {sl.name} ({sl.code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Backup & Downloads */}
          <div className="bank-card p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#3B4BE8] mb-2">
              Резервная копия и приложения
            </h3>
            <p className="text-[11px] text-[#64748B] mb-3">
              Данные хранятся только на вашем устройстве.
            </p>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                type="button"
                onClick={handleBackupExport}
                className="py-2.5 rounded-full btn-indigo text-xs flex items-center justify-center gap-1.5"
              >
                <Download size={14} />
                <span>Бэкап JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="py-2.5 rounded-full bg-[#F1F5F9] text-[#1E2436] border border-[#CBD5E1] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Upload size={14} className="text-[#4A56E8]" />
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

            <div className="space-y-2 pt-3 border-t border-[#F1F5F9]">
              <a
                href="https://github.com/manasyan99/GdeMoiDengi/releases/latest/download/GdeMoiDengi.apk"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-3 rounded-full btn-yellow text-xs flex items-center justify-center gap-1.5"
              >
                <Download size={14} />
                <span>Скачать Android APK</span>
              </a>
              <a
                href="https://github.com/manasyan99/GdeMoiDengi/releases/latest/download/GdeMoiDengi.mobileconfig"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 rounded-full bg-[#EEF2FF] text-[#3B4BE8] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <span>🍏 Установить на iPhone / iPad (.mobileconfig)</span>
              </a>
              <a
                href="https://github.com/manasyan99/GdeMoiDengi/releases/latest/download/GdeMoiDengi.ipa"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <span>📱 Скачать GdeMoiDengi.ipa</span>
              </a>
            </div>
          </div>
        </>
      )}

      {/* Version & Build Badge */}
      <div className="text-center text-white/80 text-[11px] font-semibold flex items-center justify-center gap-1.5 pt-1">
        <Info size={12} />
        <span>ГдеМоиДеньги · {APP_VERSION_LABEL}</span>
      </div>
    </div>
  );
};
