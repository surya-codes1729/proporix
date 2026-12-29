import { useState } from 'react';
import { Cpu, Code2, Cloud, Bot, Layers } from 'lucide-react';
import { TrackName } from '../types';

interface SafeImageProps {
  src?: string;
  alt: string;
  title?: string;
  track?: TrackName | string;
  accentTone?: 'blue' | 'navy' | 'slate' | 'indigo' | 'teal';
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<SafeImageProps['accentTone']>, string> = {
  blue: 'from-[#0B1528] via-[#132952] to-[#1D4ED8]',
  navy: 'from-[#071022] via-[#0B1528] to-[#1E3A5F]',
  slate: 'from-[#0F172A] via-[#1E293B] to-[#334155]',
  indigo: 'from-[#0B1528] via-[#1E2A5A] to-[#2563EB]',
  teal: 'from-[#0B1528] via-[#0E3A4D] to-[#1D4ED8]',
};

function FallbackIcon({ track }: { track?: string }) {
  if (track === 'Programming') return <Code2 className="w-8 h-8 text-blue-200" strokeWidth={1.6} />;
  if (track === 'Artificial Intelligence') return <Layers className="w-8 h-8 text-blue-200" strokeWidth={1.6} />;
  if (track === 'Hardware & Electronics') return <Cpu className="w-8 h-8 text-blue-200" strokeWidth={1.6} />;
  if (track === 'Robotics & Automation') return <Bot className="w-8 h-8 text-blue-200" strokeWidth={1.6} />;
  if (track === 'Cloud & Data') return <Cloud className="w-8 h-8 text-blue-200" strokeWidth={1.6} />;
  return <Code2 className="w-8 h-8 text-blue-200" strokeWidth={1.6} />;
}

export function SafeImage({
  src,
  alt,
  title,
  track,
  accentTone = 'blue',
  className = 'w-full h-full object-cover',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col justify-between p-5 bg-gradient-to-br ${TONE_CLASSES[accentTone]} text-white overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="looper-card-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="white" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#looper-card-grid)" />
        </svg>
        <div className="relative z-10 flex items-center justify-between">
          <FallbackIcon track={track} />
          <svg width="26" height="16" viewBox="0 0 36 22" fill="none" aria-hidden="true" className="opacity-60">
            <path
              d="M11 4C6.6 4 3 7.1 3 11s3.6 7 8 7c4.5 0 6.5-5 7-7 .5-2 2.5-7 7-7 4.4 0 8 3.1 8 7s-3.6 7-8 7"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="relative z-10">
          {track && <div className="text-[11px] font-medium text-blue-200 tracking-wide mb-1">{track}</div>}
          {title && <div className="text-base font-bold leading-snug text-white line-clamp-2">{title}</div>}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
