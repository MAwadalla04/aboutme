import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { prefersReducedMotion, runViewTransition, supportsViewTransition } from './utils/viewTransition';

const ROUTES = new Set(['/about', '/experience', '/projects']);
const KNICKS_MODE_STORAGE_KEY = 'aboutme-knicks-mode';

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

const FLOOD_IN = { duration: 620, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' };
const FLOOD_OUT = { duration: 460, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' };

function App() {
  const [knicksMode, setKnicksMode] = useState(() => {
    try {
      return window.sessionStorage.getItem(KNICKS_MODE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const knicksModeRef = useRef(knicksMode);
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

  const toggleKnicksMode = useCallback((event) => {
    // The theme floods out of the control that toggled it, and recedes into it when turned off.
    const next = !knicksModeRef.current;
    knicksModeRef.current = next;
    const apply = () => {
      document.body.classList.toggle('knicks-mode', next);
      setKnicksMode(next);
    };

    if (!supportsViewTransition()) {
      apply();
      return;
    }
    if (prefersReducedMotion()) {
      runViewTransition(apply);
      return;
    }

    const rect = event?.currentTarget?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const circle = [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`];

    runViewTransition(apply, {
      mark: 'knicks-flood',
      value: next ? 'in' : 'out',
      onReady: () => {
        document.documentElement.animate(
          { clipPath: next ? circle : [...circle].reverse() },
          { ...(next ? FLOOD_IN : FLOOD_OUT), pseudoElement: next ? '::view-transition-new(root)' : '::view-transition-old(root)' },
        );
      },
    });
  }, []);

  useEffect(() => {
    document.body.classList.toggle('knicks-mode', knicksMode);
    try {
      window.sessionStorage.setItem(KNICKS_MODE_STORAGE_KEY, String(knicksMode));
    } catch {
      // Theme state still works when storage is unavailable.
    }
    return () => document.body.classList.remove('knicks-mode');
  }, [knicksMode]);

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
        <About knicksMode={knicksMode} onToggleKnicksMode={toggleKnicksMode} />
        <CurrentlyReading />
        <Contact />
      </>
    );
  };

  return (
    <div className={`App app-${route.slice(1)}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header knicksMode={knicksMode} route={route} navigate={navigate} />
      <main id="main-content">{renderPage()}</main>
      <Footer />
      <TerminalEgg />
    </div>
  );
}

export default App;
