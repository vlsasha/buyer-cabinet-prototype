import { useState } from 'react';
import { History, MessageSquare, Send, User, UserCheck, Cpu } from 'lucide-react';
import type { ActivityEvent } from '../domain/types';

interface ActivityTimelineProps {
  events: ActivityEvent[];
  questionFormOpen: boolean;
  onToggleQuestionForm: () => void;
  onAddComment: (text: string) => void;
}

const ACTOR_META: Record<
  ActivityEvent['actor'],
  { label: string; icon: typeof Cpu; tone: string }
> = {
  system: {
    label: 'Система',
    icon: Cpu,
    tone: 'bg-slate-100 text-slate-600',
  },
  manager: {
    label: 'Менеджер',
    icon: UserCheck,
    tone: 'bg-blue-50 text-blue-700',
  },
  buyer: {
    label: 'Вы',
    icon: User,
    tone: 'bg-emerald-50 text-emerald-700',
  },
};

export function ActivityTimeline({
  events,
  questionFormOpen,
  onToggleQuestionForm,
  onAddComment,
}: ActivityTimelineProps) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    onAddComment(trimmed);
    setMessage('');
  };

  return (
    <section aria-label="История обработки заявки" className="card-surface rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <History className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">История по заявке</h2>
            <p className="text-xs text-slate-500">Обновления и сообщения</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleQuestionForm}
          className="btn-press inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <MessageSquare className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          {questionFormOpen ? 'Скрыть' : 'Написать'}
        </button>
      </div>

      {questionFormOpen ? (
        <form
          onSubmit={handleSubmit}
          className="mt-4 space-y-2 rounded-xl border border-blue-200/80 bg-blue-50/40 p-3"
        >
          <label htmlFor="order-comment" className="block text-xs font-medium text-slate-700">
            Сообщение менеджеру по заявке
          </label>
          <textarea
            id="order-comment"
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Например: по позиции №10 нужен именно DN160/110 45°, аналоги подходят"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!message.trim()}
              className="btn-press inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Отправить сообщение
            </button>
          </div>
        </form>
      ) : null}

      <ol className="mt-4 space-y-4">
        {events.map((event, idx) => {
          const actor = ACTOR_META[event.actor];
          const Icon = actor.icon;
          const isLast = idx === events.length - 1;

          return (
            <li key={event.id} className="relative flex gap-3">
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="absolute left-3.5 top-8 h-[calc(100%-0.5rem)] w-px bg-slate-200"
                />
              ) : null}
              <div
                className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${actor.tone}`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1 pb-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                  <span className="font-medium text-slate-700">{actor.label}</span>
                  <span>•</span>
                  <span>{event.timestamp}</span>
                  {event.itemId ? (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                      Позиция #{event.itemId}
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-xs font-semibold leading-snug text-slate-900">
                  {event.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {event.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
