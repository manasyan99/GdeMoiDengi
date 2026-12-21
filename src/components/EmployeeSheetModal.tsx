import React from 'react';
import { X, UserPlus, Check, Pencil, Trash2, Users } from 'lucide-react';
import { Employee } from '../types/shift';

interface EmployeeSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  activeEmployeeId: string;
  currency: string;
  onSelectEmployee: (id: string) => void;
  onOpenAddModal: () => void;
  onEditEmployee: (emp: Employee) => void;
  onDeleteEmployee: (id: string) => void;
}

export const EmployeeSheetModal: React.FC<EmployeeSheetModalProps> = ({
  isOpen,
  onClose,
  employees,
  activeEmployeeId,
  currency,
  onSelectEmployee,
  onOpenAddModal,
  onEditEmployee,
  onDeleteEmployee,
}) => {
  if (!isOpen) return null;

  const getScheduleLabel = (id: string) => {
    switch (id) {
      case '2_2': return '2/2';
      case '2_2_dn': return '2/2 д/н';
      case '3_3': return '3/3';
      case '5_2': return '5/2';
      case '1_3': return '1/3';
      case '1_2': return '1/2';
      case '4_2': return '4/2';
      default: return 'свой';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B1437]/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden shadow-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#2D6CF6] to-[#4B42E0] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <Users size={18} />
            </div>
            <div>
              <h3 className="text-base font-extrabold">Сотрудники ({employees.length})</h3>
              <p className="text-[11px] text-white/80">Выберите профиль или добавьте нового</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 space-y-2.5 overflow-y-auto smooth-scroll">
          {employees.map(emp => {
            const isActive = emp.id === activeEmployeeId;
            const rateLabel =
              emp.payType === 'hourly'
                ? `${emp.rate} ${currency}/ч`
                : emp.payType === 'monthly_salary'
                ? `${(emp.monthlySalary || emp.rate).toLocaleString('ru-RU')} ${currency}/мес`
                : `${emp.rate} ${currency}/см`;

            return (
              <div
                key={emp.id}
                onClick={() => {
                  if (navigator.vibrate) navigator.vibrate(12);
                  onSelectEmployee(emp.id);
                  onClose();
                }}
                className={`p-3 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition-all active:scale-[0.98] ${
                  isActive
                    ? 'bg-[#EEF2FF] border-[#4A56E8]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-xl shadow-sm shrink-0 text-white"
                    style={{ backgroundColor: emp.color || '#4A56E8' }}
                  >
                    {emp.avatarEmoji || '👤'}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#1E2436] flex items-center gap-1.5 truncate">
                      <span className="truncate">{emp.name}</span>
                      {isActive && (
                        <span className="w-4 h-4 rounded-full bg-[#4A56E8] text-white flex items-center justify-center shrink-0">
                          <Check size={10} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {emp.role} · <b className="text-[#3B4BE8]">{getScheduleLabel(emp.schedulePatternId)}</b> · {rateLabel}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onClose();
                      onEditEmployee(emp);
                    }}
                    className="w-8 h-8 rounded-full bg-white border border-[#E2E8F0] text-[#4A56E8] hover:bg-[#EEF2FF] flex items-center justify-center"
                    title="Редактировать"
                  >
                    <Pencil size={14} />
                  </button>

                  {employees.length > 1 && emp.id !== 'emp_default' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Удалить сотрудника «${emp.name}» и все его смены?`)) {
                          onDeleteEmployee(emp.id);
                        }
                      }}
                      className="w-8 h-8 rounded-full bg-white border border-[#FECACA] text-[#EF4444] hover:bg-[#FEF2F2] flex items-center justify-center"
                      title="Удалить"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAddModal();
            }}
            className="w-full mt-2 py-3.5 rounded-2xl btn-yellow text-xs uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <UserPlus size={16} />
            <span>Добавить сотрудника</span>
          </button>
        </div>
      </div>
    </div>
  );
};
