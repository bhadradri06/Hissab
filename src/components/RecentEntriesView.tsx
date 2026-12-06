import { useMemo } from 'react';
import { Image as ImageIcon, List } from 'lucide-react';
import type { Customer, LanguageCode, LedgerEntry } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatINR, formatShortMonthDate, sortEntriesNewestFirst } from '../utils/ledger';
import { getLocalizedCustomerName } from '../utils/transliterate';

interface RecentEntriesViewProps {
  customers: Customer[];
  entries: LedgerEntry[];
  language: LanguageCode;
  t: TranslationDict;
  onSelectCustomer: (customerId: string) => void;
  onEditEntry: (entry: LedgerEntry) => void;
  onDeleteEntry: (entry: LedgerEntry) => void;
  onPreviewImage: (dataUrl: string) => void;
}

export function RecentEntriesView({
  customers,
  entries,
  language,
  t,
  onSelectCustomer,
  onEditEntry,
  onDeleteEntry,
  onPreviewImage,
}: RecentEntriesViewProps) {
  const customerById = useMemo(
    () => new Map(customers.map((c) => [c.id, c])),
    [customers]
  );

  const sortedEntries = useMemo(() => sortEntriesNewestFirst(entries), [entries]);

  return (
    <section className="bg-white dark:bg-[#13201B] rounded-2xl border border-stone-200/90 dark:border-emerald-950 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-emerald-950">
        <h1 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          {t.navRecentEntries}
        </h1>
        <span className="text-xs font-num text-stone-500 dark:text-stone-400">
          {sortedEntries.length}
        </span>
      </div>

      {sortedEntries.length === 0 ? (
        <div className="py-10 text-center">
          <div className="mx-auto w-11 h-11 rounded-2xl bg-stone-100 dark:bg-emerald-950 text-stone-500 dark:text-emerald-400 flex items-center justify-center">
            <List className="w-5 h-5" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-stone-900 dark:text-stone-100">
            {t.noLedgerEntries}
          </h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{t.noLedgerEntriesHint}</p>
        </div>
      ) : (
        <div className="divide-y divide-stone-200/80 dark:divide-emerald-950">
          {sortedEntries.map((entry) => {
            const customer = customerById.get(entry.customerId);
            const customerName = customer?.name ?? 'Customer';
            const localizedName = getLocalizedCustomerName(customerName, language);
            const isCredit = entry.type === 'credit';

            return (
              <div
                key={entry.id}
                className="py-3.5 sm:py-4 flex items-start justify-between gap-3 sm:gap-4"
              >
                <div className="flex items-start gap-3 sm:gap-4 min-w-0 flex-1">
                  <div
                    className={`w-[88px] sm:w-[104px] shrink-0 rounded-lg px-2 py-1.5 text-center text-[10px] sm:text-[11px] font-bold uppercase tracking-wide leading-tight ${
                      isCredit
                        ? 'bg-[#FDF3F1] dark:bg-red-950/50 text-[#8F2316] dark:text-red-300'
                        : 'bg-[#EFF6FA] dark:bg-emerald-950/60 text-[#2C5A78] dark:text-emerald-300'
                    }`}
                  >
                    {isCredit ? t.youGaveCredit : t.youGotPayment}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectCustomer(entry.customerId)}
                        className="text-sm sm:text-base font-bold text-stone-950 dark:text-stone-100 underline underline-offset-2 hover:text-[#0E5C45] dark:hover:text-emerald-400 text-left break-words transition-colors"
                      >
                        {customerName}
                      </button>
                      {localizedName && (
                        <span
                          dir={language === 'ur' ? 'rtl' : 'ltr'}
                          className="text-xs font-medium text-emerald-700 dark:text-emerald-400"
                        >
                          ({localizedName})
                        </span>
                      )}
                    </div>

                    {entry.note && (
                      <div className="mt-0.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 break-words">
                        {entry.note}
                      </div>
                    )}

                    <div className="mt-0.5 text-xs text-stone-500 dark:text-stone-400 font-num">
                      {formatShortMonthDate(entry.date)}
                    </div>

                    {entry.screenshotDataUrl && (
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => onPreviewImage(entry.screenshotDataUrl!)}
                          className="inline-flex items-center gap-2 rounded-xl border border-stone-200 dark:border-emerald-800 bg-stone-50 dark:bg-[#0B1411] hover:bg-stone-100 dark:hover:bg-emerald-950 p-1 pr-2.5 transition-colors"
                        >
                          <img
                            src={entry.screenshotDataUrl}
                            alt="Payment receipt"
                            className="w-8 h-8 rounded-lg object-cover border border-stone-200 dark:border-emerald-800"
                          />
                          <span className="text-xs font-medium text-stone-700 dark:text-stone-300 inline-flex items-center gap-1">
                            <ImageIcon className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
                            {t.previewScreenshot}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-right flex flex-col items-end justify-between gap-2">
                  <div
                    className={`text-sm sm:text-base font-bold font-num whitespace-nowrap ${
                      isCredit
                        ? 'text-[#8F2316] dark:text-red-400'
                        : 'text-[#2C5A78] dark:text-emerald-400'
                    }`}
                  >
                    {isCredit ? '+' : '-'} {formatINR(entry.amount)}
                  </div>

                  <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
                    <button
                      type="button"
                      onClick={() => onEditEntry(entry)}
                      className="min-h-[36px] px-1 text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white transition-colors"
                    >
                      {t.edit}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry)}
                      className="min-h-[36px] px-1 text-stone-600 dark:text-stone-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      {t.delete}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
