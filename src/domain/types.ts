export type OrderItemStatus = 'matched' | 'pending';

export type ProcessingStage =
  | 'received'
  | 'matching'
  | 'partial_offer'
  | 'ready_for_approval'
  | 'fulfillment'
  | 'completed';

export type PaymentState = 'not_invoiced' | 'unpaid' | 'payment_sent' | 'paid';

export type ScenarioId =
  | 'partial_offer'
  | 'received'
  | 'ready_full'
  | 'payment_review'
  | 'fulfillment';

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: OrderItemStatus;
  /** True only in simulated demo states where item #10 has a synthetic offer */
  isDemoEstimate?: boolean;
}

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderData {
  number: string;
  paymentStatus: PaymentState;
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  items: OrderItem[];
  processingNote: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  actor: 'system' | 'manager' | 'buyer';
  itemId?: number;
}

export interface PaymentReport {
  docNumber: string;
  paymentDate: string;
  comment: string;
  submittedAt: string;
}

export interface DemoScenario {
  id: ScenarioId;
  shortLabel: string;
  badgeText: string;
  description: string;
  isBaseline: boolean;
  stage: ProcessingStage;
  paymentState: PaymentState;
  order: OrderData;
  events: ActivityEvent[];
  invoiceScopeNote: string;
}

export interface ShippingGroup {
  eta: string;
  itemCount: number;
  totalUnits: number;
}

export interface OrderSummary {
  totalKopecks: number;
  matchedCount: number;
  pendingCount: number;
  totalCount: number;
  matchedUnits: number;
  pendingUnits: number;
  totalUnits: number;
  progressPercent: number;
  hasUnpricedItems: boolean;
  shippingGroups: ShippingGroup[];
}
