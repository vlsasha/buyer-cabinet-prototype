import { Clock3, Info, Layers, Truck } from 'lucide-react';
import type { OrderSummary } from '../domain/types';
import { formatRub, pluralizeRu, shortenEta } from '../domain/money';

interface SummaryStripProps {
  summary: OrderSummary;
}

export function SummaryStrip({ summary }: SummaryStripProps) {
  const matchedWord = pluralizeRu(summary.matchedCount, 'позиция', 'позиции', 'позиций');
  const pendingWord = pluralizeRu(summary.pendingCount, 'позиция', 'позиции', 'позиций');

  return (
    <section
      aria-label="Сводка по заявке"
      className="grid gap-4 md:grid-cols-12"
    >
      {/* Primary financial metric */}
      <div className="card-surface flex flex-col justify-between gap-3 rounded-2xl p-5 md:col-span-5">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-[0.04em] text-slate-500">
              {summary.hasUnpricedItems
                ? 'Итог по оценённым позициям'
                : 'Итоговая сумма заявки'}
            </p>
            {summary.hasUnpricedItems && summary.matchedCount > 0 ? (
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 border border-amber-200/80">
                Предварительно
              </span>
            ) : null}
          </div>

          {summary.matchedCount > 0 ? (
            <p className="tabular-nums text-2xl font-semibold tracking-[-0.02em] text-slate-900 sm:text-3xl">
              {formatRub(summary.totalKopecks)}
            </p>
          ) : (
            <p className="text-2xl font-semibold tracking-[-0.02em] text-slate-500 sm:text-3xl">
              В расчёте
            </p>
          )}

          <p className="text-xs text-slate-500">
            {summary.matchedCount > 0
              ? `Рассчитано по ${summary.matchedCount} из ${summary.totalCount} позиций (${summary.matchedUnits} шт.) · без НДС (учебная сумма)`
              : 'Цены появятся по мере подбора товаров у поставщиков'}
          </p>
        </div>

        {summary.hasUnpricedItems ? (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2.5 text-xs leading-relaxed text-amber-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              {summary.matchedCount > 0
                ? `Сумма может увеличиться: ${summary.pendingCount} ${pendingWord} (${summary.pendingUnits} шт.) ещё ожидает подбора и не включена в итог.`
                : `Все ${summary.totalCount} позиций (${summary.totalUnits} шт.) находятся в подборе. Отсутствие цены не означает бесплатный товар.`}
            </span>
          </div>
        ) : (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3 py-2.5 text-xs leading-relaxed text-emerald-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>Все {summary.totalCount} позиций оценены, сумма по составу зафиксирована.</span>
          </div>
        )}
      </div>

      {/* Matching progress */}
      <div className="card-surface flex flex-col justify-between gap-3 rounded-2xl p-5 md:col-span-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="uppercase tracking-[0.04em]">Подбор позиций</span>
            <Layers className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-2xl font-semibold tracking-[-0.02em] text-slate-900">
              {summary.matchedCount} из {summary.totalCount}
            </span>
            <span className="tabular-nums text-xs font-medium text-slate-500">
              {summary.progressPercent}%
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={summary.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Подобрано ${summary.matchedCount} из ${summary.totalCount} позиций`}
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                summary.pendingCount === 0 ? 'bg-emerald-600' : 'bg-blue-700'
              }`}
              style={{ width: `${summary.progressPercent}%` }}
            />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs">
          <div>
            <dt className="text-slate-500">Подобрано</dt>
            <dd className="mt-0.5 tabular-nums font-medium text-slate-800">
              {summary.matchedCount} {matchedWord} ({summary.matchedUnits} шт.)
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">В подборе</dt>
            <dd
              className={`mt-0.5 tabular-nums font-medium ${
                summary.pendingCount > 0 ? 'text-amber-800' : 'text-slate-500'
              }`}
            >
              {summary.pendingCount} {pendingWord} ({summary.pendingUnits} шт.)
            </dd>
          </div>
        </dl>
      </div>

      {/* Shipping timeline breakdown */}
      <div className="card-surface flex flex-col justify-between gap-3 rounded-2xl p-5 md:col-span-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="uppercase tracking-[0.04em]">Сроки отгрузки</span>
            <Truck className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>

          {summary.shippingGroups.length > 0 ? (
            <ul className="space-y-1.5">
              {summary.shippingGroups.map((group) => (
                <li
                  key={group.eta}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-medium text-slate-800">{shortenEta(group.eta)}</span>
                  <span className="tabular-nums text-slate-600">
                    {group.itemCount}{' '}
                    {pluralizeRu(group.itemCount, 'позиция', 'позиции', 'позиций')} ·{' '}
                    {group.totalUnits} шт.
                  </span>
                </li>
              ))}
              {summary.pendingCount > 0 ? (
                <li className="flex items-center justify-between gap-2 rounded-lg bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock3 className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                    Уточняется после подбора
                  </span>
                  <span className="tabular-nums">
                    {summary.pendingCount} {pendingWord} · {summary.pendingUnits} шт.
                  </span>
                </li>
              ) : null}
            </ul>
          ) : (
            <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
              Сроки отгрузки появятся после подтверждения наличия у поставщиков.
            </div>
          )}
        </div>

        <p className="border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          Срок отгрузки отсчитывается со следующего рабочего дня после поступления оплаты.
        </p>
      </div>
    </section>
  );
}
