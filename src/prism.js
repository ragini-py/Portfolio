// ─────────────────────────────────────────────────────────────
//  Prism Component
//  Futuristic chromatic glass prism with iridescent refraction,
//  faceted specular bevels and transparent background.
// ─────────────────────────────────────────────────────────────

export function createPrism(container, options = {}) {
  const { onClick, onHover } = options;
  const stage = document.createElement('div');
  stage.className = 'prism-stage';
  stage.id = 'prism-hero';
  stage.setAttribute('role', 'button');
  stage.setAttribute('tabindex', '0');
  stage.setAttribute('aria-label', 'Frontend Architecture & Systems Prism. Click to explore.');

  const u = 'rs-prism-';

  stage.innerHTML = `
    <div class="prism-float">
      <div class="prism">
        <svg class="prism__svg" viewBox="-30 -30 364 530" overflow="visible" aria-hidden="true">
          <defs>
            <clipPath id="${u}sil"><polygon points="157,0 220,33 303,257 190,404 184,420 170,436 142,439 124,425 73,350 9,196 0,161 2,133 132,14"/></clipPath>
            <clipPath id="${u}cMain"><polygon points="41,180 126,28 152,14 163,17 226,222 141,421"/></clipPath>
            <clipPath id="${u}cRight"><polygon points="163,17 220,33 303,257 227,221"/></clipPath>
            <clipPath id="${u}cLow"><polygon points="227,221 281,246 166,411 141,421"/></clipPath>
            <clipPath id="${u}cLens"><polygon points="2,133 132,14 126,28 41,180 0,161"/></clipPath>
            <clipPath id="${u}cLeft"><polygon points="0,161 41,180 141,421 124,425 73,350 9,196"/></clipPath>
            <clipPath id="${u}cBevR"><polygon points="227,221 303,257 190,404 184,420 170,436 142,439 141,421 166,411 281,246"/></clipPath>
            
            <filter id="${u}b2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
            <filter id="${u}b4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
            <filter id="${u}b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
            <filter id="${u}b14" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>
            <filter id="${u}speck" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="4" result="n"/>
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 9 -5.2"/>
            </filter>
          
            <linearGradient id="${u}gMainX" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#f4b48a"/>
              <stop offset="0.18" stop-color="#d878b0"/>
              <stop offset="0.4" stop-color="#8a62d8"/>
              <stop offset="0.62" stop-color="#5a78ec"/>
              <stop offset="0.85" stop-color="#8f7ee0"/>
              <stop offset="1" stop-color="#d8a0c8"/>
            </linearGradient>
            
            <linearGradient id="${u}gMainFade" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="400">
              <stop offset="0" stop-color="#06050e" stop-opacity="0.55"/>
              <stop offset="0.35" stop-color="#08071a" stop-opacity="0.45"/>
              <stop offset="0.7" stop-color="#0a0a22" stop-opacity="0.18"/>
              <stop offset="1" stop-color="#0a0a22" stop-opacity="0"/>
            </linearGradient>
            
            <linearGradient id="${u}gRight" x1="0" y1="0" x2="0.5" y2="1">
              <stop offset="0" stop-color="#fffbe2"/>
              <stop offset="0.14" stop-color="#ffe9a6"/>
              <stop offset="0.3" stop-color="#ffd9b0"/>
              <stop offset="0.46" stop-color="#bff2d4"/>
              <stop offset="0.62" stop-color="#6fe2d4"/>
              <stop offset="0.82" stop-color="#58b6dc"/>
              <stop offset="1" stop-color="#7a88e0"/>
            </linearGradient>
            
            <linearGradient id="${u}gLow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#241a52"/>
              <stop offset="0.5" stop-color="#1a1240"/>
              <stop offset="1" stop-color="#0f0b2a"/>
            </linearGradient>
            
            <linearGradient id="${u}gLeft" x1="0" y1="0" x2="0.5" y2="1">
              <stop offset="0" stop-color="#2a2236"/>
              <stop offset="0.3" stop-color="#3a2a30"/>
              <stop offset="0.6" stop-color="#2a1a30"/>
              <stop offset="1" stop-color="#151226"/>
            </linearGradient>
            
            <linearGradient id="${u}gBev" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#3a3a50"/>
              <stop offset="0.5" stop-color="#1c1c2c"/>
              <stop offset="1" stop-color="#2c2c40"/>
            </linearGradient>
            
            <linearGradient id="${u}gLens" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#5654dc"/>
              <stop offset="0.3" stop-color="#8a7cf0"/>
              <stop offset="0.6" stop-color="#5cc8f0"/>
              <stop offset="1" stop-color="#b8f2ff"/>
            </linearGradient>
            
            <linearGradient id="${u}gLensSlab" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stop-color="#8a88a8"/>
              <stop offset="0.5" stop-color="#78a8c0"/>
              <stop offset="1" stop-color="#b8e4f0"/>
            </linearGradient>
            
            <linearGradient id="${u}rim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#ffffff"/>
              <stop offset="0.3" stop-color="#cfeeff"/>
              <stop offset="0.6" stop-color="#ffd2ee"/>
              <stop offset="1" stop-color="#ffffff"/>
            </linearGradient>
            
            <linearGradient id="${u}gEdgeL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#ffe9a0"/>
              <stop offset="0.35" stop-color="#ff9a60"/>
              <stop offset="0.7" stop-color="#e0507a"/>
              <stop offset="1" stop-color="#6a5ae0"/>
            </linearGradient>
            
            <linearGradient id="${u}gFloor" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#ffcf70" stop-opacity="0"/>
              <stop offset="0.3" stop-color="#ff9a50" stop-opacity="0.8"/>
              <stop offset="0.65" stop-color="#ff6a90" stop-opacity="0.8"/>
              <stop offset="1" stop-color="#ff9a60" stop-opacity="0"/>
            </linearGradient>

            <!-- ── Light Mode (Day) Spectral Gradients ── -->
            <linearGradient id="${u}gDayBase" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#ffffff" stop-opacity="0.65"/>
              <stop offset="0.5" stop-color="#fdf8f0" stop-opacity="0.45"/>
              <stop offset="1" stop-color="#f6ede0" stop-opacity="0.35"/>
            </linearGradient>

            <linearGradient id="${u}gDayMainX" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#ff8c64"/>
              <stop offset="0.18" stop-color="#e23c84"/>
              <stop offset="0.4" stop-color="#8438db"/>
              <stop offset="0.62" stop-color="#257ee8"/>
              <stop offset="0.82" stop-color="#24bfa6"/>
              <stop offset="1" stop-color="#ffb038"/>
            </linearGradient>

            <linearGradient id="${u}gDayMainFade" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="400">
              <stop offset="0" stop-color="#ffffff" stop-opacity="0.7"/>
              <stop offset="0.25" stop-color="#ffffff" stop-opacity="0.35"/>
              <stop offset="0.65" stop-color="#fff8ea" stop-opacity="0.08"/>
              <stop offset="1" stop-color="#fff8ea" stop-opacity="0"/>
            </linearGradient>

            <linearGradient id="${u}gDayRight" x1="0" y1="0" x2="0.45" y2="1">
              <stop offset="0" stop-color="#ffffff"/>
              <stop offset="0.12" stop-color="#ffea94"/>
              <stop offset="0.28" stop-color="#ffaa3c"/>
              <stop offset="0.48" stop-color="#2ee4c6"/>
              <stop offset="0.68" stop-color="#1ea0f0"/>
              <stop offset="0.86" stop-color="#4f60f0"/>
              <stop offset="1" stop-color="#804cf0"/>
            </linearGradient>

            <linearGradient id="${u}gDayLeft" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0" stop-color="#efe5f6"/>
              <stop offset="0.3" stop-color="#dfd0ea"/>
              <stop offset="0.6" stop-color="#d4c0e4"/>
              <stop offset="1" stop-color="#c4aee0"/>
            </linearGradient>

            <linearGradient id="${u}gDayLow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#6040a8"/>
              <stop offset="0.5" stop-color="#3d2480"/>
              <stop offset="1" stop-color="#1c1854"/>
            </linearGradient>

            <linearGradient id="${u}gDayBev" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#e0d6eb"/>
              <stop offset="0.5" stop-color="#c8b8dc"/>
              <stop offset="1" stop-color="#b09ecc"/>
            </linearGradient>

            <linearGradient id="${u}rimDay" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#ffffff"/>
              <stop offset="0.25" stop-color="#ffe698"/>
              <stop offset="0.55" stop-color="#ffa050"/>
              <stop offset="0.8" stop-color="#70d8ff"/>
              <stop offset="1" stop-color="#ffffff"/>
            </linearGradient>

            <linearGradient id="${u}rimDayDark" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0" stop-color="#5a3806"/>
              <stop offset="0.4" stop-color="#3d2404"/>
              <stop offset="0.75" stop-color="#2a1602"/>
              <stop offset="1" stop-color="#4a2e05"/>
            </linearGradient>

            <linearGradient id="${u}gDayEdgeL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#ffb830"/>
              <stop offset="0.35" stop-color="#f03868"/>
              <stop offset="0.7" stop-color="#8030e8"/>
              <stop offset="1" stop-color="#1a6ae8"/>
            </linearGradient>

            <linearGradient id="${u}gDayFloor" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#ffaa00" stop-opacity="0"/>
              <stop offset="0.25" stop-color="#ff9000" stop-opacity="0.9"/>
              <stop offset="0.6" stop-color="#e02478" stop-opacity="0.85"/>
              <stop offset="0.85" stop-color="#2090f0" stop-opacity="0.7"/>
              <stop offset="1" stop-color="#2090f0" stop-opacity="0"/>
            </linearGradient>
          </defs>
          
          <!-- ═══════════════════════════════════════════════════════ -->
          <!-- NIGHT MODE PRISM (Dark Celestial Iridescent Glass)    -->
          <!-- ═══════════════════════════════════════════════════════ -->
          <g class="prism-night">
            <!-- Outer chromatic blur glow -->
            <g filter="url(#${u}b14)" opacity="0.6">
              <polyline points="214,26 304,255" fill="none" stroke="#ff7a30" stroke-width="12" stroke-linecap="round" opacity="0.65"/>
              <ellipse cx="222" cy="36" rx="20" ry="16" fill="#ff9a40"/>
            </g>
            
            <!-- Base silhouette block (translucent see-through optical glass) -->
            <polygon points="157,0 220,33 303,257 190,404 184,420 170,436 142,439 124,425 73,350 9,196 0,161 2,133 132,14" fill="#070612" fill-opacity="0.25"/>
            
            <g clip-path="url(#${u}sil)">
              <!-- Lens Facet (Top Left) -->
              <g clip-path="url(#${u}cLens)">
                <rect width="304" height="440" fill="url(#${u}gLensSlab)" fill-opacity="0.75"/>
                <g filter="url(#${u}speck)" opacity="0.18"><rect width="304" height="440"/></g>
                <g transform="translate(62,106) rotate(-45)">
                  <rect x="-78" y="-11" width="156" height="22" rx="11" fill="url(#${u}gLens)" fill-opacity="0.85"/>
                  <rect x="-72" y="2" width="144" height="7" rx="3.5" fill="#ffd0f4" opacity="0.9" filter="url(#${u}b2)"/>
                  <rect x="-40" y="-6" width="80" height="3" rx="1.5" fill="#fff" opacity="0.8" filter="url(#${u}b2)"/>
                </g>
              </g>
            
              <!-- Left Shadowed Facet (See-Through) -->
              <g clip-path="url(#${u}cLeft)">
                <rect width="304" height="440" fill="url(#${u}gLeft)" fill-opacity="0.55"/>
                <g filter="url(#${u}b4)">
                  <ellipse cx="28" cy="225" rx="9" ry="34" fill="#ffd070" opacity="0.9" transform="rotate(-12 28 225)"/>
                  <ellipse cx="52" cy="300" rx="7" ry="50" fill="#ff6a50" opacity="0.75" transform="rotate(-24 52 300)"/>
                  <ellipse cx="92" cy="370" rx="5" ry="44" fill="#4a6af0" opacity="0.7" transform="rotate(-27 92 370)"/>
                  <ellipse cx="100" cy="395" rx="4" ry="30" fill="#ffc060" opacity="0.7" transform="rotate(-27 100 395)"/>
                </g>
              </g>
            
              <!-- Main Refractive Face (Translucent with Internal Beams) -->
              <g clip-path="url(#${u}cMain)">
                <rect width="304" height="440" fill="url(#${u}gMainX)" fill-opacity="0.8"/>
                
                <g filter="url(#${u}b4)" stroke-linecap="round" fill="none" opacity="0.65">
                  <path d="M60 230 L140 412" stroke="#ffd0a0" stroke-width="7"/>
                  <path d="M90 250 L142 410" stroke="#e070c0" stroke-width="9"/>
                  <path d="M130 260 L143 410" stroke="#7a70f0" stroke-width="12"/>
                  <path d="M176 290 L145 410" stroke="#6a98ff" stroke-width="10"/>
                  <path d="M205 300 L146 410" stroke="#c0a0f0" stroke-width="8"/>
                </g>
                <g filter="url(#${u}b14)"><ellipse cx="148" cy="395" rx="26" ry="22" fill="#ffb0e0" opacity="0.85"/></g>
                <rect width="304" height="440" fill="url(#${u}gMainFade)"/>
                
                <!-- Specular interior light beams -->
                <g filter="url(#${u}b8)">
                  <polyline points="170,40 226,212" fill="none" stroke="#ff9a40" stroke-width="20" opacity="0.95"/>
                  <polyline points="172,60 214,180" fill="none" stroke="#ffd080" stroke-width="8" opacity="0.7"/>
                  <polyline points="60,170 120,60" fill="none" stroke="#ffb070" stroke-width="8" opacity="0.5"/>
                  <polyline points="48,190 98,330" fill="none" stroke="#ffb88a" stroke-width="22" opacity="0.95"/>
                  <polyline points="52,200 66,240" fill="none" stroke="#ffe090" stroke-width="12" opacity="0.9"/>
                </g>
              </g>
            
              <!-- Right Prismatic Facet -->
              <g clip-path="url(#${u}cRight)">
                <rect width="304" height="440" fill="url(#${u}gRight)" fill-opacity="0.85"/>
                <g filter="url(#${u}b8)">
                  <ellipse cx="196" cy="55" rx="26" ry="42" fill="#fff" opacity="0.85" transform="rotate(-14 196 55)"/>
                  <ellipse cx="255" cy="165" rx="18" ry="46" fill="#8ff5e0" opacity="0.8" transform="rotate(-16 255 165)"/>
                  <ellipse cx="205" cy="110" rx="9" ry="60" fill="#ffe8b0" opacity="0.6" transform="rotate(-14 205 110)"/>
                </g>
              </g>
            
              <!-- Lower Deep Void Facet (Translucent) -->
              <g clip-path="url(#${u}cLow)">
                <rect width="304" height="440" fill="url(#${u}gLow)" fill-opacity="0.65"/>
                <g filter="url(#${u}b8)">
                  <ellipse cx="214" cy="298" rx="24" ry="18" fill="#f070d8" opacity="0.95" transform="rotate(-30 214 298)"/>
                  <ellipse cx="190" cy="322" rx="34" ry="26" fill="#8a4ae0" opacity="0.6"/>
                  <ellipse cx="190" cy="372" rx="20" ry="28" fill="#4fe0d0" opacity="0.85" transform="rotate(28 190 372)"/>
                  <ellipse cx="160" cy="405" rx="12" ry="8" fill="#9ff4f0" opacity="0.9"/>
                </g>
              </g>
            
              <!-- Beveled Lower Edge Facet -->
              <g clip-path="url(#${u}cBevR)">
                <rect width="304" height="440" fill="url(#${u}gBev)" fill-opacity="0.65"/>
                <g filter="url(#${u}speck)" opacity="0.2"><rect width="304" height="440"/></g>
                <g filter="url(#${u}b2)">
                  <polyline points="244,344 236,360" stroke="#5ff0dc" stroke-width="5" stroke-linecap="round"/>
                  <polyline points="283,250 192,400" stroke="#3a5ad8" stroke-width="2.5" opacity="0.8"/>
                </g>
              </g>
            </g>
            
            <!-- Razor-sharp Crystal Rims & Internal Edges -->
            <g fill="none" stroke-linejoin="round">
              <polygon points="157,0 220,33 303,257 190,404 184,420 170,436 142,439 124,425 73,350 9,196 0,161 2,133 132,14" stroke="#ffffff" stroke-width="5" opacity="0.12"/>
              <polygon points="157,0 220,33 303,257 190,404 184,420 170,436 142,439 124,425 73,350 9,196 0,161 2,133 132,14" stroke="url(#${u}rim)" stroke-width="1.4" opacity="0.95"/>
              <polyline points="41,180 141,421" stroke="url(#${u}gEdgeL)" stroke-width="1.6" opacity="0.9"/>
              <polyline points="9,196 73,350 124,425" stroke="url(#${u}gEdgeL)" stroke-width="1.2" opacity="0.8"/>
              <polyline points="41,180 126,28" stroke="#ffffff" stroke-width="1" opacity="0.55"/>
              <polyline points="163,17 227,221 141,421" stroke="#ffffff" stroke-width="1" opacity="0.45"/>
              <polyline points="227,221 303,257" stroke="#ffffff" stroke-width="1" opacity="0.55"/>
              <polyline points="281,246 166,411" stroke="#cfe0ff" stroke-width="1.2" opacity="0.65"/>
            </g>
            <g filter="url(#${u}b2)" fill="none" stroke="#ffd9a0" stroke-width="2.5" opacity="0.65">
              <polyline points="157,0 220,33 303,257"/>
            </g>
            
            <!-- Floor Caustic Ambient Reflection -->
            <g filter="url(#${u}b8)" opacity="0.85">
              <ellipse cx="108" cy="458" rx="42" ry="5" fill="#ffb050"/>
              <ellipse cx="205" cy="461" rx="36" ry="5" fill="#ff7a8a"/>
            </g>
            <g filter="url(#${u}b4)" opacity="0.65" fill="none" stroke-linecap="round">
              <path d="M150 446 L96 462" stroke="#ffd070" stroke-width="2"/>
              <path d="M164 446 L214 464" stroke="#ff8a90" stroke-width="2.5"/>
              <path d="M156 446 L150 468" stroke="#ffe0a0" stroke-width="1.5"/>
            </g>
          </g>

          <!-- ═══════════════════════════════════════════════════════ -->
          <!-- DAY MODE PRISM (Sunlit Optical Dispersion Crystal)     -->
          <!-- ═══════════════════════════════════════════════════════ -->
          <g class="prism-day">
            <!-- Sunlit warm ambient flare -->
            <g filter="url(#${u}b14)" opacity="0.5">
              <polyline points="214,26 304,255" fill="none" stroke="#ffa430" stroke-width="10" stroke-linecap="round" opacity="0.65"/>
              <ellipse cx="222" cy="36" rx="22" ry="18" fill="#ffd464" opacity="0.75"/>
            </g>
            
            <!-- Base optical glass silhouette block -->
            <polygon points="157,0 220,33 303,257 190,404 184,420 170,436 142,439 124,425 73,350 9,196 0,161 2,133 132,14" fill="url(#${u}gDayBase)"/>
            
            <g clip-path="url(#${u}sil)">
              <!-- Lens Facet (Top Left) -->
              <g clip-path="url(#${u}cLens)">
                <rect width="304" height="440" fill="url(#${u}gDayBev)" fill-opacity="0.85"/>
                <g filter="url(#${u}speck)" opacity="0.14"><rect width="304" height="440"/></g>
                <g transform="translate(62,106) rotate(-45)">
                  <rect x="-78" y="-11" width="156" height="22" rx="11" fill="url(#${u}gLens)" fill-opacity="0.9"/>
                  <rect x="-72" y="2" width="144" height="7" rx="3.5" fill="#ffffff" opacity="0.95" filter="url(#${u}b2)"/>
                  <rect x="-40" y="-6" width="80" height="3" rx="1.5" fill="#fff" opacity="0.9" filter="url(#${u}b2)"/>
                </g>
              </g>
            
              <!-- Left Shadowed Facet -->
              <g clip-path="url(#${u}cLeft)">
                <rect width="304" height="440" fill="url(#${u}gDayLeft)" fill-opacity="0.78"/>
                <g filter="url(#${u}b4)">
                  <ellipse cx="28" cy="225" rx="9" ry="34" fill="#ffaa30" opacity="0.9" transform="rotate(-12 28 225)"/>
                  <ellipse cx="52" cy="300" rx="7" ry="50" fill="#e03068" opacity="0.8" transform="rotate(-24 52 300)"/>
                  <ellipse cx="92" cy="370" rx="5" ry="44" fill="#2078e8" opacity="0.8" transform="rotate(-27 92 370)"/>
                  <ellipse cx="100" cy="395" rx="4" ry="30" fill="#20c8a8" opacity="0.75" transform="rotate(-27 100 395)"/>
                </g>
              </g>
            
              <!-- Main Refractive Face (Sunlight Chromatic Dispersion) -->
              <g clip-path="url(#${u}cMain)">
                <rect width="304" height="440" fill="url(#${u}gDayMainX)" fill-opacity="0.88"/>
                
                <g filter="url(#${u}b4)" stroke-linecap="round" fill="none" opacity="0.75">
                  <path d="M60 230 L140 412" stroke="#ffe2b8" stroke-width="8"/>
                  <path d="M90 250 L142 410" stroke="#f05aa0" stroke-width="10"/>
                  <path d="M130 260 L143 410" stroke="#8a38e8" stroke-width="12"/>
                  <path d="M176 290 L145 410" stroke="#288cec" stroke-width="10"/>
                  <path d="M205 300 L146 410" stroke="#24c8a8" stroke-width="8"/>
                </g>
                <g filter="url(#${u}b14)"><ellipse cx="148" cy="395" rx="26" ry="22" fill="#ffd4f0" opacity="0.9"/></g>
                <rect width="304" height="440" fill="url(#${u}gDayMainFade)"/>
                
                <!-- Specular sunlight beams -->
                <g filter="url(#${u}b8)">
                  <polyline points="170,40 226,212" fill="none" stroke="#ffa830" stroke-width="20" opacity="0.9"/>
                  <polyline points="172,60 214,180" fill="none" stroke="#fff4b0" stroke-width="10" opacity="0.85"/>
                  <polyline points="60,170 120,60" fill="none" stroke="#ffd898" stroke-width="8" opacity="0.6"/>
                  <polyline points="48,190 98,330" fill="none" stroke="#ffc090" stroke-width="22" opacity="0.9"/>
                  <polyline points="52,200 66,240" fill="none" stroke="#ffffff" stroke-width="12" opacity="0.85"/>
                </g>
              </g>
            
              <!-- Right Prismatic Facet (Sunburst Glow) -->
              <g clip-path="url(#${u}cRight)">
                <rect width="304" height="440" fill="url(#${u}gDayRight)" fill-opacity="0.94"/>
                <g filter="url(#${u}b8)">
                  <ellipse cx="196" cy="55" rx="28" ry="46" fill="#ffffff" opacity="0.95" transform="rotate(-14 196 55)"/>
                  <ellipse cx="255" cy="165" rx="18" ry="46" fill="#58f6d8" opacity="0.85" transform="rotate(-16 255 165)"/>
                  <ellipse cx="205" cy="110" rx="9" ry="60" fill="#fff0c0" opacity="0.75" transform="rotate(-14 205 110)"/>
                </g>
              </g>
            
              <!-- Lower Deep Void Facet -->
              <g clip-path="url(#${u}cLow)">
                <rect width="304" height="440" fill="url(#${u}gDayLow)" fill-opacity="0.82"/>
                <g filter="url(#${u}b8)">
                  <ellipse cx="214" cy="298" rx="24" ry="18" fill="#e840b0" opacity="0.95" transform="rotate(-30 214 298)"/>
                  <ellipse cx="190" cy="322" rx="34" ry="26" fill="#7834d8" opacity="0.75"/>
                  <ellipse cx="190" cy="372" rx="20" ry="28" fill="#2ee0ce" opacity="0.9" transform="rotate(28 190 372)"/>
                  <ellipse cx="160" cy="405" rx="12" ry="8" fill="#88f0ea" opacity="0.95"/>
                </g>
              </g>
            
              <!-- Beveled Lower Edge Facet -->
              <g clip-path="url(#${u}cBevR)">
                <rect width="304" height="440" fill="url(#${u}gDayBev)" fill-opacity="0.85"/>
                <g filter="url(#${u}speck)" opacity="0.2"><rect width="304" height="440"/></g>
                <g filter="url(#${u}b2)">
                  <polyline points="244,344 236,360" stroke="#28e0c8" stroke-width="5" stroke-linecap="round"/>
                  <polyline points="283,250 192,400" stroke="#4830b8" stroke-width="2.5" opacity="0.8"/>
                </g>
              </g>
            </g>
            
            <!-- High-Contrast Daylight Crystal Rims (Dark Bevel Base + Specular Rim) -->
            <g fill="none" stroke-linejoin="round">
              <polygon points="157,0 220,33 303,257 190,404 184,420 170,436 142,439 124,425 73,350 9,196 0,161 2,133 132,14" stroke="url(#${u}rimDayDark)" stroke-width="2.0" opacity="0.85"/>
              <polygon points="157,0 220,33 303,257 190,404 184,420 170,436 142,439 124,425 73,350 9,196 0,161 2,133 132,14" stroke="url(#${u}rimDay)" stroke-width="1.2" opacity="0.95"/>
              
              <polyline points="41,180 141,421" stroke="#4a3006" stroke-width="1.8" opacity="0.75"/>
              <polyline points="41,180 141,421" stroke="url(#${u}gDayEdgeL)" stroke-width="1.3" opacity="0.9"/>
              <polyline points="9,196 73,350 124,425" stroke="url(#${u}gDayEdgeL)" stroke-width="1.2" opacity="0.85"/>
              <polyline points="41,180 126,28" stroke="#ffffff" stroke-width="1.4" opacity="0.85"/>
              <polyline points="163,17 227,221 141,421" stroke="#4a3006" stroke-width="1.6" opacity="0.6"/>
              <polyline points="163,17 227,221 141,421" stroke="#ffffff" stroke-width="1.0" opacity="0.75"/>
              <polyline points="227,221 303,257" stroke="#ffffff" stroke-width="1.4" opacity="0.85"/>
              <polyline points="281,246 166,411" stroke="#2563eb" stroke-width="1.4" opacity="0.8"/>
            </g>
            <g filter="url(#${u}b2)" fill="none" stroke="#ffaa20" stroke-width="2.5" opacity="0.7">
              <polyline points="157,0 220,33 303,257"/>
            </g>
            
            <!-- Daylight Ground Contact Shadow & Caustic Pools -->
            <g filter="url(#${u}b8)" opacity="0.9">
              <ellipse cx="156" cy="458" rx="55" ry="7" fill="#4a3008" opacity="0.22"/>
              <ellipse cx="112" cy="458" rx="42" ry="5" fill="#ff9200" opacity="0.85"/>
              <ellipse cx="204" cy="461" rx="36" ry="5" fill="#e01868" opacity="0.75"/>
            </g>
            <g filter="url(#${u}b4)" opacity="0.8" fill="none" stroke-linecap="round">
              <path d="M150 446 L96 462" stroke="#ff9400" stroke-width="2.4"/>
              <path d="M164 446 L214 464" stroke="#e02070" stroke-width="2.6"/>
              <path d="M156 446 L150 468" stroke="#ffa820" stroke-width="1.8"/>
            </g>
          </g>
        </svg>
      </div>
    </div>
  `;

  if (container) {
    container.appendChild(stage);
  }

  // Smooth 3D perspective tilt & hover physics
  let targetRx = 0, targetRy = 0;
  let currentRx = 0, currentRy = 0;
  let isHovered = false;
  let rafId = null;

  const onGlobalPointerMove = (e) => {
    if (!stage.isConnected) return;
    const r = stage.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (isHovered) {
      targetRy = Math.max(-28, Math.min(28, (dx / (r.width * 0.5)) * 24));
      targetRx = Math.max(-18, Math.min(18, -(dy / (r.height * 0.5)) * 16));
    } else if (dist < 550) {
      const factor = 1 - dist / 550;
      targetRy = (dx / 275) * 16 * factor;
      targetRx = -(dy / 275) * 10 * factor;
    } else {
      targetRy = 0;
      targetRx = 0;
    }
  };

  const animLoop = () => {
    currentRx += (targetRx - currentRx) * 0.14;
    currentRy += (targetRy - currentRy) * 0.14;
    stage.style.setProperty('--rx', `${currentRx.toFixed(2)}deg`);
    stage.style.setProperty('--ry', `${currentRy.toFixed(2)}deg`);
    rafId = requestAnimationFrame(animLoop);
  };
  rafId = requestAnimationFrame(animLoop);

  window.addEventListener('pointermove', onGlobalPointerMove, { passive: true });

  stage.addEventListener('pointerenter', () => {
    isHovered = true;
    stage.classList.add('hovered');
    onHover?.(true);
  });

  stage.addEventListener('pointerleave', () => {
    isHovered = false;
    stage.classList.remove('hovered');
    onHover?.(false);
  });

  const handleClick = (e) => {
    e.stopPropagation();
    onClick?.();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.();
    }
  };

  stage.addEventListener('click', handleClick);
  stage.addEventListener('keydown', handleKeyDown);

  return {
    element: stage,
    setAnchor: (x, y, scale = 1) => {
      stage.style.left = `${x.toFixed(1)}px`;
      stage.style.top = `${y.toFixed(1)}px`;
      stage.style.setProperty('--prism-scale', scale.toFixed(3));
    },
    setVisible: (visible) => {
      stage.style.display = visible ? 'inline-grid' : 'none';
    },
    setOpacity: (op) => {
      stage.style.opacity = op;
      stage.style.pointerEvents = op < 0.1 ? 'none' : 'auto';
    },
    destroy: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onGlobalPointerMove);
      stage.removeEventListener('click', handleClick);
      stage.removeEventListener('keydown', handleKeyDown);
      stage.remove();
    },
  };
}
