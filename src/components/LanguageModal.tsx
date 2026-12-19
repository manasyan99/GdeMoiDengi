import React, { useState } from 'react';
import { X, Search, Check } from 'lucide-react';
import { SUPPORTED_LANGUAGES, LanguageInfo } from '../i18n/languages';

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: string;
  onSelectLang: (code: string) => void;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  onSelectLang,
}) => {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filtered = SUPPORTED_LANGUAGES.filter(
    l => l.name.toLowerCase().includes(search.toLowerCase()) || l.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-[#0e1626] border-t sm:border border-slate-700/80 rounded-t-3xl sm:rounded-3xl p-5 max-h-[85vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">Выбор языка / Language</h3>
            <p className="text-[11px] text-slate-400">Поддерживается 30 языков мира</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search */}
        <div className="my-3 relative">
          <Search size={15} className="absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={search}
            placeholder="Поиск языка / Search language..."
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Language Grid */}
        <div className="flex-1 overflow-y-auto smooth-scroll divide-y divide-slate-800/60 pr-1">
          {filtered.map((lang: LanguageInfo) => {
            const isSelected = currentLang === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => {
                  onSelectLang(lang.code);
                  onClose();
                }}
                className={`w-full py-2.5 px-3 flex items-center justify-between transition-all rounded-xl ${
                  isSelected ? 'bg-indigo-500/15 text-indigo-300 font-bold' : 'text-slate-300 hover:bg-slate-850'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl leading-none">{lang.flag}</span>
                  <div className="text-left">
                    <div className="text-xs font-semibold">{lang.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono uppercase">{lang.code}</div>
                  </div>
                </div>
                {isSelected && <Check size={16} className="text-indigo-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
