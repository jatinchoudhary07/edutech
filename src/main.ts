import { initGlobe } from './globe';
import {
  COUNTRIES,
  CountryName,
  DOUBTS,
  FAQS,
  FaqCategory,
  FEATURES,
  FMGE_HEROES,
  JOURNEY_STEPS,
  REVIEWS,
  UNIVERSITIES,
  University
} from './data.js';

let activeCountry: CountryName | 'All' = 'All';

function qs<T extends HTMLElement>(selector: string, root: ParentNode = document): T | null {
  return root.querySelector<T>(selector);
}

function qsa<T extends HTMLElement>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

function initHeader(): void {
  const header = qs<HTMLElement>('#siteHeader');
  const mobileToggle = qs<HTMLButtonElement>('#mobileToggle');
  const mobileDrawer = qs<HTMLElement>('#mobileDrawer');

  window.addEventListener('scroll', () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  });

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isHidden = mobileDrawer.hasAttribute('hidden');
      if (isHidden) {
        mobileDrawer.removeAttribute('hidden');
        mobileToggle.setAttribute('aria-expanded', 'true');
      } else {
        mobileDrawer.setAttribute('hidden', '');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });

    qsa('a, button', mobileDrawer).forEach((el) => {
      el.addEventListener('click', () => {
        mobileDrawer.setAttribute('hidden', '');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* Liquid glass navbar, ported from the Finonest navbar. */
function initGlassNav(): void {
  const header = qs<HTMLElement>('#siteHeader');
  const bar = header ? qs<HTMLElement>('.header__inner', header) : null;
  const glass = bar ? qs<HTMLElement>('.nav-glass', bar) : null;
  if (!header || !bar || !glass) return;

  // One menu open at a time; the glass sheet grows to fit it.
  const items = qsa<HTMLElement>('.nav-item', bar);
  const setOpen = (item: HTMLElement | null): void => {
    const panel = item ? qs<HTMLElement>('.dropdown-menu', item) : null;
    items.forEach((other) => {
      const open = other === item && panel !== null;
      other.classList.toggle('is-open', open);
      qs<HTMLButtonElement>('button.nav-link', other)?.setAttribute('aria-expanded', String(open));
    });
    bar.classList.toggle('menu-open', panel !== null);
    bar.style.setProperty('--panel-h', `${panel?.offsetHeight ?? 0}px`);
  };
  items.forEach((item) => {
    item.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') setOpen(item);
    });
    item.addEventListener('focusin', () => setOpen(item));
    item.addEventListener('click', (e) => {
      if ((e.target as Element).closest('.dropdown-menu a')) {
        (document.activeElement as HTMLElement | null)?.blur();
        setOpen(null);
      } else {
        setOpen(item);
      }
    });
  });
  bar.addEventListener('pointerleave', () => setOpen(null));
  bar.addEventListener('focusout', (e) => {
    if (!bar.contains(e.relatedTarget as Node | null)) setOpen(null);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(null);
  });

  // Slide away when scrolling down, come back when scrolling up.
  let lastY = window.scrollY;
  const updateVisibility = (): void => {
    const y = Math.max(0, window.scrollY);
    if (Math.abs(y - lastY) < 6) return; // ignore tiny jitters
    const drawerOpen = qs<HTMLElement>('#mobileDrawer')?.hidden === false;
    header.classList.toggle('is-hidden', y > lastY && y > 40 && !drawerOpen);
    if (header.classList.contains('is-hidden')) setOpen(null);
    lastY = y;
  };
  window.addEventListener('scroll', updateVisibility, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  // White text over dark sections, dark text over light ones.
  const darkSections = qsa<HTMLElement>('.achievements, .closing-cta, .site-footer');
  const updateTone = (): void => {
    const box = bar.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    const overDark = darkSections.some((section) => {
      const r = section.getBoundingClientRect();
      return r.top <= middle && r.bottom > middle;
    });
    header.classList.toggle('on-light', !overDark);
  };
  window.addEventListener('scroll', updateTone, { passive: true });
  window.addEventListener('resize', updateTone);
  updateTone();

  // Light that follows the mouse across the glass.
  bar.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = bar.getBoundingClientRect();
    glass.style.setProperty('--gx', `${e.clientX - r.left}px`);
    glass.style.setProperty('--gy', `${e.clientY - r.top}px`);
    glass.style.setProperty('--go', '1');
  });
  bar.addEventListener('pointerleave', () => glass.style.setProperty('--go', '0'));

  initLens(glass);
}

/* Bends the page behind the rim of the glass, like a thick lens. Only Chromium can
   feed an SVG filter into backdrop-filter; other browsers keep the plain blur. */
function initLens(glass: HTMLElement): void {
  if (!/Chrome\/\d+/.test(navigator.userAgent)) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
  document.body.appendChild(svg);

  // Red, green and blue bend by slightly different amounts for a faint colour fringe.
  const channel = (name: string, scale: number, matrix: string): string =>
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d${name}"/>
     <feColorMatrix in="d${name}" type="matrix" values="${matrix}" result="${name}"/>`;

  let frame = 0;
  const rebuild = (): void => {
    frame = 0;
    const w = glass.offsetWidth;
    const h = glass.offsetHeight;
    if (!w || !h) return;
    const url = buildLensMap(w, h, parseFloat(getComputedStyle(glass).borderTopLeftRadius) || h / 2);
    svg.innerHTML = `
      <filter id="nav-liquid-glass" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
        ${channel('r', 30, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0')}
        ${channel('g', 27, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0')}
        ${channel('b', 24, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0')}
        <feBlend in="r" in2="g" mode="screen" result="rg"/>
        <feBlend in="rg" in2="b" mode="screen"/>
      </filter>`;
    glass.classList.add('has-lens');
  };
  new ResizeObserver(() => {
    if (!frame) frame = requestAnimationFrame(rebuild);
  }).observe(glass);
}

/* Displacement map for a rounded rectangle: neutral in the middle, pulled inward at the rim. */
function buildLensMap(w: number, h: number, radius: number): string {
  const S = 0.5;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * S));
  canvas.height = Math.max(1, Math.round(h * S));
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(canvas.width, canvas.height);
  const r = Math.min(radius, w / 2, h / 2);
  const hw = w / 2;
  const hh = h / 2;
  const band = Math.max(4, Math.min(14, hh - 2));
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const dx = (x + 0.5) / S - hw;
      const dy = (y + 0.5) / S - hh;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      const qx = ax - (hw - r);
      const qy = ay - (hh - r);
      let dist: number;
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        dist = r - l;
        nx = qx / l;
        ny = qy / l;
      } else if (hw - ax < hh - ay) {
        dist = hw - ax;
        nx = 1;
      } else {
        dist = hh - ay;
        ny = 1;
      }
      const t = dist < 0 ? 0 : Math.min(1, Math.max(0, 1 - dist / band));
      const i = (y * canvas.width + x) * 4;
      img.data[i] = 128 - Math.sign(dx) * nx * t * t * 127;
      img.data[i + 1] = 128 - Math.sign(dy) * ny * t * t * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/* The story works like pages: one scroll gesture moves one full screen and plays
   the video on to that scene. */
function initScrollStory(): void {
  const section = qs<HTMLElement>('.story');
  const stage = section ? qs<HTMLElement>('.story__stage', section) : null;
  const video = qs<HTMLVideoElement>('#storyVideo');
  if (!section || !stage || !video) return;

  const scenes = qsa<HTMLElement>('.story__scene', section);
  const times = scenes.map((scene) => Number(scene.dataset.stop));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAGE_MS = 950;

  /* ----- video ----- */
  let shown = -1; // scene on screen; -1 while still on the hero
  let videoFrame = 0;

  const playTo = (time: number): void => {
    cancelAnimationFrame(videoFrame);
    video.pause();
    const from = video.currentTime;
    if (reduced) {
      video.currentTime = time;
      return;
    }
    // Stepping through the video frame by frame; used for going back and as a fallback.
    const tween = (): void => {
      const start = performance.now();
      const begin = video.currentTime;
      const step = (now: number): void => {
        const p = Math.min(1, (now - start) / PAGE_MS);
        if (!video.seeking || p === 1) video.currentTime = begin + (time - begin) * p;
        if (p < 1) videoFrame = requestAnimationFrame(step);
      };
      videoFrame = requestAnimationFrame(step);
    };
    // Going forward to a nearby scene: real playback is smoothest.
    if (time > from && time - from < 5) {
      video.playbackRate = Math.min(3, Math.max(1, (time - from) / 1.7));
      const watch = (): void => {
        if (video.currentTime >= time - 0.04 || video.ended) {
          video.pause();
          return;
        }
        videoFrame = requestAnimationFrame(watch);
      };
      video.play().then(() => (videoFrame = requestAnimationFrame(watch))).catch(tween);
    } else {
      tween();
    }
  };

  const show = (index: number): void => {
    if (index === shown) return;
    shown = index;
    section.classList.toggle('is-revealed', index >= 0);
    scenes.forEach((scene, i) => scene.classList.toggle('is-active', i === index));
    playTo(index < 0 ? 0 : times[index]);
  };

  /* ----- which scene does the scroll position belong to ----- */
  const sectionTop = (): number => section.getBoundingClientRect().top + window.scrollY;

  const sync = (): void => {
    const page = stage.offsetHeight;
    const offset = window.scrollY - sectionTop();
    const index = offset < -page * 0.45 ? -1 : Math.round(offset / page);
    show(Math.max(-1, Math.min(times.length - 1, index)));
  };
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  video.addEventListener('loadedmetadata', () => {
    shown = -2;
    sync();
  });
  sync();

  if (reduced) return; // leave scrolling entirely to the visitor

  /* ----- page-by-page scrolling ----- */
  // Resting positions: top of page and each scene. After the last scene the page
  // scrolls freely, so the next section follows the finger or wheel exactly.
  const stops = (): number[] => {
    const top = sectionTop();
    const page = stage.offsetHeight;
    const list = [0, ...times.map((_, i) => top + i * page)];
    return list.filter((y, i) => i === 0 || y - list[i - 1] > 4);
  };

  let moving = false;
  let movedAt = 0;
  let lastWheel = 0;

  const glide = (to: number): void => {
    moving = true;
    movedAt = performance.now();
    const from = window.scrollY;
    const step = (now: number): void => {
      const p = Math.min(1, Math.max(0, (now - movedAt) / PAGE_MS));
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo({ top: from + (to - from) * eased, behavior: 'instant' as ScrollBehavior });
      if (p < 1) requestAnimationFrame(step);
      else moving = false;
    };
    requestAnimationFrame(step);
  };

  // Returns true when the gesture was used to turn a page.
  const turn = (direction: 1 | -1, fresh = true): boolean => {
    if (qs('.modal-backdrop:not([hidden])')) return false;
    const list = stops();
    const end = list[list.length - 1];
    const y = window.scrollY;
    // From the last scene downwards, scrolling is normal.
    if (y > end + 2 || (direction === 1 && y >= end - 2)) return false;
    if (moving || !fresh) return true;
    const next = direction === 1 ? list.find((s) => s > y + 4) : [...list].reverse().find((s) => s < y - 4);
    if (next === undefined) return false;
    glide(next);
    return true;
  };

  // True once the current wheel gesture has turned a page, so that its leftover
  // momentum does not carry on into the free-scrolling part.
  let used = false;

  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return;
      if (used && performance.now() - lastWheel <= 160 && performance.now() - movedAt <= 1700) {
        lastWheel = performance.now();
        e.preventDefault();
        return;
      }
      if (Math.abs(e.deltaY) < 4) return;
      const now = performance.now();
      // A trackpad keeps sending events after the swipe; count that as the same gesture.
      const fresh = now - lastWheel > 160 || now - movedAt > 1700;
      lastWheel = now;
      if (fresh) used = false;

      // Scrolling back up from below: come to rest on the last scene before paging.
      const end = stops().slice(-1)[0];
      const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      if (delta < 0 && window.scrollY > end + 2 && window.scrollY + delta <= end) {
        e.preventDefault();
        used = true;
        window.scrollTo({ top: end, behavior: 'instant' as ScrollBehavior });
        return;
      }

      if (turn(delta > 0 ? 1 : -1, fresh)) {
        used = true;
        e.preventDefault();
      }
    },
    { passive: false }
  );

  window.addEventListener('keydown', (e) => {
    if ((e.target as Element).closest('input, select, textarea, button, a')) return;
    const down = e.key === 'PageDown' || e.key === 'ArrowDown' || (e.key === ' ' && !e.shiftKey);
    const up = e.key === 'PageUp' || e.key === 'ArrowUp' || (e.key === ' ' && e.shiftKey);
    if ((down || up) && turn(down ? 1 : -1)) e.preventDefault();
  });

  let touchY: number | null = null;
  let turned = false;
  window.addEventListener('touchstart', (e) => {
    touchY = e.touches.length === 1 ? e.touches[0].clientY : null;
    turned = false;
  }, { passive: true });
  window.addEventListener(
    'touchmove',
    (e) => {
      if (touchY === null || (e.target as Element).closest('.carousel')) return;
      const dy = touchY - e.touches[0].clientY;
      if (dy === 0) return;
      const end = stops().slice(-1)[0];
      const inside = window.scrollY < end - 2 || (dy < 0 && window.scrollY <= end + 2);
      if (!inside || qs('.modal-backdrop:not([hidden])')) return;
      e.preventDefault();
      if (!turned && Math.abs(dy) > 36) {
        turned = true;
        turn(dy > 0 ? 1 : -1);
      }
    },
    { passive: false }
  );
}

/* Country filter dropdown */
function renderCountryTabs(): void {
  const button = qs<HTMLButtonElement>('#countryButton');
  const menu = qs<HTMLElement>('#countryMenu');
  if (!button || !menu) return;

  const globe =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg>';
  const icon = (flag?: string): string =>
    `<span class="country-select__flag">${flag ? `<img src="${flag}" alt="" />` : globe}</span>`;

  const current = COUNTRIES.find((c) => c.name === activeCountry);
  button.innerHTML = `
    ${icon(current?.flag)}
    <span>${current ? current.name : 'All countries'}</span>
    <svg class="country-select__chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const options = [
    ...COUNTRIES.map((c) => ({ value: c.name as string, label: c.name as string, flag: c.flag as string | undefined, count: c.universityCount as number | null })),
    { value: 'All', label: 'All countries', flag: undefined, count: null }
  ];
  menu.innerHTML = options
    .map(
      (o) => `
      <li role="presentation">
        <button type="button" role="option" class="country-select__option" data-country="${o.value}" aria-selected="${o.value === activeCountry}">
          ${icon(o.flag)}
          <span>${o.label}</span>
          <span class="country-select__count">${o.count ?? ''}</span>
          <svg class="country-select__check" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.2 3L13 4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </li>`
    )
    .join('');
}

function initCountrySelect(): void {
  const root = qs<HTMLElement>('#countrySelect');
  const button = qs<HTMLButtonElement>('#countryButton');
  const menu = qs<HTMLElement>('#countryMenu');
  if (!root || !button || !menu) return;

  const options = (): HTMLButtonElement[] => qsa<HTMLButtonElement>('[data-country]', menu);
  const setOpen = (open: boolean): void => {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  };
  const openAndFocus = (): void => {
    setOpen(true);
    (options().find((o) => o.getAttribute('aria-selected') === 'true') ?? options()[0])?.focus({ preventScroll: true });
  };

  button.addEventListener('click', () => (menu.hidden ? openAndFocus() : setOpen(false)));
  menu.addEventListener('click', (e) => {
    const option = (e.target as Element).closest<HTMLElement>('[data-country]');
    if (!option) return;
    selectCountry(option.dataset.country as CountryName | 'All');
    setOpen(false);
    button.focus({ preventScroll: true });
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setOpen(false);
      button.focus({ preventScroll: true });
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    e.stopPropagation(); // keep the story's page-turning from reacting
    if (menu.hidden) return openAndFocus();
    const list = options();
    const index = list.indexOf(document.activeElement as HTMLButtonElement);
    list[(index + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length]?.focus({ preventScroll: true });
  });
  document.addEventListener('pointerdown', (e) => {
    if (!root.contains(e.target as Node)) setOpen(false);
  });
  root.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !root.contains(e.relatedTarget as Node)) setOpen(false);
  });
}

/* Circular university carousel: turns on its own, and can be dragged by hand. */
function initCarousel(): void {
  const root = qs<HTMLElement>('#universityGrid');
  const controls = qs<HTMLElement>('#carouselControls');
  if (!root || !controls) return;

  const STEP = (32 * Math.PI) / 180; // angle between neighbouring cards
  const AUTO = 0.22; // cards per second
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let items: HTMLElement[] = [];
  let pos = 0; // which card is at the front (fractional while turning)
  let velocity = 0; // cards per second, left over from a flick
  let target: number | null = null; // set by arrows or clicking a side card
  let paused = reduced;
  let hover = false;
  let focused = false;
  let drag: { x: number; pos: number; lastX: number; lastT: number; moved: boolean } | null = null;
  let idleUntil = 0;
  let visible = false;
  let frame = 0;
  let last = 0;

  const ring = (): boolean => items.length >= 3;
  const width = (): number => items[0]?.offsetWidth ?? 320;
  // Shortest way round the circle from the front to card i.
  const offset = (i: number): number => {
    const n = items.length;
    return ((((i - pos) % n) + n * 1.5) % n) - n / 2;
  };

  const layout = (): void => {
    const w = width();
    const radius = w * 1.5; // sideways reach of the ring
    const half = Math.min(items.length / 2, 3); // longer lists keep the same ring shape
    items.forEach((item, i) => {
      const d = offset(i);
      const far = Math.abs(d);
      // The front three spread over 43 degrees each side; the rest travel round the back.
      const degrees = far <= 1 ? far * 43 : 43 + (Math.min(far - 1, half - 1) / Math.max(0.01, half - 1)) * 137;
      const angle = (Math.sign(d) * degrees * Math.PI) / 180;
      const depth = (1 - Math.cos(angle)) / 2; // 0 at the front, 1 at the very back
      const x = radius * Math.sin(angle);
      const scale = 1 - 0.55 * depth;
      const behind = Math.min(1, Math.max(0, far - 1));
      item.style.transform = `perspective(1600px) translate3d(${x}px, ${-46 * depth}px, 0) scale(${scale}) rotateY(${16 * Math.sin(angle)}deg)`;
      item.style.filter = behind > 0.02 ? `blur(${(behind * 6 + depth * 3).toFixed(1)}px)` : 'none';
      // With more than six cards, the extras wait out of sight behind the ring.
      const fade = items.length > 6 ? Math.min(1, Math.max(0, (3 - far) * 2)) : 1;
      item.style.opacity = String((1 - behind * 0.2 - depth * 0.35) * fade);
      item.style.visibility = fade > 0 ? 'visible' : 'hidden';
      item.style.zIndex = String(1000 - Math.round(depth * 1000));
      item.classList.toggle('is-front', far < 0.5);
      item.toggleAttribute('inert', far > 1.5);
    });
  };

  const tick = (now: number): void => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (ring() && !drag) {
      if (target !== null) {
        pos += (target - pos) * Math.min(1, dt * 7);
        if (Math.abs(target - pos) < 0.003) {
          pos = target;
          target = null;
        }
      } else if (Math.abs(velocity) > AUTO) {
        pos += velocity * dt;
        velocity *= Math.exp(-3 * dt);
      } else if (!paused && !hover && !focused && now > idleUntil && !qs('.modal-backdrop:not([hidden])')) {
        velocity = 0;
        pos += AUTO * dt;
      }
      layout();
    }
    frame = visible ? requestAnimationFrame(tick) : 0;
  };

  const turnTo = (value: number): void => {
    target = value;
    velocity = 0;
    idleUntil = performance.now() + 3500;
  };

  root.addEventListener('cards-rendered', () => {
    items = qsa<HTMLElement>('.carousel__item', root);
    pos = 0;
    velocity = 0;
    target = null;
    controls.hidden = !ring();
    root.classList.toggle('is-static', !ring());
    layout();
  });

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }).observe(root);

  root.addEventListener('pointerdown', (e) => {
    if (!ring() || e.button !== 0) return;
    drag = { x: e.clientX, pos, lastX: e.clientX, lastT: performance.now(), moved: false };
    velocity = 0;
    target = null;
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      root.setPointerCapture(e.pointerId);
      root.classList.add('is-dragging');
    }
    if (!drag.moved) return;
    const perCard = width();
    const now = performance.now();
    const speed = -(e.clientX - drag.lastX) / perCard / Math.max(0.008, (now - drag.lastT) / 1000);
    velocity = Math.max(-6, Math.min(6, speed));
    drag.lastX = e.clientX;
    drag.lastT = now;
    pos = drag.pos - dx / perCard;
    layout();
  });
  let swallowClick = false;
  const release = (): void => {
    if (!drag) return;
    if (performance.now() - drag.lastT > 90) velocity = 0; // held still before letting go
    swallowClick = drag.moved;
    window.setTimeout(() => (swallowClick = false), 60);
    drag = null;
    idleUntil = performance.now() + 1500;
    root.classList.remove('is-dragging');
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  root.addEventListener('dragstart', (e) => e.preventDefault());

  // A drag is not a click, and clicking a side card brings it to the front first.
  root.addEventListener(
    'click',
    (e) => {
      const item = (e.target as Element).closest<HTMLElement>('.carousel__item');
      const side = item && !item.classList.contains('is-front');
      if (!swallowClick && !side) return;
      e.preventDefault();
      e.stopPropagation();
      if (!swallowClick && item) turnTo(Math.round(pos + offset(items.indexOf(item))));
    },
    true
  );

  // Sideways trackpad swipes turn the ring.
  root.addEventListener(
    'wheel',
    (e) => {
      if (!ring() || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      e.stopPropagation();
      target = null;
      velocity = 0;
      pos += e.deltaX / width();
      idleUntil = performance.now() + 1500;
      layout();
    },
    { passive: false }
  );

  // Pointing at a card stops the ring; the card grows slightly (see CSS).
  root.addEventListener('pointerover', (e) => {
    hover = e.pointerType === 'mouse' && (e.target as Element).closest('.carousel__item') !== null;
    if (hover) velocity = 0;
  });
  root.addEventListener('pointerleave', () => (hover = false));
  root.addEventListener('focusin', (e) => (focused = (e.target as Element).matches(':focus-visible')));
  root.addEventListener('focusout', () => (focused = false));
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    turnTo(Math.round(target ?? pos) + (e.key === 'ArrowRight' ? 1 : -1));
  });

  const pauseButton = qs<HTMLButtonElement>('[data-carousel="pause"]', controls);
  const showPaused = (): void => {
    pauseButton?.setAttribute('aria-pressed', String(paused));
    pauseButton?.setAttribute('aria-label', paused ? 'Start rotation' : 'Pause rotation');
  };
  showPaused();
  controls.addEventListener('click', (e) => {
    const action = (e.target as Element).closest<HTMLElement>('[data-carousel]')?.dataset.carousel;
    if (action === 'pause') {
      paused = !paused;
      idleUntil = 0;
      showPaused();
    } else if (action) {
      turnTo(Math.round(target ?? pos) + (action === 'next' ? 1 : -1));
    }
  });

  window.addEventListener('resize', layout);
}

