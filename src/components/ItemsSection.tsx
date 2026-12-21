import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  ChevronRight,
  Clock3,
  CornerDownRight,
  Download,
  Search,
  X,
} from 'lucide-react';
import type { OrderItem, OrderSummary } from '../domain/types';
import { buildItemsCsv, formatRub, pluralizeRu, shortenEta } from '../domain/money';

type StatusFilter = 'all' | 'matched' | 'pending';
type EtaFilter = 'all' | 'fast' | 'standard';
type SortMode = 'id_asc' | 'total_desc' | 'total_asc' | 'pending_first';

interface ItemsSectionProps {
  orderNumber: string;
  items: OrderItem[];
  summary: OrderSummary;
  onSelectItem: (item: OrderItem) => void;
}

export function ItemsSection({
  orderNumber,
  items,
  summary,
  onSelectItem,
}: ItemsSectionProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [etaFilter, setEtaFilter] = useState<EtaFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('id_asc');

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }

      if (etaFilter === 'fast') {
        if (!item.shippingEta || !item.shippingEta.includes('2-3')) return false;
      } else if (etaFilter === 'standard') {
        if (!item.shippingEta || !item.shippingEta.includes('5-7')) return false;
      }

      if (normalized) {
        const haystack = [
          String(item.id),
          item.clientName,
          item.supplierName ?? '',
          item.supplierSku ?? '',
          item.shippingEta ?? '',
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalized);
      }

      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortMode === 'id_asc') return a.id - b.id;
      if (sortMode === 'pending_first') {
        if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
        return a.id - b.id;
      }
      const totalA = a.lineTotalKopecks ?? -1;
      const totalB = b.lineTotalKopecks ?? -1;
      if (sortMode === 'total_desc') return totalB - totalA;
      // total_asc: keep unpriced items at the bottom
      if (a.lineTotalKopecks === null && b.lineTotalKopecks === null) return a.id - b.id;
      if (a.lineTotalKopecks === null) return 1;
      if (b.lineTotalKopecks === null) return -1;
      return totalA - totalB;
    });

    return sorted;
  }, [items, query, statusFilter, etaFilter, sortMode]);

  const handleExportCsv = () => {
    const csv = buildItemsCsv(items);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `order-${orderNumber}-positions.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters =
    query.trim().length > 0 || statusFilter !== 'all' || etaFilter !== 'all';

  return (
    <section
      aria-label="Товарные позиции заявки"
      className="card-surface overflow-hidden rounded-2xl"
    >
      {/* Header & Controls */}
      <div className="border-b border-slate-200/80 p-5 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.01em] text-slate-900 sm:text-lg">
                Товарные позиции
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Для каждой строки показана позиция из вашей заявки и подобранный товар поставщика. Нажмите на строку для деталей.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-press inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Выгрузить CSV
            </button>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Status filter tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-xl border border-slate-200/90 bg-slate-100/70 p-1"
                role="group"
                aria-label="Фильтр по статусу подбора"
              >
                {(
                  [
                    { id: 'all', label: `Все (${summary.totalCount})` },
                    { id: 'matched', label: `Подобрано (${summary.matchedCount})` },
                    { id: 'pending', label: `В подборе (${summary.pendingCount})` },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`btn-press min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {summary.shippingGroups.length > 1 ? (
                <div className="inline-flex items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'Любой срок' },
                      { id: 'fast', label: '2-3 раб. дня' },
                      { id: 'standard', label: '5-7 раб. дней' },
                    ] as const
                  ).map((chip) => {
                    const active = etaFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setEtaFilter(chip.id)}
                        className={`btn-press min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          active
                            ? 'border-blue-200 bg-blue-50 text-blue-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Search & sort */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1 sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Поиск товара или артикула"
                  aria-label="Поиск по позициям заявки"
                  className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Очистить поиск"
                    className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="relative flex items-center">
                <ArrowUpDown
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  aria-label="Сортировка позиций"
                  className="min-h-[40px] w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-8 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:w-auto"
                >
                  <option value="id_asc">По порядку в заявке</option>
                  <option value="pending_first">Сначала в подборе</option>
                  <option value="total_desc">По сумме: убывание</option>
                  <option value="total_asc">По сумме: возрастание</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Empty search result */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-800">
            По выбранным условиям позиции не найдены
          </p>
          <p className="text-xs text-slate-500">
            Попробуйте изменить поисковый запрос или сбросить фильтры.
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
                setEtaFilter('all');
              }}
              className="btn-press rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Сбросить фильтры
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden lg:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                  <th scope="col" className="w-11 py-3 pl-6 pr-2">
                    №
                  </th>
                  <th scope="col" className="py-3 pr-5">
                    Ваша заявка и предложение поставщика
                  </th>
                  <th scope="col" className="w-24 py-3 pr-4 text-right">
                    Кол-во
                  </th>
                  <th scope="col" className="w-28 py-3 pr-4 text-right">
                    Цена
                  </th>
                  <th scope="col" className="w-32 py-3 pr-4 text-right">
                    Сумма
                  </th>
                  <th scope="col" className="w-36 py-3 pr-4">
                    Отгрузка
                    <span className="block text-[10px] font-normal normal-case tracking-normal text-slate-400">
                      после оплаты
                    </span>
                  </th>
                  <th scope="col" className="w-36 py-3 pl-2 pr-6 text-right">
                    Статус
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const isPending = item.status === 'pending';
                  return (
                    <tr
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectItem(item);
                        }
                      }}
                      tabIndex={0}
                      className={`group cursor-pointer transition-colors focus-visible:bg-blue-50/50 focus-visible:outline-none ${
                        isPending
                          ? 'bg-amber-50/35 hover:bg-amber-50/70'
                          : 'bg-white hover:bg-slate-50/90'
                      }`}
                    >
                      <td className="py-4 pl-6 pr-2 align-top tabular-nums text-xs font-medium text-slate-400">
                        {item.id}
                      </td>

                      <td className="py-4 pr-5 align-top">
                        <div className="space-y-1.5">
                          <p className="text-sm font-medium leading-snug text-slate-900">
                            {item.clientName}
                          </p>

                          {isPending ? (
                            <div className="flex items-start gap-1.5 text-xs text-amber-800">
                              <CornerDownRight
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                                aria-hidden="true"
                              />
                              <span>
                                Менеджер подбирает поставщика и уточняет наличие
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-start gap-1.5 text-xs text-slate-600">
                              <CornerDownRight
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 leading-relaxed">
                                <span className="text-slate-600">{item.supplierName}</span>
                                {item.supplierSku ? (
                                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                                    {item.supplierSku}
                                  </span>
                                ) : null}
                                {item.isDemoEstimate ? (
                                  <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                                    Демо-подбор
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-4 pr-4 align-top text-right tabular-nums text-sm text-slate-700 whitespace-nowrap">
                        {item.quantity} {item.unit}
                      </td>

                      <td className="py-4 pr-4 align-top text-right tabular-nums text-sm whitespace-nowrap">
                        {item.unitPriceKopecks !== null ? (
                          <span className="text-slate-700">
                            {formatRub(item.unitPriceKopecks)}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-amber-800">
                            В расчёте
                          </span>
                        )}
                      </td>

                      <td className="py-4 pr-4 align-top text-right tabular-nums text-sm whitespace-nowrap">
                        {item.lineTotalKopecks !== null ? (
                          <span className="font-semibold text-slate-900">
                            {formatRub(item.lineTotalKopecks)}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-amber-800">
                            Ожидает оценки
                          </span>
                        )}
                      </td>

                      <td className="py-4 pr-4 align-top text-xs">
                        {item.shippingEta ? (
                          <span className="inline-flex rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
                            {shortenEta(item.shippingEta)}
                          </span>
                        ) : (
                          <span className="text-amber-800/90">Уточняется</span>
                        )}
                      </td>

                      <td className="py-4 pl-2 pr-6 align-top text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {isPending ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/90 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                              <Clock3 className="h-3 w-3 text-amber-600" aria-hidden="true" />
                              В подборе
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                              <CheckCircle2
                                className="h-3 w-3 text-emerald-600"
                                aria-hidden="true"
                              />
                              Подобрано
                            </span>
                          )}
                          <ChevronRight
                            className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500"
                            aria-hidden="true"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & tablet cards */}
          <div className="divide-y divide-slate-200/80 lg:hidden">
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className={`block w-full p-4 text-left transition-colors sm:p-5 ${
                    isPending
                      ? 'bg-amber-50/35 hover:bg-amber-50/60'
                      : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums text-xs font-semibold text-slate-400">
                      Позиция #{item.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isPending ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                          <Clock3 className="h-3 w-3 text-amber-600" aria-hidden="true" />
                          В подборе
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                          Подобрано
                        </span>
                      )}
                      <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-2">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        В вашей заявке
                      </p>
                      <p className="mt-0.5 text-sm font-semibold leading-snug text-slate-900">
                        {item.clientName}
                      </p>
                    </div>

                    <div
                      className={`rounded-xl p-3 ${
                        isPending
                          ? 'border border-amber-200/70 bg-amber-50/60'
                          : 'border border-slate-200/70 bg-slate-50/80'
                      }`}
                    >
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                        Предложение поставщика
                      </p>
                      {isPending ? (
                        <p className="mt-1 text-xs leading-relaxed text-amber-900">
                          Менеджер подбирает поставщика и уточняет наличие. Отсутствие цены не означает бесплатный товар.
                        </p>
                      ) : (
                        <div className="mt-1 space-y-1">
                          <p className="text-xs leading-relaxed text-slate-800">
                            {item.supplierName}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            {item.supplierSku ? (
                              <span className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-600 border border-slate-200">
                                {item.supplierSku}
                              </span>
                            ) : null}
                            {item.shippingEta ? (
                              <span>Отгрузка: {shortenEta(item.shippingEta)}</span>
                            ) : null}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <span className="tabular-nums text-xs text-slate-600">
                      {item.quantity} {item.unit}
                      {item.unitPriceKopecks !== null
                        ? ` × ${formatRub(item.unitPriceKopecks)}`
                        : ' · цена в расчёте'}
                    </span>
                    <span className="tabular-nums text-sm font-semibold text-slate-900">
                      {item.lineTotalKopecks !== null ? (
                        formatRub(item.lineTotalKopecks)
                      ) : (
                        <span className="text-xs font-medium text-amber-800">
                          Ожидает оценки
                        </span>
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Table footer total */}
      <div className="flex flex-col gap-2 border-t border-slate-200/90 bg-slate-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-slate-800">
            {summary.hasUnpricedItems
              ? `Итог по ${summary.matchedCount} оценённым позициям из ${summary.totalCount}`
              : `Итого по всем ${summary.totalCount} позициям`}
          </p>
          {summary.hasUnpricedItems ? (
            <p className="text-xs text-amber-900">
              {summary.pendingCount}{' '}
              {pluralizeRu(summary.pendingCount, 'позиция', 'позиции', 'позиций')} (
              {summary.pendingUnits} шт.) ожидает подбора и не входит в эту сумму.
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              Все позиции оценены, отдельное начисление НДС не предусмотрено (учебные данные).
            </p>
          )}
        </div>

        <div className="text-left sm:text-right">
          {summary.matchedCount > 0 ? (
            <p className="tabular-nums text-lg font-semibold text-slate-900 sm:text-xl">
              {formatRub(summary.totalKopecks, { showKopecks: true })}
            </p>
          ) : (
            <p className="text-base font-semibold text-slate-500">Ожидает расчёта</p>
          )}
        </div>
      </div>
    </section>
  );
}
