import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { DemoScenario, ScenarioId } from '../domain/types';

interface DemoStateSwitcherProps {
  scenarios: DemoScenario[];
  activeId: ScenarioId;
  hasLocalOverrides: boolean;
  onSelect: (id: ScenarioId) => void;
  onResetOverrides: () => void;
}

export function DemoStateSwitcher({
  scenarios,
  activeId,
  hasLocalOverrides,
  onSelect,
  onResetOverrides,
}: DemoStateSwitcherProps) {
  const activeScenario = scenarios.find((s) => s.id === activeId) ?? scenarios[0];

  return (
    <section
      aria-label="Переключатель состояний прототипа"
      className="border-b border-slate-200/90 bg-slate-900 text-slate-100"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <SlidersHorizontal className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
            <span>Демо-переключатель состояний заявки</span>
            <span className="hidden text-slate-500 sm:inline">•</span>
            <span className="hidden text-slate-400 sm:inline">{activeScenario.badgeText}</span>
          </div>

          {hasLocalOverrides ? (
            <button
              type="button"
              onClick={onResetOverrides}
              className="btn-press inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-600 hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Сбросить к order.json
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Состояния заявки">
          {scenarios.map((scenario) => {
            const isActive = scenario.id === activeId;
            return (
              <button
                key={scenario.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelect(scenario.id)}
                className={`btn-press min-h-[36px] rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'bg-slate-800/90 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {scenario.shortLabel}
              </button>
            );
          })}
        </div>

        <p className="text-xs leading-relaxed text-slate-400">{activeScenario.description}</p>
      </div>
    </section>
  );
}
