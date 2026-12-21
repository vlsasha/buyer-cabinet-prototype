import { useEffect, useState } from 'react';
import { CreditCard, X } from 'lucide-react';
import { formatRub } from '../domain/money';

interface PaymentModalProps {
  open: boolean;
  invoiceNumber: string;
  amountKopecks: number;
  hasUnpricedItems: boolean;
  onClose: () => void;
  onSubmit: (payload: { docNumber: string; paymentDate: string; comment: string }) => void;
}

export function PaymentModal({
  open,
  invoiceNumber,
  amountKopecks,
  hasUnpricedItems,
  onClose,
  onSubmit,
}: PaymentModalProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [docNumber, setDocNumber] = useState('418');
  const [paymentDate, setPaymentDate] = useState(todayIso);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNumber.trim()) return;
    onSubmit({
      docNumber: docNumber.trim(),
      paymentDate,
      comment: comment.trim(),
    });
    setComment('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <button
        type="button"
        aria-label="Закрыть окно оплаты"
        onClick={onClose}
        className="animate-backdrop-in fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />

      <div className="animate-modal-in relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="payment-modal-title" className="text-base font-semibold text-slate-900">
                Сообщить об оплате
              </h2>
              <p className="tabular-nums text-xs text-slate-500">
                Счёт {invoiceNumber} · {formatRub(amountKopecks, { showKopecks: true })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="btn-press flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {hasUnpricedItems ? (
          <p className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
            Это предварительный счёт по 9 подобранным позициям. После подтверждения оплаты они уйдут в комплектацию, а по позиции №10 менеджер пришлёт отдельный расчёт.
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label
              htmlFor="payment-doc-number"
              className="block text-xs font-medium text-slate-700"
            >
              Номер платёжного поручения
            </label>
            <input
              id="payment-doc-number"
              type="text"
              required
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              placeholder="Например, 418"
              className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </div>

          <div>
            <label
              htmlFor="payment-date"
              className="block text-xs font-medium text-slate-700"
            >
              Дата оплаты
            </label>
            <input
              id="payment-date"
              type="date"
              required
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </div>

          <div>
            <label
              htmlFor="payment-comment"
              className="block text-xs font-medium text-slate-700"
            >
              Комментарий (необязательно)
            </label>
            <textarea
              id="payment-comment"
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Например: просим отгрузить первую партию сразу после зачисления"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </div>

          <p className="text-[11px] text-slate-500">
            Учебный прототип: статус оплаты перейдёт в «Оплата на проверке» и сохранится локально в браузере.
          </p>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-press min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="btn-press min-h-[42px] rounded-xl bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
            >
              Подтвердить отправку
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
