import {
  exportToSvg,
  getNonDeletedElements,
  loadFromBlob,
} from '@excalidraw/excalidraw';
import { animateSvg } from '../excalidraw-animate/src/animate';

const THEME_FILTER = 'invert(93%) hue-rotate(180deg)';

function fail(text: string): never {
  const band = document.getElementById('band');
  if (band) {
    const p = document.createElement('p');
    p.id = 'err';
    p.textContent = text;
    band.appendChild(p);
  }
  window.STORIS_ERROR = text;
  throw new Error(text);
}

function fit(svg: SVGSVGElement, band: HTMLElement) {
  const box = svg.viewBox.baseVal;
  const w = box && box.width ? box.width : svg.width.baseVal.value;
  const h = box && box.height ? box.height : svg.height.baseVal.value;
  if (!w || !h) fail('у схемы нет размера');
  const scale = Math.min(band.clientWidth / w, band.clientHeight / h);
  const pw = Math.max(1, Math.floor(w * scale));
  const ph = Math.max(1, Math.floor(h * scale));
  svg.setAttribute('width', String(pw));
  svg.setAttribute('height', String(ph));
  svg.style.width = `${pw}px`;
  svg.style.height = `${ph}px`;
  svg.style.maxWidth = 'none';
  svg.style.maxHeight = 'none';
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
}

async function main() {
  const theme = new URLSearchParams(location.search).get('фон') || 'белый';
  const dark = theme === 'тёмный' || theme === 'темный' || theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';

  const res = await fetch('/сцена.excalidraw');
  if (!res.ok) fail('файл схемы не открылся');
  const data = await loadFromBlob(await res.blob(), null, null);
  const elements = getNonDeletedElements(data.elements).filter((el) => {
    if (el.type !== 'image') return true;
    const fileId = el.fileId;
    return fileId != null && data.files?.[fileId] != null;
  });
  if (!elements.length) fail('в файле нет фигур');

  const svg = await exportToSvg({
    elements,
    files: data.files,
    appState: {
      ...data.appState,
      exportBackground: false,
      viewBackgroundColor: 'transparent',
    },
    exportPadding: 30,
  });
  const { finishedMs } = animateSvg(svg, elements, {});
  svg.style.background = 'transparent';
  if (dark) svg.style.filter = THEME_FILTER;

  const band = document.getElementById('band');
  if (!band) fail('нет полосы кадра');
  band.appendChild(svg);
  fit(svg, band);
  svg.pauseAnimations();
  svg.setCurrentTime(0);

  window.seekStory = (ms: number) => {
    svg.pauseAnimations();
    svg.setCurrentTime(ms / 1000);
  };
  window.STORIS_MS = Math.ceil(finishedMs / 1000) * 1000;
  window.STORIS_ALPHA = false;
  if (document.fonts?.ready) await document.fonts.ready;
  window.STORIS_READY = true;
}

declare global {
  interface Window {
    STORIS_READY?: boolean;
    STORIS_MS?: number;
    STORIS_ALPHA?: boolean;
    STORIS_ERROR?: string;
    seekStory?: (ms: number) => void;
  }
}

main().catch((e) => {
  const text = e && e.message ? e.message : String(e);
  if (!window.STORIS_ERROR) fail(text);
});
