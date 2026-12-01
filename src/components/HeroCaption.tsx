import { Fragment } from 'react';
import { about, cardIntro, hero, profile } from '../data/profile';
import { RichText } from '../lib/richText';
import { useSceneRefs } from '../scene/sceneRefs';
import { Chip } from './ui/Bits';

/** Bottom-left intro text on the first screen, plus the scroll hint. */
export function HeroCaption() {
  const refs = useSceneRefs();
  return (
    <>
      <div id="caption" ref={(el) => { refs.caption = el; }}>
        <Chip>{profile.availability}</Chip>
        <span className="meta" data-reveal="type">{profile.name} · {profile.location}</span>
        <h2 data-reveal="type">
          {hero.lines.map((l) => <Fragment key={l}>{l}<br /></Fragment>)}
          <span>{hero.muted}</span>
        </h2>
      </div>
      <div id="scrollhint" ref={(el) => { refs.scrollHint = el; }}><i />Scroll</div>
    </>
  );
}

/** "Background & Philosophy" on the first screen, to the right of the face. */
export function HeroAbout() {
  const refs = useSceneRefs();
  return (
    <section id="heroabout" aria-label={about.title} ref={(el) => { refs.heroAbout = el; }}>
      <div className="eyebrow" data-reveal="type">{about.eyebrow}</div>
      <h2 data-reveal="type">{about.title}</h2>
      {about.paragraphs.map((p) => <p key={p.slice(0, 20)} data-reveal="type"><RichText text={p} /></p>)}
      <blockquote data-reveal="type">"{about.quote}"</blockquote>
    </section>
  );
}

/** Text at the top of the card once the stage shrinks. */
export function CardIntro() {
  const refs = useSceneRefs();
  return (
    <div id="cardtext" ref={(el) => { refs.cardText = el; }}>
      <Chip>{cardIntro.chip}</Chip>
      <h3 data-reveal="type">{cardIntro.line}<br /><span>{cardIntro.muted}</span></h3>
    </div>
  );
}
