interface LooperLogoProps {
  inverted?: boolean;
  className?: string;
}

const PROPORIX_LOGO_SRC = '/assets/aistudio/WhatsApp_Image_2026-12-25_at_14.21.11_dbf5f6a4.jpeg';

export function LooperLogo({ inverted = false, className = '' }: LooperLogoProps) {
  if (inverted) {
    return (
      <span
        className={`inline-flex items-center justify-center bg-white rounded-xl px-2.5 h-12 overflow-hidden select-none whitespace-nowrap shrink-0 shadow-xs ${className}`}
      >
        <img
          src={PROPORIX_LOGO_SRC}
          alt="PROPORIX"
          className="h-14 w-auto object-contain block scale-[1.18]"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center h-12 w-24 overflow-hidden select-none whitespace-nowrap shrink-0 ${className}`}
    >
      <img
        src={PROPORIX_LOGO_SRC}
        alt="PROPORIX"
        className="h-16 w-auto object-contain block scale-[1.18] mix-blend-multiply"
      />
    </span>
  );
}
