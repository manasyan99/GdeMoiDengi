import React from 'react';
import { UserPlus, Users, Check, Trash2, Pencil } from 'lucide-react';
import { Employee } from '../types/shift';

interface EmployeeSelectorProps {
  employees: Employee[];
  activeEmployeeId: string;
  onSelectEmployee: (id: string) => void;
  onOpenAddModal: () => void;
  onEditEmployee: (employee: Employee) => void;
  onDeleteEmployee?: (id: string) => void;
}

export const EmployeeSelector: React.FC<EmployeeSelectorProps> = ({
  employees,
  activeEmployeeId,
  onSelectEmployee,
  onOpenAddModal,
  onEditEmployee,
  onDeleteEmployee,
}) => {
  const activeEmployee = employees.find(e => e.id === activeEmployeeId) || employees[0];

  return (
    <div className="mb-3.5">
      <div className="flex items-center justify-between mb-1.5 px-0.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Users size={12} className="text-indigo-400" />
          Сотрудники ({employees.length})
        </span>

        <div className="flex items-center gap-1.5">
          {activeEmployee && (
            <button
              onClick={() => onEditEmployee(activeEmployee)}
              className="flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 px-2 py-0.5 rounded-lg border border-slate-700 transition-all active:scale-95"
              title="Редактировать активного сотрудника"
            >
              <Pencil size={11} className="text-indigo-400" />
              <span>Редактировать</span>
            </button>
          )}

          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-2 py-0.5 rounded-lg border border-indigo-500/30 transition-all active:scale-95"
          >
            <UserPlus size={11} />
            <span>+ Добавить</span>
          </button>
        </div>
      </div>

      {/* Horizontal pill list of employees */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 smooth-scroll">
        {employees.map(emp => {
          const isActive = emp.id === activeEmployeeId;
          const scheduleLabel = emp.schedulePatternId === '2_2' ? '2/2' : emp.schedulePatternId === '3_3' ? '3/3' : emp.schedulePatternId === '5_2' ? '5/2' : emp.schedulePatternId === '1_3' ? '1/3' : emp.schedulePatternId === '1_2' ? '1/2' : 'свой';

          return (
            <div
              key={emp.id}
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(12);
                onSelectEmployee(emp.id);
              }}
              className={`flex items-center gap-2 py-1.5 px-3 rounded-2xl border transition-all cursor-pointer shrink-0 active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-950/80 to-slate-900 border-indigo-500/60 ring-1 ring-indigo-400 text-white shadow-md shadow-indigo-950/40'
                  : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <div
                className="w-7 h-7 rounded-xl flex items-center justify-center text-sm shadow-inner shrink-0"
                style={{ backgroundColor: `${emp.color}25`, border: `1px solid ${emp.color}60` }}
              >
                {emp.avatarEmoji || '👤'}
              </div>

              <div className="text-left">
                <div className="text-xs font-bold leading-tight flex items-center gap-1">
                  <span>{emp.name}</span>
                  {isActive && <Check size={11} className="text-indigo-400" />}
                </div>
                <div className="text-[10px] text-slate-400 leading-none mt-0.5 flex items-center gap-1">
                  <span className="text-indigo-300 font-semibold">{scheduleLabel}</span>
                  <span>· {emp.role}</span>
                </div>
              </div>

              {/* Quick edit pencil button inside the employee pill */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEditEmployee(emp);
                }}
                className="ml-1 p-1 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15 transition-all"
                title={`Редактировать ${emp.name}`}
              >
                <Pencil size={12} />
              </button>

              {/* Optional delete button if more than 1 employee and not default */}
              {employees.length > 1 && emp.id !== 'emp_default' && onDeleteEmployee && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Удалить сотрудника «${emp.name}» и его смены?`)) {
                      onDeleteEmployee(emp.id);
                    }
                  }}
                  className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                  title="Удалить"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
