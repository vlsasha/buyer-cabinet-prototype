import { Download, FileText, MessageSquare, PackageCheck } from 'lucide-react';
import type { OrderData, OrderSummary, PaymentState, ProcessingStage } from '../domain/types';
import { getPaymentBadge, getProcessingBadge } from '../domain/statusModel';
import { StatusBadge } from './StatusBadge';

interface OrderHeaderProps {
  order: OrderData;
  stage: ProcessingStage;
  paymentState: PaymentState;
  summary: OrderSummary;
  canDownloadInvoice: boolean;
  isBaseline: boolean;
  onDownloadInvoice: () => void;
  onOpenQuestion: () => void;
}

export function OrderHeader({
  order,
  stage,
  paymentState,
  summary,
  canDownloadInvoice,
  isBaseline,
  onDownloadInvoice,
  onOpenQuestion,
}: OrderHeaderProps) {
  const processingBadge = getProcessingBadge(stage, summary);
  const paymentBadge = getPaymentBadge(paymentState);

  return (
    <header className="z-30 border-b border-slate-200/80 bg-white lg:sticky lg:top-0 lg:sticky-chrome">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <PackageCheck className="h-4 w-4 text-blue-700" aria-hidden="true" />
                Кабинет покупателя
              </span>
              <span aria-hidden="true">/</span>
              <span>Заявки</span>
              <span aria-hidden="true">/</span>
              <span className="tabular-nums font-medium text-slate-700">№{order.number}</span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                {isBaseline ? 'Учебные данные · order.json' : 'Учебный демо-сценарий'}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-xl font-semibold tracking-[-0.02em] text-slate-900 sm:text-2xl">
                Заявка <span className="tabular-nums">№{order.number}</span>
              </h1>
              <span className="text-sm text-slate-600">{order.payer.name}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge badge={processingBadge} prefix="Обработка" />
              <StatusBadge badge={paymentBadge} prefix="Оплата" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenQuestion}
              className="btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <MessageSquare className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Написать менеджеру
            </button>

            {canDownloadInvoice ? (
              <button
                type="button"
                onClick={onDownloadInvoice}
                className="btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Скачать счёт PDF</span>
              </button>
            ) : (
              <span
                title="Счёт будет сформирован после подбора товаров"
                className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-500"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Счёт формируется
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
