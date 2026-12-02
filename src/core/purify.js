/**
 * AutoDarts+ – SVG sanitising
 *
 * Uses the genuine, unmodified DOMPurify package (npm: dompurify) – no
 * hand-written stand-in. User-supplied SVG (custom dart skins) is never
 * inserted with innerHTML: it is sanitised by DOMPurify and the result is
 * handed back as a DOM node (RETURN_DOM) which callers append directly.
 *
 * Config (as requested in the store review):
 *   USE_PROFILES: { svg: true, svgFilters: true }
 *   FORBID_TAGS : foreignObject, use, style, image
 */
import DOMPurify from 'dompurify';

const SVG_CONFIG = {
  USE_PROFILES: { svg: true, svgFilters: true },
  FORBID_TAGS: ['foreignObject', 'use', 'style', 'image'],
};

/** Sanitised <svg> element for the given markup, or null if nothing usable remains. */
function svgToNode(markup) {
  if (typeof markup !== 'string' || !markup.trim()) return null;
  const body = DOMPurify.sanitize(markup, { ...SVG_CONFIG, RETURN_DOM: true });
  const svg = body && body.firstElementChild;
  if (!svg || svg.localName.toLowerCase() !== 'svg') return null;
  return document.importNode(svg, true);
}

/** Sanitised SVG markup as a string ('' if unusable). Only for storing / data: URLs – never for innerHTML. */
function sanitizeSvgString(markup) {
  if (typeof markup !== 'string' || !markup.trim()) return '';
  const out = DOMPurify.sanitize(markup, SVG_CONFIG);
  return typeof out === 'string' && /^\s*<svg[\s>]/i.test(out) ? out : '';
}

window.DOMPurify = DOMPurify;
window.adSvg = { svgToNode, sanitizeSvgString };
