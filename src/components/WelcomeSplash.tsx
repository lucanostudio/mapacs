import { useEffect, useState } from 'react';
import type { Language } from '../types/mission';
import { LANGUAGES, UI_TEXT } from '../i18n/translations';

interface WelcomeSplashProps {
  language: Language;
  onFinish: () => void;
}

export function WelcomeSplash({ language, onFinish }: WelcomeSplashProps) {
  const [progress, setProgress] = useState(12);
  const [fadingOut, setFadingOut] = useState(false);

  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  const t = UI_TEXT[language];

  useEffect(() => {
    const t1 = setTimeout(() => setProgress(55), 180);
    const t2 = setTimeout(() => setProgress(88), 650);
    const t3 = setTimeout(() => setProgress(100), 1100);
    const t4 = setTimeout(() => setFadingOut(true), 1350);
    const t5 = setTimeout(() => onFinish(), 1750);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [onFinish]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#013375] via-[#013375] to-[#038FA3] p-6 transition-opacity duration-400 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle decorative arcs */}
      <div className="pointer-events-none absolute -top-28 -right-28 h-96 w-96 rounded-full border-[40px] border-white/5" />
      <div className="pointer-events-none absolute -bottom-28 -left-28 h-96 w-96 rounded-full border-[36px] border-white/5" />

      <div className="relative w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl ring-1 ring-black/10 sm:p-10">
        {/* Official Congregation Logo on clean white background (Manual de Identidade Visual) */}
        <div className="mx-auto mb-6 flex justify-center px-4 py-2">
          <img
            src={currentLang.logoPath}
            alt={t.siteTitle}
            className="h-20 w-auto object-contain sm:h-24"
          />
        </div>

        <h2 className="text-lg font-extrabold leading-snug text-[#013375] sm:text-xl">
          {t.welcomeScreen.greeting}
        </h2>
        <p className="mt-2 text-xs font-medium leading-relaxed text-[#4664A9] sm:text-sm">
          {t.welcomeScreen.subtitle}
        </p>

        {/* Progress Bar */}
        <div className="mt-7 space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF5FE]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#013375] to-[#038FA3] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] font-semibold tracking-wider text-[#013375]/70 uppercase">
            {t.welcomeScreen.loading}
          </p>
        </div>
      </div>
    </div>
  );
}
