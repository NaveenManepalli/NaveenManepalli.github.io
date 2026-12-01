import { prefersReducedMotion } from './math';

/**
 * The page is one long scroll timeline measured in viewport heights ("t").
 * These are the t values where each part of the story is on screen.
 */
export const SECTIONS = {
  top: 0,
  work: 4.6,
  experience: 5.9,
  approach: 8.1,
  stack: 8.6,
  contact: 11,
} as const;

export type SectionId = keyof typeof SECTIONS;

export function goTo(section: SectionId) {
  if (document.documentElement.classList.contains('scroll-hold') && SECTIONS[section] * innerHeight > scrollY) return; // this screen is still being built
  scrollTo({ top: SECTIONS[section] * innerHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}
