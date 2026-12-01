import { Fragment } from 'react';
import { cardIntro, hero, profile } from '../data/profile';
import { useSceneRefs } from '../scene/sceneRefs';
import { Chip } from './ui/Bits';

/** Bottom-left intro text on the first screen, plus the scroll hint. */
export function HeroCaption() {
  const refs = useSceneRefs();
  return (
    <>
      <div id="caption" ref={(el) => { refs.caption = el; }}>
        <Chip>{profile.availability}</Chip>
        <span className="meta">{profile.name} · {profile.location}</span>
        <h2>
          {hero.lines.map((l) => <Fragment key={l}>{l}<br /></Fragment>)}
          <span>{hero.muted}</span>
        </h2>
      </div>
      <div id="scrollhint" ref={(el) => { refs.scrollHint = el; }}><i />Scroll</div>
    </>
  );
}

/** Text at the top of the card once the stage shrinks. */
export function CardIntro() {
  const refs = useSceneRefs();
  return (
    <div id="cardtext" ref={(el) => { refs.cardText = el; }}>
      <Chip>{cardIntro.chip}</Chip>
      <h3>{cardIntro.line}<br /><span>{cardIntro.muted}</span></h3>
    </div>
  );
}
