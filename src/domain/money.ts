import type { OrderItem, OrderSummary, ShippingGroup } from './types';

const integerFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatRub(
  kopecks: number,
  options: { showKopecks?: boolean } = {},
): string {
  const rubles = kopecks / 100;
  const hasRemainder = kopecks % 100 !== 0;
  const formatted =
    options.showKopecks || hasRemainder
      ? decimalFormatter.format(rubles)
      : integerFormatter.format(rubles);
  return `${formatted}\u00A0₽`;
}

export function computeOrderSummary(items: OrderItem[]): OrderSummary {
  let totalKopecks = 0;
  let matchedCount = 0;
  let pendingCount = 0;
  let matchedUnits = 0;
  let pendingUnits = 0;

  const etaMap = new Map<string, { itemCount: number; totalUnits: number }>();

  for (const item of items) {
    if (item.status === 'matched' && item.lineTotalKopecks !== null) {
      matchedCount += 1;
      matchedUnits += item.quantity;
      totalKopecks += item.lineTotalKopecks;

      if (item.shippingEta) {
        const current = etaMap.get(item.shippingEta) ?? {
          itemCount: 0,
          totalUnits: 0,
        };
        current.itemCount += 1;
        current.totalUnits += item.quantity;
        etaMap.set(item.shippingEta, current);
      }
    } else {
      pendingCount += 1;
      pendingUnits += item.quantity;
    }
  }

  const totalCount = items.length;
  const totalUnits = matchedUnits + pendingUnits;
  const progressPercent =
    totalCount > 0 ? Math.round((matchedCount / totalCount) * 100) : 0;

  const shippingGroups: ShippingGroup[] = Array.from(etaMap.entries()).map(
    ([eta, stats]) => ({
      eta,
      itemCount: stats.itemCount,
      totalUnits: stats.totalUnits,
    }),
  );

  return {
    totalKopecks,
    matchedCount,
    pendingCount,
    totalCount,
    matchedUnits,
    pendingUnits,
    totalUnits,
    progressPercent,
    hasUnpricedItems: pendingCount > 0,
    shippingGroups,
  };
}

export function shortenEta(eta: string): string {
  return eta
    .replace(/\s+после оплаты$/i, '')
    .replace(/рабочих\s+дня/i, 'раб. дня')
    .replace(/рабочих\s+дней/i, 'раб. дней');
}

export function pluralizeRu(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 >= 11 && mod100 <= 19) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

function escapeCsvCell(value: string | number | null): string {
  if (value === null) return '';
  const str = String(value);
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildItemsCsv(items: OrderItem[]): string {
  const header = [
    '№',
    'Наименование в заявке',
    'Предложение поставщика',
    'Артикул',
    'Кол-во',
    'Ед.',
    'Цена (руб.)',
    'Сумма (руб.)',
    'Срок отгрузки',
    'Статус',
  ];

  const rows = items.map((item) => [
    item.id,
    item.clientName,
    item.supplierName ?? 'Ожидает подбора',
    item.supplierSku ?? '',
    item.quantity,
    item.unit,
    item.unitPriceKopecks !== null ? (item.unitPriceKopecks / 100).toFixed(2) : '',
    item.lineTotalKopecks !== null ? (item.lineTotalKopecks / 100).toFixed(2) : '',
    item.shippingEta ?? 'Уточняется после подбора',
    item.status === 'matched' ? 'Подобрано' : 'В подборе',
  ]);

  const lines = [header, ...rows].map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(';'),
  );

  return `\uFEFF${lines.join('\r\n')}`;
}
