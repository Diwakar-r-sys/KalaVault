import { useState } from 'react';
import { Download, Play, X } from 'lucide-react';
import { SkillRecord } from '../types';
import {
  getDownloadUrl,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  isDirectVideoUrl,
} from '../lib/videoUtils';

interface SkillCardProps {
  skill: SkillRecord;
  isPlaying: boolean;
  onPlay: (skillId: string) => void;
  onStop: () => void;
}

export function SkillCard({ skill, isPlaying, onPlay, onStop }: SkillCardProps) {
  const [thumbQuality, setThumbQuality] = useState<'maxresdefault' | 'hqdefault'>('maxresdefault');
  const [thumbFailed, setThumbFailed] = useState(false);
  const [hovered, setHovered] = useState(false);

  const ytThumb = getYouTubeThumbnailUrl(skill.videoUrl, thumbQuality);
  const displayThumb = skill.imageUrl?.trim() || ytThumb;
  const ytEmbed = getYouTubeEmbedUrl(skill.videoUrl, true);
  const directMp4 = isDirectVideoUrl(skill.videoUrl);
  const downloadHref = getDownloadUrl(skill.zipUrl);

  const showPlayer = isPlaying || hovered;

  const handleThumbError = () => {
    if (!skill.imageUrl && thumbQuality === 'maxresdefault') {
      setThumbQuality('hqdefault');
    } else {
      setThumbFailed(true);
    }
  };

  return (
    <article
      onMouseEnter={() => {
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          setHovered(true);
          onPlay(skill.id);
        }
      }}
      onMouseLeave={() => {
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          setHovered(false);
          if (isPlaying) onStop();
        }
      }}
      className="group flex flex-col bg-white border border-[#E5E3DC] rounded-2xl overflow-hidden transition-shadow duration-200 hover:shadow-[0_16px_38px_-16px_rgba(17,19,18,0.2)]"
    >
      {/* Video / Auto-Thumbnail Viewport */}
      <div className="relative w-full aspect-video bg-[#111312] overflow-hidden">
        {showPlayer ? (
          <>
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
                setHovered(false);
                onStop();
              }}
              aria-label={`Close video preview for ${skill.name}`}
              className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-[#111312]/80 text-white hover:bg-[#111312] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onPlay(skill.id)}
            aria-label={`Play preview for ${skill.name}`}
            className="relative w-full h-full block cursor-pointer text-left"
          >
            {displayThumb && !thumbFailed ? (
              <img
                src={displayThumb}
                alt={skill.name}
                referrerPolicy="no-referrer"
                onError={handleThumbError}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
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
              <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#1C211E] text-white text-center">
                <span className="font-display text-lg font-semibold leading-snug line-clamp-2">
                  {skill.name}
                </span>
              </div>
            )}

            {/* Measured dark scrim + play button */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent flex items-center justify-center"
            >
              <span className="w-14 h-14 rounded-full bg-white/95 text-[#111312] shadow-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <Play className="w-6 h-6 fill-[#111312] ml-0.5" />
              </span>
            </div>
          </button>
        )}
      </div>

      {/* Card Body: Clean Skill Name + Clear Download Button */}
      <div className="flex flex-col flex-1 justify-between gap-4 p-4 sm:p-5">
        <h3 className="font-display text-[17px] font-semibold leading-snug text-[#111312] line-clamp-2">
          {skill.name}
        </h3>

        <a
          href={downloadHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#12B76A] hover:bg-[#0E9C58] text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" />
          Download Skill (.zip)
        </a>
      </div>
    </article>
  );
}
