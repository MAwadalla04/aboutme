import React, { useCallback, useEffect, useState } from 'react';
import ColorBends from './components/ColorBends';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import CurrentlyReading from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { SocialsDock } from './components/SocialsDock';
import TerminalEgg from './components/TerminalEgg';
import { prefersReducedMotion } from './utils/viewTransition';

const ROUTES = new Set(['/about', '/experience', '/projects']);

const normalizePath = (pathname) => {
  const path = pathname.replace(/\/+$/, '');
  return ROUTES.has(path) ? path : '/about';
};

const PageHeader = ({ number, title, description }) => (
  <div className="page-header">
    <div className="container page-header-inner">
      <p className="page-header-index">{number} /</p>
      <h1>{title}</h1>
      {description && <p className="page-header-description">{description}</p>}
    </div>
  </div>
);

function App() {
  const [motionPaused, setMotionPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));

  const navigate = useCallback((path) => {
    const nextPath = normalizePath(path);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextPath);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    document.title = route === '/experience'
      ? 'Experience — Mohamed Awadalla'
      : route === '/projects'
        ? 'Projects — Mohamed Awadalla'
        : 'Mohamed Awadalla — Software Engineer';

    window.scrollTo(0, 0);

    const beats = document.querySelectorAll('.about-beat');
    let beatObs;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktopNarrative = window.matchMedia('(min-width: 769px)').matches;
    if (beats.length && desktopNarrative && !reduceMotion && 'IntersectionObserver' in window) {
      beatObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            beatObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });

      beats.forEach((beat) => {
        beat.classList.add('reveal-ready');
        beatObs.observe(beat);
      });
    } else {
      beats.forEach((beat) => beat.classList.add('in-view'));
    }

    return () => beatObs?.disconnect();
  }, [route]);

  const renderPage = () => {
    if (route === '/experience') {
      return (
        <>
          <PageHeader
            number="02"
            title="Experience"
            description="Reliable systems for operational work, from emergency management to legal infrastructure."
          />
          <Experience showHeader={false} />
        </>
      );
    }

    if (route === '/projects') {
      return (
        <>
          <PageHeader
            number="03"
            title="Projects"
          />
          <Projects />
        </>
      );
    }

    return (
      <>
        <Hero />
        <SocialsDock />
        <About />
        <CurrentlyReading />
        <Contact />
      </>
    );
  };

  return (
    <div className={`App app-${route.slice(1)}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <ColorBends paused={motionPaused || reducedMotion} />
      <Header
        route={route}
        navigate={navigate}
        motionPaused={motionPaused}
        onToggleMotion={() => setMotionPaused(paused => !paused)}
      />
      <main id="main-content">{renderPage()}</main>
      <Footer />
      <TerminalEgg />
    </div>
  );
}

export default App;
