import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  MessageSquare,
  Package,
  Send,
  Truck,
  X,
} from 'lucide-react';
import type { OrderItem } from '../domain/types';
import { formatRub } from '../domain/money';

interface ItemDetailDrawerProps {
  item: OrderItem | null;
  onClose: () => void;
  onSendQuestion: (item: OrderItem, text: string) => void;
}

export function ItemDetailDrawer({
  item,
  onClose,
  onSendQuestion,
}: ItemDetailDrawerProps) {
  const [question, setQuestion] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  useEffect(() => {
    setQuestion('');
    setSentNotice(false);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const isPending = item.status === 'pending';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    onSendQuestion(item, trimmed);
    setQuestion('');
    setSentNotice(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-item-title"
    >
      <button
        type="button"
        aria-label="Закрыть панель позиции"
        onClick={onClose}
        className="animate-backdrop-in fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
      />

      <div className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="tabular-nums text-xs font-semibold text-slate-500">
              Позиция #{item.id}
            </span>
            {isPending ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                <Clock3 className="h-3 w-3 text-amber-600" aria-hidden="true" />
                Ожидает подбора
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                Подобрано
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="btn-press flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                Наименование в вашей заявке
              </p>
              <h3
                id="drawer-item-title"
                className="mt-1 text-base font-semibold leading-snug text-slate-900"
              >
                {item.clientName}
              </h3>
              <p className="mt-2 tabular-nums text-xs text-slate-600">
                Запрошено: <strong className="font-semibold text-slate-800">{item.quantity} {item.unit}</strong>
              </p>
            </div>

            <div
              className={`rounded-xl border p-4 ${
                isPending
                  ? 'border-amber-200/90 bg-amber-50/60'
                  : 'border-blue-200/70 bg-blue-50/40'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-600">
                <Package className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Предложение поставщика</span>
              </div>

              {isPending ? (
                <div className="mt-2 space-y-1.5 text-sm leading-relaxed text-amber-950">
                  <p className="font-medium">Товар ещё не подобран</p>
                  <p className="text-xs text-amber-900/90">
                    Менеджер запрашивает наличие и актуальную цену у поставщиков. Эта строка пока не включена в итоговую сумму и текущий счёт.
                  </p>
                </div>
              ) : (
                <div className="mt-2 space-y-2">
                  <p className="text-sm font-medium leading-snug text-slate-900">
                    {item.supplierName}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    {item.supplierSku ? (
                      <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-slate-700">
                        Артикул: {item.supplierSku}
                      </span>
                    ) : null}
                    {item.isDemoEstimate ? (
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 font-medium text-blue-800">
                        Демо-подбор сценария
                      </span>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Calculation & Shipping */}
          <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200/90 bg-white px-4">
            <div className="flex items-center justify-between py-3 text-sm">
              <dt className="text-slate-500">Количество</dt>
              <dd className="tabular-nums font-medium text-slate-900">
                {item.quantity} {item.unit}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3 text-sm">
              <dt className="text-slate-500">Цена за единицу</dt>
              <dd className="tabular-nums font-medium text-slate-900">
                {item.unitPriceKopecks !== null ? (
                  formatRub(item.unitPriceKopecks, { showKopecks: true })
                ) : (
                  <span className="text-xs text-amber-800">Ожидает оценки</span>
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3 text-sm">
              <dt className="text-slate-500">Сумма по позиции</dt>
              <dd className="tabular-nums font-semibold text-slate-900">
                {item.lineTotalKopecks !== null ? (
                  formatRub(item.lineTotalKopecks, { showKopecks: true })
                ) : (
                  <span className="text-xs font-medium text-amber-800">
                    Не включена в итог
                  </span>
                )}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3 text-sm">
              <dt className="flex items-center gap-1.5 text-slate-500">
                <Truck className="h-4 w-4 text-slate-400" aria-hidden="true" />
                Отгрузка
              </dt>
              <dd className="text-right font-medium text-slate-800">
                {item.shippingEta ?? (
                  <span className="text-xs text-amber-800">Уточняется после подбора</span>
                )}
              </dd>
            </div>
          </dl>

          {/* Question form for this specific item */}
          <form onSubmit={handleSubmit} className="space-y-2.5 border-t border-slate-100 pt-4">
            <label
              htmlFor="item-question-input"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <MessageSquare className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Вопрос менеджеру по позиции #{item.id}
            </label>
            <textarea
              id="item-question-input"
              rows={3}
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (sentNotice) setSentNotice(false);
              }}
              placeholder={
                isPending
                  ? 'Например: подойдёт ли аналог другого производителя или когда ориентировочно будет цена?'
                  : 'Например: уточните производителя или возможность ускорить отгрузку'
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
            <div className="flex items-center justify-between gap-2">
              {sentNotice ? (
                <span className="text-xs font-medium text-emerald-700">
                  Обращение добавлено в историю заявки
                </span>
              ) : (
                <span className="text-xs text-slate-400">
                  Сохранится в ленте событий заявки
                </span>
              )}
              <button
                type="submit"
                disabled={!question.trim()}
                className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Отправить
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
