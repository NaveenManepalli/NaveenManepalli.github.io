import { hero } from '../data/profile';
import { useSceneRefs } from '../scene/sceneRefs';
import { TextCanvas } from './ui/TextCanvas';

const headlineWidth = (vw: number) => vw * 0.94;

/**
 * The fixed, full-screen black stage: headline, glows and the point-cloud canvas.
 * The scroll engine clips it down into the card and back.
 */
export function Stage() {
  const refs = useSceneRefs();
  return (
    <>
      <div id="lightbg" />
      <div id="stage" ref={(el) => { refs.stage = el; }}>
        <div id="glow" ref={(el) => { refs.glow = el; }} />
        <div id="glow2" ref={(el) => { refs.glow2 = el; }} />
        <TextCanvas id="headline" ref={(el) => { refs.headline = el; }} text={hero.headline} mobileText={hero.headlineMobile} width={headlineWidth} scramble />
        <canvas id="cloud" ref={(el) => { refs.cloud = el; }} aria-hidden="true" />
      </div>
    </>
  );
}
