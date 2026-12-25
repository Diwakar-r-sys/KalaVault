import { useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Play, X } from 'lucide-react';
import { SkillRecord } from '../types';
import {
  getDownloadUrl,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  isDirectVideoUrl,
} from '../lib/videoUtils';

interface ShowcaseCarouselProps {
  skills: SkillRecord[];
  activePlayingId: string | null;
  onPlay: (skillId: string) => void;
  onStop: () => void;
}

function CarouselMedia({
  skill,
  isCenter,
  isPlaying,
  onPlay,
  onStop,
}: {
  skill: SkillRecord;
  isCenter: boolean;
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
}) {
  const [thumbQuality, setThumbQuality] = useState<'maxresdefault' | 'hqdefault'>('maxresdefault');
  const [thumbFailed, setThumbFailed] = useState(false);

  const ytThumb = getYouTubeThumbnailUrl(skill.videoUrl, thumbQuality);
  const displayThumb = skill.imageUrl?.trim() || ytThumb;
  const ytEmbed = getYouTubeEmbedUrl(skill.videoUrl, true);
  const directMp4 = isDirectVideoUrl(skill.videoUrl);

  if (isCenter && isPlaying) {
    return (
      <div className="relative w-full h-full bg-black">
        {ytEmbed ? (
          <iframe
            src={ytEmbed}
            title={skill.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <video
            src={skill.videoUrl}
            controls
            autoPlay
            playsInline
            className="w-full h-full object-contain bg-black"
          />
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onStop();
          }}
          aria-label={`Close video preview for ${skill.name}`}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-[#111312]/80 text-white hover:bg-[#111312] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => {
        if (isCenter) onPlay();
      }}
      className="relative w-full h-full bg-[#181B19]"
    >
      {displayThumb && !thumbFailed ? (
        <img
          src={displayThumb}
          alt={skill.name}
          referrerPolicy="no-referrer"
          onError={() => {
            if (!skill.imageUrl && thumbQuality === 'maxresdefault') {
              setThumbQuality('hqdefault');
            } else {
              setThumbFailed(true);
            }
          }}
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : directMp4 ? (
        <video
          src={`${skill.videoUrl}#t=0.5`}
          preload="metadata"
          muted
          playsInline
          className="w-full h-full object-cover pointer-events-none"
        />
      ) : (
        <div className="w-full h-full flex flex-col justify-end p-6 text-white">
          <span className="font-display text-xl font-bold leading-tight">{skill.name}</span>
        </div>
      )}

      {isCenter && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent flex items-center justify-center"
        >
          <span className="w-14 h-14 rounded-full bg-white/95 text-[#111312] shadow-lg flex items-center justify-center">
            <Play className="w-6 h-6 fill-[#111312] ml-0.5" />
          </span>
        </div>
      )}
    </div>
  );
}

export function ShowcaseCarousel({
  skills,
  activePlayingId,
  onPlay,
  onStop,
}: ShowcaseCarouselProps) {
  const items = skills.slice(0, 8);
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  const safeIndex = activeIndex % items.length;
  const activeSkill = items[safeIndex];
  const centerPlayKey = `carousel:${activeSkill.id}`;
  const isCenterPlaying = activePlayingId === centerPlayKey;

  const handlePrev = () => {
    onStop();
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    onStop();
    setActiveIndex((prev) => (prev + 1) % items.length);
  };

  const getRelativeOffset = (index: number): number => {
    const len = items.length;
    let diff = index - safeIndex;
    if (diff > len / 2) diff -= len;
    if (diff < -len / 2) diff += len;
    return diff;
  };

  return (
    <section
      id="showcase"
      className="bg-[#F1F0EC] border-y border-[#E5E3DC] py-16 md:py-22 overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#111312]">
            {activeSkill.name}
          </h2>
          <div className="mt-4">
            <a
              href={getDownloadUrl(activeSkill.zipUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#12B76A] hover:bg-[#0E9C58] text-white text-sm font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              Download Skill (.zip)
            </a>
          </div>
        </div>

        <div
          className="relative h-[260px] sm:h-[310px] flex items-center justify-center"
          style={{ perspective: '1400px' }}
        >
          {items.map((skill, idx) => {
            const offset = getRelativeOffset(idx);
            const abs = Math.abs(offset);
            if (abs > 2) return null;

            const translateX = offset * 280;
            const translateZ = abs === 0 ? 0 : abs === 1 ? -120 : -240;
            const rotateY = offset === 0 ? 0 : offset < 0 ? 15 : -15;
            const scale = abs === 0 ? 1 : abs === 1 ? 0.86 : 0.72;
            const opacity = abs === 0 ? 1 : abs === 1 ? 0.88 : 0.65;
            const zIndex = 30 - abs * 10;
            const isCenter = offset === 0;

            return (
              <div
                key={skill.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (!isCenter) {
                    onStop();
                    setActiveIndex(idx);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isCenter) {
                      onPlay(centerPlayKey);
                    } else {
                      onStop();
                      setActiveIndex(idx);
                    }
                  }
                }}
                style={{
                  transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
                className="absolute w-[310px] sm:w-[440px] aspect-video rounded-[20px] overflow-hidden bg-white shadow-[0_24px_50px_-20px_rgba(17,19,18,0.28)] border border-black/5 transition-[transform,opacity] duration-300 ease-out cursor-pointer"
              >
                <CarouselMedia
                  skill={skill}
                  isCenter={isCenter}
                  isPlaying={isCenterPlaying}
                  onPlay={() => onPlay(centerPlayKey)}
                  onStop={onStop}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous showcase skill"
            className="w-10 h-10 rounded-full border border-[#D4D1C7] bg-transparent text-[#525654] hover:border-[#111312] hover:text-[#111312] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next showcase skill"
            className="h-10 px-6 rounded-full bg-[#12B76A] hover:bg-[#0E9C58] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
