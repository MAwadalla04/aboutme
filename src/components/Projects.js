import React, { useCallback, useRef, useState } from 'react';
import VisualIndex from './VisualIndex';
import { CaseStudyPanel } from './ProjectCardPlayground';
import { prefersReducedMotion, runViewTransition, supportsViewTransition } from '../utils/viewTransition';

const MORPH_NAME = 'project-visual';
const rowVisual = (project) => document.getElementById(`projects-index-panel-${project.id}`)?.querySelector('.pg-visual');
const panelVisual = () => document.querySelector('.pg-panel > .pg-visual');

// The project visual travels between its index row and the case-study panel.
// The shared name exists only for the duration of one transition, on one element per DOM state.
const morph = (update, { from, to, direction }) => {
  if (!from || !supportsViewTransition() || prefersReducedMotion()) {
    update();
    return;
  }
  let target = null;
  from.style.viewTransitionName = MORPH_NAME;
  runViewTransition(update, {
    mark: 'project-morph',
    value: direction,
    afterUpdate: () => {
      from.style.viewTransitionName = '';
      target = to();
      if (target) target.style.viewTransitionName = MORPH_NAME;
    },
    onFinish: () => {
      if (target) target.style.viewTransitionName = '';
    },
  });
};

const Projects = () => {
  const [activeProject, setActiveProject] = useState(null);
  const activeRef = useRef(null);

  const openCaseStudy = useCallback((project) => {
    activeRef.current = project;
    morph(() => setActiveProject(project), { from: rowVisual(project), to: panelVisual, direction: 'open' });
  }, []);

  const closeCaseStudy = useCallback(() => {
    const project = activeRef.current;
    activeRef.current = null;
    morph(() => setActiveProject(null), { from: panelVisual(), to: () => project && rowVisual(project), direction: 'close' });
  }, []);

  return (
    <>
      <VisualIndex onOpen={openCaseStudy} />
      <CaseStudyPanel project={activeProject} onClose={closeCaseStudy} />
    </>
  );
};

export default Projects;
