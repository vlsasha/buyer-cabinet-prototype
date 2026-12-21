import { describe, expect, it } from 'vitest';
import { BASELINE_ORDER, DEMO_SCENARIOS } from '../data/scenarios';
import { buildItemsCsv, computeOrderSummary, formatRub } from './money';
import { getActionGuidance, getPaymentBadge, getProcessingBadge } from './statusModel';

describe('Baseline order.json integrity', () => {
  it('matches exact totals and counts from the assignment', () => {
    const summary = computeOrderSummary(BASELINE_ORDER.items);

    expect(BASELINE_ORDER.number).toBe('853933');
    expect(BASELINE_ORDER.paymentStatus).toBe('unpaid');
    expect(summary.totalCount).toBe(10);
    expect(summary.matchedCount).toBe(9);
    expect(summary.pendingCount).toBe(1);
    expect(summary.totalKopecks).toBe(13178600);
    expect(summary.totalKopecks).toBe(BASELINE_ORDER.totalKopecks);
    expect(summary.hasUnpricedItems).toBe(true);
    expect(summary.matchedUnits).toBe(102);
    expect(summary.pendingUnits).toBe(4);
    expect(summary.totalUnits).toBe(106);
  });

  it('has consistent line totals for every matched item and null pricing for pending item #10', () => {
    for (const item of BASELINE_ORDER.items) {
      if (item.status === 'matched') {
        expect(item.supplierName).toBeTruthy();
        expect(item.supplierSku).toBeTruthy();
        expect(item.unitPriceKopecks).not.toBeNull();
        expect(item.lineTotalKopecks).toBe(item.quantity * (item.unitPriceKopecks ?? 0));
      } else {
        expect(item.id).toBe(10);
        expect(item.supplierName).toBeNull();
        expect(item.unitPriceKopecks).toBeNull();
        expect(item.lineTotalKopecks).toBeNull();
        expect(item.shippingEta).toBeNull();
      }
    }
  });
});

describe('Money formatting and CSV export', () => {
  it('formats rubles from kopecks cleanly', () => {
    expect(formatRub(13178600)).toBe('131\u00A0786\u00A0₽');
    expect(formatRub(13178600, { showKopecks: true })).toBe('131\u00A0786,00\u00A0₽');
    expect(formatRub(203850)).toBe('2\u00A0038,50\u00A0₽');
  });

  it('builds valid CSV including pending item explanation without zero prices', () => {
    const csv = buildItemsCsv(BASELINE_ORDER.items);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм');
    expect(csv).toContain('Тройник DN160/110 45°;Ожидает подбора');
  });
});

describe('Status model and demo scenarios', () => {
  it('separates processing stage and payment status across all scenarios', () => {
    for (const scenario of DEMO_SCENARIOS) {
      const summary = computeOrderSummary(scenario.order.items);
      const processingBadge = getProcessingBadge(scenario.stage, summary);
      const paymentBadge = getPaymentBadge(scenario.paymentState);
      const guidance = getActionGuidance(scenario.stage, scenario.paymentState, summary);

      expect(processingBadge.label.length).toBeGreaterThan(3);
      expect(paymentBadge.label.length).toBeGreaterThan(3);
      expect(guidance.whatHappening.length).toBeGreaterThan(10);
      expect(guidance.whatsNext.length).toBeGreaterThan(10);

      if (scenario.id === 'received') {
        expect(guidance.canDownloadInvoice).toBe(false);
        expect(summary.totalKopecks).toBe(0);
      } else {
        expect(guidance.canDownloadInvoice).toBe(true);
      }
    }
  });
});
