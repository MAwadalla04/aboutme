import React, { useEffect, useRef } from 'react';

// React Bits Color Bends, David Haz (2026) — see public/react-bits-license.txt.
// One warp pass at full strength, fixed palette, no grain or pointer tracking.
const fragment = `#version 300 es
precision highp float;
uniform float time;
uniform vec2 resolution;
out vec4 color;

float band(vec2 s, float phase) {
  vec2 r = sin(1.5 * s.yx + 2.0 * cos(s));
  float m = length(r + sin(5.0 * r.y - 3.0 * time + phase) / 4.0);
  return 1.0 - exp(-6.0 / exp(6.0 * m));
}

void main() {
  vec2 p = gl_FragCoord.xy / resolution * 2.0 - 1.0;
  vec2 q = vec2(-p.y * resolution.x / resolution.y, p.x) / 1.25;
  q /= 0.5 + 0.2 * dot(q, q);
  q += 0.2 * cos(time) - 7.56;
  float blue = band(q - 0.01, 0.0);
  float orange = band(q - 0.02, 2.0);
  vec3 ink = mix(vec3(0.035, 0.11, 0.23), vec3(0.0, 0.405, 0.70), blue);
  // Keep the warm edge dark enough for white type across the whole cycle.
  color = vec4(mix(ink, vec3(0.64, 0.265, 0.065), orange * orange), 1.0);
}`;

// A single full-screen triangle needs no geometry buffers or scene library.
const vertex = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const resolution = gl.getUniformLocation(program, 'resolution');
  const time = gl.getUniformLocation(program, 'time');
  return {
    resize(width, height) {
      // Soft bands need neither device-pixel resolution nor a 4K drawing buffer.
      const scale = Math.min(1, 960 / Math.max(width, height));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
    },
    draw(seconds) {
      gl.uniform1f(time, seconds * 0.12);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}

export default function ColorBends({ paused }) {
  const ref = useRef(null);
  const playback = useRef(null);

  useEffect(() => {
    if (!window.WebGL2RenderingContext) return;
    const canvas = ref.current;
    let renderer;
    let frame;
    let last;
    let elapsed = 0;
    let visible = false;
    let stopped = false;

    const animate = now => {
      if (now - last >= 1000 / 30 - 1) {
        elapsed += (now - last) / 1000;
        last = now;
        renderer.draw(elapsed);
      }
      frame = requestAnimationFrame(animate);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!renderer || !visible || document.hidden || stopped) return;
      last = performance.now();
      frame = requestAnimationFrame(animate);
    };
    playback.current = paused => {
      stopped = paused;
      sync();
    };
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      visible = width > 0 && height > 0;
      if (visible) {
        renderer ??= createRenderer(canvas);
        renderer?.resize(width, height);
        renderer?.draw(elapsed);
      }
      sync();
    };
    const loseContext = event => {
      event.preventDefault();
      renderer = null;
      sync();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener('webglcontextlost', loseContext);
    canvas.addEventListener('webglcontextrestored', resize);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', loseContext);
      canvas.removeEventListener('webglcontextrestored', resize);
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
      renderer?.dispose();
      playback.current = null;
    };
  }, []);

  useEffect(() => playback.current?.(paused), [paused]);
  return <canvas className="knicks-bends" ref={ref} aria-hidden="true" />;
}
