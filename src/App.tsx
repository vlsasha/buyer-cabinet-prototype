import { useEffect, useMemo, useState } from 'react';
import {
  DEMO_SCENARIOS,
  getScenarioById,
  isValidScenarioId,
  SUPPLIER_DISPLAY_NAME,
} from './data/scenarios';
import { computeOrderSummary, formatRub } from './domain/money';
import { getActionGuidance } from './domain/statusModel';
import type {
  ActivityEvent,
  OrderItem,
  PaymentReport,
  PaymentState,
  ScenarioId,
} from './domain/types';
import { DemoStateSwitcher } from './components/DemoStateSwitcher';
import { OrderHeader } from './components/OrderHeader';
import { ProcessingRoadmap } from './components/ProcessingRoadmap';
import { SummaryStrip } from './components/SummaryStrip';
import { ItemsSection } from './components/ItemsSection';
import { ItemDetailDrawer } from './components/ItemDetailDrawer';
import { InvoiceCard } from './components/InvoiceCard';
import { PayerCard } from './components/PayerCard';
import { ActivityTimeline } from './components/ActivityTimeline';
import { PaymentModal } from './components/PaymentModal';

const STORAGE_KEY = 'buyer_cabinet_proto_v1';

interface PersistedState {
  scenarioId: ScenarioId;
  customEvents: Record<string, ActivityEvent[]>;
  paymentReports: Record<string, PaymentReport>;
}

function loadInitialState(): PersistedState {
  const urlScenario = new URLSearchParams(window.location.search).get('scenario');

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const scenarioId: ScenarioId = isValidScenarioId(urlScenario)
        ? urlScenario
        : isValidScenarioId(parsed.scenarioId ?? null)
          ? (parsed.scenarioId as ScenarioId)
          : 'partial_offer';

      return {
        scenarioId,
        customEvents: parsed.customEvents ?? {},
        paymentReports: parsed.paymentReports ?? {},
      };
    }
  } catch {
    // Ignore malformed storage
  }

  return {
    scenarioId: isValidScenarioId(urlScenario) ? urlScenario : 'partial_offer',
    customEvents: {},
    paymentReports: {},
  };
}

function formatNowTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `Только что (${hh}:${mm})`;
}

