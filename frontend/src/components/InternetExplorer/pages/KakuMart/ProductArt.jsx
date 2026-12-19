const C = {
  black: '#202020',
  white: '#FFFFFF',
  cream: '#EAEADD',
  grey: '#C9C9BB',
  dark: '#555555',
  blue: '#304D87',
  teal: '#397F7D',
  tealLight: '#55918D',
  yellow: '#E4C64E',
};

function Frame({ size = 52, children }) {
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

export function ProductArt({ art, size = 52 }) {
  switch (art) {
    case 'floppy':
      return (
        <Frame size={size}>
          <rect x="2" y="1" width="12" height="14" fill={C.blue} />
          <rect x="2" y="1" width="12" height="1" fill={C.black} />
          <rect x="2" y="14" width="12" height="1" fill={C.black} />
          <rect x="1" y="2" width="1" height="12" fill={C.black} />
          <rect x="14" y="2" width="1" height="12" fill={C.black} />
          <rect x="4" y="2" width="7" height="5" fill={C.grey} />
          <rect x="8" y="3" width="2" height="3" fill={C.dark} />
          <rect x="3" y="8" width="10" height="5" fill={C.cream} />
          <rect x="4" y="10" width="8" height="1" fill={C.dark} />
        </Frame>
      );

    case 'keyboard':
      return (
        <Frame size={size}>
          <rect x="1" y="4" width="14" height="8" fill={C.grey} />
          <rect x="1" y="4" width="14" height="1" fill={C.black} />
          <rect x="1" y="11" width="14" height="1" fill={C.black} />
          <rect x="1" y="4" width="1" height="8" fill={C.black} />
          <rect x="14" y="4" width="1" height="8" fill={C.black} />
          <rect x="3" y="6" width="2" height="1" fill={C.cream} />
          <rect x="6" y="6" width="2" height="1" fill={C.cream} />
          <rect x="9" y="6" width="2" height="1" fill={C.cream} />
          <rect x="12" y="6" width="1" height="1" fill={C.blue} />
          <rect x="3" y="8" width="2" height="1" fill={C.cream} />
          <rect x="6" y="8" width="2" height="1" fill={C.cream} />
          <rect x="9" y="8" width="4" height="1" fill={C.cream} />
          <rect x="4" y="10" width="7" height="1" fill={C.white} />
        </Frame>
      );

    case 'crt':
      return (
        <Frame size={size}>
          <rect x="2" y="2" width="12" height="9" fill={C.grey} />
          <rect x="2" y="1" width="12" height="1" fill={C.black} />
          <rect x="1" y="2" width="1" height="9" fill={C.black} />
          <rect x="14" y="2" width="1" height="9" fill={C.black} />
          <rect x="2" y="11" width="12" height="1" fill={C.black} />
          <rect x="3" y="3" width="10" height="7" fill={C.teal} />
          <rect x="4" y="4" width="4" height="1" fill={C.white} />
          <rect x="5" y="12" width="6" height="2" fill={C.dark} />
          <rect x="3" y="14" width="10" height="1" fill={C.black} />
        </Frame>
      );

    case 'mouse':
      return (
        <Frame size={size}>
          <rect x="7" y="1" width="1" height="3" fill={C.black} />
          <rect x="5" y="4" width="6" height="10" fill={C.cream} />
          <rect x="5" y="4" width="6" height="1" fill={C.black} />
          <rect x="5" y="14" width="6" height="1" fill={C.black} />
          <rect x="4" y="5" width="1" height="9" fill={C.black} />
          <rect x="11" y="5" width="1" height="9" fill={C.black} />
          <rect x="7" y="5" width="1" height="4" fill={C.dark} />
          <rect x="5" y="8" width="6" height="1" fill={C.dark} />
        </Frame>
      );

    case 'usb':
      return (
        <Frame size={size}>
          <rect x="6" y="2" width="4" height="3" fill={C.grey} />
          <rect x="6" y="2" width="4" height="1" fill={C.black} />
          <rect x="7" y="3" width="1" height="1" fill={C.black} />
          <rect x="9" y="3" width="1" height="1" fill={C.black} />
          <rect x="5" y="5" width="6" height="9" fill={C.blue} />
          <rect x="5" y="5" width="6" height="1" fill={C.black} />
          <rect x="5" y="14" width="6" height="1" fill={C.black} />
          <rect x="4" y="6" width="1" height="8" fill={C.black} />
          <rect x="11" y="6" width="1" height="8" fill={C.black} />
          <rect x="7" y="8" width="2" height="3" fill={C.yellow} />
        </Frame>
      );

    case 'cd':
      return (
        <Frame size={size}>
          <rect x="4" y="2" width="8" height="12" fill={C.grey} />
          <rect x="2" y="4" width="12" height="8" fill={C.grey} />
          <rect x="3" y="3" width="10" height="10" fill={C.cream} />
          <rect x="4" y="1" width="8" height="1" fill={C.black} />
          <rect x="4" y="14" width="8" height="1" fill={C.black} />
          <rect x="1" y="4" width="1" height="8" fill={C.black} />
          <rect x="14" y="4" width="1" height="8" fill={C.black} />
          <rect x="6" y="6" width="4" height="4" fill={C.teal} />
          <rect x="7" y="7" width="2" height="2" fill={C.white} />
          <rect x="4" y="4" width="2" height="2" fill={C.yellow} />
        </Frame>
      );

    case 'speaker':
      return (
        <Frame size={size}>
          <rect x="4" y="2" width="8" height="12" fill={C.grey} />
          <rect x="4" y="2" width="8" height="1" fill={C.black} />
          <rect x="4" y="14" width="8" height="1" fill={C.black} />
          <rect x="3" y="3" width="1" height="11" fill={C.black} />
          <rect x="12" y="3" width="1" height="11" fill={C.black} />
          <rect x="6" y="4" width="4" height="3" fill={C.dark} />
          <rect x="5" y="8" width="6" height="5" fill={C.black} />
          <rect x="6" y="9" width="4" height="3" fill={C.dark} />
        </Frame>
      );

    case 'mousepad':
    default:
      return (
        <Frame size={size}>
          <rect x="2" y="3" width="12" height="10" fill={C.teal} />
          <rect x="2" y="3" width="12" height="1" fill={C.black} />
          <rect x="2" y="13" width="12" height="1" fill={C.black} />
          <rect x="1" y="4" width="1" height="9" fill={C.black} />
          <rect x="14" y="4" width="1" height="9" fill={C.black} />
          <rect x="3" y="4" width="10" height="1" fill={C.tealLight} />
          <rect x="5" y="6" width="6" height="4" fill={C.yellow} />
          <rect x="6" y="7" width="4" height="2" fill={C.blue} />
        </Frame>
      );
  }
}
