import { useEffect, useState } from 'react';
import { profile, shortcuts } from './data/profile';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { createSceneRefs, SceneRefsContext } from './scene/sceneRefs';
import { startScene } from './scene/startScene';
import { Nav } from './components/Nav';
import { Stage } from './components/Stage';
import { CardIntro, HeroCaption } from './components/HeroCaption';
import { CardWidgets } from './components/widgets/CardWidgets';
import { WorkSection } from './components/sections/WorkSection';
import { ApproachSection } from './components/sections/ApproachSection';
import { ContactSection } from './components/sections/ContactSection';

/**
 * Layout: fixed layers (stage, nav, hero text, card widgets) sit on top of each other;
 * <main id="track"> is a 12-screen-tall scroll track whose position drives the scene.
 */
export default function App() {
  const [refs] = useState(createSceneRefs);

  useEffect(() => startScene(refs, profile.photo.cloud), [refs]);
  useKeyboardShortcuts(shortcuts);

  return (
    <SceneRefsContext.Provider value={refs}>
      <Stage />
      <Nav />
      <HeroCaption />
      <CardIntro />
      <CardWidgets />
      <div id="top" />
      <main id="track">
        <WorkSection />
        <ApproachSection />
        <ContactSection />
      </main>
    </SceneRefsContext.Provider>
  );
}
