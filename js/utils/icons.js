/** Small inline icon set. Icons are drawn with currentColor strokes so CSS controls their colour. */
const SVG_NS = 'http://www.w3.org/2000/svg';

const ICONS = {
  heart: ['M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.6c0 5.7-7.5 10.3-7.5 10.3Z'],
  pin: ['M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z', 'M12 12.2a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7.5V12l3 2'],
  star: ['m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z'],
  plus: ['M12 5v14M5 12h14'],
  minus: ['M5 12h14'],
  trash: ['M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13', 'M10 11v5M14 11v5'],
  check: ['m5 12.5 4.5 4.5L19 7.5'],
  close: ['M6 6l12 12M18 6 6 18'],
  bag: ['M5 8h14l-1 12H6L5 8Z', 'M9 8V6.5a3 3 0 0 1 6 0V8'],
  user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M4.5 21a7.5 7.5 0 0 1 15 0'],
  bell: ['M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8Z', 'M10.3 20a2 2 0 0 0 3.4 0'],
  arrow: ['M5 12h14M13 6l6 6-6 6'],
  'chevron-left': ['m15 5-7 7 7 7'],
  'chevron-right': ['m9 5 7 7-7 7'],
  pause: ['M8 5v14M16 5v14'],
  play: ['M7 4.5v15l12-7.5-12-7.5Z'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'm20 20-3.5-3.5'],
  coin: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9Z'],
  gift: ['M4 11h16v9H4z', 'M3 8h18v3H3z', 'M12 8v12', 'M12 8c-1-3-5-3.500-5-1.500S10.500 8 12 8c1.500 0 5 .5 5-1.500S13 5 12 8Z'],
  calendar: ['M5 5h14v15H5z', 'M5 9.500h14', 'M9 3v4M15 3v4'],
  trophy: ['M8 4h8v6a4 4 0 0 1-8 0V4Z', 'M8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3', 'M12 14v4M9 20h6'],
  tv: ['M4 6h16v11H4z', 'M9 20h6', 'M12 17v3'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 11v5M12 8h.01'],
  receiptcheck: ['M6 3h12v18l-3-2-3 2-3-2-3 2V3Z', 'm9 11 2 2 4-4'],
  home: ['M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9Z'],
  receipt: ['M6 3h12v18l-3-2-3 2-3-2-3 2V3Z', 'M9 8h6M9 12h6'],
};

export function createIcon(name, size = 18) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('icon', `icon--${name}`);
  (ICONS[name] ?? []).forEach((d) => {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  });
  return svg;
}
