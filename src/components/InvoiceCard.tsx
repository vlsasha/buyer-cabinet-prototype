import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Info,
} from 'lucide-react';
import type {
  InvoiceInfo,
  OrderSummary,
  PaymentReport,
  PaymentState,
} from '../domain/types';
import { formatRub } from '../domain/money';
import { getPaymentBadge } from '../domain/statusModel';
import { StatusBadge } from './StatusBadge';

interface InvoiceCardProps {
  invoice: InvoiceInfo;
  paymentState: PaymentState;
  summary: OrderSummary;
  canDownloadInvoice: boolean;
  canReportPayment: boolean;
  invoiceScopeNote: string;
  paymentReport: PaymentReport | null;
  onDownloadInvoice: () => void;
  onReportPayment: () => void;
}

export function InvoiceCard({
  invoice,
  paymentState,
  summary,
  canDownloadInvoice,
  canReportPayment,
  invoiceScopeNote,
  paymentReport,
  onDownloadInvoice,
  onReportPayment,
}: InvoiceCardProps) {
  const paymentBadge = getPaymentBadge(paymentState);
  const pdfHref = `./materials/${invoice.filename}`;

  return (
    <section aria-label="Счёт и оплата" className="card-surface rounded-2xl p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <FileText className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Счёт на оплату</h2>
            <p className="tabular-nums text-xs text-slate-500">
              {canDownloadInvoice ? `№ ${invoice.number}` : 'Ещё не сформирован'}
            </p>
          </div>
        </div>

        <StatusBadge badge={paymentBadge} size="sm" />
      </div>

      <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-slate-500">Сумма по счёту</span>
          <span className="tabular-nums text-base font-semibold text-slate-900">
            {canDownloadInvoice
              ? formatRub(summary.totalKopecks, { showKopecks: true })
              : 'Ожидает расчёта'}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">{invoiceScopeNote}</p>
      </div>

      {paymentReport ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 text-xs text-emerald-950">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="font-semibold">
              Уведомление об оплате отправлено (п/п №{paymentReport.docNumber})
            </p>
            <p className="text-emerald-900/85">
              Дата платежа: {paymentReport.paymentDate}. Статус оплаты переведён на проверку.
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-4 flex flex-col gap-2">
        {canDownloadInvoice ? (
          <>
            <button
              type="button"
              onClick={onDownloadInvoice}
              className="btn-press inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Скачать PDF ({invoice.filename})
            </button>

            <a
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Открыть счёт в новой вкладке
            </a>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-center text-xs text-slate-500">
            Кнопка скачивания счёта станет активна сразу после подбора позиций.
          </div>
        )}

        {canReportPayment ? (
          <button
            type="button"
            onClick={onReportPayment}
            className="btn-press inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100/70"
          >
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            Сообщить об оплате
          </button>
        ) : null}
      </div>

      <p className="mt-3.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <span>{invoice.note}</span>
      </p>
    </section>
  );
}