/* One university from each country in turn, so neighbouring cards show different flags. */
function mixByCountry(all: University[]): University[] {
  const groups = COUNTRIES.map((c) => all.filter((u) => u.country === c.name));
  const rounds = Math.max(...groups.map((g) => g.length));
  return Array.from({ length: rounds }, (_, i) => groups.flatMap((g) => (g[i] ? [g[i]] : []))).flat();
}

function renderUniversities(): void {
  const grid = qs<HTMLElement>('#universityGrid');
  if (!grid) return;

  const list =
    activeCountry === 'All'
      ? mixByCountry(UNIVERSITIES)
      : UNIVERSITIES.filter((uni) => uni.country === activeCountry);

  // A circle needs enough cards, so countries with only one or two repeat them.
  const copies = list.length ? Math.ceil(6 / list.length) : 0;
  const cards = Array.from({ length: copies }, () => list).flat();

  grid.innerHTML = cards
    .map(
      (uni) => `
      <div class="carousel__item">
      <article class="pcard">
        <div class="pcard__inner">
          <img
            src="${uni.image}"
            alt=""
            class="pcard__img"
            loading="lazy"
            onerror="this.style.display='none'"
          />
          <img src="${uni.image}" alt="" class="pcard__soft" loading="lazy" onerror="this.style.display='none'" />
          <div class="pcard__blur" aria-hidden="true"></div>
          <span class="pcard__flag"><img src="${uni.flag}" alt="${uni.country}" /></span>
          <div class="pcard__body">
            <h3 class="pcard__name">
              <button type="button" class="pcard__open" data-uni-detail="${uni.id}">${uni.name} <svg class="pcard__tick" viewBox="0 0 24 24" role="img" aria-label="NMC listed"><title>NMC listed</title><path fill="#ffffff" d="m12 1.5 2.6 2.1 3.3-.2.9 3.2 2.8 1.9-1.2 3.1 1.2 3.1-2.8 1.9-.9 3.2-3.3-.2-2.6 2.1-2.6-2.1-3.3.2-.9-3.2-2.8-1.9 1.2-3.1-1.2-3.1 2.8-1.9.9-3.2 3.3.2z"/><path fill="none" stroke="#1d1d1f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="m8.4 11.9 2.5 2.5 4.7-4.8"/></svg></button>
            </h3>
            <p class="pcard__text">${uni.city}. ${uni.highlights[1]}, est. ${uni.estYear}.</p>
            <div class="pcard__row">
              <span class="pcard__chip">${uni.annualFee.replace(' / yr', '/yr')}</span>
              <span class="pcard__chip">${uni.duration.replace(' (incl. Internship)', '')}</span>
              <button type="button" class="pcard__cta" data-uni-brochure="${uni.country}" aria-label="Get brochure for ${uni.name}">Brochure <span aria-hidden="true">+</span></button>
            </div>
          </div>
        </div>
      </article>
      </div>
    `
    )
    .join('');

  grid.dispatchEvent(new CustomEvent('cards-rendered'));

  qsa<HTMLButtonElement>('[data-uni-detail]', grid).forEach((btn) => {
    btn.addEventListener('click', () => {
      const uni = UNIVERSITIES.find((item) => item.id === btn.dataset.uniDetail);
      if (uni) openUniModal(uni);
    });
  });

  qsa<HTMLButtonElement>('[data-uni-brochure]', grid).forEach((btn) => {
    btn.addEventListener('click', () => {
      openCounselingModal(btn.dataset.uniBrochure as CountryName);
    });
  });
}