export function App() {
  const [persisted, setPersisted] = useState<PersistedState>(loadInitialState);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [questionFormOpen, setQuestionFormOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const scenario = useMemo(
    () => getScenarioById(persisted.scenarioId),
    [persisted.scenarioId],
  );

  const paymentReport = persisted.paymentReports[scenario.id] ?? null;
  const effectivePaymentState: PaymentState = paymentReport
    ? 'payment_sent'
    : scenario.paymentState;

  const summary = useMemo(
    () => computeOrderSummary(scenario.order.items),
    [scenario.order.items],
  );

  const guidance = useMemo(
    () => getActionGuidance(scenario.stage, effectivePaymentState, summary),
    [scenario.stage, effectivePaymentState, summary],
  );

  const combinedEvents = useMemo(() => {
    const userEvents = persisted.customEvents[scenario.id] ?? [];
    return [...userEvents, ...scenario.events];
  }, [persisted.customEvents, scenario.id, scenario.events]);

  const selectedItem = useMemo(
    () => scenario.order.items.find((i) => i.id === selectedItemId) ?? null,
    [scenario.order.items, selectedItemId],
  );

  const hasLocalOverrides = useMemo(() => {
    const hasEvents = Object.values(persisted.customEvents).some((arr) => arr.length > 0);
    const hasPayments = Object.keys(persisted.paymentReports).length > 0;
    return hasEvents || hasPayments;
  }, [persisted.customEvents, persisted.paymentReports]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (persisted.scenarioId === 'partial_offer') {
      url.searchParams.delete('scenario');
    } else {
      url.searchParams.set('scenario', persisted.scenarioId);
    }
    window.history.replaceState({}, '', url.toString());
  }, [persisted.scenarioId]);

  const showToast = (text: string) => {
    setToast(text);
    window.setTimeout(() => {
      setToast((current) => (current === text ? null : current));
    }, 3200);
  };

  const appendEvent = (event: ActivityEvent) => {
    setPersisted((prev) => ({
      ...prev,
      customEvents: {
        ...prev.customEvents,
        [scenario.id]: [event, ...(prev.customEvents[scenario.id] ?? [])],
      },
    }));
  };

  const handleSelectScenario = (id: ScenarioId) => {
    setSelectedItemId(null);
    setPersisted((prev) => ({ ...prev, scenarioId: id }));
  };

  const handleResetOverrides = () => {
    setPersisted({
      scenarioId: 'partial_offer',
      customEvents: {},
      paymentReports: {},
    });
    setSelectedItemId(null);
    setQuestionFormOpen(false);
    showToast('Состояние сброшено к исходным данным order.json');
  };

  const handleDownloadInvoice = async () => {
    const filename = scenario.order.invoice.filename;
    const pdfUrl = `./materials/${filename}`;

    try {
      const response = await fetch(pdfUrl);
      if (!response.ok) throw new Error('PDF fetch failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    } catch {
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    appendEvent({
      id: `dl-${Date.now()}`,
      timestamp: formatNowTime(),
      title: `Скачан счёт ${scenario.order.invoice.number}`,
      detail: `Файл ${filename} сохранён на устройство.`,
      actor: 'buyer',
    });
    showToast(`Счёт ${scenario.order.invoice.number} (${filename}) скачивается`);
  };

  const handleAddOrderComment = (text: string) => {
    appendEvent({
      id: `msg-${Date.now()}`,
      timestamp: formatNowTime(),
      title: 'Сообщение менеджеру по заявке',
      detail: text,
      actor: 'buyer',
    });
    setQuestionFormOpen(false);
    showToast('Сообщение добавлено в историю заявки');
  };

  const handleItemQuestion = (item: OrderItem, text: string) => {
    appendEvent({
      id: `item-msg-${Date.now()}`,
      timestamp: formatNowTime(),
      title: `Вопрос по позиции #${item.id}: ${item.clientName}`,
      detail: text,
      actor: 'buyer',
      itemId: item.id,
    });
    showToast(`Вопрос по позиции #${item.id} отправлен`);
  };

  const handleReportPaymentSubmit = (payload: {
    docNumber: string;
    paymentDate: string;
    comment: string;
  }) => {
    const report: PaymentReport = {
      ...payload,
      submittedAt: formatNowTime(),
    };

    setPersisted((prev) => ({
      ...prev,
      paymentReports: {
        ...prev.paymentReports,
        [scenario.id]: report,
      },
      customEvents: {
        ...prev.customEvents,
        [scenario.id]: [
          {
            id: `pay-${Date.now()}`,
            timestamp: formatNowTime(),
            title: `Сообщили об оплате счёта ${scenario.order.invoice.number}`,
            detail: `Платёжное поручение №${payload.docNumber} от ${payload.paymentDate} на ${formatRub(summary.totalKopecks, { showKopecks: true })}.${payload.comment ? ` Комментарий: ${payload.comment}` : ''}`,
            actor: 'buyer',
          },
          ...(prev.customEvents[scenario.id] ?? []),
        ],
      },
    }));

    setPaymentModalOpen(false);
    showToast('Статус оплаты обновлён: Оплата на проверке');
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      <DemoStateSwitcher
        scenarios={DEMO_SCENARIOS}
        activeId={scenario.id}
        hasLocalOverrides={hasLocalOverrides}
        onSelect={handleSelectScenario}
        onResetOverrides={handleResetOverrides}
      />

      <OrderHeader
        order={scenario.order}
        stage={scenario.stage}
        paymentState={effectivePaymentState}
        summary={summary}
        canDownloadInvoice={guidance.canDownloadInvoice}
        isBaseline={scenario.isBaseline}
        onDownloadInvoice={handleDownloadInvoice}
        onOpenQuestion={() => {
          setQuestionFormOpen(true);
          document
            .getElementById('activity-section')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
      />

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <ProcessingRoadmap
          stage={scenario.stage}
          paymentState={effectivePaymentState}
          summary={summary}
          onReportPayment={() => setPaymentModalOpen(true)}
        />

        <SummaryStrip summary={summary} />

        <ItemsSection
          orderNumber={scenario.order.number}
          items={scenario.order.items}
          summary={summary}
          onSelectItem={(item) => setSelectedItemId(item.id)}
        />

        <div className="grid gap-5 lg:grid-cols-3 lg:items-start">
          <InvoiceCard
            invoice={scenario.order.invoice}
            paymentState={effectivePaymentState}
            summary={summary}
            canDownloadInvoice={guidance.canDownloadInvoice}
            canReportPayment={guidance.canReportPayment}
            invoiceScopeNote={scenario.invoiceScopeNote}
            paymentReport={paymentReport}
            onDownloadInvoice={handleDownloadInvoice}
            onReportPayment={() => setPaymentModalOpen(true)}
          />

          <PayerCard
            payer={scenario.order.payer}
            supplierName={SUPPLIER_DISPLAY_NAME}
          />

          <div id="activity-section">
            <ActivityTimeline
              events={combinedEvents}
              questionFormOpen={questionFormOpen}
              onToggleQuestionForm={() => setQuestionFormOpen((open) => !open)}
              onAddComment={handleAddOrderComment}
            />
          </div>
        </div>
      </main>

      <footer className="mt-8 border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            Прототип кабинета покупателя · Заявка №{scenario.order.number} · Счёт{' '}
            {scenario.order.invoice.number}
          </p>
          <p>Все реквизиты и документы учебные; счёт не предназначен для оплаты.</p>
        </div>
      </footer>

      <ItemDetailDrawer
        item={selectedItem}
        onClose={() => setSelectedItemId(null)}
        onSendQuestion={handleItemQuestion}
      />

      <PaymentModal
        open={paymentModalOpen}
        invoiceNumber={scenario.order.invoice.number}
        amountKopecks={summary.totalKopecks}
        hasUnpricedItems={summary.hasUnpricedItems}
        onClose={() => setPaymentModalOpen(false)}
        onSubmit={handleReportPaymentSubmit}
      />

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}

export default App;
