export const CHARSETS = {
  standard: '@#S08Xx+=-;:,. ',
  detailed: "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft|()1{}[]?-_+~<>i!lI;:,\"^`'. ",
  blocks: '█▓▒░ ',
  minimal: '@+. ',
} as const;

export type CharsetKey = keyof typeof CHARSETS;

export interface AsciiOpts {
  columns: number;
  charset: string;
  invert: boolean;
  color: boolean;
  fontSize?: number;
  bg?: string;
  fg?: string;
}

export interface AsciiResult {
  text: string;
  lines: string[];
  colorRows: ([number, number, number] | null)[][];
  cols: number;
  rows: number;
}

export function imageToAscii(img: HTMLImageElement, opts: AsciiOpts): AsciiResult {
  const cols = Math.max(20, opts.columns | 0);
  const charAspect = 0.5;
  const rows = Math.max(
    1,
    Math.round((cols * (img.naturalHeight || img.height)) / (img.naturalWidth || img.width) * charAspect),
  );

  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const octx = off.getContext('2d', { willReadFrequently: true })!;
  octx.drawImage(img, 0, 0, cols, rows);
  const px = octx.getImageData(0, 0, cols, rows).data;

  let mn = 255;
  let mx = 0;
  for (let i = 0; i < px.length; i += 4) {
    const l = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    if (l < mn) mn = l;
    if (l > mx) mx = l;
  }
  const range = mx - mn || 1;
  const pool = opts.charset || CHARSETS.standard;

  const lines: string[] = [];
  const colorRows: ([number, number, number] | null)[][] = [];
  for (let y = 0; y < rows; y++) {
    let line = '';
    const crow: ([number, number, number] | null)[] = [];
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      let n = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2] - mn) / range;
      if (opts.invert) n = 1 - n;
      line += pool[Math.min(pool.length - 1, Math.floor((1 - n) * (pool.length - 1)))];
      crow.push(opts.color ? [px[i], px[i + 1], px[i + 2]] : null);
    }
    lines.push(line);
    colorRows.push(crow);
  }
  return { text: lines.join('\n'), lines, colorRows, cols, rows };
}

export function renderToCanvas(result: AsciiResult, canvas: HTMLCanvasElement, opts: AsciiOpts): void {
  const fs = opts.fontSize || 12;
  const cw = fs * 0.6;
  const ch = fs;
  canvas.width = Math.round(result.cols * cw);
  canvas.height = Math.round(result.rows * ch);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = opts.bg || '#040406';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = `${fs}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textBaseline = 'top';
  for (let y = 0; y < result.rows; y++) {
    const row = result.lines[y];
    for (let x = 0; x < result.cols; x++) {
      const chr = row[x];
      if (chr === ' ') continue;
      const c = result.colorRows[y][x];
      ctx.fillStyle = c ? `rgb(${c[0]},${c[1]},${c[2]})` : opts.fg || '#e8fff4';
      ctx.fillText(chr, x * cw, y * ch);
    }
  }
}
