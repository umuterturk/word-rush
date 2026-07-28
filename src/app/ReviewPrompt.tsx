import { useI18n } from '../i18n';
import { openRateApp } from './rateApp';

interface Props {
  onDismiss: () => void;
}

export function ReviewPrompt({ onDismiss }: Props) {
  const { t } = useI18n();

  const handleRate = () => {
    openRateApp();
    onDismiss();
  };

  return (
    <div className="settings-overlay" onClick={onDismiss}>
      <div
        className="review-prompt"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-labelledby="review-prompt-title"
      >
        <div className="review-prompt__star" aria-hidden="true">⭐</div>
        <h2 id="review-prompt-title" className="review-prompt__title">
          {t.reviewPromptTitle}
        </h2>
        <p className="review-prompt__message">{t.reviewPromptMessage}</p>
        <div className="review-prompt__actions">
          <button
            type="button"
            className="review-prompt__btn review-prompt__btn--primary"
            onClick={handleRate}
          >
            {t.reviewPromptRate}
          </button>
          <button
            type="button"
            className="review-prompt__btn review-prompt__btn--secondary"
            onClick={onDismiss}
          >
            {t.reviewPromptLater}
          </button>
        </div>
      </div>
    </div>
  );
}
