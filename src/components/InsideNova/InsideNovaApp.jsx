import React, { useState, useEffect, useRef } from 'react';
import { InsideNovaCanvas } from './InsideNovaCanvas.jsx';
import { ALL_PROJECTS, NODES, EDGES, RESOURCES, ROLES, HARD_PARTS } from './insideNovaData.js';
import './insideNova.css';

export function InsideNovaApp({ onClose, initialTheme = 'dark', initialView = 'projects', onThemeChange }) {
  const [theme, setTheme] = useState(initialTheme);
  const [view, setView] = useState(initialView); // 'projects' | 'nova' | 'database'
  const [activeStageF, setActiveStageF] = useState(0); // Continuous float for 3D camera interpolation
  const [selectedNodeId, setSelectedNodeId] = useState('ProductMaster');

  // Workflows Simulation State
  const [syncState, setSyncState] = useState('not_synced');
  const [sku] = useState('DEMO-1001');
  const [isSimBusy, setIsSimBusy] = useState(false);
  const [logEntries, setLogEntries] = useState([
    {
      time: '+0.0s',
      tone: 'normal',
      text: 'Ready. Press Add to Zoho. In the real app an admin does this per product, or runs Sync All.',
    },
  ]);
  const logStartTimeRef = useRef(performance.now());

  // Roles Simulation State
  const [activeRoleIndex, setActiveRoleIndex] = useState(0);
  const [testedDoor, setTestedDoor] = useState(null);

  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Sync theme changes with parent & document
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    onThemeChange?.(nextTheme);
  };

  useEffect(() => {
    setTheme(initialTheme);
  }, [initialTheme]);

  useEffect(() => {
    setView(initialView);
    if (initialView === 'database') {
      // Jump straight to sync workflows
      setTimeout(() => {
        scrollToStage(2);
      }, 50);
    }
  }, [initialView]);

  // Reset scroll to top on view change
  useEffect(() => {
    if (containerRef.current) {
      if (view === 'database') {
        setTimeout(() => scrollToStage(2), 60);
      } else {
        containerRef.current.scrollTop = 0;
        setActiveStageF(0);
      }
    }
  }, [view]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Track scrolling stages in deep-dive mode to smoothly interpolate 3D camera
  useEffect(() => {
    const container = containerRef.current;
    if (!container || view === 'projects') return;

    const sectionIds = ['stage-intro', 'stage-datamodel', 'stage-workflows', 'stage-roles', 'stage-hardparts'];

    const handleScroll = () => {
      const scrollY = container.scrollTop;
      const vh = window.innerHeight;
      const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
      if (sections.length < 4) return;

      const tops = sections.map((s) => s.offsetTop);
      let f = 0;
      for (let k = 1; k < 4; k++) {
        const rawT = (scrollY - (tops[k] - vh)) / vh;
        const clampedT = Math.max(0, Math.min(1, rawT));
        const easeT = clampedT * clampedT * (3 - 2 * clampedT);
        if (scrollY >= tops[k] - vh) {
          f = k - 1 + easeT;
        }
      }
      setActiveStageF(f);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => container.removeEventListener('scroll', handleScroll);
  }, [view]);

  const scrollToStage = (stageIdx) => {
    const sectionIds = ['stage-intro', 'stage-datamodel', 'stage-workflows', 'stage-roles', 'stage-hardparts'];
    const target = document.getElementById(sectionIds[stageIdx]);
    if (target && containerRef.current) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // ── Workflows Execution ───────────────────────────────────────
  const addLog = (text, tone = 'normal') => {
    const elapsed = ((performance.now() - logStartTimeRef.current) / 1000).toFixed(1);
    setLogEntries((prev) => [...prev.slice(-4), { time: `+${elapsed}s`, tone, text }]);
  };

  const runWorkflowAction = async (actionKey) => {
    if (isSimBusy && actionKey !== 'reset') return;
    setIsSimBusy(true);
    logStartTimeRef.current = performance.now();

    // Trigger 3D WebGL animation
    canvasRef.current?.runWorkflow(actionKey);

    try {
      if (actionKey === 'reset') {
        setSyncState('not_synced');
        addLog('Ready. Press Add to Zoho. In the real app an admin does this per product, or runs Sync All.', 'normal');
        setIsSimBusy(false);
        return;
      }

      if (actionKey === 'ok') {
        setSyncState('queued');
        addLog('Queued. The outbound task waits for a worker.');
        await new Promise((r) => setTimeout(r, 850));

        setSyncState('syncing');
        addLog('Worker takes a lock on the product and checks Zoho for the SKU, so it never creates a duplicate.');
        await new Promise((r) => setTimeout(r, 900));

        setSyncState('synced');
        addLog('Zoho accepted the item. Sync time and Zoho item id are saved on the product.', 'ok');
      } else if (actionKey === 'err') {
        setSyncState('queued');
        addLog('Queued.');
        await new Promise((r) => setTimeout(r, 750));

        setSyncState('syncing');
        addLog('Lock taken, SKU checked, item sent.');
        await new Promise((r) => setTimeout(r, 1100));

        setSyncState('failed');
        addLog('Zoho returned an error. The reason is stored on the product and written to the sync log.', 'bad');
      } else if (actionKey === 'gone') {
        setSyncState('queued');
        addLog('Queued. The product still holds an old Zoho id.');
        await new Promise((r) => setTimeout(r, 750));

        setSyncState('syncing');
        addLog('Update sent to the stored Zoho id.');
        await new Promise((r) => setTimeout(r, 1100));

        addLog('Zoho answers 404. The item was deleted there.', 'bad');
        await new Promise((r) => setTimeout(r, 600));

        setSyncState('not_synced');
        addLog('The stale id is cleared and auto-export is turned off, so it is not silently recreated.', 'normal');
      } else if (actionKey === 'race') {
        setSyncState('queued');
        addLog('Two workers pick up the same product at once.');
        await new Promise((r) => setTimeout(r, 1000));

        setSyncState('syncing');
        addLog('Worker A gets the lock.');
        await new Promise((r) => setTimeout(r, 350));

        addLog('Worker B finds the lock held and backs off.', 'bad');
        await new Promise((r) => setTimeout(r, 900));

        setSyncState('synced');
        addLog('One item in Zoho, not two.', 'ok');
      } else if (actionKey === 'hook') {
        addLog('Zoho sends an item update to the webhook.');
        await new Promise((r) => setTimeout(r, 450));

        addLog('Acknowledged at once, so Zoho does not retry.', 'ok');
        await new Promise((r) => setTimeout(r, 1100));

        addLog('Stock is upserted. Safe catalogue and price changes are applied.', 'ok');
      } else if (actionKey === 'echo') {
        addLog('Zoho reports a change that Nova made itself a moment ago.');
        await new Promise((r) => setTimeout(r, 1200));

        addLog('The echo guard recognises its own change and drops it. No feedback loop.', 'ok');
      } else if (actionKey === 'clash') {
        addLog('Zoho sends an update that changes a SKU to one another product already uses.');
        await new Promise((r) => setTimeout(r, 1200));

        setSyncState('conflict');
        addLog('Rejected. The SKU collision guard stops the update and records it.', 'bad');
      } else if (actionKey === 'night') {
        addLog('02:00. The nightly job starts.');
        await new Promise((r) => setTimeout(r, 600));

        addLog('Compared vendors, customers, products and BOMs. Failed syncs are retried.', 'ok');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimBusy(false);
    }
  };

  // ── Roles Execution ───────────────────────────────────────────
  const activeRole = ROLES[activeRoleIndex];

  const handleTestDoor = (resourceId) => {
    const isAllowed = activeRole.permissions[resourceId]?.allowed ?? false;
    const note = activeRole.permissions[resourceId]?.note ?? '';

    // Fire 3D packet in scene
    canvasRef.current?.testDoor(resourceId, isAllowed);

    setTestedDoor({
      roleName: activeRole.name,
      resourceId,
      isAllowed,
      code: isAllowed ? '200 OK' : '403 Forbidden',
      note,
    });
  };

  const selectedNode = NODES.find((n) => n.id === selectedNodeId) || NODES[0];
  const roundedStage = Math.round(activeStageF);

  return (
    <div
      className="inside-nova-root"
      data-lenis-prevent="true"
      data-lenis-prevent-wheel="true"
      data-lenis-prevent-touch="true"
      data-theme={theme}
      ref={containerRef}
    >
      {/* 3D WebGL World (always rendered behind, with 3D billboard labels) */}
      <InsideNovaCanvas
        ref={canvasRef}
        theme={theme}
        activeStageF={view === 'projects' ? 0 : activeStageF}
        selectedNodeId={selectedNodeId}
        onSelectNode={setSelectedNodeId}
        activeRoleIndex={activeRoleIndex}
        onSelectResource={handleTestDoor}
        onNavigateStage={scrollToStage}
      />

      {/* Thin Gold Frame */}
      <div className="nova-frame" aria-hidden="true" />

      {/* Sticky Top HUD Bar */}
      <header className="nova-hud">
        <div className="nova-hud-left">
          <button className="nova-back-btn" type="button" onClick={onClose} aria-label="Back to Portfolio">
            <span aria-hidden="true">←</span>
            <span>Back to Universe</span>
            <kbd>ESC</kbd>
          </button>

          <div className="nova-brand-badge">
            <span className="nova-brand-title">
              {view === 'projects'
                ? 'Projects & Systems Architecture'
                : view === 'database'
                ? 'Backend Sync Pipeline · Nova Global Trade'
                : 'Nova Global Trade Solutions · Architecture'}
            </span>
            <span className="nova-brand-sub">Ragini Sarkar · Production Systems</span>
          </div>
        </div>

        {/* View Switcher & Chapter Navigation Rail */}
        <nav className="nova-hud-nav" aria-label="View & Stage Navigation">
          <button
            type="button"
            className={`nova-nav-pill ${view === 'projects' ? 'active' : ''}`}
            onClick={() => setView('projects')}
          >
            All Projects
          </button>

          <button
            type="button"
            className={`nova-nav-pill ${view === 'nova' || view === 'database' ? 'active' : ''}`}
            onClick={() => {
              setView('nova');
              scrollToStage(0);
            }}
          >
            Nova Architecture
          </button>

          {/* Chapters Sub-Rail (visible when inside Nova / Database) */}
          {(view === 'nova' || view === 'database') && (
            <div className="nova-rail-sub">
              <button
                type="button"
                className={`nova-sub-tab ${roundedStage === 0 ? 'active' : ''}`}
                onClick={() => scrollToStage(0)}
              >
                Intro
              </button>
              <button
                type="button"
                className={`nova-sub-tab ${roundedStage === 1 ? 'active' : ''}`}
                onClick={() => scrollToStage(1)}
              >
                Data model
              </button>
              <button
                type="button"
                className={`nova-sub-tab ${roundedStage === 2 ? 'active' : ''}`}
                onClick={() => scrollToStage(2)}
              >
                Workflows
              </button>
              <button
                type="button"
                className={`nova-sub-tab ${roundedStage === 3 ? 'active' : ''}`}
                onClick={() => scrollToStage(3)}
              >
                Roles
              </button>
              <button
                type="button"
                className={`nova-sub-tab ${roundedStage === 4 ? 'active' : ''}`}
                onClick={() => scrollToStage(4)}
              >
                Hard parts
              </button>
            </div>
          )}
        </nav>

        <div className="nova-hud-right">
          <button className="nova-theme-toggle" type="button" onClick={toggleTheme}>
            <span>{theme === 'dark' ? '☀️ Day View' : '🌙 Night View'}</span>
          </button>
        </div>
      </header>

      {/* ── VIEW 1: ALL PROJECTS PORTAL ── */}
      {view === 'projects' && (
        <div className="nova-projects-portal">
          <div className="nova-portal-hero">
            <p className="nova-eyebrow">
              <i />
              Engineering Portfolio · Systems Architecture
            </p>
            <h1 className="nova-heading-1">
              Production Projects & <em>Systems Engineered.</em>
            </h1>
            <p className="nova-lede">
              A comprehensive showcase of enterprise trading systems, multi-tenant healthcare administration platforms,
              logistics verification engines, and high-concurrency wholesale e-commerce. Select any system to inspect its real
              production architecture, code evidence, and technical solutions.
            </p>
          </div>

          <div className="nova-portal-grid">
            {ALL_PROJECTS.map((proj) => {
              const isNova = proj.id === 'novagts';
              return (
                <article key={proj.id} className={`nova-proj-card ${isNova ? 'nova-card-featured' : ''}`}>
                  <div className="nova-proj-top">
                    <div>
                      <h2 className="nova-proj-title">{proj.title}</h2>
                      <div className="nova-proj-meta">
                        <span>{proj.type}</span>
                        <span>{proj.role}</span>
                      </div>
                    </div>
                    <span className="nova-proj-badge">{proj.badge}</span>
                  </div>

                  <p className="nova-proj-summary">{proj.summary}</p>

                  <div className="nova-proj-evidence">
                    <strong>My Role & Code Evidence:</strong>
                    {proj.myRoleEvidence}
                  </div>

                  <ul className="nova-proj-highlights">
                    {proj.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>

                  <div className="nova-proj-tech-wrap">
                    {proj.tech.map((t, i) => (
                      <span key={i} className="nova-tech-pill">
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="nova-proj-actions">
                    {isNova ? (
                      <button
                        type="button"
                        className="nova-proj-cta"
                        onClick={() => {
                          setView('nova');
                          scrollToStage(0);
                        }}
                      >
                        <span>Explore System Architecture & Sandbox</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    ) : (
                      <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="nova-link-btn">
                        <span>Visit Live Platform</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {isNova && (
                      <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="nova-link-btn">
                        <span>Visit Live Site</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ── VIEW 2 & 3: NOVA DEEP DIVE / BACKEND DATABASE SYNC ENGINE ── */}
      {(view === 'nova' || view === 'database') && (
        <main className="nova-content" id="nova-main">
          {/* Breadcrumb Jump to Projects Directory */}
          <div className="nova-breadcrumb-bar">
            <button
              type="button"
              className="nova-back-btn"
              style={{ padding: '6px 12px', fontSize: '10px' }}
              onClick={() => setView('projects')}
            >
              <span>← All Projects Directory</span>
            </button>
          </div>

          {/* Stage 0: Overview */}
          <section className="nova-section intro-sec" id="stage-intro">
            <div className="nova-sticky-wrap">
              <div className="nova-stage-col">
                <p className="nova-eyebrow">
                  <i />
                  Nova Global Trade Solutions · Technical Case Study
                </p>
                <h1 className="nova-heading-1">
                  Inside <em>Nova</em>
                </h1>
                <p className="nova-lede">
                  The real admin panels cannot be shown in an interview, so this is an interactive architectural
                  recreation of how they work. Click an orbiting piece in the scene, or scroll through the stages.
                </p>

                <ul className="nova-hero-chips">
                  <li className="nova-hero-chip">
                    <i />
                    <span>Zoho integration: built and tested locally</span>
                  </li>
                  <li className="nova-hero-chip sim">
                    <i />
                    <span>Simulated data, no client records</span>
                  </li>
                </ul>

                <div className="nova-scroll-cue">
                  <span>Scroll</span>
                </div>
              </div>
            </div>
          </section>

          {/* Stage 1: Data Model */}
          <section className="nova-section ch-sec" id="stage-datamodel">
            <div className="nova-sticky-wrap">
              <div className="nova-stage-col">
                <p className="nova-eyebrow">
                  <i />
                  Topic · Data Model
                </p>
                <h2 className="nova-heading-2">
                  Seven collections, <em>one catalogue.</em>
                </h2>
                <p className="nova-lede">
                  Products, the Zoho link, stock, alerts, the audit trail and the locks. Hover a box in the 3D scene, or pick one here:
                </p>

                <div className="nova-glass-card">
                  <div className="nova-card-head">
                    <h3 className="nova-card-title">Entity Specification</h3>
                    <span className="nova-card-tag">{selectedNode.badge}</span>
                  </div>

                  <ul className="nova-pills-list">
                    {NODES.map((n) => (
                      <li key={n.id}>
                        <button
                          type="button"
                          className={`nova-entity-pill ${n.id === selectedNodeId ? 'active' : ''} ${n.ref ? 'ref' : ''}`}
                          onClick={() => setSelectedNodeId(n.id)}
                        >
                          {n.id}
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="nova-entity-detail">
                    <div className="nova-detail-header">
                      <span className="nova-detail-name">{selectedNode.name}</span>
                      <span className="nova-detail-source">{selectedNode.source}</span>
                    </div>
                    <p className="nova-detail-purpose">{selectedNode.purpose}</p>

                    <div className="nova-fields-grid">
                      <h4 className="nova-fields-title">Core Schema Fields</h4>
                      <div className="nova-fields-wrap">
                        {selectedNode.fields.map((f, i) => (
                          <div key={i} className="nova-field-tag" title={f.note}>
                            {f.name}: <span>{f.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {selectedNode.indexes && selectedNode.indexes.length > 0 && (
                      <div className="nova-fields-grid">
                        <h4 className="nova-fields-title">Production Indexes</h4>
                        <div className="nova-indexes-list">
                          {selectedNode.indexes.map((idx, i) => (
                            <span key={i} className="nova-index-tag">
                              {idx}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="nova-fields-grid">
                      <h4 className="nova-fields-title">Relations</h4>
                      <div className="nova-relations-list">
                        {selectedNode.relations.map((r, i) => (
                          <div key={i} className="nova-rel-item">
                            ◈ <strong>{r.to}</strong> ({r.type})
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Stage 2: Workflows Simulation */}
          <section className="nova-section ch-sec" id="stage-workflows">
            <div className="nova-sticky-wrap">
              <div className="nova-stage-col">
                <p className="nova-eyebrow">
                  <i />
                  Topic · Workflows
                </p>
                <h2 className="nova-heading-2">
                  Push it. <em>Break it.</em>
                </h2>
                <p className="nova-lede">
                  A product leaves Nova, passes a lock and reaches Zoho. Trigger a failure on purpose and watch what the sync does:
                </p>

                <div className="nova-glass-card">
                  <div className="nova-status-ribbon">
                    <span className="nova-sku-id">{sku}</span>
                    <span className="nova-status-badge" data-status={syncState}>
                      {syncState.replace('_', ' ')}
                    </span>
                  </div>

                  <ul className="nova-state-timeline" aria-label="Possible sync states">
                    {['not_synced', 'queued', 'syncing', 'synced', 'failed', 'conflict'].map((s) => (
                      <li key={s} className={`nova-state-step ${syncState === s ? 'active' : ''}`}>
                        {s.replace('_', ' ')}
                      </li>
                    ))}
                  </ul>

                  <div className="nova-actions-block">
                    <h4 className="nova-actions-label">Nova to Zoho (Outbound)</h4>
                    <div className="nova-btn-group">
                      <button
                        type="button"
                        className="nova-action-btn primary"
                        disabled={isSimBusy}
                        onClick={() => runWorkflowAction('ok')}
                      >
                        Add to Zoho
                      </button>
                      <button
                        type="button"
                        className="nova-action-btn"
                        disabled={isSimBusy}
                        onClick={() => runWorkflowAction('err')}
                      >
                        Zoho Error
                      </button>
                      <button
                        type="button"
                        className="nova-action-btn"
                        disabled={isSimBusy}
                        onClick={() => runWorkflowAction('gone')}
                      >
                        Deleted in Zoho
                      </button>
                      <button
                        type="button"
                        className="nova-action-btn"
                        disabled={isSimBusy}
                        onClick={() => runWorkflowAction('race')}
                      >
                        Two Workers
                      </button>
                    </div>
                  </div>

                  <div className="nova-actions-block">
                    <h4 className="nova-actions-label">Zoho to Nova (Inbound)</h4>
                    <div className="nova-btn-group">
                      <button
                        type="button"
                        className="nova-action-btn"
                        disabled={isSimBusy}
                        onClick={() => runWorkflowAction('hook')}
                      >
                        Stock Update
                      </button>
                      <button
                        type="button"
                        className="nova-action-btn"
                        disabled={isSimBusy}
                        onClick={() => runWorkflowAction('echo')}
                      >
                        Echo of our change
                      </button>
                      <button
                        type="button"
                        className="nova-action-btn"
                        disabled={isSimBusy}
                        onClick={() => runWorkflowAction('clash')}
                      >
                        SKU Clash
                      </button>
                      <button
                        type="button"
                        className="nova-action-btn"
                        disabled={isSimBusy}
                        onClick={() => runWorkflowAction('night')}
                      >
                        02:00 Reconcile
                      </button>
                    </div>
                  </div>

                  {/* Event Audit Log */}
                  <div className="nova-log-card">
                    <div className="nova-log-header">
                      <span className="nova-log-title">Audit Trail (SyncLog)</span>
                      <button
                        type="button"
                        className="nova-action-btn reset"
                        onClick={() => runWorkflowAction('reset')}
                      >
                        Reset
                      </button>
                    </div>
                    <ul className="nova-log-list">
                      {logEntries.map((log, i) => (
                        <li key={i} className={`nova-log-item ${log.tone}`}>
                          <time>{log.time}</time>
                          <span>{log.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Stage 3: Roles & Access */}
          <section className="nova-section ch-sec" id="stage-roles">
            <div className="nova-sticky-wrap">
              <div className="nova-stage-col">
                <p className="nova-eyebrow">
                  <i />
                  Topic · Roles and Access
                </p>
                <h2 className="nova-heading-2">
                  One API, <em>four products.</em>
                </h2>
                <p className="nova-lede">
                  Pick a role, then try each door. Allowed requests go through. The rest get a 403:
                </p>

                <div className="nova-glass-card">
                  {/* Role Segmented Buttons */}
                  <div className="nova-seg-control" role="radiogroup" aria-label="Role">
                    {ROLES.map((r, i) => (
                      <button
                        key={r.key}
                        type="button"
                        role="radio"
                        aria-checked={activeRoleIndex === i}
                        className={`nova-seg-btn ${activeRoleIndex === i ? 'active' : ''}`}
                        onClick={() => {
                          setActiveRoleIndex(i);
                          setTestedDoor(null);
                        }}
                      >
                        {r.name}
                      </button>
                    ))}
                  </div>

                  {/* Resource Door Pills with strike-through for denied items */}
                  <ul className="nova-doors-pills">
                    {RESOURCES.map((res) => {
                      const isAllowed = activeRole.permissions[res.id]?.allowed ?? false;
                      return (
                        <li key={res.id}>
                          <button
                            type="button"
                            className={`nova-door-pill ${isAllowed ? 'allowed' : 'denied'} ${
                              testedDoor?.resourceId === res.id ? 'active' : ''
                            }`}
                            onClick={() => handleTestDoor(res.id)}
                          >
                            {res.name}
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Response Caption */}
                  <div className="nova-role-caption">
                    {testedDoor ? (
                      <p>
                        <strong>
                          {testedDoor.roleName} → {testedDoor.resourceId}:
                        </strong>{' '}
                        <code style={{ color: testedDoor.isAllowed ? 'var(--nova-ok)' : 'var(--nova-bad)' }}>
                          {testedDoor.code}
                        </code>{' '}
                        {testedDoor.note}.
                      </p>
                    ) : (
                      <p>
                        <strong>{activeRole.name}:</strong> Click a door in the 3D scene, or a button above, to send a request as this role.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Stage 4: Outro / Hard Parts */}
          <section className="nova-section outro-sec" id="stage-hardparts">
            <div className="nova-sticky-wrap outro">
              <div className="nova-stage-col wide">
                <p className="nova-eyebrow">
                  <i />
                  Next
                </p>
                <h2 className="nova-heading-2">
                  Same kit, <em>next projects.</em>
                </h2>
                <p className="nova-lede">
                  The data model, flow and role views carry over. Each project needs its own details first:
                </p>

                <div className="nova-next-grid">
                  <div className="nova-next-card">
                    <strong>Synk Health</strong>
                    <span>Admin panel · lab partner dashboard</span>
                  </div>
                  <div className="nova-next-card">
                    <strong>AskTrucker</strong>
                    <span>Company verification · matching</span>
                  </div>
                  <div className="nova-next-card">
                    <strong>Bansal NX</strong>
                    <span>Catalogue · cart · orders</span>
                  </div>
                  <div className="nova-next-card">
                    <strong>WowBible</strong>
                    <span>Admin to public site</span>
                  </div>
                </div>

                {/* Hard Parts Engineering Summary */}
                <div className="nova-hard-parts-list" style={{ marginTop: '24px' }}>
                  {HARD_PARTS.map((hp, idx) => (
                    <div key={idx} className="nova-hard-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <h3 className="nova-hard-title">{hp.title}</h3>
                        <span className="nova-hard-source">{hp.source}</span>
                      </div>
                      <p className="nova-hard-text">
                        <strong>Problem:</strong> {hp.problem}
                      </p>
                      <p className="nova-hard-text">
                        <strong>Architectural Solution:</strong> {hp.solution}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="nova-foot-note">
                  Statuses, fields and roles come from the Nova codebase. Products, timings and the access matrix are authentic architectural recreations.
                </p>

                <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                  <button type="button" className="nova-proj-cta" onClick={() => setView('projects')}>
                    <span>← All Projects Directory</span>
                  </button>
                  <button type="button" className="nova-back-btn" onClick={onClose}>
                    <span>Return to Universe [ESC]</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
