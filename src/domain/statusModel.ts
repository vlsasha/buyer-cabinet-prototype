import type { OrderSummary, PaymentState, ProcessingStage } from './types';
import { formatRub, pluralizeRu } from './money';

export interface ProcessingStepMeta {
  id: ProcessingStage;
  order: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const PROCESSING_STEPS: ProcessingStepMeta[] = [
  {
    id: 'received',
    order: 1,
    label: 'Заявка принята',
    shortLabel: 'Принята',
    description: 'Список позиций зарегистрирован и передан менеджеру',
  },
  {
    id: 'matching',
    order: 2,
    label: 'Подбор товаров',
    shortLabel: 'Подбор',
    description: 'Запрашиваем наличие, цены и сроки у поставщиков',
  },
  {
    id: 'partial_offer',
    order: 3,
    label: 'Предварительный расчёт',
    shortLabel: 'Расчёт',
    description: 'Часть позиций оценена, доступен предварительный счёт',
  },
  {
    id: 'ready_for_approval',
    order: 4,
    label: 'Предложение готово',
    shortLabel: 'Согласование',
    description: 'Все позиции подобраны, итоговая сумма зафиксирована',
  },
  {
    id: 'fulfillment',
    order: 5,
    label: 'В отгрузке',
    shortLabel: 'Отгрузка',
    description: 'Заказ комплектуется и готовится к передаче',
  },
  {
    id: 'completed',
    order: 6,
    label: 'Выполнена',
    shortLabel: 'Выполнена',
    description: 'Все товары отгружены и получены покупателем',
  },
];

export const STAGE_INDEX: Record<ProcessingStage, number> = {
  received: 0,
  matching: 1,
  partial_offer: 2,
  ready_for_approval: 3,
  fulfillment: 4,
  completed: 5,
};

export interface BadgeStyle {
  label: string;
  tone: 'blue' | 'amber' | 'emerald' | 'slate';
}

export function getProcessingBadge(
  stage: ProcessingStage,
  summary: OrderSummary,
): BadgeStyle {
  switch (stage) {
    case 'received':
      return { label: 'Заявка принята', tone: 'slate' };
    case 'matching':
      return {
        label: `Подбираем товары (${summary.matchedCount} из ${summary.totalCount})`,
        tone: 'amber',
      };
    case 'partial_offer':
      return {
        label: `Предварительный расчёт · ${summary.matchedCount} из ${summary.totalCount}`,
        tone: 'amber',
      };
    case 'ready_for_approval':
      return { label: 'Предложение готово', tone: 'blue' };
    case 'fulfillment':
      return { label: 'Комплектация и отгрузка', tone: 'blue' };
    case 'completed':
      return { label: 'Заказ выполнен', tone: 'emerald' };
  }
}

export function getPaymentBadge(paymentState: PaymentState): BadgeStyle {
  switch (paymentState) {
    case 'not_invoiced':
      return { label: 'Счёт не выставлен', tone: 'slate' };
    case 'unpaid':
      return { label: 'Не оплачено', tone: 'slate' };
    case 'payment_sent':
      return { label: 'Оплата на проверке', tone: 'amber' };
    case 'paid':
      return { label: 'Оплачено', tone: 'emerald' };
  }
}

export interface ActionGuidance {
  title: string;
  whatHappening: string;
  whatsNext: string;
  buyerActionRequired: boolean;
  buyerActionLabel: string;
  buyerActionDetail: string;
  canDownloadInvoice: boolean;
  canReportPayment: boolean;
}

export function getActionGuidance(
  stage: ProcessingStage,
  paymentState: PaymentState,
  summary: OrderSummary,
): ActionGuidance {
  const pendingWord = pluralizeRu(
    summary.pendingCount,
    'позиция',
    'позиции',
    'позиций',
  );
  const matchedWord = pluralizeRu(
    summary.matchedCount,
    'позиция',
    'позиции',
    'позиций',
  );

  if (stage === 'received') {
    return {
      title: 'Заявка зарегистрирована и передана в работу',
      whatHappening: `Менеджер проверяет номенклатуру по всем ${summary.totalCount} позициям и отправляет запросы поставщикам.`,
      whatsNext:
        'По мере подбора в таблице появятся предложенные товары, цены, сроки отгрузки и предварительный счёт.',
      buyerActionRequired: false,
      buyerActionLabel: 'Действий не требуется',
      buyerActionDetail:
        'Вы можете проверить состав заявки и реквизиты плательщика. Если нужны уточнения по аналогам, напишите менеджеру.',
      canDownloadInvoice: false,
      canReportPayment: false,
    };
  }

  if (stage === 'partial_offer' || stage === 'matching') {
    if (paymentState === 'payment_sent') {
      return {
        title: `Оплата по предварительному счёту проверяется, 1 позиция ещё в подборе`,
        whatHappening: `Вы сообщили об оплате ${summary.matchedCount} ${matchedWord} на ${formatRub(summary.totalKopecks)}. Параллельно менеджер продолжает подбор оставшейся ${summary.pendingCount} ${pendingWord}.`,
        whatsNext:
          'Как только бухгалтерия подтвердит зачисление, 9 позиций уйдут в комплектацию. На оставшуюся позицию выставим отдельный счёт.',
        buyerActionRequired: false,
        buyerActionLabel: 'Ожидаем подтверждение банка',
        buyerActionDetail:
          'Повторно оплачивать предварительный счёт не нужно. Мы уведомим вас, когда подберём позицию №10.',
        canDownloadInvoice: true,
        canReportPayment: false,
      };
    }

    return {
      title: `Подобрано ${summary.matchedCount} из ${summary.totalCount} позиций, ещё ${summary.pendingCount} ${pendingWord} в работе`,
      whatHappening: `По ${summary.matchedCount} позициям уже есть предложения поставщиков на ${formatRub(summary.totalKopecks)} и сформирован предварительный счёт. Позиция №10 ожидает подбора, поэтому она не включена в текущую сумму.`,
      whatsNext:
        'Когда менеджер подберёт оставшуюся позицию, сумма обновится и появится итоговый счёт на всю заявку.',
      buyerActionRequired: false,
      buyerActionLabel: 'Можно проверить подбор или оплатить сейчас',
      buyerActionDetail:
        'Проверьте предложенные товары поставщика. Можно дождаться оценки позиции №10 или уже скачать предварительный счёт, чтобы зафиксировать 9 позиций.',
      canDownloadInvoice: true,
      canReportPayment: paymentState === 'unpaid',
    };
  }

  if (stage === 'ready_for_approval') {
    if (paymentState === 'payment_sent') {
      return {
        title: 'Все позиции подобраны, проверяем поступление оплаты',
        whatHappening: `Итоговое предложение на ${formatRub(summary.totalKopecks)} согласовано. Мы получили ваше уведомление об оплате и ждём зачисление средств.`,
        whatsNext:
          'После подтверждения оплаты сразу передадим все 10 позиций на комплектацию и отгрузку.',
        buyerActionRequired: false,
        buyerActionLabel: 'Ожидаем зачисление',
        buyerActionDetail:
          'Обычно банковский перевод подтверждается в течение 1 рабочего дня.',
        canDownloadInvoice: true,
        canReportPayment: false,
      };
    }

    return {
      title: 'Все позиции подобраны, заказ готов к согласованию и оплате',
      whatHappening: `Менеджер подобрал все ${summary.totalCount} из ${summary.totalCount} позиций на итоговую сумму ${formatRub(summary.totalKopecks)}. Цены и сроки отгрузки зафиксированы.`,
      whatsNext:
        'После оплаты счёта передадим заявку поставщикам: первая партия отгрузится за 2-3 рабочих дня, вторая - за 5-7 рабочих дней.',
      buyerActionRequired: true,
      buyerActionLabel: 'Требуется ваше действие',
      buyerActionDetail:
        'Проверьте состав и аналоги, скачайте итоговый счёт PDF и сообщите об оплате после проведения платежа.',
      canDownloadInvoice: true,
      canReportPayment: paymentState === 'unpaid',
    };
  }

  if (stage === 'fulfillment') {
    return {
      title: 'Оплата подтверждена, заказ комплектуется к отгрузке',
      whatHappening:
        'Все позиции переданы поставщикам. Товары со сроком 2-3 рабочих дня готовятся к первой отгрузке, позиции на 5-7 рабочих дней - в резерве под поставку.',
      whatsNext:
        'Когда первая партия будет готова к выдаче, менеджер пришлёт уведомление и комплект отгрузочных документов (УПД).',
      buyerActionRequired: false,
      buyerActionLabel: 'Действий не требуется',
      buyerActionDetail:
        'Заказ оплачен и находится в работе. При необходимости уточнить адрес или график приёмки напишите менеджеру.',
      canDownloadInvoice: true,
      canReportPayment: false,
    };
  }

  return {
    title: 'Заказ полностью выполнен и отгружен',
    whatHappening: `Все ${summary.totalCount} позиций отгружены и приняты покупателем.`,
    whatsNext: 'Счёт и история заявки остаются доступными в архиве кабинета.',
    buyerActionRequired: false,
    buyerActionLabel: 'Завершено',
    buyerActionDetail: 'При необходимости вы можете повторно скачать счёт.',
    canDownloadInvoice: true,
    canReportPayment: false,
  };
}
