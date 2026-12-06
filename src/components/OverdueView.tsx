import { useState } from 'react';
import { CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import type { CustomerSummary, LanguageCode } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { compareSummariesByOverdue, formatIndianDate, formatINR, getTodayISO } from '../utils/ledger';
import { getLocalizedCustomerName } from '../utils/transliterate';
import { buildCustomerReminderHref } from '../utils/whatsapp';

type OverdueDaysFilter = 0 | 7 | 15 | 30 | 60;

interface OverdueViewProps {
  summaries: CustomerSummary[];
  shopName: string;
  upiId: string;
  language: LanguageCode;
  t: TranslationDict;
  onSelectCustomer: (customerId: string) => void;
}

export function OverdueView({
  summaries,
  shopName,
  upiId,
  language,
  t,
  onSelectCustomer,
}: OverdueViewProps) {
  const [minDays, setMinDays] = useState<OverdueDaysFilter>(7);

  // Strict business rule: Never classify zero or negative balances as overdue
  const allDueCustomers = summaries
    .filter((s) => s.balance > 0)
    .sort(compareSummariesByOverdue);

  const matchesMinDays = (s: (typeof allDueCustomers)[number], daysThreshold: OverdueDaysFilter) => {
    if (daysThreshold === 0) return true;
    return s.daysSinceLastPayment !== null && s.daysSinceLastPayment >= daysThreshold;
  };

  const dueCustomers = allDueCustomers.filter((s) => matchesMinDays(s, minDays));

  const filters: Array<{ days: OverdueDaysFilter; label: string; count: number }> = [
    { days: 0, label: t.allDue, count: allDueCustomers.length },
    { days: 7, label: t.days7Plus, count: allDueCustomers.filter((s) => matchesMinDays(s, 7)).length },
    { days: 15, label: t.days15Plus, count: allDueCustomers.filter((s) => matchesMinDays(s, 15)).length },
    { days: 30, label: t.days30Plus, count: allDueCustomers.filter((s) => matchesMinDays(s, 30)).length },
    { days: 60, label: t.days60Plus, count: allDueCustomers.filter((s) => matchesMinDays(s, 60)).length },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">{t.overdueTitle}</h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5">{t.overdueSubtitle}</p>
        </div>
        <span className="text-xs sm:text-sm font-medium text-stone-500 dark:text-stone-400 font-num whitespace-nowrap">
          {t.todayLabel}: {formatIndianDate(getTodayISO())}
        </span>
      </div>

      {/* Days Filter Bar (wraps cleanly with zero horizontal overflow/clipping) */}
      <div
        role="tablist"
        aria-label={t.overdueTitle}
        className="flex flex-wrap items-stretch gap-1.5 p-1.5 bg-stone-200/80 dark:bg-[#13201B] border border-transparent dark:border-emerald-950 rounded-xl"
      >
        {filters.map((f) => {
          const active = minDays === f.days;
          return (
            <button
              key={f.days}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMinDays(f.days)}
              className={`flex-1 min-w-[calc(33.33%-4px)] sm:min-w-0 min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1 transition-colors ${
                active
                  ? 'bg-white dark:bg-emerald-800 text-stone-900 dark:text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              <span>{f.label}</span>
              <span
                className={`font-num text-[11px] ${
                  active
                    ? 'text-emerald-700 dark:text-emerald-200'
                    : 'text-stone-500 dark:text-stone-500'
                }`}
              >
                ({f.count})
              </span>
            </button>
          );
        })}
      </div>

      {dueCustomers.length === 0 ? (
        <div className="bg-white dark:bg-[#13201B] rounded-2xl border border-stone-200/90 dark:border-emerald-950 p-8 text-center">
          <div className="mx-auto w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="mt-3 text-base font-semibold text-stone-900 dark:text-stone-100">{t.noOverdueTitle}</h3>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{t.noOverdueHint}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {dueCustomers.map((s) => {
            const days = s.daysSinceLastPayment ?? 0;
            const isSevere = days >= 30;
            return (
              <div
                key={s.customer.id}
                className="bg-white dark:bg-[#13201B] rounded-2xl border border-stone-200/90 dark:border-emerald-950 p-4 flex flex-col justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onSelectCustomer(s.customer.id)}
                  className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-lg"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0 flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-base font-semibold text-stone-900 dark:text-stone-100 truncate">
                        {s.customer.name}
                      </span>
                      {(() => {
                        const localized = getLocalizedCustomerName(s.customer.name, language);
                        return localized ? (
                          <span
                            dir={language === 'ur' ? 'rtl' : 'ltr'}
                            className="text-xs font-medium text-emerald-700 dark:text-emerald-400 truncate"
                          >
                            ({localized})
                          </span>
                        ) : null;
                      })()}
                    </div>
                    <span className="text-lg font-bold font-num text-red-600 dark:text-red-400 shrink-0">
                      {formatINR(s.balance)}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                    <span className="font-num">+91 {s.customer.phone}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold font-num ${
                        isSevere ? 'text-red-600 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {days} {days === 1 ? t.daySingle : t.daysAgo}
                    </span>
                  </div>

                  <div className="mt-1.5 text-xs text-stone-500 dark:text-stone-400 font-num">
                    {s.lastPaymentDate
                      ? `${t.lastPaymentDate}: ${formatIndianDate(s.lastPaymentDate)}`
                      : `${t.noPaymentYet} · ${t.basedOnFirstCredit}: ${formatIndianDate(
                          s.earliestCreditDate
                        )}`}
                  </div>
                </button>

                <a
                  href={buildCustomerReminderHref(s.customer, s.balance, { shopName, upiId })}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.sendReminder} - ${s.customer.name}`}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.sendReminder}</span>
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
