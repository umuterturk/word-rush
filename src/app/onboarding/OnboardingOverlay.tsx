import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n';
import type { OnboardingStep } from './onboardingSteps';
import type { Translations } from '../../i18n/translations';

interface TooltipPos {
  top: number;
  left: number;
  arrowSide: 'top' | 'bottom' | 'none';
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const TOOLTIP_MARGIN = 12;
const SPOTLIGHT_PADDING = 8;

function getTooltipPos(
  target: Element | null,
  tooltipHeight: number,
  containerRect: DOMRect,
): {
  tooltip: TooltipPos;
  spotlight: SpotlightRect | null;
} {
  if (!target) {
    return {
      tooltip: { top: 0, left: 0, arrowSide: 'none' },
      spotlight: null,
    };
  }

  const rect = target.getBoundingClientRect();
  const cw = containerRect.width;
  const ch = containerRect.height;

  const relTop = rect.top - containerRect.top;
  const relLeft = rect.left - containerRect.left;
  const relBottom = rect.bottom - containerRect.top;

  const spotlight: SpotlightRect = {
    top: relTop - SPOTLIGHT_PADDING,
    left: relLeft - SPOTLIGHT_PADDING,
    width: rect.width + SPOTLIGHT_PADDING * 2,
    height: rect.height + SPOTLIGHT_PADDING * 2,
  };

  const tooltipWidth = Math.min(cw - 32, 320);
  const centreX = relLeft + rect.width / 2;
  const left = Math.max(16, Math.min(centreX - tooltipWidth / 2, cw - tooltipWidth - 16));

  // Prefer placing the tooltip below the target, fall back to above
  const spaceBelow = ch - relBottom - TOOLTIP_MARGIN;
  const spaceAbove = relTop - TOOLTIP_MARGIN;

  let top: number;
  let arrowSide: 'top' | 'bottom';

  if (spaceBelow >= tooltipHeight || spaceBelow >= spaceAbove) {
    top = relBottom + TOOLTIP_MARGIN;
    arrowSide = 'top';
  } else {
    top = relTop - TOOLTIP_MARGIN - tooltipHeight;
    arrowSide = 'bottom';
  }

  return {
    tooltip: { top, left, arrowSide },
    spotlight,
  };
}

interface Props {
  step: OnboardingStep;
  stepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onSkip: () => void;
  isLast: boolean;
}

export function OnboardingOverlay({ step, stepIndex, totalSteps, onNext, onSkip, isLast }: Props) {
  const { t } = useI18n();
  const overlayRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ tooltip: TooltipPos; spotlight: SpotlightRect | null }>({
    tooltip: { top: 0, left: 0, arrowSide: 'none' },
    spotlight: null,
  });
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const title = t[step.titleKey as keyof Translations] as string;
  const body = t[step.bodyKey as keyof Translations] as string;

  const recalculate = useCallback(() => {
    const container = overlayRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    setContainerSize({ width: containerRect.width, height: containerRect.height });

    const target = step.targetSelector
      ? document.querySelector(step.targetSelector)
      : null;
    const tooltipHeight = tooltipRef.current?.offsetHeight ?? 120;
    setPos(getTooltipPos(target, tooltipHeight, containerRect));
  }, [step]);

  useLayoutEffect(() => {
    recalculate();
  }, [recalculate]);

  // Recalculate when the app frame moves or resizes (desktop column, fullscreen, etc.)
  useEffect(() => {
    window.addEventListener('resize', recalculate, { passive: true });
    window.addEventListener('scroll', recalculate, { passive: true, capture: true });
    window.visualViewport?.addEventListener('resize', recalculate, { passive: true });
    window.visualViewport?.addEventListener('scroll', recalculate, { passive: true });

    const container = overlayRef.current;
    const observer = container
      ? new ResizeObserver(recalculate)
      : null;
    if (container) observer?.observe(container);

    return () => {
      window.removeEventListener('resize', recalculate);
      window.removeEventListener('scroll', recalculate, true);
      window.visualViewport?.removeEventListener('resize', recalculate);
      window.visualViewport?.removeEventListener('scroll', recalculate);
      observer?.disconnect();
    };
  }, [recalculate]);

  const noTarget = !step.targetSelector || !pos.spotlight;
  const cw = containerSize.width;
  const ch = containerSize.height;

  return (
    <div ref={overlayRef} className="onboarding-overlay" role="dialog" aria-label={t.onboardingAriaLabel}>
      {/* Dim + spotlight mask */}
      {pos.spotlight && cw > 0 && ch > 0 ? (
        <svg
          className="onboarding-mask"
          width={cw}
          height={ch}
          viewBox={`0 0 ${cw} ${ch}`}
          aria-hidden="true"
        >
          <defs>
            <mask id="onboarding-spotlight">
              <rect width={cw} height={ch} fill="white" />
              <rect
                x={pos.spotlight.left}
                y={pos.spotlight.top}
                width={pos.spotlight.width}
                height={pos.spotlight.height}
                rx={12}
                fill="black"
              />
            </mask>
          </defs>
          <rect
            width={cw}
            height={ch}
            fill="rgba(11,11,24,0.78)"
            mask="url(#onboarding-spotlight)"
          />
        </svg>
      ) : (
        <div className="onboarding-dim" aria-hidden="true" />
      )}

      {/* Tooltip card */}
      <div
        ref={tooltipRef}
        className={`onboarding-tooltip${noTarget ? ' onboarding-tooltip--centered' : ''}`}
        style={
          noTarget
            ? undefined
            : { top: pos.tooltip.top, left: pos.tooltip.left }
        }
      >
        {pos.tooltip.arrowSide === 'top' && !noTarget && (
          <div className="onboarding-tooltip__arrow onboarding-tooltip__arrow--top" aria-hidden="true" />
        )}

        <div className="onboarding-tooltip__progress" aria-label={`${stepIndex + 1} / ${totalSteps}`}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span
              key={i}
              className={`onboarding-tooltip__dot${i === stepIndex ? ' onboarding-tooltip__dot--active' : ''}`}
            />
          ))}
        </div>

        <h3 className="onboarding-tooltip__title">{title}</h3>
        <p className="onboarding-tooltip__body">{body}</p>

        <div className="onboarding-tooltip__actions">
          <button
            type="button"
            className="onboarding-btn onboarding-btn--skip"
            onClick={onSkip}
          >
            {t.onboardingSkip}
          </button>
          <button
            type="button"
            className="onboarding-btn onboarding-btn--next"
            onClick={onNext}
          >
            {isLast ? t.onboardingDone : t.onboardingNext}
          </button>
        </div>

        {pos.tooltip.arrowSide === 'bottom' && !noTarget && (
          <div className="onboarding-tooltip__arrow onboarding-tooltip__arrow--bottom" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
