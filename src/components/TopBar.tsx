import React from 'react';
import {RotateCcw} from 'lucide-react';
import {StageId} from '../types/story';

interface TopBarProps {
  currentStage: StageId;
  highestUnlockedIndex: number;
  onNavigate: (stage: StageId) => void;
  onRequestReset: () => void;
}

const NAV_ITEMS: {id: StageId; label: string; minIndex: number}[] = [
  {id: 'intro', label: 'Початок', minIndex: 0},
  {id: 'stop1', label: 'Хто я?', minIndex: 1},
  {id: 'stop2', label: 'Дім', minIndex: 2},
  {id: 'stop3', label: 'Струшування', minIndex: 3},
  {id: 'stop4', label: 'Відпустка', minIndex: 4},
  {id: 'story', label: 'Моя казка', minIndex: 5},
];

export const TopBar: React.FC<TopBarProps> = ({
  currentStage,
  highestUnlockedIndex,
  onNavigate,
  onRequestReset,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#dbe5f0] bg-[#fafbfd]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => onNavigate('intro')}
          className="font-storybook text-lg font-bold tracking-tight text-[#1e2a3b] whitespace-nowrap shrink-0 hover:text-[#2c609e] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c609e] rounded"
        >
          Таємниці снігової кулі
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Етапи подорожі"
          className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#4b5d75]"
        >
          {NAV_ITEMS.map((item) => {
            const isUnlocked = item.minIndex <= highestUnlockedIndex;
            const isActive = currentStage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c609e] rounded ${
                  isActive
                    ? 'text-[#2c609e] font-semibold'
                    : isUnlocked
                      ? 'text-[#4b5d75] hover:text-[#1e2a3b] cursor-pointer'
                      : 'text-[#9aa9bc] cursor-not-allowed'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#2c609e]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Reset Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-2 rounded-lg border border-[#ccd9e8] bg-white px-3.5 py-2 text-xs font-semibold text-[#364961] hover:bg-[#f1f6fc] hover:border-[#9eb7d4] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c609e]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#5b7290]" aria-hidden="true" />
            <span>Почати спочатку</span>
          </button>
        </div>
      </div>
    </header>
  );
};