function selectCountry(country: CountryName | 'All'): void {
  activeCountry = country;
  renderCountryTabs();
  renderUniversities();
}

function initCountryJumpLinks(): void {
  qsa<HTMLElement>('[data-country-jump]').forEach((el) => {
    el.addEventListener('click', () => {
      const country = el.dataset.countryJump as CountryName;
      if (country) {
        selectCountry(country);
        const section = qs<HTMLElement>('#universities');
        section?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });}

function renderDestinations(): void {
  const grid = qs<HTMLElement>('#destinationsGrid');
  if (!grid) return;

  grid.innerHTML = COUNTRIES.map(
    (c) => `
    <article class="dest-card" data-tags="${c.tags.join(' ')}">
      <img class="dest-card__photo" src="${c.image}" alt="" loading="lazy" />
      <span class="dest-card__count">${c.universityCount} Universities</span>
      <div class="dest-card__panel">
        <img class="dest-card__flag" src="${c.flag}" alt="" />
        <div class="dest-card__text">
          <h3>${c.name}</h3>
          <p>${c.summary}</p>
        </div>
        <button type="button" class="dest-card__go" data-dest-country="${c.name}" aria-label="See universities in ${c.name}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
        </button>
      </div>
    </article>
  `
  ).join('');

  qsa<HTMLButtonElement>('[data-dest-country]', grid).forEach((btn) => {
    btn.addEventListener('click', () => {
      selectCountry(btn.dataset.destCountry as CountryName);
      qs<HTMLElement>('#universities')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const chips = qsa<HTMLButtonElement>('[data-dest-filter]');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const tag = chip.dataset.destFilter as string;
      chips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
      qsa<HTMLElement>('.dest-card', grid).forEach((card) => {
        card.hidden = tag !== 'all' && !card.dataset.tags?.split(' ').includes(tag);
      });
    });
  });
}

function renderDoubts(): void {
  const grid = qs<HTMLElement>('#doubtsGrid');
  if (!grid) return;

  grid.innerHTML = DOUBTS.map(
    (d) => `
    <article class="doubt-card doubt-card--${d.tone}">
      <div class="doubt-card__icon" aria-hidden="true">${d.icon}</div>
      <span class="doubt-card__tag">${d.tag}</span>
      <h3>${d.question}</h3>
      <p>${d.answer}</p>
      <button type="button" class="doubt-card__go" aria-label="Ask a counselor: ${d.question}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
      </button>
    </article>
  `
  ).join('');

  qsa<HTMLButtonElement>('.doubt-card__go', grid).forEach((btn) => {
    btn.addEventListener('click', () => openCounselingModal());
  });
}

function renderFeatures(): void {
  const list = qs<HTMLElement>('#featuresGrid');
  const dotsRoot = qs<HTMLElement>('#whyRingDots');
  const shell = qs<HTMLElement>('#whyRingShell');
  const prevBtn = qs<HTMLButtonElement>('#whyRingPrev');
  const nextBtn = qs<HTMLButtonElement>('#whyRingNext');
  if (!list) return;

  const total = FEATURES.length;
  let targetStep = 0;
  let displayPos = 0;
  const win = window as Window & { __whyRingTimer?: number; __whyRingRaf?: number };
  if (win.__whyRingTimer !== undefined) {
    window.clearInterval(win.__whyRingTimer);
    win.__whyRingTimer = undefined;
  }
  if (win.__whyRingRaf !== undefined) {
    window.cancelAnimationFrame(win.__whyRingRaf);
    win.__whyRingRaf = undefined;
  }

  list.innerHTML = FEATURES.map(
    (f, idx) => `
    <li class="why-card" data-ring-idx="${idx}">
      <span class="why-card__icon" aria-hidden="true">${f.icon}</span>
      <div class="why-card__body">
        <h3>${f.title}</h3>
        <p>${f.description}</p>
      </div>
    </li>
  `
  ).join('');

  if (dotsRoot) {
    dotsRoot.innerHTML = FEATURES.map(
      (f, idx) => `
      <button type="button" class="why-ring-dot" data-ring-dot="${idx}" aria-label="Show ${f.title}"></button>
    `
    ).join('');
  }

  const cards = qsa<HTMLElement>('.why-card', list);
  const dots = dotsRoot ? qsa<HTMLButtonElement>('.why-ring-dot', dotsRoot) : [];

  const getActiveIdx = (): number => ((targetStep % total) + total) % total;

  const paintAt = (pos: number): void => {
    const activeIdx = getActiveIdx();

    cards.forEach((card, i) => {
      // Smoothly wrap relative offset into [-total/2, +total/2]
      let rel = ((i - pos) % total + total * 1.5) % total - total / 2;
      const abs = Math.abs(rel);

      // Wide circular arc: 3 main cards clearly visible + 2 outer faded cards
      const theta = rel * 0.44;
      const translateY = Math.sin(theta) * 288;
      const translateZ = (Math.cos(theta) - 1) * 140;
      const scale = Math.max(0.72, 1 - abs * 0.095);
      const rotateX = -rel * 13;
      const opacity = abs >= 2.45 ? 0 : Math.max(0, 1 - Math.pow(abs / 2.45, 1.65));
      const zIndex = Math.round(20 - abs * 5);

      card.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, ${translateZ.toFixed(1)}px) scale(${scale.toFixed(3)}) rotateX(${rotateX.toFixed(1)}deg)`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(zIndex);
      card.style.pointerEvents = abs >= 2.2 ? 'none' : 'auto';
      card.classList.toggle('is-active', abs < 0.35);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === activeIdx);
    });
  };

  const animateRing = (): void => {
    const diff = targetStep - displayPos;
    if (Math.abs(diff) > 0.0015) {
      displayPos += diff * 0.14;
      paintAt(displayPos);
      win.__whyRingRaf = window.requestAnimationFrame(animateRing);
    } else {
      displayPos = targetStep;
      paintAt(displayPos);
      win.__whyRingRaf = undefined;
    }
  };

  const startAnim = (): void => {
    if (win.__whyRingRaf === undefined) {
      win.__whyRingRaf = window.requestAnimationFrame(animateRing);
    }
  };

  const step = (delta: number): void => {
    targetStep += delta;
    startAnim();
  };

  const goToIndex = (targetIdx: number): void => {
    const activeIdx = getActiveIdx();
    let diff = targetIdx - activeIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    targetStep += diff;
    startAnim();
  };

  const startAuto = (): void => {
    stopAuto();
    win.__whyRingTimer = window.setInterval(() => step(1), 2400);
  };

  const stopAuto = (): void => {
    if (win.__whyRingTimer !== undefined) {
      window.clearInterval(win.__whyRingTimer);
      win.__whyRingTimer = undefined;
    }
  };

  const stage = qs<HTMLElement>('.why-ring-stage', shell ?? document);
  let lastWheelTime = 0;
  let dragStartY: number | null = null;
  let didDrag = false;

  cards.forEach((card, i) => {
    card.addEventListener('click', () => {
      if (didDrag) {
        didDrag = false;
        return;
      }
      goToIndex(i);
      startAuto();
    });
  });

  stage?.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheelTime < 220 || Math.abs(e.deltaY) < 4) return;
      lastWheelTime = now;
      step(e.deltaY > 0 ? 1 : -1);
      startAuto();
    },
    { passive: false }
  );

  stage?.addEventListener('pointerdown', (e: PointerEvent) => {
    dragStartY = e.clientY;
    didDrag = false;
    stage.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e: PointerEvent) => {
    if (dragStartY === null) return;
    const diff = e.clientY - dragStartY;
    if (Math.abs(diff) >= 40) {
      didDrag = true;
      step(diff < 0 ? 1 : -1);
      dragStartY = e.clientY;
      startAuto();
    }
  });

  window.addEventListener('pointerup', () => {
    if (dragStartY !== null) {
      dragStartY = null;
      stage?.classList.remove('is-dragging');
    }
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToIndex(i);
      startAuto();
    });
  });

  prevBtn?.addEventListener('click', () => {
    step(-1);
    startAuto();
  });

  nextBtn?.addEventListener('click', () => {
    step(1);
    startAuto();
  });

  shell?.addEventListener('mouseenter', stopAuto);
  shell?.addEventListener('mouseleave', startAuto);

  paintAt(displayPos);
  startAuto();
}

function renderJourney(): void {
  const section = qs<HTMLElement>('#how-it-works');
  const stepsRoot = qs<HTMLElement>('#journeySteps');
  if (!section || !stepsRoot) return;

  stepsRoot.innerHTML = JOURNEY_STEPS.map(
    (step, index) => `
    <article class="hiw__step hiw__step--${index}" data-hiw-idx="${index}">
      <span class="hiw__num">${step.stepNumber}</span>
      <h3>${step.title}</h3>
      <p>${step.description}</p>
    </article>
  `
  ).join('');

  const paths = Array.from(section.querySelectorAll<SVGElement>('.hiw__path'));
  const dots = Array.from(section.querySelectorAll<SVGElement>('.hiw__dot'));

  qsa<HTMLElement>('.hiw__step', stepsRoot).forEach((card, idx) => {
    card.addEventListener('mouseenter', () => {
      paths[idx]?.classList.add('is-highlighted');
      dots[idx]?.classList.add('is-highlighted');
    });
    card.addEventListener('mouseleave', () => {
      paths[idx]?.classList.remove('is-highlighted');
      dots[idx]?.classList.remove('is-highlighted');
    });
  });

  const stage = qs<HTMLElement>('#hiwStage', section) ?? section;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.intersectionRatio >= 0.52) {
          section.classList.add('is-animated');
        } else if (!entry.isIntersecting) {
          section.classList.remove('is-animated');
        }
      });
    },
    { threshold: [0, 0.52] }
  );

  observer.observe(stage);
}

function renderReviews(): void {
  const grid = qs<HTMLElement>('#reviewsGrid');
  if (!grid) return;

  const getInitials = (name: string): string =>
    name
      .replace(/^Dr\.\s*/i, '')
      .split(/\s+/)
      .filter((w) => w !== '&')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

  grid.innerHTML = REVIEWS.map(
    (rev) => `
    <article class="review-card">
      <div class="review-card__top">
        <div class="review-card__stars" aria-label="5 out of 5 stars">★★★★★</div>
        <span class="review-card__verified">Verified</span>
      </div>
      <p class="review-card__quote">${rev.quote}</p>
      <div class="review-card__footer">
        <span class="review-card__avatar" aria-hidden="true">${getInitials(rev.name)}</span>
        <div>
          <div class="review-card__author">${rev.name}</div>
          <div class="review-card__meta">${rev.role}</div>
        </div>
      </div>
    </article>
  `
  ).join('');
}

function renderFaqs(): void {
  const root = qs<HTMLElement>('#faqList');
  if (!root) return;

  root.innerHTML = FAQS.map(
    (faq, idx) => `
    <div class="faq-item">
      <button class="faq-question" type="button" aria-expanded="false">
        <span class="faq-num">0${idx + 1}</span>
        <span class="faq-q-text">${faq.question}</span>
        <span class="faq-plus" aria-hidden="true">+</span>
      </button>
      <div class="faq-answer-wrap">
        <div class="faq-answer">${faq.answer}</div>
      </div>
    </div>
  `
  ).join('');

  qsa<HTMLButtonElement>('.faq-question', root).forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const willOpen = !item.classList.contains('is-open');

      qsa<HTMLElement>('.faq-item.is-open', root).forEach((openItem) => {
        openItem.classList.remove('is-open');
        qs<HTMLButtonElement>('.faq-question', openItem)?.setAttribute('aria-expanded', 'false');
      });

      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

function renderFmgeHeroes(): void {
  const grid = qs<HTMLElement>('#heroesGrid');
  if (!grid) return;

  grid.innerHTML = FMGE_HEROES.map(
    (hero) => `
    <article class="hero-fmge-card">
      <div class="hero-fmge-card__frame">
        <div class="hero-fmge-card__avatar" style="background: ${hero.color};">
          <img
            src="${hero.image}"
            alt="${hero.name}"
            class="hero-fmge-card__img"
            loading="lazy"
            onerror="this.style.display='none'"
          />
          <span class="hero-fmge-card__fallback">${hero.initials}</span>
        </div>
        <span class="hero-fmge-card__name-tag">${hero.name}</span>
      </div>
      <div class="hero-fmge-card__banner">
        <strong>CONGRATULATIONS</strong>
        <span>ON PASSING FMGE EXAM</span>
        <small>${hero.university} Alumni</small>
      </div>
    </article>
  `
  ).join('');
}

function initCounters(): void {
  const counters = qsa<HTMLElement>('.stat-num');
  if (!counters.length) return;

  const animate = (el: HTMLElement): void => {
    const target = Number(el.dataset.target ?? 0);
    const suffix = el.dataset.suffix ?? '';
    const duration = 1200;
    const start = performance.now();

    const tick = (now: number): void => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = `${value}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((c) => observer.observe(c));
}

function initScrollReveal(): void {
  const items = qsa<HTMLElement>('[data-reveal]');
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((item) => observer.observe(item));
}

function openCounselingModal(prefillCountry?: CountryName): void {
  const modal = qs<HTMLElement>('#counselingModal');
  const form = qs<HTMLFormElement>('#counselingForm');
  const success = qs<HTMLElement>('#formSuccess');
  const countrySelect = qs<HTMLSelectElement>('#leadCountry');
  const errorBox = qs<HTMLElement>('#formError');

  if (!modal || !form || !success) return;

  form.removeAttribute('hidden');
  success.setAttribute('hidden', '');
  errorBox?.setAttribute('hidden', '');

  if (prefillCountry && countrySelect) {
    countrySelect.value = prefillCountry;
  }
  modal.removeAttribute('hidden');
}

function closeCounselingModal(): void {
  qs<HTMLElement>('#counselingModal')?.setAttribute('hidden', '');
}

function openUniModal(uni: University): void {
  const modal = qs<HTMLElement>('#uniModal');
  const content = qs<HTMLElement>('#uniModalContent');
  if (!modal || !content) return;

  content.innerHTML = `
    <span class="eyebrow-label eyebrow-label--blue"><img src="${uni.flag}" alt="" class="flag-img" /> ${uni.country.toUpperCase()}</span>
    <h3 id="uniModalTitle">${uni.name}</h3>
    <p class="modal-sub">${uni.city} · Established ${uni.estYear}</p>
    <p><strong>Annual Tuition:</strong> ${uni.annualFee}</p>
    <p><strong>Course Duration:</strong> ${uni.duration}</p>
    <p><strong>Medium of Instruction:</strong> ${uni.medium}</p>
    <ul>
      ${uni.highlights.map((h) => `<li>✓ ${h}</li>`).join('')}
    </ul>
    <button class="btn btn--primary btn--full" id="uniApplyBtn" type="button">
      Apply / Request Brochure →
    </button>
  `;

  modal.removeAttribute('hidden');

  qs<HTMLButtonElement>('#uniApplyBtn', content)?.addEventListener('click', () => {
    modal.setAttribute('hidden', '');
    openCounselingModal(uni.country);
  });
}

function initModals(): void {
  qsa<HTMLButtonElement>('.open-counseling-btn').forEach((btn) => {
    btn.addEventListener('click', () => openCounselingModal());
  });

  qs<HTMLButtonElement>('#closeCounselingModal')?.addEventListener('click', closeCounselingModal);
  qs<HTMLButtonElement>('#resetModalBtn')?.addEventListener('click', closeCounselingModal);

  qs<HTMLButtonElement>('#closeUniModal')?.addEventListener('click', () => {
    qs<HTMLElement>('#uniModal')?.setAttribute('hidden', '');
  });

  qsa<HTMLElement>('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.setAttribute('hidden', '');
      }
    });
  });

  const form = qs<HTMLFormElement>('#counselingForm');
  const errorBox = qs<HTMLElement>('#formError');
  const successBox = qs<HTMLElement>('#formSuccess');
  const successMsg = qs<HTMLElement>('#successMsg');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (qs<HTMLInputElement>('#leadName')?.value ?? '').trim();
    const phone = (qs<HTMLInputElement>('#leadPhone')?.value ?? '').trim();
    const email = (qs<HTMLInputElement>('#leadEmail')?.value ?? '').trim();
    const country = (qs<HTMLSelectElement>('#leadCountry')?.value ?? '').trim();

    if (name.length < 2) {
      if (errorBox) {
        errorBox.textContent = 'Please enter your full name.';
        errorBox.removeAttribute('hidden');
      }
      return;
    }

    if (!/^\d{10}$/.test(phone.replace(/\D/g, '').slice(-10))) {
      if (errorBox) {
        errorBox.textContent = 'Please enter a valid 10-digit mobile number.';
        errorBox.removeAttribute('hidden');
      }
      return;
    }

    if (!email.includes('@')) {
      if (errorBox) {
        errorBox.textContent = 'Please enter a valid email address.';
        errorBox.removeAttribute('hidden');
      }
      return;
    }

    if (!country) {
      if (errorBox) {
        errorBox.textContent = 'Please select your preferred MBBS country.';
        errorBox.removeAttribute('hidden');
      }
      return;
    }

    errorBox?.setAttribute('hidden', '');
    form.setAttribute('hidden', '');
    if (successMsg) {
      successMsg.textContent = `Thank you, ${name}! Our advisor will call ${phone} shortly with ${country} MBBS options.`;
    }
    successBox?.removeAttribute('hidden');
    form.reset();
  });
  const nlForm = qs<HTMLFormElement>('#footerNewsletter');
  const nlMsg = qs<HTMLElement>('#newsletterMsg');
  nlForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    nlMsg?.removeAttribute('hidden');
    nlForm.reset();
  });
}

function bootstrap(): void {
  initHeader();
  initGlassNav();
  initScrollStory();
  initCarousel();
  renderCountryTabs();
  renderUniversities();
  initCountryJumpLinks();
  initCountrySelect();
  renderDestinations();
  initGlobe();
  renderDoubts();
  renderFeatures();
  renderJourney();
  renderReviews();
  renderFaqs();
  renderFmgeHeroes();
  initCounters();
  initScrollReveal();
  initModals();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
