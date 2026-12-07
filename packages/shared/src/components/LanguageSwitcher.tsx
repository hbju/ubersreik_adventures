import React from 'react';
import { useTranslation } from 'react-i18next';

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('i18nextLng', lng);
  };

  return (
    <div className="wow-lang">
      <button
        onClick={() => changeLanguage('en')}
        className={`wow-btn-plain wow-lang__option${i18n.language?.startsWith('en') ? ' is-active' : ''}`}
      >
        EN
      </button>
      <button
        onClick={() => changeLanguage('fr')}
        className={`wow-btn-plain wow-lang__option${i18n.language?.startsWith('fr') ? ' is-active' : ''}`}
      >
        FR
      </button>
    </div>
  );
};
