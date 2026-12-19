const MIRROR_STYLE_PROPS = [
  'boxSizing',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'letterSpacing',
  'lineHeight',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'tabSize',
  'textTransform',
  'wordSpacing',
];

/**
 * Measures the visual vertical position (relative to the textarea's visible box)
 * directly beneath the line ending at `anchorOffset`.
 */
export function measureAnchorRow(textarea, value, anchorOffset) {
  if (!textarea || typeof window === 'undefined') return null;

  const computed = window.getComputedStyle(textarea);
  const mirror = document.createElement('div');

  mirror.style.position = 'fixed';
  mirror.style.top = '-9999px';
  mirror.style.left = '-9999px';
  mirror.style.visibility = 'hidden';
  mirror.style.pointerEvents = 'none';
  mirror.style.whiteSpace = 'pre-wrap';
  mirror.style.overflowWrap = 'break-word';
  mirror.style.wordBreak = 'normal';

  for (const prop of MIRROR_STYLE_PROPS) {
    mirror.style[prop] = computed[prop];
  }

  // clientWidth excludes the vertical retro scrollbar, matching the inner text wrapping width
  const borderLeft = parseFloat(computed.borderLeftWidth) || 0;
  const borderRight = parseFloat(computed.borderRightWidth) || 0;
  mirror.style.width = `${textarea.clientWidth + borderLeft + borderRight}px`;

  const prefixText = value.slice(0, anchorOffset);
  mirror.textContent = prefixText;

  const marker = document.createElement('span');
  marker.textContent = '\u200b';
  mirror.appendChild(marker);

  document.body.appendChild(mirror);

  const markerTop = marker.offsetTop;
  const parsedLineHeight = parseFloat(computed.lineHeight);
  const rowHeight = Number.isFinite(parsedLineHeight)
    ? parsedLineHeight
    : marker.offsetHeight || 21;

  document.body.removeChild(mirror);

  return {
    top: markerTop + rowHeight - textarea.scrollTop,
    rowHeight,
  };
}
