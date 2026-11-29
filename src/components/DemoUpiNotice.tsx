import { DEMO_UPI_ID } from '../db/storage';
import type { TranslationDict } from '../i18n/translations';

interface DemoUpiNoticeProps {
  upiId: string;
  t: TranslationDict;
  onSetShopUpiId: () => void;
}

export function DemoUpiNotice({ upiId, t, onSetShopUpiId }: DemoUpiNoticeProps) {
  const cleanUpi = upiId.trim();
  const isDemo = cleanUpi.toLowerCase() === DEMO_UPI_ID;
  const isMissing = !cleanUpi;

  if (!isDemo && !isMissing) {
    return null;
  }

  const parts = isDemo ? t.demoUpiNoticeTemplate.split('{upiId}') : null;

  return (
    <div
      role="note"
      className="rounded-2xl border border-stone-200/90 dark:border-emerald-950 border-l-4 border-l-[#C77A1C] dark:border-l-[#F2B544] bg-white dark:bg-[#13201B] px-4 py-3.5 text-xs sm:text-sm text-stone-800 dark:text-stone-200 leading-relaxed"
    >
      {parts && parts.length === 2 ? (
        <>
          {parts[0]}
          <span className="font-num font-medium text-stone-900 dark:text-stone-100">
            {cleanUpi}
          </span>
          {parts[1]}
        </>
      ) : (
        <span>{t.missingUpiNotice}</span>
      )}{' '}
      <button
        type="button"
        onClick={onSetShopUpiId}
        className="font-semibold underline underline-offset-2 text-stone-950 dark:text-amber-300 hover:text-[#0E5C45] dark:hover:text-amber-200 transition-colors cursor-pointer"
      >
        {t.setShopUpiCta}
      </button>
    </div>
  );
}
