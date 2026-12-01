import { createContext, useContext } from 'react';

/** Floating widgets around the card, in the order they fade in. */
export const WIDGET_ORDER = ['profile', 'clients', 'resume', 'keys', 'chart', 'toast', 'composer', 'experience'] as const;
export type WidgetId = (typeof WIDGET_ORDER)[number];

/**
 * Where each widget sits relative to the card: anchor edge + offset in px (at an
 * 860px-tall screen; scaled down on shorter screens) and parallax depth.
 */
export const WIDGET_LAYOUT: Record<WidgetId, { x: 'left' | 'right' | 'center'; y: 'top' | 'bottom'; dx: number; dy: number; depth: number }> = {
  profile:    { x: 'left',   y: 'top',    dx: -125, dy: 18,  depth: 1.4 },
  clients:    { x: 'left',   y: 'top',    dx: -62,  dy: 196, depth: 1 },
  resume:     { x: 'left',   y: 'top',    dx: -262, dy: 262, depth: 1.2 },
  keys:       { x: 'right',  y: 'top',    dx: -190, dy: 26,  depth: 0.8 },
  chart:      { x: 'right',  y: 'top',    dx: -64,  dy: 100, depth: 1.1 },
  toast:      { x: 'right',  y: 'top',    dx: -130, dy: 300, depth: 0.9 },
  composer:   { x: 'center', y: 'bottom', dx: -230, dy: -22, depth: 0.6 },
  experience: { x: 'right',  y: 'top',    dx: -20,  dy: 362, depth: 0.75 },
};

/**
 * Phone layout: only these widgets show, stacked around a taller card. `center` widgets are
 * centred horizontally on the card; `scale` shrinks a widget to fit narrow screens.
 * Widgets missing here are hidden on phones.
 */
export const MOBILE_WIDGET_LAYOUT: Partial<Record<WidgetId, { x: 'left' | 'center'; y: 'top' | 'bottom'; dx: number; dy: number; depth: number; scale: number }>> = {
  profile:  { x: 'left',   y: 'top',    dx: -14, dy: -46, depth: 1.2, scale: 0.6 },
  toast:    { x: 'center', y: 'bottom', dx: 0,   dy: -64, depth: 0.9, scale: 0.78 },
  keys:     { x: 'center', y: 'bottom', dx: 0,   dy: 16,  depth: 0.8, scale: 0.85 },
  composer: { x: 'center', y: 'bottom', dx: 0,   dy: 78,  depth: 0.6, scale: 1 },
};

/** Screens narrower than this use the phone layout. */
export const MOBILE_MAX_WIDTH = 820;

/** DOM nodes the scroll engine animates directly (outside React renders, for 60fps). */
export interface SceneRefs {
  stage: HTMLDivElement | null;
  glow: HTMLDivElement | null;
  glow2: HTMLDivElement | null;
  headline: HTMLCanvasElement | null;
  cloud: HTMLCanvasElement | null;
  caption: HTMLDivElement | null;
  heroAbout: HTMLElement | null;
  scrollHint: HTMLDivElement | null;
  cardText: HTMLDivElement | null;
  widgets: Partial<Record<WidgetId, HTMLElement | null>>;
}

export const createSceneRefs = (): SceneRefs => ({
  stage: null, glow: null, glow2: null, headline: null, cloud: null,
  caption: null, heroAbout: null, scrollHint: null, cardText: null, widgets: {},
});

export const SceneRefsContext = createContext<SceneRefs | null>(null);

export function useSceneRefs() {
  const refs = useContext(SceneRefsContext);
  if (!refs) throw new Error('useSceneRefs must be used inside <SceneRefsContext.Provider>');
  return refs;
}
