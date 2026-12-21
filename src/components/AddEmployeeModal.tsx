import React, { useState, useEffect } from 'react';
import { X, UserPlus, UserCheck, Calendar, Check, Trash2, RefreshCw } from 'lucide-react';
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
const COLOR_OPTIONS = ['#4A56E8', '#0D96F2', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6', '#EF4444', '#14B8A6'];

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
  const [color, setColor] = useState('#4A56E8');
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
      setColor(employeeToEdit.color || '#4A56E8');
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
      setColor('#4A56E8');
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
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B1437]/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden max-h-[92vh] overflow-y-auto smooth-scroll shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#2D6CF6] to-[#4B42E0] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              {isEditing ? <UserCheck size={18} /> : <UserPlus size={18} />}
            </div>
            <div>
              <h3 className="text-base font-extrabold">
                {isEditing ? 'Редактировать сотрудника' : 'Новый сотрудник'}
              </h3>
              <p className="text-[11px] text-white/80">График смен 2/2, 3/3, 5/2 и ставка</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="space-y-2.5">
            <div>
              <label className="text-xs font-bold text-[#334155] block mb-1">Имя / ФИО *</label>
              <input
                type="text"
                value={name}
                placeholder="Например: Иван Смирнов"
                onChange={(e) => setName(e.target.value)}
                className="w-full bank-input px-3.5 py-2.5 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#334155] block mb-1">Должность</label>
              <input
                type="text"
                value={role}
                placeholder="Бариста, Официант, Охранник..."
                onChange={(e) => setRole(e.target.value)}
                className="w-full bank-input px-3.5 py-2.5 text-sm font-semibold"
              />
            </div>
          </div>

          {/* Avatar & Color */}
          <div className="bg-[#F8FAFC] p-3 rounded-2xl border border-[#E2E8F0]">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2">
              {EMOJI_OPTIONS.map(em => (
                <button
                  type="button"
                  key={em}
                  onClick={() => setAvatarEmoji(em)}
                  className={`w-9 h-9 rounded-full text-lg shrink-0 flex items-center justify-center transition-all ${
                    avatarEmoji === em ? 'bg-[#4A56E8]/20 ring-2 ring-[#4A56E8]' : 'bg-white border border-[#E2E8F0]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              {COLOR_OPTIONS.map(c => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 rounded-full shrink-0 transition-all ${
                    color === c ? 'ring-2 ring-offset-2 ring-[#1E2436] scale-110' : 'opacity-75'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Schedule Pattern */}
          <div>
            <label className="text-xs font-extrabold text-[#3B4BE8] block mb-1.5">График смен</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: '2_2', label: '2/2', desc: '2 раб / 2 вых' },
                { id: '3_3', label: '3/3', desc: '3 раб / 3 вых' },
                { id: '5_2', label: '5/2', desc: 'Пн–Пт по 8ч' },
                { id: '1_3', label: '1/3', desc: 'Сутки / трое' },
                { id: '1_2', label: '1/2', desc: 'Сутки / двое' },
                { id: '4_2', label: '4/2', desc: '4 раб / 2 вых' },
              ].map(pat => {
                const isSelected = schedulePatternId === pat.id;
                return (
                  <button
                    type="button"
                    key={pat.id}
                    onClick={() => {
                      setSchedulePatternId(pat.id);
                      if (isEditing) setRegenerateSchedule(true);
                    }}
                    className={`p-2.5 rounded-2xl border-2 text-left transition-all ${
                      isSelected ? 'bg-[#EEF2FF] border-[#4A56E8]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-[#1E2436] flex items-center justify-between">
                      <span>{pat.label}</span>
                      {isSelected && <Check size={13} className="text-[#4A56E8]" strokeWidth={3} />}
                    </div>
                    <div className="text-[10px] text-[#64748B]">{pat.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start Date */}
          <div className="bg-[#F8FAFC] p-3 rounded-2xl border border-[#E2E8F0] flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#334155] flex items-center gap-1.5">
              <Calendar size={14} className="text-[#4A56E8]" />
              Начало цикла
            </span>
            <input
              type="date"
              value={scheduleStartDate}
              onChange={(e) => {
                setScheduleStartDate(e.target.value);
                if (isEditing) setRegenerateSchedule(true);
              }}
              className="bank-input px-2.5 py-1.5 text-xs font-bold"
            />
          </div>

          {isEditing && (
            <label className="bg-[#EEF2FF] border border-[#4A56E8]/30 p-3 rounded-2xl flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <RefreshCw size={15} className="text-[#4A56E8]" />
                <span className="text-xs font-bold text-[#1E2436]">Перезаполнить график (3 мес.)</span>
              </div>
              <input
                type="checkbox"
                checked={regenerateSchedule}
                onChange={(e) => setRegenerateSchedule(e.target.checked)}
                className="w-5 h-5 accent-[#4A56E8]"
              />
            </label>
          )}

          {/* Pay Scheme */}
          <div className="bg-[#F8FAFC] p-3 rounded-2xl border border-[#E2E8F0]">
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              {[
                { id: 'shift' as PayType, label: 'За смену' },
                { id: 'hourly' as PayType, label: 'За час' },
                { id: 'monthly_salary' as PayType, label: 'Оклад' },
              ].map(pt => (
                <button
                  type="button"
                  key={pt.id}
                  onClick={() => setPayType(pt.id)}
                  className={`py-1.5 rounded-xl border-2 text-xs font-bold ${
                    payType === pt.id ? 'bg-[#4A56E8] border-[#4A56E8] text-white' : 'bg-white border-[#E2E8F0] text-[#475569]'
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
                className="w-full bank-input px-3 py-2 text-base font-extrabold tabular-nums"
              />
              <span className="absolute right-3 top-2.5 text-xs font-bold text-[#64748B]">
                {currency} {payType === 'shift' ? '/ см' : payType === 'hourly' ? '/ ч' : '/ мес'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            {isEditing && employeeToEdit.id !== 'emp_default' && onDeleteEmployee && (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Удалить сотрудника «${employeeToEdit.name}» и все его смены?`)) {
                    onDeleteEmployee(employeeToEdit.id);
                    onClose();
                  }
                }}
                className="p-3 rounded-full bg-[#FEF2F2] text-[#EF4444] border border-[#FECACA]"
              >
                <Trash2 size={18} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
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
              <span>{isEditing ? 'Сохранить' : 'Создать'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
