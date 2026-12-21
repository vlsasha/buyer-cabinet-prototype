import rawOrder from './order.json';
import type { DemoScenario, OrderData, OrderItem, ScenarioId } from '../domain/types';

export const BASELINE_ORDER = rawOrder as OrderData;

const SUPPLIER_NAME_FROM_INVOICE = 'ООО Учебный поставщик';
export const SUPPLIER_DISPLAY_NAME = SUPPLIER_NAME_FROM_INVOICE;

function cloneItems(items: OrderItem[]): OrderItem[] {
  return items.map((item) => ({ ...item }));
}

function buildReceivedItems(): OrderItem[] {
  return BASELINE_ORDER.items.map((item) => ({
    id: item.id,
    clientName: item.clientName,
    supplierName: null,
    supplierSku: null,
    quantity: item.quantity,
    unit: item.unit,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  }));
}

function buildFullyMatchedItems(): OrderItem[] {
  return BASELINE_ORDER.items.map((item) => {
    if (item.id !== 10) return { ...item };
    return {
      ...item,
      supplierName: 'Тройник ПВХ редукционный Sinikon DN160/110, 45° (демо-подбор)',
      supplierSku: 'DEMO-010',
      unitPriceKopecks: 145000,
      lineTotalKopecks: 580000,
      shippingEta: '5-7 рабочих дней после оплаты',
      status: 'matched',
      isDemoEstimate: true,
    };
  });
}

