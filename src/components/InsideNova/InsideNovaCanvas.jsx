import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import { NODES, EDGES, RESOURCES, ROLES } from './insideNovaData.js';

export const InsideNovaCanvas = forwardRef(function InsideNovaCanvas(
  {
    theme = 'dark',
    activeStageF = 0, // Continuous float for smooth camera gliding
    selectedNodeId = null,
    onSelectNode,
    activeRoleIndex = 0,
    onSelectResource,
    onNavigateStage,
  },
  ref
) {
  const mountRef = useRef(null);
  const canvasRef = useRef(null);
  const labelsContainerRef = useRef(null);

  const stateRef = useRef({
    theme,
    activeStageF,
    selectedNodeId,
    activeRoleIndex,
    runId: 0,
    reduced: false,
    ptr: { x: 0, y: 0 },
  });

  // Keep stateRef synced
  stateRef.current.theme = theme;
  stateRef.current.activeStageF = activeStageF;
  stateRef.current.selectedNodeId = selectedNodeId;
  stateRef.current.activeRoleIndex = activeRoleIndex;

  // Scene references
  const refs = useRef({
    renderer: null,
    scene: null,
    camera: null,
    groups: [],
    nodeObjs: {},
    edgeObjs: [],
    resObjs: {},
    spokes: {},
    pk: {},
    materials: [],
    labels: [],
    hits: [],
    nova: null,
    zoho: null,
    gate: null,
    gateFill: null,
    shield: null,
    syncLogBox: null,
    outCurve: null,
    hookCurve: null,
    core0: null,
    ring0: null,
    sats: [],
    core3: null,
    dust: null,
    clock: null,
    reqId: 0,
  });

  // Color tokens
  const getThemePalette = (t) => {
    const isDark = t === 'dark';
    return {
      dark: isDark,
      bg: isDark ? '#07060c' : '#fbf7ee',
      gold: isDark ? '#d9b45a' : '#8a610f',
      hi: isDark ? '#ffe3a0' : '#b45309',
      dim: isDark ? '#a39b88' : '#6b5e48',
      ink: isDark ? '#f3ecd9' : '#18130d',
      ok: isDark ? '#4ade80' : '#15803d',
      warn: isDark ? '#fbbf24' : '#b45309',
      bad: isDark ? '#f87171' : '#b91c1c',
      panel: isDark ? 'rgba(14, 12, 22, 0.82)' : 'rgba(255, 252, 246, 0.94)',
      line: isDark ? '#4a3f22' : '#d5c29a',
    };
  };

  const paintMat = (m, role, op) => {
    if (!m) return;
    m.userData = m.userData || {};
    m.userData.role = role;
    m.userData.op = op;
    const pal = getThemePalette(stateRef.current.theme);
    m.color.set(pal[role] || pal.gold);
    m.opacity = Math.min(1, op * (pal.dark ? 1 : 1.4));
    m.blending = pal.dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    m.needsUpdate = true;
  };

  useImperativeHandle(ref, () => ({
    runWorkflow: async (flowName) => {
      const { pk, outCurve, hookCurve, gate, gateFill, shield, nova, zoho, syncLogBox, groups } = refs.current;
      const r = stateRef.current;
      const runToken = ++r.runId;

      const wait = (ms) =>
        new Promise((resolve, reject) => {
          setTimeout(() => {
            if (stateRef.current.runId !== runToken) reject('abort');
            else resolve();
          }, r.reduced ? Math.min(ms, 60) : ms);
        });

      const easeIO = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

      const tween = (ms, fn) =>
        new Promise((resolve, reject) => {
          const t0 = performance.now();
          const d = r.reduced ? Math.min(ms, 80) : ms;
          function step() {
            if (stateRef.current.runId !== runToken) {
              reject('abort');
              return;
            }
            const k = Math.min(1, (performance.now() - t0) / d);
            fn(k);
            if (k < 1) requestAnimationFrame(step);
            else resolve();
          }
          requestAnimationFrame(step);
        });

      const pkSet = (p, v) => {
        if (!p || !p.g) return;
        p.g.position.copy(v);
        p.hist.push(v.clone());
        if (p.hist.length > p.N) p.hist.shift();
        const a = p.trail.geometry.attributes.position.array;
        const last = p.hist[p.hist.length - 1];
        for (let i = 0; i < p.N; i++) {
          const h = p.hist[Math.max(0, p.hist.length - 1 - i)] || last;
          a[i * 3] = h.x;
          a[i * 3 + 1] = h.y;
          a[i * 3 + 2] = h.z;
        }
        p.trail.geometry.attributes.position.needsUpdate = true;
      };

      const pkShow = (p, v, role = 'hi') => {
        if (!p || !p.g) return;
        p.hist = [];
        p.g.visible = true;
        p.trail.visible = true;
        p.g.scale.setScalar(1);
        paintMat(p.m, role, 1);
        paintMat(p.tm, role, 0.7);
        pkSet(p, v);
      };

      const pkHide = (p) => {
        if (!p || !p.g) return;
        p.g.visible = false;
        p.trail.visible = false;
        p.hist = [];
      };

      const along = (p, curve, u0, u1, ms) =>
        tween(ms, (k) => {
          const u = u0 + (u1 - u0) * easeIO(k);
          pkSet(p, curve.getPointAt(u));
        });

      const wave = (parent, position, role) => {
        const pal = getThemePalette(stateRef.current.theme);
        const m = new THREE.MeshBasicMaterial({
          color: pal[role] || pal.hi,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const rRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.05, 48), m);
        rRing.position.copy(position);
        parent.add(rRing);
        const t0 = performance.now();
        const d = r.reduced ? 140 : 850;
        function s() {
          const k = (performance.now() - t0) / d;
          if (k >= 1) {
            parent.remove(rRing);
            rRing.geometry.dispose();
            m.dispose();
            return;
          }
          rRing.scale.setScalar(1 + k * 3);
          m.opacity = (1 - k) * 0.9;
          requestAnimationFrame(s);
        }
        requestAnimationFrame(s);
      };

      const bump = (obj) => {
        if (!obj) return;
        tween(340, (k) => {
          obj.scale.setScalar(1 + 0.22 * Math.sin(Math.PI * k));
        }).catch(() => {
          obj.scale.setScalar(1);
        });
      };

      const glow = (obj, role) => {
        if (!obj || !obj.children[0]) return;
        paintMat(obj.children[0].material, role, 1);
        bump(obj);
        setTimeout(() => {
          if (obj.children[0]?.material) paintMat(obj.children[0].material, 'gold', 0.8);
        }, 900);
      };

      // Reset flow visuals
      ['a', 'b', 'c'].forEach((k) => pkHide(pk[k]));
      paintMat(gate.material, 'gold', 0.9);
      paintMat(gateFill.material, 'gold', 0);
      gate.rotation.x = 0;
      paintMat(shield.material, 'gold', 0.85);
      [nova, zoho].forEach((o) => o?.scale.setScalar(1));

      try {
        if (flowName === 'reset') return;

        if (flowName === 'ok') {
          // Add to Zoho happy path
          pkShow(pk.a, nova.position.clone(), 'hi');
          await along(pk.a, outCurve, 0, 0.27, 850);
          paintMat(gate.material, 'hi', 1);
          paintMat(gateFill.material, 'hi', 0.15);
          wave(groups[2], outCurve.getPointAt(0.5), 'hi');
          await along(pk.a, outCurve, 0.27, 0.52, 750);
          wave(groups[2], zoho.position, 'warn');
          await along(pk.a, outCurve, 0.52, 0.9, 850);
          glow(zoho, 'ok');
          paintMat(pk.a.m, 'ok', 1);
          await along(pk.a, outCurve, 0.9, 0.05, 850);
          pkHide(pk.a);
          glow(nova, 'ok');
          paintMat(gate.material, 'gold', 0.9);
          paintMat(gateFill.material, 'gold', 0);
        } else if (flowName === 'err') {
          // Zoho error
          pkShow(pk.a, nova.position.clone(), 'hi');
          await along(pk.a, outCurve, 0, 0.27, 750);
          paintMat(gate.material, 'hi', 1);
          await along(pk.a, outCurve, 0.27, 0.9, 1200);
          paintMat(pk.a.m, 'bad', 1);
          paintMat(pk.a.tm, 'bad', 0.7);
          wave(groups[2], zoho.position, 'bad');
          await along(pk.a, outCurve, 0.9, 0.0, 950);
          bump(syncLogBox);
          paintMat(syncLogBox.material, 'bad', 1);
          setTimeout(() => paintMat(syncLogBox.material, 'gold', 0.7), 1200);
          pkHide(pk.a);
          paintMat(gate.material, 'gold', 0.9);
        } else if (flowName === 'gone') {
          // Deleted in Zoho (404)
          pkShow(pk.a, nova.position.clone(), 'hi');
          await along(pk.a, outCurve, 0, 0.27, 750);
          await along(pk.a, outCurve, 0.27, 0.9, 1200);
          paintMat(pk.a.m, 'bad', 1);
          wave(groups[2], zoho.position, 'bad');
          await wait(800);
          await along(pk.a, outCurve, 0.9, 0.0, 850);
          pkHide(pk.a);
        } else if (flowName === 'race') {
          // Two workers race
          pkShow(pk.a, nova.position.clone(), 'hi');
          pkShow(pk.b, nova.position.clone(), 'warn');
          await Promise.all([
            along(pk.a, outCurve, 0, 0.5, 1050),
            (async () => {
              await wait(240);
              await along(pk.b, outCurve, 0, 0.42, 1050);
            })(),
          ]);
          paintMat(gate.material, 'hi', 1);
          paintMat(gateFill.material, 'hi', 0.18);
          await wait(280);
          paintMat(gate.material, 'bad', 1);
          wave(groups[2], outCurve.getPointAt(0.45), 'bad');
          bump(gate);
          await along(pk.b, outCurve, 0.42, 0.15, 650);
          pkHide(pk.b);
          paintMat(gate.material, 'hi', 1);
          await along(pk.a, outCurve, 0.5, 0.9, 850);
          paintMat(pk.a.m, 'ok', 1);
          glow(zoho, 'ok');
          await along(pk.a, outCurve, 0.9, 0.05, 750);
          pkHide(pk.a);
          paintMat(gate.material, 'gold', 0.9);
          paintMat(gateFill.material, 'gold', 0);
        } else if (flowName === 'hook') {
          // Stock update from webhook
          pkShow(pk.a, hookCurve.getPointAt(0), 'hi');
          pkShow(pk.b, hookCurve.getPointAt(0), 'ok');
          pk.b.g.scale.setScalar(0.55);
          await along(pk.b, hookCurve, 0, 1, 420);
          pkHide(pk.b);
          await along(pk.a, hookCurve, 0, 0.8, 1000);
          paintMat(shield.material, 'ok', 1);
          wave(groups[2], hookCurve.getPointAt(0.84), 'ok');
          await along(pk.a, hookCurve, 0.8, 1, 650);
          pkHide(pk.a);
          bump(nova);
          await wait(250);
          paintMat(shield.material, 'gold', 0.85);
        } else if (flowName === 'echo') {
          // Echo guard drops own event
          pkShow(pk.a, hookCurve.getPointAt(0), 'warn');
          await along(pk.a, hookCurve, 0, 0.84, 1400);
          paintMat(shield.material, 'hi', 1);
          wave(groups[2], hookCurve.getPointAt(0.84), 'hi');
          await tween(450, (k) => {
            pk.a.g.scale.setScalar(1 - k);
          });
          pkHide(pk.a);
          await wait(200);
          paintMat(shield.material, 'gold', 0.85);
        } else if (flowName === 'clash') {
          // SKU collision guard rejects
          pkShow(pk.a, hookCurve.getPointAt(0), 'warn');
          await along(pk.a, hookCurve, 0, 0.84, 1400);
          paintMat(pk.a.m, 'bad', 1);
          paintMat(shield.material, 'bad', 1);
          wave(groups[2], hookCurve.getPointAt(0.84), 'bad');
          await along(pk.a, hookCurve, 0.84, 0.3, 850);
          pkHide(pk.a);
          paintMat(shield.material, 'gold', 0.85);
        } else if (flowName === 'night') {
          // Nightly batch reconciliation
          for (let i = 0; i < 4; i++) {
            pkShow(pk.a, nova.position.clone(), 'warn');
            wave(groups[2], nova.position, 'warn');
            await along(pk.a, outCurve, 0, 1, 700);
            wave(groups[2], zoho.position, 'warn');
            pkHide(pk.a);
          }
          glow(nova, 'ok');
          glow(zoho, 'ok');
        }
      } catch (err) {
        if (err !== 'abort') console.error('Workflow animation interrupted:', err);
      }
    },

    testDoor: async (resourceId, isAllowed) => {
      const { pk, resObjs, groups } = refs.current;
      const r = stateRef.current;
      const runToken = ++r.runId;
      const targetObj = resObjs[resourceId];
      if (!targetObj) return;

      const easeIO = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
      const tween = (ms, fn) =>
        new Promise((resolve, reject) => {
          const t0 = performance.now();
          const d = r.reduced ? Math.min(ms, 80) : ms;
          function step() {
            if (stateRef.current.runId !== runToken) {
              reject('abort');
              return;
            }
            const k = Math.min(1, (performance.now() - t0) / d);
            fn(k);
            if (k < 1) requestAnimationFrame(step);
            else resolve();
          }
          requestAnimationFrame(step);
        });

      const wait = (ms) =>
        new Promise((resolve, reject) => {
          setTimeout(() => {
            if (stateRef.current.runId !== runToken) reject('abort');
            else resolve();
          }, r.reduced ? Math.min(ms, 60) : ms);
        });

      const pkSet = (p, v) => {
        p.g.position.copy(v);
        p.hist.push(v.clone());
        if (p.hist.length > p.N) p.hist.shift();
        const a = p.trail.geometry.attributes.position.array;
        const last = p.hist[p.hist.length - 1];
        for (let i = 0; i < p.N; i++) {
          const h = p.hist[Math.max(0, p.hist.length - 1 - i)] || last;
          a[i * 3] = h.x;
          a[i * 3 + 1] = h.y;
          a[i * 3 + 2] = h.z;
        }
        p.trail.geometry.attributes.position.needsUpdate = true;
      };

      const wave = (parent, position, role) => {
        const pal = getThemePalette(stateRef.current.theme);
        const m = new THREE.MeshBasicMaterial({
          color: pal[role] || pal.hi,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const rRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 48), m);
        rRing.position.copy(position);
        parent.add(rRing);
        const t0 = performance.now();
        const d = r.reduced ? 140 : 800;
        function s() {
          const k = (performance.now() - t0) / d;
          if (k >= 1) {
            parent.remove(rRing);
            rRing.geometry.dispose();
            m.dispose();
            return;
          }
          rRing.scale.setScalar(1 + k * 2.8);
          m.opacity = (1 - k) * 0.9;
          requestAnimationFrame(s);
        }
        requestAnimationFrame(s);
      };

      const bump = (obj) => {
        if (!obj) return;
        tween(320, (k) => {
          obj.scale.setScalar(1 + 0.22 * Math.sin(Math.PI * k));
        }).catch(() => {
          obj.scale.setScalar(1);
        });
      };

      try {
        const p = pk.r;
        const a = new THREE.Vector3(0, 0, 0);
        const b = targetObj.pos.clone();

        p.hist = [];
        p.g.visible = true;
        p.trail.visible = true;
        p.g.scale.setScalar(1);
        paintMat(p.m, isAllowed ? 'hi' : 'warn', 1);
        paintMat(p.tm, isAllowed ? 'hi' : 'warn', 0.6);
        pkSet(p, a);

        await tween(isAllowed ? 650 : 500, (k) => {
          pkSet(p, a.clone().lerp(b, (isAllowed ? 1 : 0.62) * easeIO(k)));
        });

        if (isAllowed) {
          wave(groups[3], targetObj.pos, 'ok');
          bump(targetObj.g);
        } else {
          paintMat(p.m, 'bad', 1);
          paintMat(p.tm, 'bad', 0.7);
          wave(groups[3], p.g.position.clone(), 'bad');
        }

        await wait(isAllowed ? 180 : 90);

        if (!isAllowed) {
          await tween(400, (k) => {
            pkSet(p, a.clone().lerp(b, 0.62 * (1 - easeIO(k))));
          });
        }

        p.g.visible = false;
        p.trail.visible = false;
      } catch (err) {
        if (err !== 'abort') console.error('Door test animation error:', err);
      }
    },
  }));

  // Update theme colors across materials & update labels state
  useEffect(() => {
    const pal = getThemePalette(theme);
    const { materials, renderer, scene, nodeObjs, edgeObjs, resObjs, spokes, labels } = refs.current;

    if (!renderer || !scene) return;
    renderer.setClearColor(pal.bg, 1);
    if (scene.fog) scene.fog.color.set(pal.bg);

    materials.forEach((m) => {
      if (m.userData?.role) {
        paintMat(m, m.userData.role, m.userData.op ?? 0.8);
      }
    });

    // Update node highlights in Data Model
    const selId = selectedNodeId;
    const near = {};
    EDGES.forEach((e) => {
      if (e.a === selId) near[e.b] = 1;
      if (e.b === selId) near[e.a] = 1;
    });

    Object.keys(nodeObjs).forEach((id) => {
      const o = nodeObjs[id];
      const on = id === selId;
      const nb = near[id];
      paintMat(o.ls.material, on ? 'hi' : 'gold', !selId ? 0.8 : on ? 1 : nb ? 0.9 : 0.28);
      paintMat(o.fill.material, on ? 'hi' : 'gold', on ? 0.22 : 0.06);
    });

    labels.forEach((l) => {
      if (l.k === 1) {
        l.el.classList.toggle('on', l.id === selId);
      }
    });

    edgeObjs.forEach((eo) => {
      const on = eo.e.a === selId || eo.e.b === selId;
      paintMat(eo.line.material, on ? 'hi' : 'gold', !selId ? 0.4 : on ? 1 : 0.12);
      eo.sp = on ? 0.45 : 0.14;
    });
  }, [theme, selectedNodeId]);

  // Update roles permissions highlights in Stage 3
  useEffect(() => {
    const { resObjs, spokes, labels } = refs.current;
    const role = ROLES[activeRoleIndex];
    if (!role) return;

    RESOURCES.forEach((r) => {
      const isAllowed = !!role.permissions[r.id]?.allowed;
      const o = resObjs[r.id];
      if (o) {
        paintMat(o.ls.material, isAllowed ? 'hi' : 'bad', isAllowed ? 1 : 0.35);
        paintMat(o.fill.material, isAllowed ? 'hi' : 'bad', isAllowed ? 0.2 : 0.05);
        paintMat(spokes[r.id].material, isAllowed ? 'hi' : 'bad', isAllowed ? 0.85 : 0.25);
      }
    });

    labels.forEach((l) => {
      if (l.k === 3 && l.id) {
        const isAllowed = !!role.permissions[l.id]?.allowed;
        l.el.classList.toggle('bad', !isAllowed);
      }
    });
  }, [activeRoleIndex]);

  // Main Three.js Lifecycle
  useEffect(() => {
    const canvas = canvasRef.current;
    const labelsContainer = labelsContainerRef.current;
    if (!canvas || !labelsContainer) return;

    // Clear previous DOM labels
    labelsContainer.innerHTML = '';
    refs.current.labels = [];
    refs.current.hits = [];

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    stateRef.current.reduced = reduced;

    let width = mountRef.current?.clientWidth || window.innerWidth;
    let height = mountRef.current?.clientHeight || window.innerHeight;

    let renderer, scene, camera;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 400);
    } catch (e) {
      console.error('WebGL init failed for InsideNovaCanvas', e);
      return;
    }

    refs.current.renderer = renderer;
    refs.current.scene = scene;
    refs.current.camera = camera;
    refs.current.clock = new THREE.Clock();

    const pal = getThemePalette(theme);
    renderer.setClearColor(pal.bg, 1);
    scene.fog = new THREE.FogExp2(pal.bg, 0.012);

    const materials = refs.current.materials;
    const registerMat = (m, role, op) => {
      m.userData = { role, op };
      materials.push(m);
      paintMat(m, role, op);
      return m;
    };

    const wire = (geo, role, op) =>
      new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        registerMat(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }), role, op)
      );

    const hitMesh = (parent, geo, k, kind, id) => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ visible: false }));
      m.userData = { k, kind, id };
      parent.add(m);
      refs.current.hits.push(m);
      return m;
    };

    // Helper to create 3D Billboard HTML label buttons
    const lab = (text, obj, k, opts) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'nova-lab' + (opts?.ref ? ' ref' : '');
      el.textContent = text;
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      el.tabIndex = -1;
      labelsContainer.appendChild(el);

      const l = {
        el,
        obj,
        k,
        dy: opts?.dy ?? -30,
        dx: opts?.dx ?? 0,
        id: opts?.id,
      };
      refs.current.labels.push(l);

      if (opts?.click) el.addEventListener('click', opts.click);
      if (opts?.over) el.addEventListener('pointerenter', opts.over);
      return l;
    };

    const mkPacket = (parent, role) => {
      const grp = new THREE.Group();
      grp.visible = false;
      const m = registerMat(
        new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
        role,
        1
      );
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), m);
      grp.add(body);

      const N = 20;
      const arr = new Float32Array(N * 3);
      const tg = new THREE.BufferGeometry();
      tg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const tm = registerMat(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }), role, 0.6);
      const trail = new THREE.Line(tg, tm);
      trail.frustumCulled = false;
      parent.add(trail);
      parent.add(grp);
      return { g: grp, body, m, tm, trail, hist: [], N, role };
    };

    // Build 4 groups corresponding to the 4 chapters (0, 60, 120, 180)
    const Gx = [0, 60, 120, 180];
    const groups = [];
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      g.position.x = Gx[i];
      scene.add(g);
      groups.push(g);
    }
    refs.current.groups = groups;

    // Dust particles spanning all stages
    const nDust = 850;
    const dustPos = new Float32Array(nDust * 3);
    for (let i = 0; i < nDust; i++) {
      dustPos[i * 3] = -40 + Math.random() * 280;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      dustPos[i * 3 + 2] = -30 + Math.random() * 50;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = registerMat(
      new THREE.PointsMaterial({ size: 0.08, transparent: true, depthWrite: false, sizeAttenuation: true }),
      'dim',
      0.55
    );
    const dust = new THREE.Points(dg, dustMat);
    scene.add(dust);
    refs.current.dust = dust;

    // ── STAGE 0: INTRO ──
    const g0 = groups[0];
    const core0 = new THREE.Group();
    g0.add(core0);
    core0.add(wire(new THREE.IcosahedronGeometry(3.2, 1), 'gold', 0.65));
    core0.add(wire(new THREE.IcosahedronGeometry(1.7, 0), 'hi', 0.85));

    const haloArr = [];
    for (let i = 0; i < 360; i++) {
      const a = Math.acos(2 * Math.random() - 1);
      const b = Math.random() * Math.PI * 2;
      const r = 4.6;
      haloArr.push(r * Math.sin(a) * Math.cos(b), r * Math.cos(a), r * Math.sin(a) * Math.sin(b));
    }
    const hg = new THREE.BufferGeometry();
    hg.setAttribute('position', new THREE.Float32BufferAttribute(haloArr, 3));
    core0.add(
      new THREE.Points(
        hg,
        registerMat(
          new THREE.PointsMaterial({ size: 0.07, transparent: true, depthWrite: false, sizeAttenuation: true }),
          'gold',
          0.7
        )
      )
    );

    const ring0 = new THREE.Mesh(
      new THREE.TorusGeometry(5.6, 0.018, 6, 200),
      registerMat(
        new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
        'gold',
        0.6
      )
    );
    ring0.rotation.x = Math.PI / 2.4;
    g0.add(ring0);

    const sats = [];
    const satNames = ['Data model', 'Workflows', 'Roles and access'];
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Group();
      g0.add(s);
      s.add(wire(new THREE.OctahedronGeometry(0.55, 0), 'hi', 0.95));
      hitMesh(s, new THREE.SphereGeometry(1.1, 8, 8), 0, 'jump', i + 1);

      lab(satNames[i], s, 0, {
        dy: -34,
        click: () => onNavigateStage?.(i + 1),
      });

      sats.push({ g: s, a: (i * Math.PI * 2) / 3 });
    }
    refs.current.core0 = core0;
    refs.current.ring0 = ring0;
    refs.current.sats = sats;

    // ── STAGE 1: DATA MODEL ──
    const g1 = groups[1];
    const bw = 3.4,
      bh = 1.15,
      bd = 1;
    const nodeObjs = {};
    NODES.forEach((nd) => {
      const gr = new THREE.Group();
      gr.position.set(nd.pos[0], nd.pos[1], nd.pos[2]);
      g1.add(gr);

      const geo = new THREE.BoxGeometry(bw, bh, bd);
      const edges = new THREE.EdgesGeometry(geo);
      let ls;
      if (nd.ref) {
        const dm = registerMat(
          new THREE.LineDashedMaterial({ dashSize: 0.22, gapSize: 0.18, transparent: true, depthWrite: false }),
          'gold',
          0.8
        );
        ls = new THREE.LineSegments(edges, dm);
        ls.computeLineDistances();
      } else {
        ls = new THREE.LineSegments(
          edges,
          registerMat(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }), 'gold', 0.8)
        );
      }
      gr.add(ls);

      const fill = new THREE.Mesh(
        geo,
        registerMat(
          new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
          'gold',
          0.07
        )
      );
      gr.add(fill);
      hitMesh(gr, geo, 1, 'node', nd.id);

      const l = lab(nd.id, gr, 1, {
        id: nd.id,
        ref: nd.ref,
        dy: -28,
        click: () => onSelectNode?.(nd.id),
        over: () => onSelectNode?.(nd.id),
      });

      nodeObjs[nd.id] = { g: gr, ls, fill, lab: l, data: nd };
    });
    refs.current.nodeObjs = nodeObjs;

    const edgeObjs = [];
    EDGES.forEach((e) => {
      if (!nodeObjs[e.a] || !nodeObjs[e.b]) return;
      const A = nodeObjs[e.a].g.position;
      const B = nodeObjs[e.b].g.position;
      const geo = new THREE.BufferGeometry().setFromPoints([A, B]);
      const line = new THREE.Line(
        geo,
        registerMat(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }), 'gold', 0.4)
      );
      g1.add(line);
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 10, 10),
        registerMat(
          new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
          'hi',
          0.95
        )
      );
      g1.add(dot);
      edgeObjs.push({ e, line, dot, A, B, off: Math.random(), sp: 0.14 + Math.random() * 0.08 });
    });
    refs.current.edgeObjs = edgeObjs;

    // ── STAGE 2: WORKFLOWS ──
    const g2 = groups[2];
    const nova = new THREE.Group();
    nova.position.set(-7.5, 0, 0);
    g2.add(nova);
    nova.add(wire(new THREE.IcosahedronGeometry(1.9, 1), 'gold', 0.8));
    nova.add(wire(new THREE.IcosahedronGeometry(0.9, 0), 'hi', 0.9));
    lab('Nova', nova, 2, { dy: -62 });
    refs.current.nova = nova;

    const zoho = new THREE.Group();
    zoho.position.set(7.5, 0, 0);
    g2.add(zoho);
    zoho.add(wire(new THREE.DodecahedronGeometry(2.0, 0), 'gold', 0.8));
    zoho.add(wire(new THREE.OctahedronGeometry(0.9, 0), 'hi', 0.9));
    lab('Zoho Inventory', zoho, 2, { dy: -62 });
    refs.current.zoho = zoho;

    const qx = [-4.9, -4.2, -3.5, -2.8];
    qx.forEach((x) => {
      const b = wire(new THREE.BoxGeometry(0.5, 0.5, 0.5), 'gold', 0.7);
      b.position.set(x, 0, 0);
      g2.add(b);
    });
    const ql = new THREE.Object3D();
    ql.position.set(-3.85, 0.6, 0);
    g2.add(ql);
    lab('Queue', ql, 2, { dy: -14 });

    const gate = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.035, 8, 80),
      registerMat(
        new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
        'gold',
        0.9
      )
    );
    gate.rotation.y = 1.05;
    gate.position.set(0, 0, 0);
    g2.add(gate);
    refs.current.gate = gate;

    const gateFill = new THREE.Mesh(
      new THREE.CircleGeometry(1.3, 40),
      registerMat(
        new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
        'gold',
        0.0
      )
    );
    gateFill.rotation.y = 1.05;
    g2.add(gateFill);
    refs.current.gateFill = gateFill;

    const gl = new THREE.Object3D();
    gl.position.set(0, 1.5, 0);
    g2.add(gl);
    lab('Lock per product', gl, 2, { dy: -14 });

    const outCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7.5, 0, 0),
      new THREE.Vector3(-4, 0.15, 0.2),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(4, -0.1, -0.2),
      new THREE.Vector3(7.5, 0, 0),
    ]);
    const ol = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(outCurve.getPoints(80)),
      registerMat(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }), 'gold', 0.35)
    );
    g2.add(ol);
    refs.current.outCurve = outCurve;

    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(7.5, -1.3, 0),
      new THREE.Vector3(3, -4.1, 0.4),
      new THREE.Vector3(-3, -4.1, 0.4),
      new THREE.Vector3(-7.5, -1.3, 0),
    ]);
    const hlMat = registerMat(
      new THREE.LineDashedMaterial({ dashSize: 0.22, gapSize: 0.18, transparent: true, depthWrite: false }),
      'dim',
      0.55
    );
    const hl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(hookCurve.getPoints(80)), hlMat);
    hl.computeLineDistances();
    g2.add(hl);
    refs.current.hookCurve = hookCurve;

    const hv = new THREE.Object3D();
    hv.position.copy(hookCurve.getPointAt(0.5));
    hv.position.y -= 0.1;
    g2.add(hv);
    lab('Webhook', hv, 2, { dy: 12 });

    const shield = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.03, 8, 60),
      registerMat(
        new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
        'gold',
        0.85
      )
    );
    const sp = hookCurve.getPointAt(0.84);
    const tg = hookCurve.getTangentAt(0.84);
    shield.position.copy(sp);
    shield.lookAt(sp.clone().add(tg));
    g2.add(shield);
    refs.current.shield = shield;

    const so = new THREE.Object3D();
    so.position.copy(sp);
    so.position.y -= 1.1;
    g2.add(so);
    lab('Echo guard', so, 2, { dy: 8 });

    const syncLogBox = wire(new THREE.BoxGeometry(1.8, 0.8, 0.7), 'gold', 0.7);
    syncLogBox.position.set(-7.5, -3.6, 0);
    g2.add(syncLogBox);
    refs.current.syncLogBox = syncLogBox;

    const slo = new THREE.Object3D();
    slo.position.set(-7.5, -4.3, 0);
    g2.add(slo);
    lab('Sync log', slo, 2, { dy: 6 });

    const pk = {};
    pk.a = mkPacket(g2, 'hi');
    pk.b = mkPacket(g2, 'hi');
    pk.c = mkPacket(g2, 'hi');

    // ── STAGE 3: ROLES & ACCESS ──
    const g3 = groups[3];
    const core3 = new THREE.Group();
    g3.add(core3);
    core3.add(wire(new THREE.IcosahedronGeometry(1.7, 1), 'gold', 0.85));
    core3.add(wire(new THREE.IcosahedronGeometry(0.8, 0), 'hi', 0.95));
    lab('Nova API', core3, 3, { dy: -48 });
    refs.current.core3 = core3;

    const resObjs = {};
    const spokes = {};
    RESOURCES.forEach((r, i) => {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / RESOURCES.length + 0.3;
      const x = Math.cos(a) * 7.6;
      const y = Math.sin(a) * 4.3;
      const gr = new THREE.Group();
      gr.position.set(x, y, 0);
      g3.add(gr);

      const geo = new THREE.OctahedronGeometry(0.85, 0);
      const ls = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        registerMat(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }), 'gold', 0.9)
      );
      gr.add(ls);

      const fill = new THREE.Mesh(
        geo,
        registerMat(
          new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
          'gold',
          0.08
        )
      );
      gr.add(fill);
      hitMesh(gr, new THREE.SphereGeometry(1.2, 8, 8), 3, 'res', r.id);

      lab(r.name, gr, 3, {
        id: r.id,
        dy: -46,
        click: () => onSelectResource?.(r.id),
        over: () => onSelectResource?.(r.id),
      });

      const geoL = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(x, y, 0)]);
      const sm = registerMat(
        new THREE.LineDashedMaterial({ dashSize: 0.22, gapSize: 0.18, transparent: true, depthWrite: false }),
        'gold',
        0.6
      );
      const sl = new THREE.Line(geoL, sm);
      sl.computeLineDistances();
      g3.add(sl);

      resObjs[r.id] = { g: gr, ls, fill, pos: new THREE.Vector3(x, y, 0) };
      spokes[r.id] = sl;
    });
    refs.current.resObjs = resObjs;
    refs.current.spokes = spokes;

    pk.r = mkPacket(g3, 'hi');
    refs.current.pk = pk;

    // Camera paths for 5 stages (Intro, Data, Workflows, Roles, Outro)
    const CAM = [
      { p: [0, 1.5, 17], t: [0, 0, 0] },
      { p: [60, 1, 17], t: [60, 0, 0] },
      { p: [120, 0.5, 18], t: [120, -0.8, 0] },
      { p: [180, 1, 18.5], t: [180, 0, 0] },
      { p: [180, 2.5, 24], t: [180, 0, 0] },
    ];

    const camP = new THREE.Vector3();
    const camT = new THREE.Vector3();
    const tmpVec = new THREE.Vector3();
    let currentF = 0;
    const clock = refs.current.clock;

    // Pointer tracking for subtle 3D parallax
    const handlePointerMove = (e) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      stateRef.current.ptr.x = (e.clientX / w) * 2 - 1;
      stateRef.current.ptr.y = (e.clientY / h) * 2 - 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // Resize handler
    const handleResize = () => {
      if (!mountRef.current || !renderer || !camera) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 74 : 46;
      if (w < 820) {
        camera.setViewOffset(w, h, 0, h * 0.2, w, h);
      } else {
        camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
      }
      camera.updateProjectionMatrix();
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Render loop
    const animate = () => {
      refs.current.reqId = requestAnimationFrame(animate);

      const targetF = stateRef.current.activeStageF;
      const dt = Math.min(clock.getDelta(), 0.05);
      currentF += (targetF - currentF) * Math.min(1, dt * 5.2);

      const t = clock.elapsedTime;
      const k0 = Math.min(3, Math.floor(currentF));
      const f = currentF - k0;
      const ease = (x) => {
        x = Math.max(0, Math.min(1, x));
        return x * x * (3 - 2 * x);
      };
      const e = ease(f);

      const A = CAM[k0];
      const B = CAM[Math.min(4, k0 + 1)];
      camP.set(
        A.p[0] + (B.p[0] - A.p[0]) * e,
        A.p[1] + (B.p[1] - A.p[1]) * e + Math.sin(Math.PI * e) * 3,
        A.p[2] + (B.p[2] - A.p[2]) * e - Math.sin(Math.PI * e) * 4
      );
      camT.set(A.t[0] + (B.t[0] - A.t[0]) * e, A.t[1] + (B.t[1] - A.t[1]) * e, A.t[2] + (B.t[2] - A.t[2]) * e);

      // Subtle parallax from pointer
      const ptr = stateRef.current.ptr;
      camP.x += ptr.x * 0.55;
      camP.y += -ptr.y * 0.35;

      camera.position.copy(camP);
      camera.lookAt(camT);
      camera.rotateZ(Math.sin(Math.PI * e) * 0.05);

      groups.forEach((g, i) => {
        g.visible = Math.abs(currentF - i) < 1.35;
      });

      const s = reduced ? 0 : 1;

      // Stage 0 Animations
      core0.rotation.y = t * 0.12 * s;
      core0.rotation.x = t * 0.05 * s;
      ring0.rotation.z = t * 0.08 * s;

      sats.forEach((st, i) => {
        const a = st.a + t * 0.22 * s;
        st.g.position.set(Math.cos(a) * 6.4, Math.sin(a * 0.8 + i) * 1.6, Math.sin(a) * 3.6);
        st.g.rotation.y = t * 0.6;
        st.g.rotation.x = t * 0.4;
      });

      // Stage 1 Animations
      groups[1].rotation.y = Math.sin(t * 0.15) * 0.16 * s + ptr.x * 0.08;
      groups[1].rotation.x = ptr.y * 0.04;
      edgeObjs.forEach((eo) => {
        const u = (eo.off + t * eo.sp) % 1;
        eo.dot.position.lerpVectors(eo.A, eo.B, u);
      });

      // Stage 2 Animations
      nova.rotation.y = t * 0.25 * s;
      zoho.rotation.y = -t * 0.2 * s;
      gate.rotation.x = t * 0.4 * s;

      // Stage 3 Animations
      core3.rotation.y = t * 0.2 * s;
      core3.rotation.x = t * 0.08 * s;
      Object.keys(resObjs).forEach((id) => {
        resObjs[id].g.rotation.y = t * 0.35 * s;
      });
      groups[3].rotation.y = Math.sin(t * 0.12) * 0.12 * s + ptr.x * 0.08;

      dust.rotation.y = t * 0.004 * s;

      renderer.render(scene, camera);

      // ── Billboard 3D DOM Labels Projection ──
      const wWidth = mountRef.current?.clientWidth || window.innerWidth;
      const wHeight = mountRef.current?.clientHeight || window.innerHeight;
      const labels = refs.current.labels;

      for (let i = 0; i < labels.length; i++) {
        const l = labels[i];
        // Weight falls off as distance from this stage increases
        const w = Math.max(0, 1 - Math.abs(currentF - l.k) * 2.4);

        if (w < 0.02) {
          if (l.el.style.opacity !== '0') {
            l.el.style.opacity = '0';
            l.el.style.pointerEvents = 'none';
            l.el.tabIndex = -1;
          }
          continue;
        }

        l.obj.getWorldPosition(tmpVec);
        tmpVec.project(camera);

        if (tmpVec.z > 1) {
          l.el.style.opacity = '0';
          continue;
        }

        const px = (tmpVec.x * 0.5 + 0.5) * wWidth;
        const py = (-tmpVec.y * 0.5 + 0.5) * wHeight;

        l.el.style.transform = `translate(${(px - l.el.offsetWidth / 2 + l.dx).toFixed(1)}px, ${(py + l.dy).toFixed(1)}px)`;
        l.el.style.opacity = w.toFixed(2);
        l.el.style.pointerEvents = w > 0.6 ? 'auto' : 'none';
        l.el.tabIndex = w > 0.6 ? 0 : -1;
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(refs.current.reqId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="nova-gl-wrap" ref={mountRef}>
      <canvas ref={canvasRef} className="nova-gl-canvas" />
      <div ref={labelsContainerRef} className="nova-gl-labels" />
    </div>
  );
});
