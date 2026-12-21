import { ArrowRight, Check, CircleAlert, Clock, CreditCard } from 'lucide-react';
import type { OrderSummary, PaymentState, ProcessingStage } from '../domain/types';
import {
  getActionGuidance,
  PROCESSING_STEPS,
  STAGE_INDEX,
} from '../domain/statusModel';

interface ProcessingRoadmapProps {
  stage: ProcessingStage;
  paymentState: PaymentState;
  summary: OrderSummary;
  onReportPayment: () => void;
}

export function ProcessingRoadmap({
  stage,
  paymentState,
  summary,
  onReportPayment,
}: ProcessingRoadmapProps) {
  const currentIndex = STAGE_INDEX[stage];
  const guidance = getActionGuidance(stage, paymentState, summary);

  return (
    <section
      aria-label="Статус обработки заявки"
      className="card-surface rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-[0.04em] text-slate-500">
              Этап обработки заявки
            </p>
            <h2 className="text-base font-semibold tracking-[-0.01em] text-slate-900 sm:text-lg">
              {guidance.title}
            </h2>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              guidance.buyerActionRequired
                ? 'bg-blue-50 text-blue-800 border border-blue-200/80'
                : 'bg-slate-100 text-slate-700 border border-slate-200/80'
            }`}
          >
            {guidance.buyerActionRequired ? (
              <CircleAlert className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            ) : (
              <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            )}
            {guidance.buyerActionLabel}
          </span>
        </div>

        {/* Stepper */}
        <ol
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
          aria-label="Этапы выполнения заявки"
        >
          {PROCESSING_STEPS.map((step, index) => {
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;

            return (
              <li
                key={step.id}
                aria-current={isCurrent ? 'step' : undefined}
                className={`relative flex flex-col gap-1.5 rounded-xl border p-3 transition-colors ${
                  isCurrent
                    ? 'border-blue-300 bg-blue-50/70'
                    : isCompleted
                      ? 'border-slate-200/90 bg-slate-50/80'
                      : 'border-slate-200/60 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      step.order
                    )}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {isCompleted ? 'Пройден' : isCurrent ? 'Сейчас' : 'Далее'}
                  </span>
                </div>
                <p
                  className={`text-xs font-semibold leading-snug ${
                    isCurrent
                      ? 'text-blue-950'
                      : isCompleted
                        ? 'text-slate-800'
                        : 'text-slate-500'
                  }`}
                >
                  {step.label}
                </p>
              </li>
            );
          })}
        </ol>

        {/* Three clear buyer answers */}
        <div className="grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-3">
          <div className="rounded-xl bg-slate-50/80 p-3.5">
            <p className="text-xs font-medium text-slate-500">Что происходит сейчас</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              {guidance.whatHappening}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50/80 p-3.5">
            <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
              <span>Что будет дальше</span>
              <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              {guidance.whatsNext}
            </p>
          </div>

          <div
            className={`flex flex-col justify-between gap-3 rounded-xl p-3.5 ${
              guidance.buyerActionRequired
                ? 'bg-blue-50/60 border border-blue-200/70'
                : 'bg-slate-50/80'
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500">Действие покупателя</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {guidance.buyerActionDetail}
              </p>
            </div>
            {guidance.canReportPayment ? (
              <button
                type="button"
                onClick={onReportPayment}
                className="btn-press inline-flex min-h-[40px] w-fit items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                Сообщить об оплате счёта
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
