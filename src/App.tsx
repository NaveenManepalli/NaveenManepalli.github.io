import { useEffect, useState } from 'react';
import { profile, shortcuts } from './data/profile';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { createSceneRefs, SceneRefsContext } from './scene/sceneRefs';
import { INTRO_MS, startScene } from './scene/startScene';
import { startAgents } from './scene/agents';
import { Nav } from './components/Nav';
import { Stage } from './components/Stage';
import { CardIntro, HeroAbout, HeroCaption } from './components/HeroCaption';
import { CardWidgets } from './components/widgets/CardWidgets';
import { WorkSection } from './components/sections/WorkSection';
import { ApproachSection } from './components/sections/ApproachSection';
import { ContactSection } from './components/sections/ContactSection';
import { AgentBar, AGENT_STATS_EVENT } from './components/AgentBar';

/** time between the photo loading and the dots finishing forming the face (+ a short beat) */
const FACE_FORM_MS = INTRO_MS + 200;

/**
 * Layout: fixed layers (stage, nav, hero text, card widgets) sit on top of each other;
 * <main id="track"> is a 12-screen-tall scroll track whose position drives the scene.
 * Once the face has formed, agent cursors open every [data-reveal] element, screen by screen.
 */
export default function App() {
  const [refs] = useState(createSceneRefs);

  useEffect(() => {
    history.scrollRestoration = 'manual'; // the story always starts at the top
    scrollTo(0, 0);
    let readyAt = Infinity;
    const stopScene = startScene(refs, profile.photo.cloud, {
      onCloudReady: () => { readyAt = performance.now() + FACE_FORM_MS; },
    });
    const fallback = setTimeout(() => { if (readyAt === Infinity) readyAt = performance.now(); }, 6000);
    const stopAgents = startAgents({
      readyAt: () => readyAt,
      onStats: (detail) => dispatchEvent(new CustomEvent(AGENT_STATS_EVENT, { detail })),
    });
    return () => { clearTimeout(fallback); stopAgents(); stopScene(); };
  }, [refs]);

  useKeyboardShortcuts(shortcuts);

  return (
    <SceneRefsContext.Provider value={refs}>
      <Stage />
      <Nav />
      <HeroCaption />
      <HeroAbout />
      <CardIntro />
      <CardWidgets />
      <div id="top" />
      <main id="track">
        <WorkSection />
        <ApproachSection />
        <ContactSection />
      </main>
      <AgentBar />
    </SceneRefsContext.Provider>
  );
}
