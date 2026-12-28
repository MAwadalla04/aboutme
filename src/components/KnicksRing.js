import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import stillUrl from '../assets/knicks-ring-still.webp';

const directions = {
  ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};

function RingViewer() {
  const canvas = useRef(null);
  const viewer = useRef(null);
  const drag = useRef(null);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const target = canvas.current;
    let cancelled = false;
    async function load() {
      const { createRing, loadRingImages } = await import('./ringModel');
      if (cancelled) return;
      const images = await loadRingImages();
      if (cancelled) return;
      viewer.current = createRing(target, images);
      setInteractive(Boolean(viewer.current));
    }
    if (window.WebGL2RenderingContext) {
      load().catch(error => {
        if (!cancelled) console.warn('Using the still ring because the 3D model could not load.', error);
      });
    }
    return () => {
      cancelled = true;
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, []);

  // WebKit discards the initial frame of a hidden WebGL canvas.
  useLayoutEffect(() => {
    if (interactive) viewer.current.reset();
  }, [interactive]);

  function start(event) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      radiansPerPixel: Math.PI / target.clientWidth,
    };
  }

  function move(event) {
    const last = drag.current;
    if (last?.id !== event.pointerId) return;
    const scale = last.radiansPerPixel * (event.shiftKey ? 0.2 : 1);
    viewer.current.rotate((event.clientX - last.x) * scale, (event.clientY - last.y) * scale);
    last.x = event.clientX;
    last.y = event.clientY;
  }

  function keyDown(event) {
    if (event.key === 'Home') {
      viewer.current.reset();
    } else if (directions[event.key]) {
      const [dx, dy] = directions[event.key];
      const radians = (event.shiftKey ? 1 : 10) * Math.PI / 180;
      viewer.current.rotate(dx * radians, dy * radians);
    } else return;
    event.preventDefault();
  }

  return (
    <>
      {!interactive && <img className="knicks-ring" src={stillUrl} alt="Knicks championship ring engraved AWADALLA" />}
      <canvas
        className="knicks-ring" ref={canvas} width={1024} height={1024} hidden={!interactive}
        role="group" tabIndex={0} aria-roledescription="3D viewer"
        aria-label="Knicks championship ring. Drag in any direction or use arrow keys. Shift for fine rotation. Home resets to AWADALLA."
        title="Drag in any direction · Shift for precision · Double-click or Home to reset"
        onPointerDown={start} onPointerMove={move} onLostPointerCapture={() => { drag.current = null; }}
        onDoubleClick={() => viewer.current.reset()} onKeyDown={keyDown}
      />
    </>
  );
}

export default function KnicksRing({ ready }) {
  if (!ready) return <img className="knicks-ring" src={stillUrl} alt="" />;
  return <RingViewer />;
}
