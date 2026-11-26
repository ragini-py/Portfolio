import './style.css';
import Lenis from 'lenis';
import { content } from './content.js';
import { createWorld } from './world.js';
import { createUI } from './ui.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('world');

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) {
    return false;
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function boot() {
  let lenis = null;
  let world = null;
  const nav = (p) => {
    if (!lenis) return;
    lenis.scrollTo(p * lenis.limit, { duration: reduced ? 0 : 2.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
  };

  const ui = createUI(content, {
    onNav: nav,
    onTheme: (name, instant) => world?.setTheme(name, instant),
    onLaunchPacket: (fromDbToPrism, cb) => world?.launchPacket(fromDbToPrism, cb),
    getPrismAnchor: () => world?.getPrismAnchor(),
    onOverlay: (open) => {
      if (open) lenis?.stop(); else lenis?.start();
      world?.setInteractive(!open);
      world?.setPaused(false);
      document.body.classList.toggle('has-overlay', !!open);
    },
  });

  // No WebGL → the plain version is the site.
  if (!hasWebGL()) {
    document.getElementById('scroll-space').style.display = 'none';
    ui.showPlain();
    return;
  }

  // Fonts matter: the name is rasterised into particles from the display face.
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('italic 300 120px Fraunces'),
        document.fonts.load('500 20px "JetBrains Mono"'),
      ]),
      wait(2000),
    ]);
  } catch (e) { /* fall back to system fonts */ }

  try {
    world = createWorld({
      canvas,
      content,
      reduced,
      callbacks: {
        onHover: (h) => ui.onHover(h),
        onAllDiscovered: () => ui.flashMessage(content.secret),
      },
    });
  } catch (err) {
    console.error('WebGL scene failed to start', err);
    document.getElementById('scroll-space').style.display = 'none';
    ui.showPlain();
    return;
  }
  ui.initialTheme();

  history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  lenis = new Lenis({
    lerp: reduced ? 1 : 0.085,
    smoothWheel: !reduced,
    wheelMultiplier: 0.85,
    touchMultiplier: 1.4,
  });
  lenis.on('scroll', (e) => world.setScroll(e.progress ?? 0));
  world.setScroll(0);
  window.__world = world;
  window.__lenis = lenis;
  window.__nav = nav;
  window.__ui = ui;

  addEventListener('resize', () => world.resize());
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && !world.isCoarse) return;
    world.setPointer(e.clientX, e.clientY);
  }, { passive: true });

  let clearTimer = 0;
  canvas.addEventListener('click', (e) => {
    const hit = world.pick(e.clientX, e.clientY);
    if (!hit) return;
    if (hit.kind === 'project') {
      ui.openProject(hit.data);
      return;
    }
    if (hit.kind === 'database') {
      ui.triggerDatabase();
      return;
    }
    if (hit.kind === 'prism') {
      ui.triggerPrism();
      return;
    }
    if (world.isCoarse) {
      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => world.clearHover(), 3200);
    }
  });

  ui.setStart();
  const frame = (ms) => {
    lenis.raf(ms);
    world.update(ms / 1000);
    ui.update(world.state);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  requestAnimationFrame(() => canvas.classList.add('ready'));
}

boot();
