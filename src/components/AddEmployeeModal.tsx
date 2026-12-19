import React, { useState, useEffect } from 'react';
import { X, UserPlus, UserCheck, Calendar, Check, Trash2, Sparkles, RefreshCw } from 'lucide-react';
import { Employee, PayType, TaxType, Shift } from '../types/shift';
import { PRESET_PATTERNS, generateScheduleForMonth } from '../services/scheduleGenerator';

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeToEdit?: Employee;
  onSaveEmployee: (employee: Employee, generatedShifts?: Shift[]) => void;
  onDeleteEmployee?: (employeeId: string) => void;
  existingShifts: Shift[];
  currentYear: number;
  currentMonth: number;
  currency: string;
}

const EMOJI_OPTIONS = ['👤', '👨‍🍳', '👩‍⚕️', '👨‍💼', '👷', '🧑‍💻', '👮', '🧑‍🔧', '☕', '📦', '🚕', '🔥'];
const COLOR_OPTIONS = ['#10b981', '#6366f1', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6', '#f43f5e', '#14b8a6'];

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isOpen,
  onClose,
  employeeToEdit,
  onSaveEmployee,
  onDeleteEmployee,
  existingShifts,
  currentYear,
  currentMonth,
  currency,
}) => {
  const firstDayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`;

  const [name, setName] = useState('');
  const [role, setRole] = useState('Сотрудник');
  const [avatarEmoji, setAvatarEmoji] = useState('👤');
  const [color, setColor] = useState('#6366f1');
  const [payType, setPayType] = useState<PayType>('shift');
  const [rate, setRate] = useState<number>(3500);
  const [monthlySalary, setMonthlySalary] = useState<number>(70000);
  const [taxType, setTaxType] = useState<TaxType>('ndfl_13');
  const [schedulePatternId, setSchedulePatternId] = useState('2_2');
  const [scheduleStartDate, setScheduleStartDate] = useState(firstDayStr);
  const [regenerateSchedule, setRegenerateSchedule] = useState(true);

  useEffect(() => {
    if (employeeToEdit) {
      setName(employeeToEdit.name);
      setRole(employeeToEdit.role);
      setAvatarEmoji(employeeToEdit.avatarEmoji || '👤');
      setColor(employeeToEdit.color || '#6366f1');
      setPayType(employeeToEdit.payType || 'shift');
      setRate(employeeToEdit.rate || 3500);
      setMonthlySalary(employeeToEdit.monthlySalary || 70000);
      setTaxType(employeeToEdit.taxType || 'ndfl_13');
      setSchedulePatternId(employeeToEdit.schedulePatternId || '2_2');
      setScheduleStartDate(employeeToEdit.scheduleStartDate || firstDayStr);
      setRegenerateSchedule(false);
    } else {
      setName('');
      setRole('Сотрудник');
      setAvatarEmoji('👤');
      setColor('#6366f1');
      setPayType('shift');
      setRate(3500);
      setMonthlySalary(70000);
      setTaxType('ndfl_13');
      setSchedulePatternId('2_2');
      setScheduleStartDate(firstDayStr);
      setRegenerateSchedule(true);
    }
  }, [employeeToEdit, isOpen, firstDayStr]);

  if (!isOpen) return null;

  const isEditing = !!employeeToEdit;

  const handleSave = () => {
    if (!name.trim()) {
      alert('Пожалуйста, введите имя сотрудника');
      return;
    }

    const employeeId = employeeToEdit ? employeeToEdit.id : `emp_${Date.now()}`;
    const employeeData: Employee = {
      id: employeeId,
      name: name.trim(),
      role: role.trim() || 'Сотрудник',
      color,
      avatarEmoji,
      payType,
      rate: Number(rate),
      monthlySalary: payType === 'monthly_salary' ? Number(monthlySalary) : undefined,
      taxType,
      schedulePatternId,
      scheduleStartDate,
    };

    let updatedShifts: Shift[] | undefined = undefined;

    // If adding new or user explicitly requested to regenerate/update schedule
    if (!isEditing || regenerateSchedule) {
      const preset = PRESET_PATTERNS.find(p => p.id === schedulePatternId) || PRESET_PATTERNS[0];
      updatedShifts = generateScheduleForMonth({
        startDate: scheduleStartDate,
        targetYear: currentYear,
        targetMonth: currentMonth,
        pattern: preset.pattern,
        patternId: schedulePatternId,
        monthsCount: 3,
        shiftHours: preset.defaultHours || 12,
        nightHours: schedulePatternId === '2_2_dn' ? 8 : 0,
        existingShifts,
        employeeId,
      });
    }

    onSaveEmployee(employeeData, updatedShifts);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-[#0e1626] border-t sm:border border-indigo-500/40 rounded-t-3xl sm:rounded-3xl p-5 max-h-[92vh] overflow-y-auto smooth-scroll shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              {isEditing ? <UserCheck size={18} /> : <UserPlus size={18} />}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isEditing ? 'Редактировать сотрудника' : 'Добавить сотрудника'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {isEditing ? 'Изменение данных, ставки и графика смен' : 'Назначение графика смен 2/2, 3/3, 5/2 и ставки'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Name and Role */}
        <div className="my-3 space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Имя / ФИО сотрудника *
            </label>
            <input
              type="text"
              value={name}
              placeholder="Например: Иван Смирнов"
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Должность / Роль
            </label>
            <input
              type="text"
              value={role}
              placeholder="Например: Бариста, Официант, Охранник..."
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Emoji Avatar and Color Picker */}
        <div className="mb-4 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
          <label className="text-xs font-semibold text-slate-300 block mb-2">Аватар и цвет метки</label>
          <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-1">
            {EMOJI_OPTIONS.map(em => (
              <button
                key={em}
                onClick={() => setAvatarEmoji(em)}
                className={`w-9 h-9 text-lg rounded-xl flex items-center justify-center shrink-0 transition-all ${
                  avatarEmoji === em ? 'bg-indigo-500/30 ring-2 ring-indigo-400 scale-105' : 'bg-slate-800 hover:bg-slate-700'
                }`}
              >
                {em}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {COLOR_OPTIONS.map(c => (
              <button
                key={c}
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`w-6 h-6 rounded-full transition-all shrink-0 ${
                  color === c ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Shift Schedule Pattern Selection (2/2, 3/3, 5/2, etc.) */}
        <div className="mb-4">
          <label className="text-xs font-bold text-indigo-300 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
            <Sparkles size={14} className="text-indigo-400" />
            График смен сотрудника:
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: '2_2', label: 'График 2/2', desc: '2 рабочих / 2 выходных' },
              { id: '3_3', label: 'График 3/3', desc: '3 рабочих / 3 выходных' },
              { id: '5_2', label: 'График 5/2', desc: 'Пятидневка по 8ч' },
              { id: '1_3', label: 'Сутки/Трое 1/3', desc: '24ч смена / 3 выходных' },
              { id: '1_2', label: 'Сутки/Двое 1/2', desc: '24ч смена / 2 выходных' },
              { id: '4_2', label: 'График 4/2', desc: '4 рабочих / 2 выходных' },
            ].map(pat => {
              const isSelected = schedulePatternId === pat.id;
              return (
                <button
                  key={pat.id}
                  onClick={() => {
                    setSchedulePatternId(pat.id);
                    if (isEditing) setRegenerateSchedule(true);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'bg-indigo-950/70 border-indigo-500 text-white ring-1 ring-indigo-400 shadow-md'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center justify-between">
                    <span>{pat.label}</span>
                    {isSelected && <Check size={12} className="text-indigo-400" />}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{pat.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Schedule Start Date */}
        <div className="mb-4 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
          <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
            <Calendar size={13} className="text-indigo-400" />
            <span>Дата первой смены цикла (начало графика):</span>
          </label>
          <input
            type="date"
            value={scheduleStartDate}
            onChange={(e) => {
              setScheduleStartDate(e.target.value);
              if (isEditing) setRegenerateSchedule(true);
            }}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* In edit mode: Schedule recalculation checkbox */}
        {isEditing && (
          <div className="mb-4 bg-indigo-950/30 border border-indigo-500/30 p-3 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RefreshCw size={16} className={`text-indigo-400 ${regenerateSchedule ? 'animate-spin' : ''}`} />
              <div>
                <span className="text-xs font-semibold text-white block">Перезаполнить график смен</span>
                <span className="text-[10px] text-slate-400">Применить новый цикл к календарю этого месяца</span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={regenerateSchedule}
              onChange={(e) => setRegenerateSchedule(e.target.checked)}
              className="w-5 h-5 accent-indigo-500 cursor-pointer rounded"
            />
          </div>
        )}

        {/* Rate & Pay Scheme */}
        <div className="mb-4 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
          <label className="text-xs font-semibold text-slate-300 block mb-2">Оплата труда</label>
          <div className="grid grid-cols-3 gap-1.5 mb-2.5">
            {[
              { id: 'shift' as PayType, label: 'Посменная' },
              { id: 'hourly' as PayType, label: 'Почасовая' },
              { id: 'monthly_salary' as PayType, label: 'Оклад' },
            ].map(pt => (
              <button
                key={pt.id}
                onClick={() => setPayType(pt.id)}
                className={`py-1.5 px-2 rounded-xl text-xs font-medium border text-center transition-all ${
                  payType === pt.id
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                {pt.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <input
              type="number"
              value={payType === 'monthly_salary' ? monthlySalary : rate}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (payType === 'monthly_salary') setMonthlySalary(val);
                else setRate(val);
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-white font-bold focus:outline-none focus:border-indigo-500"
            />
            <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">
              {currency} {payType === 'shift' ? '/ смена' : payType === 'hourly' ? '/ час' : '/ месяц'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
          {isEditing && employeeToEdit.id !== 'emp_default' && onDeleteEmployee && (
            <button
              onClick={() => {
                if (confirm(`Удалить сотрудника «${employeeToEdit.name}» и все его смены?`)) {
                  onDeleteEmployee(employeeToEdit.id);
                  onClose();
                }
              }}
              className="p-3 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 active:scale-95 transition-all"
              title="Удалить сотрудника"
            >
              <Trash2 size={18} />
            </button>
          )}

          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
          >
            Отмена
          </button>

          <button
            onClick={handleSave}
            className="flex-2 py-3 px-5 rounded-xl bg-gradient-to-r from-indigo-500 to-teal-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Check size={16} />
            <span>{isEditing ? 'Сохранить изменения' : 'Сохранить и создать график'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
