import React, { useEffect, useRef, useState } from 'react';
import './GlassHero.css';

const viewLabels = ['左侧视角', '默认视角', '右侧视角'];

function TurnArrow({ direction }) {
  const path = direction < 0 ? 'M19 12H5M11 6l-6 6 6 6' : 'M5 12h14M13 6l6 6-6 6';
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

export default function GlassHero({ projectCount }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const [sceneStatus, setSceneStatus] = useState('loading');
  const [view, setView] = useState(1);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    let cancelled = false;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = event => setReducedMotion(event.matches);
    motionPreference.addEventListener('change', updateMotionPreference);

    const showStaticCover = () => {
      if (!cancelled) setSceneStatus('unavailable');
    };

    import('./glassScene.js').then(({ createGlassScene }) => {
      if (cancelled) return;

      sceneRef.current = createGlassScene(canvasRef.current, {
        onReady: () => {
          if (!cancelled) setSceneStatus('ready');
        },
        onUnavailable: showStaticCover,
      });
    }).catch(showStaticCover);

    return () => {
      cancelled = true;
      motionPreference.removeEventListener('change', updateMotionPreference);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setPaused(paused || reducedMotion);
  }, [paused, reducedMotion, sceneStatus]);

  const ready = sceneStatus === 'ready';

  function changeView(index) {
    sceneRef.current?.setView(index);
    setView(index);
  }

  function handleCanvasKeys(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      sceneRef.current?.rotate(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key === ' ') {
      event.preventDefault();
      if (!event.repeat && !reducedMotion) setPaused(current => !current);
    }
  }

  return (
    <section id="home" className="glass-hero" aria-labelledby="glass-heading">
      <h1 id="glass-heading" className="glass-visually-hidden" lang="en">Explore New Ideas</h1>
      <div className="glass-fallback" aria-hidden="true" hidden={ready}>
        <p className="glass-fallback-headline"><span>Explore</span><span>New</span><span>Ideas</span></p>
        <div className="glass-fallback-cube">
          <i className="glass-face-top" />
          <i className="glass-face-left" />
          <i className="glass-face-right" />
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className={`glass-scene${ready ? ' is-ready' : ''}`}
        aria-label="可旋转的玻璃方块"
        aria-hidden={!ready}
        aria-describedby={ready ? 'glass-instructions' : undefined}
        tabIndex={ready ? 0 : -1}
        onKeyDown={handleCanvasKeys}
      />

      {ready && (
        <>
          <p id="glass-instructions" className="glass-visually-hidden">拖动或按左右方向键旋转方块。{reducedMotion ? '自动旋转已关闭。' : '按空格暂停或恢复自动旋转。'}</p>
          <div className="glass-turn-controls" role="group" aria-label="旋转方块">
            <button type="button" className="glass-arrow" aria-label="向左旋转 90 度" onClick={() => sceneRef.current?.rotate(-1)}>
              <TurnArrow direction={-1} />
            </button>
            <button type="button" className="glass-arrow" aria-label="向右旋转 90 度" onClick={() => sceneRef.current?.rotate(1)}>
              <TurnArrow direction={1} />
            </button>
            <button type="button" className="glass-motion" disabled={reducedMotion} aria-pressed={paused || reducedMotion} onClick={() => setPaused(current => !current)}>
              {reducedMotion ? '自动旋转已关闭' : paused ? '恢复自动旋转' : '暂停自动旋转'}
            </button>
          </div>
          <div className="glass-views" role="group" aria-label="方块视角">
            {viewLabels.map((label, index) => (
              <button key={label} type="button" className="glass-view" aria-label={label} aria-pressed={view === index} onClick={() => changeView(index)} />
            ))}
          </div>
        </>
      )}

      <p className="glass-tagline">用视觉探索文化，<br />以设计连接<strong>生活。</strong></p>
      <div className="glass-cta-row">
        <a className="glass-cta" href="#work">探索我的作品</a>
        <span className="glass-cta-line" aria-hidden="true" />
        <span className="glass-project-count" role="img" aria-label={`${projectCount} 个设计方向`}>{String(projectCount).padStart(2, '0')}</span>
      </div>
    </section>
  );
}
