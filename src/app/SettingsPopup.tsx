import { useI18n, ENGLISH_ENABLED } from '../i18n';
import { openRateApp } from './rateApp';

interface Props {
  onClose: () => void;
  onReplayTutorial?: () => void;
}

export function SettingsPopup({ onClose, onReplayTutorial }: Props) {
  const { t, language, setLanguage } = useI18n();

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div
        className="settings-popup"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-labelledby="settings-popup-title"
      >
        <h2 id="settings-popup-title" className="settings-popup__title">
          {t.settingsTitle}
        </h2>

        <div className="settings-popup__section">
          <button
            type="button"
            className="settings-row settings-row--primary"
            onClick={() => { openRateApp(); onClose(); }}
          >
            <span className="settings-row__icon" aria-hidden="true">⭐</span>
            <span className="settings-row__label">{t.settingsRate}</span>
            <span className="settings-row__arrow" aria-hidden="true">›</span>
          </button>

          {onReplayTutorial && (
            <button
              type="button"
              className="settings-row"
              onClick={() => { onReplayTutorial(); onClose(); }}
            >
              <span className="settings-row__icon" aria-hidden="true">🎓</span>
              <span className="settings-row__label">{t.settingsTutorial}</span>
              <span className="settings-row__arrow" aria-hidden="true">›</span>
            </button>
          )}

          <a
            className="settings-row"
            href={`mailto:yumogamesco@gmail.com?subject=${encodeURIComponent(`${t.pwaName} Feedback`)}`}
            onClick={onClose}
          >
            <span className="settings-row__icon" aria-hidden="true">✉️</span>
            <span className="settings-row__label">{t.settingsFeedback}</span>
            <span className="settings-row__arrow" aria-hidden="true">›</span>
          </a>
        </div>

        {ENGLISH_ENABLED && (
          <div className="settings-popup__section">
            <div className="settings-row settings-row--lang">
              <span className="settings-row__label settings-row__label--dim">{t.settingsLanguage}</span>
              <div className="settings-lang-toggle">
                <button
                  type="button"
                  className={`settings-lang-btn ${language === 'tr' ? 'settings-lang-btn--active' : ''}`}
                  onClick={() => setLanguage('tr')}
                  aria-pressed={language === 'tr'}
                >
                  TR
                </button>
                <button
                  type="button"
                  className={`settings-lang-btn ${language === 'en' ? 'settings-lang-btn--active' : ''}`}
                  onClick={() => setLanguage('en')}
                  aria-pressed={language === 'en'}
                >
                  EN
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          className="settings-popup__close"
          onClick={onClose}
          aria-label={t.settingsClose}
        >
          {t.settingsClose}
        </button>
      </div>
    </div>
  );
}
