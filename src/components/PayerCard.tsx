import { useState } from 'react';
import { Building2, Check, Copy, Mail, MapPin } from 'lucide-react';
import type { PayerInfo } from '../domain/types';

interface PayerCardProps {
  payer: PayerInfo;
  supplierName: string;
}

export function PayerCard({ payer, supplierName }: PayerCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyRequisites = async () => {
    const text = `${payer.name}, ИНН ${payer.inn}, КПП ${payer.kpp}, ${payer.address}, ${payer.email}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <section aria-label="Реквизиты покупателя" className="card-surface rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Building2 className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Реквизиты плательщика</h2>
            <p className="text-xs text-slate-500">Данные для оформления счёта</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyRequisites}
          className="btn-press inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span className="text-emerald-700">Скопировано</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Копировать</span>
            </>
          )}
        </button>
      </div>

      <dl className="mt-4 space-y-3 text-sm">
        <div>
          <dt className="text-xs text-slate-500">Покупатель / плательщик</dt>
          <dd className="mt-0.5 font-semibold text-slate-900">{payer.name}</dd>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50/80 p-3">
          <div>
            <dt className="text-[11px] text-slate-500">ИНН</dt>
            <dd className="mt-0.5 tabular-nums font-mono text-xs font-medium text-slate-800">
              {payer.inn}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500">КПП</dt>
            <dd className="mt-0.5 tabular-nums font-mono text-xs font-medium text-slate-800">
              {payer.kpp}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2 text-xs text-slate-600">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>{payer.address}</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <a
            href={`mailto:${payer.email}`}
            className="text-blue-700 underline-offset-2 hover:underline"
          >
            {payer.email}
          </a>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <dt className="text-xs text-slate-500">Поставщик по счёту</dt>
          <dd className="mt-0.5 text-xs font-medium text-slate-700">{supplierName}</dd>
        </div>
      </dl>

      <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
        {payer.note}
      </p>
    </section>
  );
}
