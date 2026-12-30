import { useState, useEffect } from 'react';

export function useLang() {
  const [lang, setLang] = useState(() =>
    localStorage.getItem('gi_lang') === 'es' ? 'es' : 'en'
  );

  useEffect(() => {
    const sync = () => {
      setLang(localStorage.getItem('gi_lang') === 'es' ? 'es' : 'en');
    };
    window.addEventListener('gi-lang-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('gi-lang-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return lang;
}