const fullyMatchedItems = buildFullyMatchedItems();
const fullyMatchedTotalKopecks = fullyMatchedItems.reduce(
  (acc, item) => acc + (item.lineTotalKopecks ?? 0),
  0,
);

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'partial_offer',
    shortLabel: 'Предварительный расчёт (9/10)',
    badgeText: 'Данные из order.json',
    description:
      'Исходное состояние учебной заявки №853933: 9 позиций подобраны на 131 786 ₽, позиция №10 в подборе, счёт не оплачен.',
    isBaseline: true,
    stage: 'partial_offer',
    paymentState: 'unpaid',
    order: {
      ...BASELINE_ORDER,
      items: cloneItems(BASELINE_ORDER.items),
    },
    invoiceScopeNote:
      'В счёт DEMO-853933 включены только 9 подобранных позиций на 131 786,00 ₽. Позиция №10 (Тройник DN160/110 45°, 4 шт.) в счёт не включена.',
    events: [
      {
        id: 'evt-3',
        timestamp: 'Вчера, 17:20',
        title: 'Сформирован предварительный счёт DEMO-853933',
        detail:
          'В счёт вошли 9 подобранных позиций на сумму 131 786 ₽. Позиция №10 остаётся в подборе.',
        actor: 'system',
      },
      {
        id: 'evt-2',
        timestamp: 'Вчера, 17:05',
        title: 'Подобраны 9 из 10 позиций у поставщиков',
        detail:
          'Для 7 позиций срок отгрузки 2-3 раб. дня, для Трубы DN160 и обратного клапана - 5-7 раб. дней. По Тройнику DN160/110 45° ждём ответ поставщика.',
        actor: 'manager',
      },
      {
        id: 'evt-1',
        timestamp: 'Вчера, 15:40',
        title: 'Заявка №853933 принята в работу',
        detail: 'Получен список из 10 позиций (106 шт.) от ООО Учебный покупатель.',
        actor: 'system',
      },
    ],
  },
  {
    id: 'received',
    shortLabel: 'Принята (0/10)',
    badgeText: 'Демо-состояние',
    description:
      'Стартовый экран сразу после получения заявки: подбор ещё не завершён, цены не проставлены, счёт пока не выставлен.',
    isBaseline: false,
    stage: 'received',
    paymentState: 'not_invoiced',
    order: {
      ...BASELINE_ORDER,
      paymentStatus: 'not_invoiced',
      processedCount: 0,
      totalKopecks: 0,
      items: buildReceivedItems(),
      processingNote: 'Заявка принята, менеджер начал подбор поставщиков по 10 позициям.',
    },
    invoiceScopeNote:
      'Счёт будет сформирован, как только менеджер подберёт поставщиков и зафиксирует цены.',
    events: [
      {
        id: 'evt-r2',
        timestamp: 'Вчера, 15:45',
        title: 'Назначен менеджер по подбору',
        detail: 'Запросы на наличие и цены отправлены профильным поставщикам НПВХ.',
        actor: 'manager',
      },
      {
        id: 'evt-r1',
        timestamp: 'Вчера, 15:40',
        title: 'Заявка №853933 принята в работу',
        detail: 'Получен список из 10 позиций (106 шт.) от ООО Учебный покупатель.',
        actor: 'system',
      },
    ],
  },
  {
    id: 'ready_full',
    shortLabel: 'Все подобраны (10/10)',
    badgeText: 'Демо-состояние',
    description:
      'Позиция №10 оценена (демо-оценка +5 800 ₽), сумма зафиксирована на 137 586 ₽, требуется согласование и оплата покупателя.',
    isBaseline: false,
    stage: 'ready_for_approval',
    paymentState: 'unpaid',
    order: {
      ...BASELINE_ORDER,
      paymentStatus: 'unpaid',
      processedCount: 10,
      totalKopecks: fullyMatchedTotalKopecks,
      items: fullyMatchedItems,
      processingNote:
        'Демо-сценарий: все 10 позиций подобраны. Для скачивания доступен учебный PDF DEMO-853933.',
    },
    invoiceScopeNote:
      'В реальной системе здесь был бы обновлённый PDF на 137 586,00 ₽ (10 позиций). В учебном прототипе скачивается приложенный файл DEMO-853933.',
    events: [
      {
        id: 'evt-f3',
        timestamp: 'Сегодня, 09:10',
        title: 'Подобрана последняя позиция №10 - предложение готово',
        detail:
          'Тройник DN160/110 45° (4 шт.) добавлен в расчёт (демо-оценка 5 800 ₽). Итоговая сумма: 137 586 ₽.',
        actor: 'manager',
        itemId: 10,
      },
      {
        id: 'evt-f2',
        timestamp: 'Вчера, 17:05',
        title: 'Подобраны 9 из 10 позиций у поставщиков',
        detail: 'Сформирован предварительный расчёт на 131 786 ₽.',
        actor: 'manager',
      },
      {
        id: 'evt-f1',
        timestamp: 'Вчера, 15:40',
        title: 'Заявка №853933 принята в работу',
        detail: 'Получен список из 10 позиций (106 шт.).',
        actor: 'system',
      },
    ],
  },
  {
    id: 'payment_review',
    shortLabel: 'Оплата на проверке (9/10)',
    badgeText: 'Разделение статусов',
    description:
      'Демонстрирует независимость обработки и оплаты: позиция №10 ещё подбирается, но покупатель уже оплатил предварительный счёт.',
    isBaseline: false,
    stage: 'partial_offer',
    paymentState: 'payment_sent',
    order: {
      ...BASELINE_ORDER,
      paymentStatus: 'payment_sent',
      items: cloneItems(BASELINE_ORDER.items),
    },
    invoiceScopeNote:
      'Покупатель отметил оплату предварительного счёта DEMO-853933 (131 786,00 ₽). Позиция №10 будет рассчитана отдельно.',
    events: [
      {
        id: 'evt-p4',
        timestamp: 'Сегодня, 09:15',
        title: 'Покупатель сообщил об оплате счёта DEMO-853933',
        detail: 'Платёжное поручение №418 на 131 786,00 ₽ передано в бухгалтерию на сверку.',
        actor: 'buyer',
      },
      {
        id: 'evt-p3',
        timestamp: 'Вчера, 17:20',
        title: 'Сформирован предварительный счёт DEMO-853933',
        detail: 'В счёт включены 9 подобранных позиций на 131 786 ₽.',
        actor: 'system',
      },
      {
        id: 'evt-p1',
        timestamp: 'Вчера, 15:40',
        title: 'Заявка №853933 принята в работу',
        detail: 'Получен список из 10 позиций (106 шт.).',
        actor: 'system',
      },
    ],
  },
  {
    id: 'fulfillment',
    shortLabel: 'Оплачено, в отгрузке',
    badgeText: 'Демо-состояние',
    description:
      'Оплата подтверждена, все 10 позиций переданы поставщикам на комплектацию и отгрузку в две волны.',
    isBaseline: false,
    stage: 'fulfillment',
    paymentState: 'paid',
    order: {
      ...BASELINE_ORDER,
      paymentStatus: 'paid',
      processedCount: 10,
      totalKopecks: fullyMatchedTotalKopecks,
      items: fullyMatchedItems,
    },
    invoiceScopeNote:
      'Счёт оплачен. Учебный PDF-счёт DEMO-853933 остаётся доступен для повторного скачивания.',
    events: [
      {
        id: 'evt-o5',
        timestamp: 'Сегодня, 09:50',
        title: 'Заказ передан в комплектацию',
        detail:
          '7 позиций (2-3 раб. дня) собираются на складе; 3 позиции (5-7 раб. дней) забронированы под отгрузку.',
        actor: 'manager',
      },
      {
        id: 'evt-o4',
        timestamp: 'Сегодня, 09:20',
        title: 'Оплата подтверждена бухгалтерией',
        detail: 'Поступление средств зафиксировано, статус оплаты обновлён на «Оплачено».',
        actor: 'system',
      },
      {
        id: 'evt-o3',
        timestamp: 'Вчера, 18:10',
        title: 'Все 10 позиций подобраны',
        detail: 'Итоговая сумма заказа зафиксирована.',
        actor: 'manager',
      },
    ],
  },
];

export function getScenarioById(id: string | null): DemoScenario {
  const found = DEMO_SCENARIOS.find((scenario) => scenario.id === id);
  return found ?? DEMO_SCENARIOS[0];
}

export function isValidScenarioId(id: string | null): id is ScenarioId {
  return DEMO_SCENARIOS.some((scenario) => scenario.id === id);
}
