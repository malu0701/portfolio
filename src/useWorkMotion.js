import { useCallback, useLayoutEffect, useRef, useState } from 'react';

const motionQuery = '(min-width: 1000px) and (min-height: 680px) and (min-aspect-ratio: 1/1) and (prefers-reduced-motion: no-preference)';
const fullTurn = Math.PI * 2;

function clampProgress(value) {
  return Math.max(0, Math.min(1, value));
}

function ease(value) {
  const progress = clampProgress(value);
  return progress * progress * (3 - 2 * progress);
}

function restoreCards(cards) {
  for (const card of cards) {
    card.style.removeProperty('transform');
    card.style.removeProperty('z-index');
  }
}

export function useWorkMotion({ sectionRef, stageRef, gridRef, itemCount, enabled }) {
  const [viewportAllowsMotion, setViewportAllowsMotion] = useState(() => window.matchMedia(motionQuery).matches);
  const [settled, setSettled] = useState(false);
  const skipMotion = useRef(null);
  const motion = enabled && viewportAllowsMotion;

  useLayoutEffect(() => {
    const query = window.matchMedia(motionQuery);
    const update = () => setViewportAllowsMotion(query.matches);
    query.addEventListener('change', update);
    update();
    return () => query.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    if (!motion) return;

    const section = sectionRef.current;
    const stage = stageRef.current;
    const grid = gridRef.current;
    if (!section || !stage || !grid) return;

    const cards = Array.from(grid.children);
    const captions = cards.map((card) => card.querySelector('.work-gallery-caption'));
    const depths = Array(cards.length).fill(0);
    const stack = cards.map((card, index) => index);
    const backdrop = stage.querySelector('.work-gallery-backdrop');
    const [leftWord, rightWord] = backdrop.children;
    const progressBar = stage.querySelector('.work-gallery-progress-line > i');
    let frame = 0;
    let geometry;
    let progress;
    let lastTime = 0;
    let wasSettled;
    let wasVisible;
    let captionOpacity;
    let focusChanged = true;
    let focused = false;

    function measure(scrollY) {
      const stageRect = stage.getBoundingClientRect();
      const gridRect = grid.getBoundingClientRect();
      return {
        top: section.getBoundingClientRect().top + scrollY,
        width: stageRect.width,
        height: stageRect.height,
        travel: Math.max(1, section.offsetHeight - stage.offsetHeight),
        slots: cards.map((card) => ({
          x: gridRect.left - stageRect.left + card.offsetLeft + card.offsetWidth / 2,
          y: gridRect.top - stageRect.top + card.offsetTop + card.offsetHeight / 2,
        })),
      };
    }

    function paintOrbit(position, { width, height, slots }) {
      backdrop.style.opacity = (1 - ease((position - 0.53) / 0.37)).toFixed(3);
      leftWord.style.transform = `translate3d(${(-width * 0.30 * position).toFixed(1)}px,0,0)`;
      rightWord.style.transform = `translate3d(${(width * 0.36 * position).toFixed(1)}px,0,0)`;
      progressBar.style.transform = `scaleX(${position.toFixed(3)})`;
      const nextCaptionOpacity = ease((position - 0.78) / 0.20).toFixed(3);
      if (nextCaptionOpacity !== captionOpacity) {
        captionOpacity = nextCaptionOpacity;
        for (const caption of captions) caption.style.opacity = captionOpacity;
      }

      const turn = ease(position / 0.74);
      const rotation = 0.15 - turn * Math.PI * 1.44;
      const bankDegrees = 12 - turn * 23;
      const tilt = Math.tan(bankDegrees * Math.PI / 180);
      const radiusX = Math.min(width * 0.305, 515);
      const radiusY = Math.min(height * 0.155, 140);
      const centerY = height * (0.49 - Math.sin(position * fullTurn) * 0.035);

      cards.forEach((card, index) => {
        const angle = rotation + index * fullTurn / cards.length;
        const horizontal = Math.sin(angle);
        const depth = Math.cos(angle);
        const depthScale = 0.76 + (depth + 1) * 0.24;
        const orbitX = horizontal * radiusX * (0.9 + (depth + 1) * 0.075);
        const x = width / 2 + orbitX;
        const y = centerY + orbitX * tilt + depth * radiusY;
        const orbit = 1 - ease((position - (0.53 + index * 0.028)) / (0.4 - index * 0.01));
        const scale = 1 + (depthScale - 1) * orbit;
        const pitch = (-8 + depth * 13) * orbit;
        const yaw = horizontal * 42 * orbit;
        const roll = (bankDegrees + horizontal * 6) * orbit;
        const tx = ((x - slots[index].x) * orbit).toFixed(2);
        const ty = ((y - slots[index].y) * orbit).toFixed(2);

        card.style.transform = `translate3d(${tx}px,${ty}px,0) perspective(1050px) rotateY(${yaw.toFixed(2)}deg) rotateX(${pitch.toFixed(2)}deg) rotateZ(${roll.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        depths[index] = (120 + depth * 45) * orbit;
      });

      stack.sort((first, second) => depths[first] - depths[second]);
      stack.forEach((index, level) => {
        const style = cards[index].style;
        const order = String(level + 1);
        if (style.zIndex !== order) style.zIndex = order;
      });
    }

    function render(time, immediate = false) {
      frame = 0;
      if (document.hidden) return;
      const scrollY = window.scrollY;
      const needsMeasure = !geometry;
      geometry ??= measure(scrollY);
      const { top, height, travel } = geometry;
      const position = scrollY - top;
      const visible = position > -height - 160 && position < travel + height;
      const entered = visible && !wasVisible;

      if (focusChanged) {
        const active = document.activeElement;
        focused = grid.contains(active) && active.matches(':focus-visible');
        focusChanged = false;
      }

      const target = focused && visible && position >= 0 ? 1 : clampProgress(position / travel);
      let next = target;
      if (!immediate && visible && !focused && progress !== undefined) {
        // Absorb discrete wheel steps with a time-based response that also works at high refresh rates.
        const step = 1 - Math.exp(-Math.min(time - lastTime, 34) / 42);
        next = progress + (target - progress) * step;
        if (Math.abs(next - target) < 0.001) next = target;
      }
      lastTime = time;

      const atGrid = next === 1;
      if (visible !== wasVisible) {
        wasVisible = visible;
        section.dataset.orbitVisible = String(visible);
      }
      if (atGrid !== wasSettled) {
        wasSettled = atGrid;
        setSettled(atGrid);
        if (atGrid) {
          restoreCards(cards);
          captionOpacity = '1.000';
          for (const caption of captions) caption.style.opacity = captionOpacity;
        }
      }

      if (!atGrid && visible && (next !== progress || needsMeasure || entered)) paintOrbit(next, geometry);
      progress = next;
      if (next !== target) schedule();
    }

    function schedule() {
      if (!document.hidden && !frame) frame = requestAnimationFrame(render);
    }

    function resize() {
      geometry = undefined;
      schedule();
    }

    function updateFocus() {
      focusChanged = true;
      schedule();
    }

    function updateVisibility() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (document.hidden) {
        wasVisible = false;
        section.dataset.orbitVisible = 'false';
      } else {
        geometry = undefined;
        focusChanged = true;
        render(performance.now(), true);
      }
    }

    skipMotion.current = () => {
      const { top, travel } = geometry ?? measure(window.scrollY);
      window.scrollTo({ top: Math.ceil(top + travel), behavior: 'instant' });
      cancelAnimationFrame(frame);
      render(performance.now(), true);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(section);
    observer.observe(stage);
    observer.observe(grid);
    for (let previous = section.previousElementSibling; previous; previous = previous.previousElementSibling) {
      observer.observe(previous);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', updateVisibility);
    grid.addEventListener('focusin', updateFocus);
    grid.addEventListener('focusout', updateFocus);
    render(performance.now(), true);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', updateVisibility);
      grid.removeEventListener('focusin', updateFocus);
      grid.removeEventListener('focusout', updateFocus);
      skipMotion.current = null;
      delete section.dataset.orbitVisible;
      backdrop.style.removeProperty('opacity');
      leftWord.style.removeProperty('transform');
      rightWord.style.removeProperty('transform');
      progressBar.style.removeProperty('transform');
      for (const caption of captions) caption.style.removeProperty('opacity');
      restoreCards(cards);
    };
  }, [motion, itemCount, sectionRef, stageRef, gridRef]);

  const skip = useCallback(() => skipMotion.current?.(), []);
  return { motion, settled: !motion || settled, skip };
}
