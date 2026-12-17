import React, {useState} from 'react';
import {ArrowRight, Sparkles} from 'lucide-react';
import {HERO_SNOWGLOBE_IMAGE, STOPS} from '../data/stops';
import {StageId} from '../types/story';

interface IntroScreenProps {
  hasSavedProgress: boolean;
  savedStage: StageId;
  onStartJourney: () => void;
  onContinueJourney: () => void;
}

const INNER_FLURRY_PARTICLES = [
  {id: 1, left: '24%', top: '18%', size: 5, duration: '3.4s', delay: '0s', drift: '14px'},
  {id: 2, left: '38%', top: '12%', size: 7, duration: '4.1s', delay: '0.6s', drift: '-10px'},
  {id: 3, left: '52%', top: '16%', size: 5, duration: '3.8s', delay: '1.1s', drift: '12px'},
  {id: 4, left: '66%', top: '20%', size: 6, duration: '3.2s', delay: '0.3s', drift: '-14px'},
  {id: 5, left: '30%', top: '28%', size: 4, duration: '4.4s', delay: '1.5s', drift: '10px'},
  {id: 6, left: '58%', top: '25%', size: 6, duration: '3.9s', delay: '0.9s', drift: '-8px'},
  {id: 7, left: '46%', top: '14%', size: 5, duration: '3.5s', delay: '1.8s', drift: '16px'},
  {id: 8, left: '72%', top: '30%', size: 4, duration: '4.2s', delay: '0.4s', drift: '-12px'},
];

export const IntroScreen: React.FC<IntroScreenProps> = ({
  hasSavedProgress,
  savedStage,
  onStartJourney,
  onContinueJourney,
}) => {
  const [isShaking, setIsShaking] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const triggerShake = () => {
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
    });
    setTimeout(() => setIsShaking(false), 1600);
  };

  return (
    <section className="animate-stage-reveal relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 lg:pt-10">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Animated Magical Snow Globe Focal Anchor */}
        <div className="flex flex-col items-center lg:col-span-6">
          <div className="relative flex items-center justify-center p-4">
            {/* Periodic soft outer aura */}
            <div
              aria-hidden="true"
              className="animate-globe-glow absolute inset-2 rounded-full bg-gradient-to-tr from-[#c7def6]/60 via-[#e8e3f5]/55 to-[#fef3d6]/45 blur-2xl"
            />

            {/* Interactive Snowglobe Dome */}
            <button
              type="button"
              onClick={triggerShake}
              aria-label="Струснути чарівну снігову кулю"
              className={`group relative cursor-pointer rounded-full p-2 transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2c609e] ${
                isShaking ? 'animate-globe-shake' : 'hover:scale-[1.015]'
              }`}
            >
              <div className="relative h-72 w-72 overflow-hidden rounded-full border-4 border-white/90 bg-[#e9f2fb] shadow-[0_22px_50px_-14px_rgba(44,96,158,0.28)] sm:h-96 sm:w-96">
                {!imgFailed ? (
                  <img
                    src={HERO_SNOWGLOBE_IMAGE}
                    alt="Велика чарівна снігова куля із засніженими будиночками, містком та ліхтариками"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#d8eaf9] to-[#f4f8fd] p-8 text-center">
                    <Sparkles className="h-12 w-12 text-[#2c609e]" aria-hidden="true" />
                    <p className="mt-3 font-storybook text-lg font-semibold text-[#1e2a3b]">
                      Чарівна снігова куля
                    </p>
                  </div>
                )}

                {/* Glass highlight reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/35 via-transparent to-[#2c609e]/10"
                />

                {/* Swirling inner snow particles */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
                >
                  {INNER_FLURRY_PARTICLES.map((p) => (
                    <span
                      key={p.id}
                      className="animate-inner-flurry absolute rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                      style={
                        {
                          left: p.left,
                          top: p.top,
                          width: p.size,
                          height: p.size,
                          '--flurry-duration': isShaking ? '1.3s' : p.duration,
                          '--flurry-delay': p.delay,
                          '--flurry-x': p.drift,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={triggerShake}
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#d2dfee] bg-white/85 px-4 py-2 text-xs font-semibold text-[#36506e] shadow-xs hover:bg-[#eef5fc] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#2c609e]" aria-hidden="true" />
            <span>{isShaking ? 'Сніжинки кружляють...' : 'Натисни, щоб струснути кулю'}</span>
          </button>
        </div>

        {/* Right: Title & Welcome Story Invitation */}
        <div className="lg:col-span-6">
          <p className="text-sm font-semibold tracking-wide text-[#5f5082]">
            Інтерактивна зимова вправа для 3–4 класів
          </p>

          <h1 className="mt-2 font-storybook text-3xl font-bold leading-tight text-[#1e2a3b] sm:text-4xl lg:text-[2.6rem] [text-wrap:balance]">
            Таємниці снігової кулі. Створи власну зимову історію
          </h1>

          <div className="mt-6 space-y-4 rounded-2xl border border-[#dbe5f0] bg-white/90 p-6 text-base leading-relaxed text-[#2d3b4e] shadow-[0_10px_30px_-16px_rgba(30,42,59,0.14)] sm:p-7">
            <p className="font-storybook text-lg font-semibold text-[#2c609e]">
              Привіт, маленький мандрівнику!
            </p>
            <p>
              Уяви, що ти потрапив усередину чарівної снігової кулі. Тут є маленький засніжений світ, затишні будиночки, ліхтарики та безліч таємниць.
            </p>
            <p className="font-semibold text-[#1e2a3b]">
              Але ця історія ще не написана!
            </p>
            <p>
              Саме ти станеш її автором. Відповідай на запитання, фантазуй, додавай цікаві подробиці — і поступово створюй власну зимову казку.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            {hasSavedProgress ? (
              <>
                <button
                  type="button"
                  onClick={onContinueJourney}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#2c609e] px-6 py-3.5 text-base font-semibold text-white shadow-[0_10px_24px_-8px_rgba(44,96,158,0.45)] hover:bg-[#234e82] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c609e]"
                >
                  <span>Продовжити подорож</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onStartJourney}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#c7d6e6] bg-white px-5 py-3.5 text-sm font-semibold text-[#33465e] hover:bg-[#f2f6fb] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>До першої зупинки</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onStartJourney}
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#2c609e] px-7 py-3.5 text-base font-semibold text-white shadow-[0_10px_24px_-8px_rgba(44,96,158,0.45)] hover:bg-[#234e82] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c609e]"
              >
                <span>Почати подорож</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Four Creative Stops Overview Strip */}
      <div className="mt-12 border-t border-[#dde6f1] pt-8">
        <p className="text-xs font-semibold tracking-wide text-[#5a6d85]">
          Попереду — чотири творчі зупинки та народження твоєї книжечки
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STOPS.map((stop) => (
            <div
              key={stop.id}
              className="rounded-xl border border-[#e0e8f2] bg-white/80 p-4 transition-colors hover:border-[#bdd1e6]"
            >
              <div className="text-xs font-semibold text-[#2c609e]">
                Зупинка {stop.number}
              </div>
              <h2 className="mt-1 font-storybook text-base font-bold text-[#1e2a3b]">
                {stop.shortTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#52647c]">
                {stop.question}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
