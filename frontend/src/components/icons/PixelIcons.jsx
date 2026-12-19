const PALETTE = {
  black: '#202020',
  white: '#FFFFFF',
  cream: '#EAEADD',
  grey: '#C9C9BB',
  darkGrey: '#555555',
  midGrey: '#888888',
  blue: '#304D87',
  teal: '#397F7D',
  tealLight: '#55918D',
  yellow: '#E4C64E',
};

function SvgIcon({ size = 44, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function PixelIcon({ name = 'placeholder', size = 44 }) {
  switch (name) {
    case 'disk':
      return (
        <SvgIcon size={size}>
          {/* 3.5" Floppy Disk */}
          <rect x="2" y="1" width="11" height="14" fill={PALETTE.blue} />
          <rect x="13" y="2" width="1" height="13" fill={PALETTE.black} />
          <rect x="2" y="1" width="11" height="1" fill={PALETTE.black} />
          <rect x="1" y="2" width="1" height="13" fill={PALETTE.black} />
          <rect x="2" y="14" width="11" height="1" fill={PALETTE.black} />
          {/* Metal shutter */}
          <rect x="4" y="2" width="7" height="5" fill={PALETTE.grey} />
          <rect x="4" y="2" width="7" height="1" fill={PALETTE.white} />
          <rect x="8" y="3" width="2" height="3" fill={PALETTE.darkGrey} />
          {/* Label */}
          <rect x="3" y="8" width="10" height="5" fill={PALETTE.cream} />
          <rect x="4" y="9" width="8" height="1" fill={PALETTE.darkGrey} />
          <rect x="4" y="11" width="6" height="1" fill={PALETTE.midGrey} />
        </SvgIcon>
      );

    case 'docs':
      return (
        <SvgIcon size={size}>
          {/* Yellow Folder */}
          <rect x="2" y="3" width="5" height="2" fill={PALETTE.yellow} />
          <rect x="2" y="2" width="5" height="1" fill={PALETTE.black} />
          <rect x="1" y="3" width="1" height="10" fill={PALETTE.black} />
          <rect x="7" y="3" width="1" height="1" fill={PALETTE.black} />
          <rect x="2" y="4" width="12" height="9" fill={PALETTE.yellow} />
          <rect x="8" y="4" width="6" height="1" fill={PALETTE.black} />
          <rect x="14" y="5" width="1" height="8" fill={PALETTE.black} />
          <rect x="2" y="13" width="12" height="1" fill={PALETTE.black} />
          {/* Highlight & inner paper */}
          <rect x="2" y="5" width="11" height="1" fill={PALETTE.white} />
          <rect x="3" y="6" width="10" height="6" fill={PALETTE.yellow} />
          <rect x="2" y="12" width="12" height="1" fill={PALETTE.darkGrey} />
        </SvgIcon>
      );

    case 'calculator':
      return (
        <SvgIcon size={size}>
          {/* Calculator body */}
          <rect x="3" y="1" width="10" height="14" fill={PALETTE.grey} />
          <rect x="3" y="1" width="10" height="1" fill={PALETTE.black} />
          <rect x="3" y="14" width="10" height="1" fill={PALETTE.black} />
          <rect x="2" y="2" width="1" height="12" fill={PALETTE.black} />
          <rect x="13" y="2" width="1" height="12" fill={PALETTE.black} />
          {/* LCD screen */}
          <rect x="4" y="3" width="8" height="3" fill={PALETTE.teal} />
          <rect x="4" y="3" width="8" height="1" fill={PALETTE.black} />
          <rect x="9" y="4" width="2" height="1" fill={PALETTE.cream} />
          {/* Keypad */}
          <rect x="4" y="7" width="2" height="2" fill={PALETTE.cream} />
          <rect x="7" y="7" width="2" height="2" fill={PALETTE.cream} />
          <rect x="10" y="7" width="2" height="2" fill={PALETTE.blue} />
          <rect x="4" y="10" width="2" height="2" fill={PALETTE.cream} />
          <rect x="7" y="10" width="2" height="2" fill={PALETTE.cream} />
          <rect x="10" y="10" width="2" height="3" fill={PALETTE.yellow} />
        </SvgIcon>
      );

    case 'internet-explorer':
      return (
        <SvgIcon size={size}>
          <circle cx="8" cy="8" r="6" fill={PALETTE.teal} stroke={PALETTE.black} strokeWidth="1" />
          <path
            d="M3 7h10M4 10h8M8 2c-2 2-2 10 0 12M8 2c2 2 2 10 0 12"
            fill="none"
            stroke={PALETTE.cream}
            strokeWidth="1"
          />
          <path d="M2 9h12" fill="none" stroke={PALETTE.yellow} strokeWidth="1" />
          <rect x="6" y="5" width="4" height="1" fill={PALETTE.white} />
          <rect x="5" y="6" width="1" height="1" fill={PALETTE.white} />
          <rect x="10" y="6" width="1" height="1" fill={PALETTE.white} />
          <rect x="5" y="7" width="6" height="1" fill={PALETTE.white} />
          <rect x="5" y="8" width="1" height="1" fill={PALETTE.white} />
          <rect x="6" y="9" width="4" height="1" fill={PALETTE.white} />
        </SvgIcon>
      );

    case 'bin':
      return (
        <SvgIcon size={size}>
          {/* Trash Bin */}
          <rect x="6" y="1" width="4" height="1" fill={PALETTE.black} />
          <rect x="3" y="2" width="10" height="2" fill={PALETTE.grey} />
          <rect x="3" y="2" width="10" height="1" fill={PALETTE.black} />
          <rect x="2" y="3" width="1" height="1" fill={PALETTE.black} />
          <rect x="13" y="3" width="1" height="1" fill={PALETTE.black} />
          <rect x="3" y="4" width="10" height="10" fill={PALETTE.cream} />
          <rect x="3" y="4" width="1" height="10" fill={PALETTE.black} />
          <rect x="12" y="4" width="1" height="10" fill={PALETTE.black} />
          <rect x="3" y="14" width="10" height="1" fill={PALETTE.black} />
          {/* Vertical ribs */}
          <rect x="5" y="6" width="1" height="6" fill={PALETTE.darkGrey} />
          <rect x="8" y="6" width="1" height="6" fill={PALETTE.darkGrey} />
          <rect x="10" y="6" width="1" height="6" fill={PALETTE.darkGrey} />
        </SvgIcon>
      );

    case 'printer':
      return (
        <SvgIcon size={size}>
          {/* Paper top */}
          <rect x="4" y="1" width="8" height="4" fill={PALETTE.white} />
          <rect x="4" y="1" width="8" height="1" fill={PALETTE.black} />
          <rect x="4" y="2" width="1" height="3" fill={PALETTE.black} />
          <rect x="11" y="2" width="1" height="3" fill={PALETTE.black} />
          {/* Printer body */}
          <rect x="2" y="5" width="12" height="6" fill={PALETTE.grey} />
          <rect x="2" y="5" width="12" height="1" fill={PALETTE.black} />
          <rect x="1" y="6" width="1" height="5" fill={PALETTE.black} />
          <rect x="14" y="6" width="1" height="5" fill={PALETTE.black} />
          <rect x="2" y="11" width="12" height="1" fill={PALETTE.black} />
          <rect x="11" y="7" width="2" height="1" fill={PALETTE.tealLight} />
          {/* Paper tray */}
          <rect x="4" y="11" width="8" height="4" fill={PALETTE.cream} />
          <rect x="4" y="14" width="8" height="1" fill={PALETTE.black} />
          <rect x="5" y="12" width="6" height="1" fill={PALETTE.darkGrey} />
        </SvgIcon>
      );

    case 'clock':
      return (
        <SvgIcon size={size}>
          {/* Square retro clock */}
          <rect x="2" y="2" width="12" height="12" fill={PALETTE.grey} />
          <rect x="2" y="1" width="12" height="1" fill={PALETTE.black} />
          <rect x="2" y="14" width="12" height="1" fill={PALETTE.black} />
          <rect x="1" y="2" width="1" height="12" fill={PALETTE.black} />
          <rect x="14" y="2" width="1" height="12" fill={PALETTE.black} />
          {/* Clock face */}
          <rect x="3" y="3" width="10" height="10" fill={PALETTE.cream} />
          <rect x="7" y="4" width="2" height="1" fill={PALETTE.darkGrey} />
          <rect x="7" y="11" width="2" height="1" fill={PALETTE.darkGrey} />
          <rect x="4" y="7" width="1" height="2" fill={PALETTE.darkGrey} />
          <rect x="11" y="7" width="1" height="2" fill={PALETTE.darkGrey} />
          {/* Hands */}
          <rect x="7" y="5" width="1" height="4" fill={PALETTE.black} />
          <rect x="7" y="8" width="4" height="1" fill={PALETTE.blue} />
        </SvgIcon>
      );

    case 'colors':
      return (
        <SvgIcon size={size}>
          {/* Paint / Color swatches */}
          <rect x="2" y="2" width="12" height="12" fill={PALETTE.grey} />
          <rect x="2" y="1" width="12" height="1" fill={PALETTE.black} />
          <rect x="2" y="14" width="12" height="1" fill={PALETTE.black} />
          <rect x="1" y="2" width="1" height="12" fill={PALETTE.black} />
          <rect x="14" y="2" width="1" height="12" fill={PALETTE.black} />
          <rect x="3" y="3" width="5" height="5" fill={PALETTE.blue} />
          <rect x="8" y="3" width="5" height="5" fill={PALETTE.yellow} />
          <rect x="3" y="8" width="5" height="5" fill={PALETTE.teal} />
          <rect x="8" y="8" width="5" height="5" fill={PALETTE.cream} />
          <rect x="7" y="3" width="1" height="10" fill={PALETTE.black} />
          <rect x="3" y="7" width="10" height="1" fill={PALETTE.black} />
        </SvgIcon>
      );

    case 'about':
      return (
        <SvgIcon size={size}>
          {/* Retro Monitor */}
          <rect x="2" y="2" width="12" height="9" fill={PALETTE.grey} />
          <rect x="2" y="1" width="12" height="1" fill={PALETTE.black} />
          <rect x="1" y="2" width="1" height="9" fill={PALETTE.black} />
          <rect x="14" y="2" width="1" height="9" fill={PALETTE.black} />
          <rect x="2" y="11" width="12" height="1" fill={PALETTE.black} />
          <rect x="3" y="3" width="10" height="7" fill={PALETTE.teal} />
          <rect x="4" y="4" width="4" height="1" fill={PALETTE.white} />
          <rect x="5" y="12" width="6" height="2" fill={PALETTE.darkGrey} />
          <rect x="3" y="14" width="10" height="1" fill={PALETTE.black} />
        </SvgIcon>
      );

    case 'speaker':
      return (
        <SvgIcon size={size}>
          <rect x="2" y="6" width="3" height="4" fill={PALETTE.black} />
          <rect x="5" y="4" width="2" height="8" fill={PALETTE.black} />
          <rect x="7" y="3" width="2" height="10" fill={PALETTE.darkGrey} />
          <rect x="11" y="5" width="1" height="6" fill={PALETTE.black} />
          <rect x="13" y="4" width="1" height="8" fill={PALETTE.black} />
        </SvgIcon>
      );

    case 'kaku':
      return (
        <SvgIcon size={size}>
          {/* 4-pane KAKU OS pixel flag */}
          <rect x="1" y="1" width="14" height="14" fill={PALETTE.black} />
          <rect x="2" y="2" width="5" height="5" fill={PALETTE.teal} />
          <rect x="9" y="2" width="5" height="5" fill={PALETTE.yellow} />
          <rect x="2" y="9" width="5" height="5" fill={PALETTE.blue} />
          <rect x="9" y="9" width="5" height="5" fill={PALETTE.cream} />
          <rect x="7" y="2" width="2" height="12" fill={PALETTE.black} />
          <rect x="2" y="7" width="12" height="2" fill={PALETTE.black} />
        </SvgIcon>
      );

    case 'search':
      return (
        <SvgIcon size={size}>
          {/* Pixel magnifying glass */}
          <rect x="4" y="2" width="5" height="1" fill={PALETTE.black} />
          <rect x="3" y="3" width="1" height="1" fill={PALETTE.black} />
          <rect x="9" y="3" width="1" height="1" fill={PALETTE.black} />
          <rect x="2" y="4" width="1" height="5" fill={PALETTE.black} />
          <rect x="10" y="4" width="1" height="5" fill={PALETTE.black} />
          <rect x="3" y="9" width="1" height="1" fill={PALETTE.black} />
          <rect x="9" y="9" width="1" height="1" fill={PALETTE.black} />
          <rect x="4" y="10" width="5" height="1" fill={PALETTE.black} />
          <rect x="4" y="4" width="5" height="5" fill={PALETTE.tealLight} />
          <rect x="4" y="4" width="2" height="2" fill={PALETTE.white} />
          <rect x="10" y="10" width="2" height="2" fill={PALETTE.darkGrey} />
          <rect x="12" y="12" width="2" height="2" fill={PALETTE.black} />
        </SvgIcon>
      );

    case 'programs':
      return (
        <SvgIcon size={size}>
          <rect x="2" y="3" width="5" height="2" fill={PALETTE.yellow} />
          <rect x="1" y="4" width="14" height="9" fill={PALETTE.yellow} />
          <rect x="2" y="2" width="5" height="1" fill={PALETTE.black} />
          <rect x="1" y="3" width="1" height="10" fill={PALETTE.black} />
          <rect x="14" y="4" width="1" height="9" fill={PALETTE.black} />
          <rect x="1" y="13" width="14" height="1" fill={PALETTE.black} />
          <rect x="5" y="6" width="6" height="5" fill={PALETTE.blue} />
          <rect x="6" y="7" width="4" height="3" fill={PALETTE.white} />
        </SvgIcon>
      );

    case 'settings':
      return (
        <SvgIcon size={size}>
          <rect x="6" y="2" width="4" height="12" fill={PALETTE.grey} />
          <rect x="2" y="6" width="12" height="4" fill={PALETTE.grey} />
          <rect x="4" y="4" width="8" height="8" fill={PALETTE.darkGrey} />
          <rect x="6" y="6" width="4" height="4" fill={PALETTE.cream} />
          <rect x="7" y="7" width="2" height="2" fill={PALETTE.black} />
        </SvgIcon>
      );

    case 'windows':
      return (
        <SvgIcon size={size}>
          <rect x="2" y="2" width="9" height="8" fill={PALETTE.cream} />
          <rect x="2" y="2" width="9" height="2" fill={PALETTE.darkGrey} />
          <rect x="5" y="6" width="9" height="8" fill={PALETTE.cream} />
          <rect x="5" y="6" width="9" height="2" fill={PALETTE.blue} />
          <rect x="5" y="13" width="9" height="1" fill={PALETTE.black} />
          <rect x="13" y="6" width="1" height="8" fill={PALETTE.black} />
        </SvgIcon>
      );

    case 'restart':
      return (
        <SvgIcon size={size}>
          <rect x="4" y="3" width="8" height="2" fill={PALETTE.teal} />
          <rect x="3" y="5" width="2" height="6" fill={PALETTE.teal} />
          <rect x="11" y="5" width="2" height="6" fill={PALETTE.teal} />
          <rect x="4" y="11" width="8" height="2" fill={PALETTE.teal} />
          <rect x="10" y="2" width="3" height="3" fill={PALETTE.black} />
        </SvgIcon>
      );

    case 'shutdown':
      return (
        <SvgIcon size={size}>
          <rect x="7" y="2" width="2" height="6" fill={PALETTE.black} />
          <rect x="4" y="4" width="2" height="2" fill={PALETTE.black} />
          <rect x="10" y="4" width="2" height="2" fill={PALETTE.black} />
          <rect x="3" y="6" width="2" height="5" fill={PALETTE.black} />
          <rect x="11" y="6" width="2" height="5" fill={PALETTE.black} />
          <rect x="4" y="11" width="8" height="2" fill={PALETTE.black} />
        </SvgIcon>
      );

    case 'drive':
      return (
        <SvgIcon size={size}>
          <rect x="2" y="4" width="12" height="8" fill={PALETTE.grey} />
          <rect x="2" y="4" width="12" height="1" fill={PALETTE.black} />
          <rect x="2" y="11" width="12" height="1" fill={PALETTE.black} />
          <rect x="2" y="4" width="1" height="8" fill={PALETTE.black} />
          <rect x="13" y="4" width="1" height="8" fill={PALETTE.black} />
          <rect x="4" y="7" width="5" height="1" fill={PALETTE.darkGrey} />
          <rect x="10" y="7" width="2" height="2" fill={PALETTE.tealLight} />
        </SvgIcon>
      );

    case 'placeholder':
    default:
      return (
        <SvgIcon size={size}>
          {/* Generic retro window icon */}
          <rect x="2" y="2" width="12" height="12" fill={PALETTE.cream} />
          <rect x="2" y="1" width="12" height="1" fill={PALETTE.black} />
          <rect x="2" y="14" width="12" height="1" fill={PALETTE.black} />
          <rect x="1" y="2" width="1" height="12" fill={PALETTE.black} />
          <rect x="14" y="2" width="1" height="12" fill={PALETTE.black} />
          <rect x="2" y="2" width="12" height="3" fill={PALETTE.darkGrey} />
          <rect x="12" y="3" width="1" height="1" fill={PALETTE.white} />
          <rect x="4" y="7" width="8" height="1" fill={PALETTE.darkGrey} />
          <rect x="4" y="9" width="6" height="1" fill={PALETTE.darkGrey} />
          <rect x="4" y="11" width="4" height="1" fill={PALETTE.blue} />
        </SvgIcon>
      );
  }
}
