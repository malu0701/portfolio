import React, { useEffect, useRef, useState } from 'react';
import './LotipaHero.css';

const finalWordmark = 'MA LU©2026/';
const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));

function Wordmark({ label, className = '', onPointerEnter }) {
  return (
    <div className={`lotipa-hero-wordmark ${className}`} onPointerEnter={onPointerEnter}>
      <svg viewBox="0 0 1440 240" focusable="false">
        <text x="8" y="218" textLength="1424" lengthAdjust="spacingAndGlyphs">{label}</text>
      </svg>
    </div>
  );
}

function WireframeFact({ fact, index, motionEnabled }) {
  const anchorRef = useRef(null);
  const cuboidRef = useRef(null);
  const angleRef = useRef(0);
  const dragRef = useRef(null);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const suppressClickRef = useRef(false);
  const clickTimerRef = useRef(null);
  const [interacting, setInteracting] = useState(false);
  const [dragging, setDragging] = useState(false);

  function syncInteraction() {
    setInteracting(hoverRef.current || focusRef.current || !!dragRef.current?.active);
  }

  function setAngle(angle) {
    angleRef.current = angle;
    anchorRef.current?.style.setProperty('--lotipa-turn', `${angle}deg`);
  }

  function resetTilt() {
    anchorRef.current?.style.setProperty('--lotipa-tilt-x', '0deg');
    anchorRef.current?.style.setProperty('--lotipa-tilt-y', '0deg');
  }

  function quarterTurn() {
    if (motionEnabled && !dragRef.current?.active) setAngle(Math.round(angleRef.current / 90) * 90 - 90);
  }

  function readCurrentAngle() {
    try {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(cuboidRef.current).transform);
      const angle = Math.atan2(matrix.m31, matrix.m11) * 180 / Math.PI;
      return angle + Math.round((angleRef.current - angle) / 360) * 360;
    } catch {
      return angleRef.current;
    }
  }

  function finishDrag(cancelled = false) {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setDragging(false);
    if (drag.active) {
      const recentVelocity = performance.now() - drag.lastTime < 100 ? drag.velocity : 0;
      const extra = cancelled ? 0 : clamp(recentVelocity * 140, -90, 90);
      setAngle(Math.round((angleRef.current + extra) / 90) * 90);
      suppressClickRef.current = !cancelled;
      clearTimeout(clickTimerRef.current);
      if (!cancelled) clickTimerRef.current = setTimeout(() => { suppressClickRef.current = false; }, 450);
      try { anchorRef.current?.releasePointerCapture(drag.pointerId); } catch { /* Capture may already have ended. */ }
    }
    resetTilt();
    syncInteraction();
  }

  useEffect(() => {
    if (!motionEnabled) finishDrag(true);
  }, [motionEnabled]);

  useEffect(() => () => clearTimeout(clickTimerRef.current), []);

  function handlePointerEnter(event) {
    if (event.pointerType !== 'mouse') return;
    const wasInteracting = hoverRef.current || focusRef.current;
    hoverRef.current = true;
    syncInteraction();
    if (!wasInteracting) quarterTurn();
  }

  function handlePointerLeave(event) {
    if (event.pointerType !== 'mouse') return;
    hoverRef.current = false;
    if (!dragRef.current?.active) resetTilt();
    syncInteraction();
  }

  function handlePointerDown(event) {
    if (!motionEnabled || event.button !== 0 || !event.isPrimary) return;
    dragRef.current = {
      pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
      lastX: event.clientX, lastTime: performance.now(), velocity: 0, active: false, base: 0,
    };
  }

  function handlePointerMove(event) {
    if (!motionEnabled) return;
    const drag = dragRef.current;
    if (drag && event.pointerId === drag.pointerId) {
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.active) {
        if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) { dragRef.current = null; return; }
        if (Math.abs(dx) <= 6 || Math.abs(dx) <= Math.abs(dy) * 1.15) return;
        drag.base = readCurrentAngle();
        drag.active = true;
        resetTilt();
        setDragging(true);
        syncInteraction();
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Drag still works while the pointer remains inside. */ }
      }
      event.preventDefault();
      const now = performance.now();
      const velocity = (event.clientX - drag.lastX) * .5 / Math.max(8, now - drag.lastTime);
      drag.velocity = clamp(velocity, -.65, .65);
      drag.lastX = event.clientX;
      drag.lastTime = now;
      setAngle(drag.base + dx * .5);
    } else if (event.pointerType === 'mouse') {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      event.currentTarget.style.setProperty('--lotipa-tilt-x', `${clamp(-y * 16, -8, 8)}deg`);
      event.currentTarget.style.setProperty('--lotipa-tilt-y', `${clamp(x * 24, -12, 12)}deg`);
    }
  }

  return (
    <a
      className="lotipa-fact" href={fact.href} aria-label={fact.label} ref={anchorRef}
      data-interacting={interacting ? 'true' : 'false'} data-dragging={dragging ? 'true' : 'false'}
      style={{ '--lotipa-phase': `${index * -1.8}s`, '--lotipa-direction': index === 1 ? 'reverse' : 'normal' }}
      onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
      onPointerUp={() => finishDrag()} onPointerCancel={() => finishDrag(true)}
      onLostPointerCapture={() => { if (dragRef.current) finishDrag(true); }}
      onDragStart={event => event.preventDefault()}
      onFocus={() => { const wasInteracting = hoverRef.current || focusRef.current; focusRef.current = true; syncInteraction(); if (!wasInteracting) quarterTurn(); }}
      onBlur={() => { focusRef.current = false; resetTilt(); syncInteraction(); }}
      onClick={event => {
        if (suppressClickRef.current && event.detail !== 0) { event.preventDefault(); event.stopPropagation(); }
        suppressClickRef.current = false;
        clearTimeout(clickTimerRef.current);
      }}
    >
      <span className="lotipa-cube-float" aria-hidden="true"><span className="lotipa-cube-idle"><span className="lotipa-cuboid" ref={cuboidRef}>
        <span className="lotipa-cube-face lotipa-cube-front">
          <span className="lotipa-cube-kicker">{fact.kicker}</span>
          <span className="lotipa-cube-copy"><strong>{fact.front}</strong><span>{fact.frontNote}</span></span>
        </span>
        <span className="lotipa-cube-face lotipa-cube-right">
          <span className="lotipa-cube-kicker">{fact.sideKicker}</span>
          <span className="lotipa-cube-copy"><strong>{fact.side}</strong><span>{fact.sideNote}</span></span>
        </span>
        <span className="lotipa-cube-face lotipa-cube-back"><span className="lotipa-cube-kicker">{fact.backKicker}</span><span className="lotipa-cube-copy"><strong>{fact.back}</strong><span>{fact.backNote}</span></span></span>
        <span className="lotipa-cube-face lotipa-cube-left"><span className="lotipa-cube-kicker">{fact.leftKicker}</span><span className="lotipa-cube-copy"><strong>{fact.left}</strong><span>{fact.leftNote}</span></span></span>
        <span className="lotipa-cube-face lotipa-cube-top" />
        <span className="lotipa-cube-face lotipa-cube-bottom" />
      </span></span></span>
    </a>
  );
}

