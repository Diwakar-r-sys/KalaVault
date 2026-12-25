import { useState } from 'react';

interface HeroWireSectionProps {
  totalSkills: number;
  onExplore: () => void;
}

const WIRE_CARDS = [
  {
    label: '2D Art',
    subtitle: 'Linework & vectors',
    image: '/src/assets/images/skill_2d_illustration_1798172655390.jpg',
    rotate: '-7deg',
    offsetY: '18px',
  },
  {
    label: '3D Scenes',
    subtitle: 'Cutaways & rigs',
    image: '/src/assets/images/skill_3d_explainer_1798172655851.jpg',
    rotate: '-4deg',
    offsetY: '36px',
  },
  {
    label: 'Documents',
    subtitle: 'PDFs, SOPs & grids',
    image: '/src/assets/images/skill_documents_kit_1798172656710.jpg',
    rotate: '0deg',
    offsetY: '48px',
  },
  {
    label: 'Video',
    subtitle: 'Motion & grading',
    image: '/src/assets/images/skill_video_motion_1798172657389.jpg',
    rotate: '3.5deg',
    offsetY: '36px',
  },
  {
    label: 'Prompts',
    subtitle: 'Worlds & workflows',
    image: '/src/assets/images/skill_3d_character_1798172657530.jpg',
    rotate: '6.5deg',
    offsetY: '18px',
  },
  {
    label: 'Templates',
    subtitle: 'UI kits & systems',
    image: '/src/assets/images/skill_ui_templates_1798172658128.jpg',
    rotate: '8deg',
    offsetY: '2px',
  },
];

function WireCategoryCard({
  card,
  onClick,
}: {
  card: (typeof WIRE_CARDS)[number];
  onClick: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        transform: `translateY(${card.offsetY}) rotate(${card.rotate})`,
      }}
      className="group relative flex flex-col w-[168px] sm:w-[186px] bg-white rounded-2xl p-2.5 shadow-[0_10px_28px_-12px_rgba(17,19,18,0.16)] border border-[#E5E3DC] transition-transform duration-200 ease-out hover:-translate-y-1 hover:rotate-0 hover:shadow-[0_18px_36px_-12px_rgba(17,19,18,0.22)] cursor-pointer text-left shrink-0"
    >
      <span
        aria-hidden="true"
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-7 rounded-[4px] bg-[#12B76A] shadow-sm flex items-start justify-center pt-1.5"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#F8F7F4]" />
      </span>

      <div className="w-full aspect-[4/3] rounded-[10px] overflow-hidden bg-[#F1F0EC]">
        {!imgFailed ? (
          <img
            src={card.image}
            alt={card.label}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#E9F7F0] text-[#111312] font-display font-semibold text-sm">
            {card.label}
          </div>
        )}
      </div>

      <div className="pt-2.5 pb-1 px-1">
        <div className="font-display text-sm font-semibold text-[#111312] leading-tight truncate">
          {card.label}
        </div>
        <div className="text-[12px] text-[#6E7370] mt-0.5 truncate">{card.subtitle}</div>
      </div>
    </button>
  );
}

export function HeroWireSection({ totalSkills, onExplore }: HeroWireSectionProps) {
  return (
    <section id="hero" className="relative pt-14 pb-20 md:pt-20 md:pb-24 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(18,183,106,0.06),transparent_65%)]"
      />

      <div className="relative max-w-[1280px] mx-auto px-6 text-center">
        <p className="text-xs font-medium tracking-wide text-[#525654] mb-5">
          {totalSkills > 0 ? `${totalSkills} live skills` : 'Curated skill library'}
          <span aria-hidden="true" className="mx-2 text-[#B8B5AC]">·</span>
          Instant video previews
          <span aria-hidden="true" className="mx-2 text-[#B8B5AC]">·</span>
          Direct .zip downloads
        </p>

        <h1
          className="font-display font-bold tracking-[-0.03em] leading-[1.03] text-[#111312] max-w-3xl mx-auto"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)', textWrap: 'balance' }}
        >
          Creative <span className="text-[#12B76A]">skills</span> ready to watch and download
        </h1>

        <p className="mt-5 text-[16px] md:text-[17px] text-[#525654] max-w-xl mx-auto leading-relaxed">
          Preview each skill directly on hover or tap, then download the complete ZIP package in one click.
        </p>

        <div className="mt-8 flex items-center justify-center">
          <button
            type="button"
            onClick={onExplore}
            className="px-6 py-3 text-sm font-semibold rounded-full bg-[#12B76A] text-white hover:bg-[#0E9C58] transition-colors cursor-pointer"
          >
            Explore Skills
          </button>
        </div>
      </div>

      {/* Signature curved catenary wire with clipped hanging cards */}
      <div id="categories" className="relative mt-14 md:mt-16 w-full">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="hidden md:block absolute top-0 left-0 w-full h-24 pointer-events-none"
        >
          <path
            d="M -20 14 Q 720 124 1460 14"
            fill="none"
            stroke="#C9C5BB"
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative max-w-[1380px] mx-auto px-6 pt-3 pb-16 overflow-x-auto no-scrollbar">
          <div className="flex items-start justify-start md:justify-center gap-5 min-w-max mx-auto px-2">
            {WIRE_CARDS.map((card) => (
              <WireCategoryCard key={card.label} card={card} onClick={onExplore} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
