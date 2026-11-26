import gsap from 'gsap';
import { SCENES } from './scenes.js';
import { createPrism } from './prism.js';
import { mountInsideNova, openInsideNova, closeInsideNova, updateInsideNovaTheme } from './insideNovaMount.jsx';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Split a line into animated characters. *word* → gold italic.
function splitChars(line, start = 0) {
  let i = start;
  const wrap = (words) =>
    words
      .map((w) => `<span class="w">${[...w].map((ch) => `<span class="ch" style="--i:${i++}">${esc(ch)}</span>`).join('')}</span>`)
      .join(' ');
  let html = '';
  line.split('*').forEach((seg, k) => {
    const words = seg.trim().split(/\s+/).filter(Boolean);
    if (!words.length) { if (/\s/.test(seg)) html += ' '; return; }
    const inner = wrap(words);
    html += (/^\s/.test(seg) ? ' ' : '') + (k % 2 ? `<em>${inner}</em>` : inner) + (/\s$/.test(seg) ? ' ' : '');
  });
  return { html, next: i };
}

export function createUI(content, hooks = {}) {
  const root = document.documentElement;
  const fine = !matchMedia('(pointer: coarse)').matches;
  const tipEl = $('#tip');
  const cursorEl = $('#cursor');
  const flashEl = document.querySelector('.flash');
  const hintEl = $('#hint');
  const hintText = $('#hint-text');
  const panel = $('#panel');
  const scrim = $('#scrim');
  const plain = $('#plain');

  const pointer = { x: -999, y: -999, cx: -999, cy: -999, active: false };
  let hit = null;
  let modal = false;
  let started = performance.now();
  let secretUntil = 0;
  let hintStage = 0;

  // ── Mark ──────────────────────────────────────────────────
  $('#mark').innerHTML = `<b>${esc(content.initials || content.name[0])}</b>`;

  // ── Opening: details left and right of the name ───────────
  const op = $('#opening');
  const o = content.opening || {};
  op.innerHTML = `
    <div class="op-center">
      <div class="op-role"><span class="op-line"></span><b>${esc(content.role)}</b><span class="op-line r"></span></div>
      ${o.sub ? `<p class="op-sub">${esc(o.sub)}</p>` : ''}
    </div>
    <aside class="op-side op-l">
      <p class="k">Based in</p>
      <p class="v">${esc(content.location || '')}</p>
      <p class="m">${esc(content.coords || '')}</p>
      <p class="k">Status</p>
      <p class="v"><i class="dot"></i>${esc(content.availability || '')}</p>
      <p class="m">${esc(content.modes || '')}</p>
    </aside>
    <aside class="op-side op-r">
      ${o.stat ? `<p class="k">Experience</p><p class="big">${esc(o.stat.value)}<small>${esc(o.stat.unit)}</small></p><p class="m">${esc(o.stat.label)}</p>` : ''}
      ${o.stack ? `<p class="k">Core stack</p><ul>${o.stack.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    </aside>
    <div class="op-prism-wrap" id="prism-mount"></div>`;

  // Mount the 3D SVG Prism on the right
  const prismMount = $('#prism-mount');
  let prismInstance = null;
  if (prismMount) {
    prismInstance = createPrism(prismMount, {
      onClick: () => triggerPrism(),
      onHover: (isHover) => {
        if (isHover) {
          showTip({ kind: 'prism', data: { title: 'Projects & Systems Architecture', type: 'Production Portfolio' } });
        } else {
          hideTip();
        }
      },
    });
  }

  // Mount React Inside Nova & Projects Portal Experience
  const insideNovaContainer = $('#inside-nova-root');
  if (insideNovaContainer) {
    mountInsideNova(insideNovaContainer, {
      onThemeChange: (t) => applyTheme(t, false),
      onClose: () => {
        if (prismOpen) closePrism(false);
        if (dbOpen) closeDatabase(false);
      },
      onProjectChange: (proj) => {
        try {
          localStorage.setItem('agy_sim_project', proj);
          if (history.replaceState) {
            history.replaceState({ db: true, project: proj }, '', '#' + proj);
          }
        } catch (e) {}
      }
    });
  }

  // ── Rail ──────────────────────────────────────────────────
  const rail = $('#rail');
  rail.innerHTML = SCENES.map(
    (s, i) => `<li><button type="button" data-i="${i}" aria-label="Go to ${esc(s.label)}"><span>${esc(s.label)}</span><i></i></button></li>`
  ).join('');
  const railBtns = [...rail.querySelectorAll('button')];
  rail.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) hooks.onNav?.(SCENES[+b.dataset.i].at);
  });
  $('#mark').addEventListener('click', (e) => { e.preventDefault(); hooks.onNav?.(0); });

  // ── Captions ──────────────────────────────────────────────
  const capsRoot = $('#captions');
  const caps = [];
  SCENES.filter((s) => s.from !== undefined).forEach((s) => {
    const c = content.captions[s.id];
    if (!c) return;
    const el = document.createElement('section');
    el.className = `cap cap-${s.id}`;
    if (s.id !== 'gate') el.setAttribute('aria-hidden', 'true');
    let n = 0;
    const title = c.title
      .map((l) => { const r = splitChars(l, n); n = r.next; return `<span class="line">${r.html}</span>`; })
      .join('');
    const body = c.body ?? (s.id === 'tide' ? content.about : '');
    let extra = '';
    if (s.id === 'gate') {
      extra =
        `<a class="mail" href="mailto:${esc(content.email)}">${esc(content.email)}</a>` +
        `<div class="links">${content.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')}` +
        `<button type="button" data-top>↑ Return to the start</button></div>`;
    }
    el.innerHTML = `<p class="kicker">${esc(c.kicker)}</p><h2>${title}</h2>${body ? `<p class="body">${esc(body)}</p>` : ''}${extra}`;
    capsRoot.appendChild(el);
    caps.push({ el, from: s.from, to: s.to });
  });
  capsRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-top]')) hooks.onNav?.(0);
  });

  // ── Plain (accessible) view ───────────────────────────────
  const li = (arr) => `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  $('#plain-inner').innerHTML = `
    <header class="plain-masthead">
      <h1 class="plain-name">${esc(content.name)}</h1>
      <p class="plain-role">${esc(content.role)} · ${esc(content.location || '')}</p>
      <p class="plain-contact">
        <a class="plain-mail" href="mailto:${esc(content.email)}">${esc(content.email)}</a> · 
        ${content.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(' · ')}
      </p>
    </header>

    <section class="plain-sec">
      <h2>About & Focus</h2>
      <p class="plain-lead">${esc(content.summary || content.about)}</p>
    </section>

    <section class="plain-sec">
      <h2>Core Engineering Skills</h2>
      <div class="plain-grid-skills">
        ${content.skills.map((x) => `
          <div class="plain-skill-card">
            <strong>${esc(x.name)}</strong>
            <p>${esc(x.note)}</p>
          </div>
        `).join('')}
      </div>
    </section>

    <section class="plain-sec">
      <h2>Production Experience</h2>
      <div class="plain-timeline">
        ${[...content.timeline].reverse().filter((t) => t.title !== 'MCA' && t.year !== 'Now').map((t) => `
          <article class="plain-job">
            <div class="plain-job-head">
              <h3>${esc(t.title)}</h3>
              <span class="plain-job-meta">${esc(t.place)} · ${esc(t.year)}</span>
            </div>
            ${li(t.points || [t.note])}
          </article>
        `).join('')}
      </div>
    </section>

    <section class="plain-sec">
      <h2>Live Projects</h2>
      <div class="plain-grid-projects">
        ${content.projects.map((p) => `
          <article class="plain-project-card">
            <div class="plain-proj-head">
              <h3>${esc(p.title)}</h3>
              <span class="plain-proj-tag">${esc(p.type)}</span>
            </div>
            <p class="plain-proj-desc">${esc(p.blurb)}</p>
            <p class="plain-proj-stack"><strong>Stack:</strong> ${p.stack.map(esc).join(', ')}</p>
            <a class="plain-proj-link" href="${esc(p.link)}" target="_blank" rel="noopener">Visit Live Application ↗</a>
          </article>
        `).join('')}
      </div>
    </section>

    ${content.otherProjects ? `
      <section class="plain-sec">
        <h2>Other Systems Built</h2>
        ${li(content.otherProjects)}
      </section>
    ` : ''}

    <section class="plain-sec plain-two-col">
      ${content.education ? `<div><h2>Education</h2>${li(content.education)}</div>` : ''}
      ${content.certs ? `<div><h2>Certifications</h2>${li(content.certs)}</div>` : ''}
    </section>

    ${content.languages ? `
      <section class="plain-sec">
        <h2>Languages</h2>
        <p>${esc(content.languages)}</p>
      </section>
    ` : ''}
  `;

  const plainClose = $('#plain-close');
  const plainThemeToggle = $('#plain-theme-toggle');

  function openPlain(pushHistory = true) {
    plain.hidden = false;
    modal = true;
    hooks.onOverlay?.(true);
    if (pushHistory) {
      try { history.pushState({ modal: 'plain' }, ''); } catch (e) {}
    }
    plainClose?.focus();
  }

  function closePlain(popHistory = false) {
    if (plain.hidden) return;
    plain.hidden = true;
    modal = false;
    hooks.onOverlay?.(false);
    $('#plain-btn').focus();
    if (popHistory && window.history.state?.modal === 'plain') {
      try { history.back(); } catch (e) {}
    }
  }

  $('#plain-btn').addEventListener('click', () => (plain.hidden ? openPlain() : closePlain(true)));
  plainClose?.addEventListener('click', () => closePlain(true));
  plainThemeToggle?.addEventListener('click', () => {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', false);
  });

  // ── Browser History & Back button synchronization ────────
  window.addEventListener('popstate', () => {
    const h = (location.hash || '').replace('#', '').trim();
    if (!h) {
      if (prismOpen) closePrism(true);
      else if (!plain.hidden) closePlain(false);
      else if (panelOpen) closeProject();
      else if (dbOpen) closeDatabase(true);
    } else if (KNOWN_PROJECTS.includes(h)) {
      if (!dbOpen && !prismOpen) {
        openDatabase(h);
      } else {
        const curTheme = root.getAttribute('data-theme') || 'dark';
        openInsideNova(curTheme, 'database', h);
      }
    }
  });

  // ── Theme ─────────────────────────────────────────────────
  function applyTheme(name, instant) {
    root.setAttribute('data-theme', name);
    $('#theme-label').textContent = name === 'dark' ? 'Day' : 'Night';
    if (plainThemeToggle) plainThemeToggle.textContent = name === 'dark' ? 'Day theme' : 'Night theme';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', name === 'dark' ? '#040306' : '#f6efe0');
    try { localStorage.setItem('theme', name); } catch (e) { /* ignore */ }
    updateInsideNovaTheme(name);
    hooks.onTheme?.(name, instant);
  }
  $('#theme-btn').addEventListener('click', () => applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', false));
  const initialTheme = () => applyTheme(root.getAttribute('data-theme') || 'dark', true);

  // ── Project panel ─────────────────────────────────────────
  let panelOpen = false;
  function openProject(p) {
    if (panelOpen) return;
    panelOpen = true;
    modal = true;
    hooks.onOverlay?.(true);
    hideTip();
    $('#panel-k').textContent = 'Project';
    $('#panel-title').textContent = p.title;
    $('#panel-y').textContent = p.type;
    $('#panel-b').textContent = p.blurb;
    $('#panel-chips').innerHTML = p.stack.map((s) => `<li>${esc(s)}</li>`).join('');
    $('#panel-link').href = p.link;
    $('#panel-link').firstChild.textContent = 'Visit live site ';
    scrim.hidden = false;
    panel.hidden = false;
    gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    gsap.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.8, ease: 'power3.out' });
    gsap.fromTo(panel.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, delay: 0.25, ease: 'power3.out' });
    $('#panel-x').focus();
  }
  function closeProject() {
    if (!panelOpen) return;
    panelOpen = false;
    if (location.hash) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
    gsap.to(scrim, { opacity: 0, duration: 0.4 });
    gsap.to(panel, {
      xPercent: 100, duration: 0.55, ease: 'power3.in',
      onComplete: () => { panel.hidden = true; scrim.hidden = true; modal = false; hooks.onOverlay?.(false); },
    });
  }
  $('#panel-x').addEventListener('click', closeProject);

  // ── Secret Full-Stack Discovery Tracker ────────────────────
  let visitedDb = false;
  let visitedPrism = false;
  let fullStackDiscovered = false;

  function checkFullStackSecret() {
    if (visitedDb && visitedPrism && !fullStackDiscovered) {
      fullStackDiscovered = true;
      secretUntil = performance.now() + 7500;
      setHint(content.fullStackSecret || 'Back end, front end. That is the full stack.');
      setTimeout(() => { if (performance.now() >= secretUntil - 50) setHint(null); }, 7600);
    }
  }

  // ── Database Modal (Nova ERP ↔ Zoho Sync Pipeline) ─────────
  const dbModal = $('#db-modal');
  let dbOpen = false;

  function openDatabase(targetProj, view = 'database') {
    if (dbOpen) return;
    visitedDb = true;
    checkFullStackSecret();
    dbOpen = true;
    modal = true;
    hooks.onOverlay?.(true);
    hideTip();

    let curProj = targetProj;
    if (!curProj) {
      try { curProj = localStorage.getItem('agy_sim_project') || 'novagts'; } catch (e) { curProj = 'novagts'; }
    }
    try {
      if (!history.state?.db) {
        history.pushState({ db: true, project: curProj }, '', '#' + curProj);
      }
    } catch (e) {}

    const curTheme = root.getAttribute('data-theme') || 'dark';
    openInsideNova(curTheme, view, curProj);
  }

  function closeDatabase(fromPopstate = false) {
    if (!dbOpen) return;
    dbOpen = false;
    if (!fromPopstate) {
      if (location.hash) {
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      }
    }
    closeInsideNova();
    document.body.style.overflow = '';
    modal = false;
    hooks.onOverlay?.(false);
  }
  $('#db-modal-x')?.addEventListener('click', () => closeDatabase(false));

  // ── Prism Full-Page Showcase (RBAC, Live Projects, Site Inspector) ──────
  const prismModal = $('#prism-modal');
  let prismOpen = false;

  function renderRbacPane() {
    const rbac = content.frontendPrism.rbac;
    const pane = $('#tab-pane-rbac');
    let activeRole = 'admin';

    const render = () => {
      const currentRoleObj = rbac.roles.find((r) => r.id === activeRole) || rbac.roles[0];
      pane.innerHTML = `
        <div class="rbac-section-intro">
          <p>${esc(rbac.desc)}</p>
        </div>

        <div class="role-selector" role="group" aria-label="Select role to test access matrix">
          ${rbac.roles.map((r) => `
            <button type="button" class="role-btn ${r.id === activeRole ? 'active' : ''}" data-role="${r.id}">
              <div class="role-btn-top">
                <span class="role-dot"></span>
                <span class="role-badge">Role Level</span>
              </div>
              <h3 class="role-name">${esc(r.name)}</h3>
              <p class="role-desc">${esc(r.desc)}</p>
            </button>
          `).join('')}
        </div>

        <div class="rbac-card">
          <div class="rbac-card-header">
            <div>
              <span class="rbac-pill-label">Access Level Active</span>
              <h3 class="rbac-card-title">${esc(currentRoleObj.name)} Permission Matrix</h3>
            </div>
            <div class="rbac-role-summary-tag">
              Scope: <strong>${activeRole === 'super' ? 'Global Admin (Root)' : activeRole === 'sales' ? 'Commercial Pipeline' : 'Operational Workspace'}</strong>
            </div>
          </div>

          <div class="rbac-table-wrap">
            <table class="rbac-table">
              <thead>
                <tr>
                  <th style="width: 45%;">Protected System Module</th>
                  <th style="width: 35%;">Effective Permission</th>
                  <th style="width: 20%; text-align: right;">Access Status</th>
                </tr>
              </thead>
              <tbody>
                ${rbac.modules.map((m) => {
                  const val = m[activeRole];
                  const isLocked = /locked|restricted/i.test(val);
                  const isRead = /read-only|assigned|view/i.test(val);
                  const statusClass = isLocked ? 'status-locked' : isRead ? 'status-read' : 'status-allowed';
                  const statusLabel = isLocked ? '✕ Locked' : isRead ? '👁 Read Only' : '✓ Full Access';
                  return `
                    <tr class="${statusClass}">
                      <td>
                        <strong class="module-title">${esc(m.name)}</strong>
                      </td>
                      <td>
                        <span class="rbac-perm-text">${esc(val)}</span>
                      </td>
                      <td style="text-align: right;">
                        <span class="rbac-status-badge ${statusClass}">${statusLabel}</span>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="security-pipeline-card">
          <div class="security-pipeline-header">
            <span class="security-pill">Zero-Trust Authentication</span>
            <h4>JWT & Refresh Token Security Flow</h4>
            <p>Cryptographic token rotation and stateless authorization designed for distributed Express.js APIs.</p>
          </div>
          <div class="security-steps">
            <div class="security-step">
              <span class="step-num">01</span>
              <h5>Client Authentication</h5>
              <p>Credentials verified via salted bcrypt. User identity and permissions mapped to system tenant.</p>
            </div>
            <div class="security-step-arrow">→</div>
            <div class="security-step">
              <span class="step-num">02</span>
              <h5>Short-Lived Access JWT</h5>
              <p>15-minute expiration payload holding signed role claims (HMAC SHA-256), verified in memory without DB query.</p>
            </div>
            <div class="security-step-arrow">→</div>
            <div class="security-step">
              <span class="step-num">03</span>
              <h5>Secure Refresh Token</h5>
              <p>7-day encrypted refresh token in HttpOnly SameSite cookie. Protected against XSS and script extraction.</p>
            </div>
            <div class="security-step-arrow">→</div>
            <div class="security-step">
              <span class="step-num">04</span>
              <h5>Silent Token Rotation</h5>
              <p>On 401 response, client interceptor refreshes access token seamlessly without interrupting active workflows.</p>
            </div>
          </div>
        </div>
      `;

      pane.querySelectorAll('.role-btn').forEach((btn) => {
        btn.onclick = () => {
          activeRole = btn.dataset.role;
          render();
        };
      });
    };
    render();
  }

  function renderBrowserPane() {
    const pane = $('#tab-pane-browser');
    let activeIdx = 0;

    const render = () => {
      pane.innerHTML = `
        <div class="projects-showcase-intro">
          <p>Verified production deployments spanning e-commerce, B2B marketplaces, enterprise ERP integrations, and healthcare dashboards.</p>
        </div>

        <div class="projects-gallery-nav">
          ${content.projects.map((p, i) => `
            <button type="button" class="proj-nav-tab ${i === activeIdx ? 'active' : ''}" data-idx="${i}">
              <span class="proj-nav-idx">${String(i + 1).padStart(2, '0')}</span>
              <span class="proj-nav-title">${esc(p.title)}</span>
            </button>
          `).join('')}
        </div>

        <div class="projects-featured-card" id="proj-featured-card">
          <!-- Dynamic Project Content Rendered Below -->
        </div>

        <div class="projects-all-grid">
          ${content.projects.map((p, i) => `
            <div class="proj-mini-card ${i === activeIdx ? 'selected' : ''}" data-idx="${i}">
              <div class="proj-mini-top">
                <span class="proj-mini-type">${esc(p.type)}</span>
                <span class="proj-mini-link-icon">↗</span>
              </div>
              <h4 class="proj-mini-title">${esc(p.title)}</h4>
              <p class="proj-mini-blurb">${esc(p.blurb)}</p>
              <div class="proj-mini-tags">
                ${p.stack.slice(0, 3).map((s) => `<span class="proj-tag-sm">${esc(s)}</span>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `;

      const updateFeatured = (idx) => {
        activeIdx = idx;
        const p = content.projects[idx];
        const card = $('#proj-featured-card');
        card.innerHTML = `
          <div class="featured-card-body">
            <div class="featured-header">
              <span class="featured-badge">${esc(p.type)} · Production Deployment</span>
              <h3 class="featured-title">${esc(p.title)}</h3>
              <p class="featured-lead">${esc(p.blurb)}</p>
            </div>

            <div class="featured-highlight-box">
              <span class="featured-highlight-tag">Engineering Focus</span>
              <p class="featured-highlight-text">${esc(p.description || p.blurb)}</p>
            </div>

            <div class="featured-stack-row">
              <span class="stack-row-label">Technology Stack:</span>
              <div class="featured-stack-chips">
                ${p.stack.map((s) => `<span class="featured-chip">${esc(s)}</span>`).join('')}
              </div>
            </div>

            <div class="featured-footer">
              <a class="featured-live-btn" href="${esc(p.link)}" target="_blank" rel="noopener">
                <span>Launch Live Application</span>
                <span class="btn-arrow" aria-hidden="true">↗</span>
              </a>
              <span class="featured-url-text">${esc(p.link)}</span>
            </div>
          </div>
        `;

        pane.querySelectorAll('.proj-nav-tab').forEach((t) => {
          t.classList.toggle('active', +t.dataset.idx === idx);
        });
        pane.querySelectorAll('.proj-mini-card').forEach((c) => {
          c.classList.toggle('selected', +c.dataset.idx === idx);
        });
      };

      pane.querySelectorAll('.proj-nav-tab').forEach((tab) => {
        tab.onclick = () => updateFeatured(+tab.dataset.idx);
      });
      pane.querySelectorAll('.proj-mini-card').forEach((card) => {
        card.onclick = () => updateFeatured(+card.dataset.idx);
      });

      updateFeatured(0);
    };

    render();
  }

  function renderInspectPane() {
    const specs = content.frontendPrism.specs;
    const pane = $('#tab-pane-inspect');
    let activeVp = 0;

    const render = () => {
      pane.innerHTML = `
        <div class="inspect-section-intro">
          <p>${esc(specs.desc)}</p>
        </div>

        <div class="inspect-pillars-grid">
          <div class="pillar-card">
            <div class="pillar-icon">✦</div>
            <h4 class="pillar-title">Three.js WebGL Engine</h4>
            <p class="pillar-desc">Spatial camera projection, hardware-accelerated starfields, and custom GLSL shader pipelines achieving locked 60 FPS.</p>
          </div>
          <div class="pillar-card">
            <div class="pillar-icon">⚡</div>
            <h4 class="pillar-title">GSAP Choreography</h4>
            <p class="pillar-desc">Damped physics timelines, parametric bezier transitions, and fluid interaction reveals synchronized to frame rate.</p>
          </div>
          <div class="pillar-card">
            <div class="pillar-icon">◈</div>
            <h4 class="pillar-title">Lenis Virtual Inertia</h4>
            <p class="pillar-desc">Normalized smooth scrolling across touch and precision mice without blocking accessibility or browser history navigation.</p>
          </div>
          <div class="pillar-card">
            <div class="pillar-icon">⚙</div>
            <h4 class="pillar-title">Vite 8.3 Architecture</h4>
            <p class="pillar-desc">ES modules, aggressive tree-shaking, automated cache busting, and sub-millisecond hot module reload in local dev.</p>
          </div>
        </div>

        <div class="specs-table-card">
          <h4 class="specs-card-title">Production System Specifications</h4>
          <div class="specs-grid">
            ${specs.stack.map((s) => `
              <div class="spec-cell">
                <span class="spec-label">${esc(s.label)}</span>
                <span class="spec-value">${esc(s.value)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="viewport-inspector-section">
          <div class="vp-section-header">
            <span class="vp-tag">Responsive Engineering</span>
            <h4>Tested Viewport Architecture</h4>
            <p>Select any form factor to inspect layout and interaction adaptations:</p>
          </div>

          <div class="vp-tabs">
            ${specs.viewports.map((v, i) => `
              <button type="button" class="vp-tab-btn ${i === activeVp ? 'active' : ''}" data-i="${i}">
                <span class="vp-name">${esc(v.name)}</span>
                <span class="vp-res">${esc(v.res)}</span>
              </button>
            `).join('')}
          </div>

          <div class="vp-display-box" id="vp-display-box">
            <div class="vp-display-head">
              <strong>${esc(specs.viewports[activeVp].name)} (${esc(specs.viewports[activeVp].res)})</strong>
            </div>
            <p class="vp-display-note">${esc(specs.viewports[activeVp].note)}</p>
          </div>
        </div>
      `;

      pane.querySelectorAll('.vp-tab-btn').forEach((btn) => {
        btn.onclick = () => {
          activeVp = +btn.dataset.i;
          render();
        };
      });
    };

    render();
  }

  function openPrism(targetProj = null) {
    if (prismOpen) return;
    visitedPrism = true;
    checkFullStackSecret();
    prismOpen = true;
    modal = true;
    hooks.onOverlay?.(true);
    hideTip();

    let curProj = typeof targetProj === 'string' ? targetProj : null;
    if (!curProj) {
      try { curProj = localStorage.getItem('agy_sim_project') || 'novagts'; } catch (e) { curProj = 'novagts'; }
    }
    try {
      if (!history.state?.prism) {
        history.pushState({ prism: true, project: curProj }, '', '#projects-directory');
      }
    } catch (e) {}

    const curTheme = root.getAttribute('data-theme') || 'dark';
    openInsideNova(curTheme, 'projects', curProj);
  }

  function closePrism(fromPopstate = false) {
    if (!prismOpen) return;
    prismOpen = false;
    if (!fromPopstate) {
      if (location.hash) {
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      }
    }
    closeInsideNova();
    document.body.style.overflow = '';
    modal = false;
    hooks.onOverlay?.(false);
  }
  $('#prism-modal-x')?.addEventListener('click', () => closePrism(false));

  // Global Scrim Click & Escape Key
  scrim.addEventListener('click', () => {
    if (panelOpen) closeProject();
    if (dbOpen) closeDatabase();
    if (prismOpen) closePrism();
  });

  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (panelOpen) closeProject();
    else if (dbOpen) closeDatabase();
    else if (prismOpen) closePrism();
    else if (!plain.hidden) closePlain(true);
  });

  // ── Trigger Actions with Packet Flight ─────────────────────
  function triggerDatabase() {
    if (hooks.onLaunchPacket) {
      hooks.onLaunchPacket(false, () => openDatabase());
    } else {
      openDatabase();
    }
  }

  function triggerPrism() {
    if (hooks.onLaunchPacket) {
      hooks.onLaunchPacket(true, () => openPrism());
    } else {
      openPrism();
    }
  }

  // ── Tip ───────────────────────────────────────────────────
  function showTip(h) {
    hit = h;
    let html = '';
    const d = h.data;
    if (h.kind === 'skill') html = `<i>Skill</i><b>${esc(d.name)}</b><small>${esc(d.note)}</small>`;
    if (h.kind === 'project') html = `<i>${esc(d.type)}</i><b>${esc(d.title)}</b><small>${fine ? 'Click' : 'Tap'} to go through</small>`;
    if (h.kind === 'buoy') html = `<i>${esc(d.year)} · ${esc(d.place)}</i><b>${esc(d.title)}</b><small>${esc(d.note)}</small>`;
    if (h.kind === 'database') html = `<i>Backend Architecture</i><b>Database & Sync Engine</b><small>${fine ? 'Click' : 'Tap'} to inspect schemas & locks</small>`;
    if (h.kind === 'prism') html = `<i>Production Engineering</i><b>Projects & Systems Architecture</b><small>${fine ? 'Click' : 'Tap'} to view all projects</small>`;
    tipEl.innerHTML = html;
    tipEl.classList.add('on');
    cursorEl.classList.add('hot');
  }
  function hideTip() {
    hit = null;
    tipEl.classList.remove('on');
    cursorEl.classList.remove('hot');
  }

  // ── Hint line ─────────────────────────────────────────────
  function setHint(text) {
    if (!text) { hintEl.classList.remove('on'); return; }
    hintText.textContent = text;
    hintEl.classList.add('on');
  }

  // ── Pointer tracking (frame glow + cursor) ────────────────
  addEventListener('pointermove', (e) => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
    cursorEl.classList.add('on');
  }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.active = false; cursorEl.classList.remove('on'); });
  addEventListener('blur', () => { pointer.active = false; });
  addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch') pointer.active = false;
  });

  // ── Per-frame update ──────────────────────────────────────
  function update(state) {
    const p = state.p;
    // frame glow position (off-screen when the pointer is away → frame rests)
    const tx = pointer.active ? pointer.x : -999;
    const ty = pointer.active ? pointer.y : -999;
    pointer.cx += (tx - pointer.cx) * (pointer.active ? 0.35 : 0.12);
    pointer.cy += (ty - pointer.cy) * (pointer.active ? 0.35 : 0.12);
    if (!pointer.active && pointer.cx < -900) { pointer.cx = -999; pointer.cy = -999; }
    root.style.setProperty('--mx', `${pointer.cx.toFixed(1)}px`);
    root.style.setProperty('--my', `${pointer.cy.toFixed(1)}px`);

    if (fine) {
      cursorEl.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;
    }
    if (hit) {
      const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
      let x = (fine ? pointer.x : pointer.x > 0 ? pointer.x : innerWidth / 2) + 22;
      let y = (fine ? pointer.y : pointer.y > 0 ? pointer.y : innerHeight / 2) + 22;
      if (x + w > innerWidth - 16) x = (fine ? pointer.x : innerWidth) - w - 22;
      if (y + h > innerHeight - 16) y = (fine ? pointer.y : innerHeight) - h - 22;
      tipEl.style.transform = `translate(${Math.max(16, x)}px, ${Math.max(16, y)}px)`;
    }

    const fo = Math.min(1, Math.max(0, p / 0.06));
    op.style.opacity = (1 - fo).toFixed(3);
    op.style.visibility = fo >= 1 ? 'hidden' : 'visible';
    op.inert = fo >= 1;
    if (prismInstance) {
      prismInstance.setOpacity((1 - fo).toFixed(3));
      const anchor = hooks.getPrismAnchor?.();
      if (anchor) {
        prismInstance.setAnchor(anchor.x, anchor.y, anchor.scale);
      }
    }

    flashEl.style.opacity = (Math.min(1, state.pulse) * 0.32).toFixed(3);

    // captions & rail
    caps.forEach((c) => {
      const inWin = p >= c.from && p <= c.to;
      c.el.classList.toggle('in', inWin);
      if (inWin) c.el.style.setProperty('--k', ((p - c.from) / (c.to - c.from)).toFixed(3));
    });
    let active = 0;
    SCENES.forEach((s, i) => { if (p + 0.04 >= s.at) active = i; });
    railBtns.forEach((b, i) => b.classList.toggle('on', i === active));
    rail.classList.toggle('quiet', p < 0.03);

    // hint line: the opening is silent; curiosity first
    const now = performance.now();
    if (now < secretUntil) return;
    if (p > 0.02) { if (hintStage !== 3) { setHint(null); hintStage = 3; } return; }
    const el = now - started;
    if (hintStage === 0 && el > 5000) { hintStage = 1; setHint(fine ? 'Move slowly. The dark answers.' : 'Touch and drag. The dark answers.'); }
    if (hintStage === 1 && el > 12500) { hintStage = 2; setHint('Scroll. Slowly.'); }
  }

  
  // ── URL Hash State Router & Persistence ───────────────────
  const KNOWN_PROJECTS = ['novagts', 'synkhealth', 'asktrucker', 'mymoneyorder', 'wowbible', 'kbc', 'bansal', 'cmsbuilder'];
  const initHash = (location.hash || '').replace('#', '').trim();
  if (initHash) {
    if (KNOWN_PROJECTS.includes(initHash) || initHash === 'inside-nova' || initHash === 'backend-sync') {
      const p = KNOWN_PROJECTS.includes(initHash) ? initHash : (localStorage.getItem('agy_sim_project') || 'novagts');
      const view = (initHash === 'inside-nova') ? 'intro' : 'database';
      setTimeout(() => openDatabase(p, view), 60);
    } else if (initHash === 'projects-architecture' || initHash === 'projects-directory' || initHash === 'projects') {
      setTimeout(() => openPrism(), 60);
    }
  }

  window.addEventListener('hashchange', () => {
    const h = (location.hash || '').replace('#', '').trim();
    if (KNOWN_PROJECTS.includes(h)) {
      if (!dbOpen && !prismOpen) {
        openDatabase(h);
      } else {
        const curTheme = root.getAttribute('data-theme') || 'dark';
        openInsideNova(curTheme, 'database', h);
      }
    } else if (!h) {
      if (dbOpen) closeDatabase(true);
      if (prismOpen) closePrism(true);
      if (panelOpen) closeProject();
    }
  });

  return {
    update,
    showTip,
    hideTip,
    openProject,
    openDatabase,
    openPrism,
    triggerDatabase,
    triggerPrism,
    onHover: (h) => (h ? showTip(h) : hideTip()),
    flashMessage: (text) => {
      secretUntil = performance.now() + 6500;
      setHint(text);
      setTimeout(() => { if (performance.now() >= secretUntil - 50) setHint(null); }, 6600);
    },
    showPlain: openPlain,
    initialTheme,
    get modal() { return modal; },
    setStart: () => { started = performance.now(); },
  };
}