export default function LotipaHero({ projectCount = 20, categoryCount = 5 }) {
  const heroRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [wordmark, setWordmark] = useState(finalWordmark);
  const wordmarkTimerRef = useRef(null);
  const wordmarkBusyRef = useRef(false);
  const running = !paused && !reducedMotion && inView && pageVisible;
  const runningRef = useRef(running);
  runningRef.current = running;

  function scrambleWordmark(initial = false) {
    if (!runningRef.current || wordmarkBusyRef.current) return;
    wordmarkBusyRef.current = true;
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/';
    const steps = initial ? 15 : 9;
    const delay = initial ? 60 : 42;
    let frame = 0;
    function reveal() {
      if (!runningRef.current || frame >= steps) {
        wordmarkBusyRef.current = false;
        setWordmark(finalWordmark);
        return;
      }
      const resolved = Math.floor(finalWordmark.length * frame / steps);
      setWordmark([...finalWordmark].map((character, index) => character === ' ' || index < resolved ? character : glyphs[(frame * 7 + index * 11) % glyphs.length]).join(''));
      frame += 1;
      wordmarkTimerRef.current = setTimeout(reveal, delay);
    }
    reveal();
  }

  useEffect(() => {
    scrambleWordmark(true);
    return () => { clearTimeout(wordmarkTimerRef.current); wordmarkBusyRef.current = false; };
  }, []);

  useEffect(() => {
    if (!running) {
      clearTimeout(wordmarkTimerRef.current);
      wordmarkBusyRef.current = false;
      setWordmark(finalWordmark);
    }
  }, [running]);

  useEffect(() => {
    if (!running) return undefined;
    let frame = 0;
    function update() {
      frame = 0;
      const hero = heroRef.current;
      if (!hero || !runningRef.current) return;
      const rect = hero.getBoundingClientRect();
      const distance = clamp(-rect.top, 0, rect.height);
      hero.style.setProperty('--lotipa-scroll-one', `${distance * .1}px`);
      hero.style.setProperty('--lotipa-scroll-two', `${distance * .2}px`);
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => { window.removeEventListener('scroll', schedule); cancelAnimationFrame(frame); };
  }, [running]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onPreference = event => setReducedMotion(event.matches);
    const onVisibility = () => setPageVisible(!document.hidden);
    preference.addEventListener('change', onPreference);
    document.addEventListener('visibilitychange', onVisibility);

    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      setInView(entries.some(entry => entry.isIntersecting));
    }, { threshold: 0.02 });
    if (heroRef.current) observer?.observe(heroRef.current);

    return () => {
      preference.removeEventListener('change', onPreference);
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, []);

  function handleHeroPointerMove(event) {
    if (!runningRef.current || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--lotipa-pointer-x', `${clamp(((event.clientX - rect.left) / rect.width - .5) * 18, -12, 12)}px`);
    event.currentTarget.style.setProperty('--lotipa-pointer-y', `${clamp(((event.clientY - rect.top) / rect.height - .5) * 16, -10, 10)}px`);
  }

  function resetGhostPointer(event) {
    if (!runningRef.current) return;
    event.currentTarget.style.setProperty('--lotipa-pointer-x', '0px');
    event.currentTarget.style.setProperty('--lotipa-pointer-y', '0px');
  }

  const facts = [
    {
      href: '#work', label: `浏览${projectCount}个作品集项目，涵盖${categoryCount}个设计方向`,
      kicker: 'WORK', front: String(projectCount).padStart(2, '0'), frontNote: '项作品',
      sideKicker: 'FIELDS', side: String(categoryCount).padStart(2, '0'), sideNote: '个方向',
      backKicker: 'VISUAL', back: '游戏', backNote: '视觉',
      leftKicker: 'EXPRESSION', left: '插画', leftNote: 'UI',
    },
    {
      href: '#about', label: '了解马潞，在杭州探索文化与生活的设计',
      kicker: 'BASED IN', front: '杭州', frontNote: '中国',
      sideKicker: 'INSPIRED BY', side: '文化', sideNote: '与生活',
      backKicker: 'DESIGN', back: '设计', backNote: '连接生活',
      leftKicker: 'CURIOSITY', left: '好奇', leftNote: '创作起点',
    },
    {
      href: '#project-index', label: '查看视觉、文创、品牌和UI设计项目目录',
      kicker: 'DESIGN', front: '视觉', frontNote: '文创',
      sideKicker: 'PRACTICE', side: '品牌', sideNote: 'UI',
      backKicker: 'EXPRESSION', back: '插画', backNote: '表达',
      leftKicker: 'CRAFT', left: '创意', leftNote: '落地',
    },
  ];

  return (
    <section className="lotipa-hero" id="home" ref={heroRef} aria-labelledby="lotipa-hero-heading" data-motion={running ? 'running' : 'paused'} onPointerMove={handleHeroPointerMove} onPointerLeave={resetGhostPointer}>
      <div className="lotipa-hero-grid" aria-hidden="true"><span /><span /><span /></div>

      <div className="lotipa-hero-intro">
        <h1 id="lotipa-hero-heading">马潞 / MA LU · 设计作品集</h1>
        <p>用视觉探索文化，<br className="lotipa-hero-mobile-break" />以设计连接生活。</p>
      </div>

      <div className="lotipa-hero-lettering" aria-hidden="true">
        <Wordmark label={wordmark} className="lotipa-hero-wordmark-main" onPointerEnter={event => { if (event.pointerType === 'mouse') scrambleWordmark(); }} />
        <Wordmark label={wordmark} className="lotipa-hero-echo lotipa-hero-echo-one" />
        <Wordmark label={wordmark} className="lotipa-hero-echo lotipa-hero-echo-two" />
      </div>

      <div className="lotipa-hero-facts">
        {facts.map((fact, index) => <WireframeFact key={fact.kicker} fact={fact} index={index} motionEnabled={running} />)}
      </div>

      <div className="lotipa-hero-actions">
        <a className="lotipa-hero-pill" href="#work">精选作品</a>
        <a className="lotipa-hero-index" href="#project-index">全部项目</a>
        <button
          type="button"
          className="lotipa-hero-motion"
          aria-pressed={paused || reducedMotion}
          disabled={reducedMotion}
          onClick={() => setPaused(current => !current)}
        >
          {reducedMotion ? '静态展示' : paused ? '播放动效' : '暂停动效'}
        </button>
      </div>
    </section>
  );
}
