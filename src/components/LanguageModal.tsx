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
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B1437]/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden max-h-[85vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#2D6CF6] to-[#4B42E0] px-5 py-4 text-white flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold">Выбор языка</h3>
            <p className="text-[11px] text-white/80">30 языков мира</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 flex flex-col min-h-0 flex-1">
          <div className="relative mb-3">
            <Search size={15} className="absolute left-3 top-2.5 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              placeholder="Поиск языка..."
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bank-input pl-9 pr-3 py-2 text-xs font-semibold"
            />
          </div>

          <div className="flex-1 overflow-y-auto smooth-scroll divide-y divide-[#F1F5F9]">
            {filtered.map((lang: LanguageInfo) => {
              const isSelected = currentLang === lang.code;
              return (
                <button
                  type="button"
                  key={lang.code}
                  onClick={() => {
                    onSelectLang(lang.code);
                    onClose();
                  }}
                  className={`w-full py-2.5 px-3 flex items-center justify-between rounded-xl ${
                    isSelected ? 'bg-[#EEF2FF] text-[#3B4BE8] font-bold' : 'text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl leading-none">{lang.flag}</span>
                    <div className="text-left">
                      <div className="text-xs font-bold">{lang.name}</div>
                      <div className="text-[10px] text-[#94A3B8] uppercase">{lang.code}</div>
                    </div>
                  </div>
                  {isSelected && <Check size={16} className="text-[#4A56E8]" strokeWidth={3} />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
