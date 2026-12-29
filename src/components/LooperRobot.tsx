interface LooperRobotProps {
  size?: 'sm' | 'md' | 'lg';
  mood?: 'idle' | 'thinking' | 'greeting';
  className?: string;
}

const SIZE_MAP: Record<NonNullable<LooperRobotProps['size']>, string> = {
  sm: 'w-8 h-8',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
};

export function LooperRobot({
  size = 'md',
  mood = 'idle',
  className = '',
}: LooperRobotProps) {
  const isThinking = mood === 'thinking';
  const isGreeting = mood === 'greeting';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${SIZE_MAP[size]} shrink-0 ${isGreeting || mood === 'idle' ? 'robot-float' : ''} ${className}`}
      aria-hidden="true"
    >
      {/* Antenna stem & glowing tip */}
      <line x1="32" y1="8" x2="32" y2="18" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
      <circle
        cx="32"
        cy="7"
        r="4"
        fill={isThinking ? '#DC2626' : '#059669'}
        className={isThinking ? 'robot-antenna-fast' : 'robot-antenna-tip'}
      />

      {/* Side ear pods */}
      <rect x="8" y="27" width="6" height="14" rx="3" fill="#DC2626" />
      <rect x="50" y="27" width="6" height="14" rx="3" fill="#059669" />

      {/* Waving arm on greeting */}
      {isGreeting && (
        <g className="robot-wave-arm">
          <rect x="52" y="36" width="6" height="14" rx="3" fill="#1D4ED8" />
          <circle cx="55" cy="36" r="3" fill="#10B981" />
        </g>
      )}

      {/* Robot head shell */}
      <rect x="13" y="18" width="38" height="30" rx="11" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />

      {/* Dark navy visor screen */}
      <rect x="18" y="24" width="28" height="16" rx="6" fill="#0B1528" />

      {/* Eyes or thinking equalizer bars */}
      {isThinking ? (
        <g>
          <rect x="24" y="28" width="4" height="9" rx="2" fill="#3B82F6" className="robot-bar-1" />
          <rect x="30" y="28" width="4" height="9" rx="2" fill="#10B981" className="robot-bar-2" />
          <rect x="36" y="28" width="4" height="9" rx="2" fill="#EF4444" className="robot-bar-3" />
        </g>
      ) : (
        <g>
          <rect x="23" y="29" width="6" height="6.5" rx="3" fill="#38BDF8" className="robot-eye" />
          <rect x="35" y="29" width="6" height="6.5" rx="3" fill="#38BDF8" className="robot-eye" />
          {/* Tiny eye shine */}
          <circle cx="25" cy="30.8" r="1" fill="#FFFFFF" />
          <circle cx="37" cy="30.8" r="1" fill="#FFFFFF" />
        </g>
      )}

      {/* Subtle happy visor mouth */}
      {!isThinking && (
        <path
          d="M28 43C29.3 44.3 34.7 44.3 36 43"
          stroke="#059669"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {/* Neck & torso base */}
      <rect x="26" y="48" width="12" height="4" rx="2" fill="#64748B" />
      <rect x="19" y="52" width="26" height="8" rx="4" fill="#1D4ED8" />
      <circle cx="32" cy="56" r="2" fill="#EF4444" />
    </svg>
  );
}
