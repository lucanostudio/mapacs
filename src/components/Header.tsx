import { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import type { Language } from '../types/mission';
import { LANGUAGES, UI_TEXT } from '../i18n/translations';

interface HeaderProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
}

export function Header({ language, onChangeLanguage }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  const t = UI_TEXT[language];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#013375]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <div aria-hidden="true" />

        {/* Centered Brand Logo (respecting clear space from Manual de Identidade Visual) */}
        <a
          href={`/${language}`}
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center justify-center focus:outline-none"
          aria-label={t.siteTitle}
        >
          <img
            src={currentLang.logoPath}
            alt={t.siteTitle}
            className="h-10 w-auto object-contain sm:h-12"
          />
        </a>

        {/* Language Switcher Button */}
        <div className="relative justify-self-end" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-haspopup="listbox"
            className="inline-flex items-center gap-2 rounded-full border border-[#013375]/20 bg-[#EEF5FE] px-3.5 py-2 text-xs font-semibold text-[#013375] shadow-xs transition hover:border-[#013375] hover:bg-[#013375] hover:text-white focus:ring-2 focus:ring-[#013375]/40 focus:outline-none sm:px-4 sm:text-sm"
          >
            <Globe className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{currentLang.label}</span>
            <span className="sm:hidden">{currentLang.shortLabel}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            />
          </button>

          {open && (
            <div
              role="listbox"
              aria-label={t.languageLabel}
              className="absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-[#013375]/15 bg-white p-1.5 shadow-xl ring-1 ring-black/5"
            >
              <div className="px-3 py-1.5 text-[11px] font-bold tracking-wider text-[#4664A9] uppercase">
                {t.languageLabel}
              </div>
              {LANGUAGES.map((lang) => {
                const isSelected = lang.code === language;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChangeLanguage(lang.code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                      isSelected
                        ? 'bg-[#013375] font-semibold text-white'
                        : 'font-medium text-[#231F20] hover:bg-[#EEF5FE] hover:text-[#013375]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-base leading-none">{lang.flag}</span>
                      <span>{lang.label}</span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
