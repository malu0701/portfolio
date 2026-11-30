import React, { useEffect, useRef, useState } from 'react';
import { siteUrl } from './sitePaths';
import './ProjectIndex.css';

function ProjectEntry({ project, category }) {
  const href = siteUrl(`projects/${project.id}/`);

  return (
    <li className="project-index-entry">
      <a className="project-index-link" href={href} aria-label={project.title}>
        <span className="project-index-link-label">
          <span className="project-index-project-title">{project.title}</span>
        </span>
        <span className="project-index-artwork-stage">
          <span className="project-index-artwork">
            {project.thumbnail && <img className="project-index-thumb" src={project.thumbnail} alt="" width="640" height="320" loading="lazy" decoding="async" />}
          </span>
        </span>
        <span className="project-index-metadata">
          <span className="project-index-project-category">{category.title}</span>
          {project.description && <span className="project-index-description">{project.description}</span>}
          <span className="project-index-view">查看作品</span>
        </span>
      </a>
      {project.pieces?.length > 0 && (
        <ul className="project-index-pieces" aria-label={`${project.title}的子作品`}>
          {project.pieces.map(piece => (
            <li key={piece.id}>
              <a href={`${href}#${piece.id}`}>
                {piece.thumbnail && <img className="project-index-piece-thumb" src={piece.thumbnail} alt="" width="64" height="32" loading="lazy" decoding="async" />}
                <span>{piece.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function ProjectIndex({ categories }) {
  const directoryRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState(null);

  useEffect(() => {
    if (!window.IntersectionObserver) return;

    const visibleCategories = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visibleCategories.add(entry.target.id);
        else visibleCategories.delete(entry.target.id);
      });
      const current = categories.find(category => visibleCategories.has(`category-${category.id}`));
      if (current) setActiveCategory(current.id);
    }, { rootMargin: '-20% 0px -55% 0px', threshold: 0 });

    directoryRef.current?.querySelectorAll('.project-index-category').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [categories]);

  useEffect(() => {
    const directory = directoryRef.current;
    if (!directory || !window.matchMedia) return;

    const stages = [...directory.querySelectorAll('.project-index-artwork-stage')];
    const artworks = new Map(stages.map(stage => [stage, stage.querySelector('.project-index-artwork')]));
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const nativeTimeline = window.CSS?.supports('animation-timeline', 'view()')
      && window.CSS.supports('view-timeline-name', '--project-artwork')
      && window.CSS.supports('animation-range', 'cover 0% cover 45%');
    const visibleStages = new Set();
    let observer;
    let frame = 0;

    function updateArtworkScales(targets) {
      const viewportHeight = window.innerHeight;
      const scales = [...targets].map(stage => {
        const bounds = stage.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (viewportHeight - bounds.top) / ((viewportHeight + bounds.height) * 0.45)));
        return [stage, 0.82 + progress * 0.18];
      });
      scales.forEach(([stage, scale]) => {
        artworks.get(stage).style.setProperty('--index-artwork-scale', scale.toFixed(4));
      });
    }

    function drawVisibleArtworks() {
      frame = 0;
      if (!document.hidden && !motionPreference.matches) updateArtworkScales(visibleStages);
    }

    function scheduleArtworkUpdate() {
      if (!frame && !document.hidden && visibleStages.size) frame = requestAnimationFrame(drawVisibleArtworks);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else scheduleArtworkUpdate();
    }

    function clearScrollZoom() {
      observer?.disconnect();
      visibleStages.clear();
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener('scroll', scheduleArtworkUpdate);
      window.removeEventListener('resize', scheduleArtworkUpdate);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      artworks.forEach(artwork => artwork.style.removeProperty('--index-artwork-scale'));
      delete directory.dataset.zoomMode;
    }

    function configureScrollZoom() {
      clearScrollZoom();
      if (motionPreference.matches) return;
      if (nativeTimeline) {
        directory.dataset.zoomMode = 'css';
        return;
      }
      if (!window.IntersectionObserver) return;

      directory.dataset.zoomMode = 'fallback';
      updateArtworkScales(stages);
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) visibleStages.add(entry.target);
          else visibleStages.delete(entry.target);
        });
        scheduleArtworkUpdate();
      }, { rootMargin: '128px 0px', threshold: 0 });
      stages.forEach(stage => observer.observe(stage));
      window.addEventListener('scroll', scheduleArtworkUpdate, { passive: true });
      window.addEventListener('resize', scheduleArtworkUpdate, { passive: true });
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    configureScrollZoom();
    motionPreference.addEventListener('change', configureScrollZoom);
    return () => {
      motionPreference.removeEventListener('change', configureScrollZoom);
      clearScrollZoom();
    };
  }, [categories]);

  useEffect(() => {
    const directory = directoryRef.current;
    if (!directory || !window.IntersectionObserver || !window.matchMedia) return;

    const rows = [...directory.querySelectorAll('.project-index-entry')];
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer;

    function configureReveal() {
      observer?.disconnect();
      if (motionPreference.matches) {
        delete directory.dataset.revealReady;
        return;
      }

      rows.forEach(row => {
        const bounds = row.getBoundingClientRect();
        if (bounds.top < window.innerHeight && bounds.bottom > 0) row.dataset.revealed = 'true';
      });
      directory.dataset.revealReady = 'true';
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.dataset.revealed = 'true';
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px 96px 0px', threshold: 0.02 });
      rows.filter(row => row.dataset.revealed !== 'true').forEach(row => observer.observe(row));
    }

    function revealFocusedRow(event) {
      const row = event.target.closest('.project-index-entry');
      if (row) row.dataset.revealed = 'true';
    }

    configureReveal();
    motionPreference.addEventListener('change', configureReveal);
    directory.addEventListener('focusin', revealFocusedRow);
    return () => {
      observer?.disconnect();
      motionPreference.removeEventListener('change', configureReveal);
      directory.removeEventListener('focusin', revealFocusedRow);
      delete directory.dataset.revealReady;
    };
  }, [categories]);

  return (
    <section id="project-index" className="project-index project-index-lotipa" aria-labelledby="project-index-title" ref={directoryRef}>
      <div className="wrap">
        <header className="project-index-header">
          <div className="project-index-heading"><p>PROJECT INDEX</p><h2 id="project-index-title">项目目录</h2></div>
          <nav className="project-index-nav" aria-label="按设计方向浏览项目">
            {categories.map(category => (
              <a
                key={category.id}
                href={`#category-${category.id}`}
                aria-current={activeCategory === category.id ? 'location' : undefined}
                onClick={() => setActiveCategory(category.id)}
              >{category.title}</a>
            ))}
          </nav>
        </header>

        {categories.map(category => (
          <section
            key={category.id}
            id={`category-${category.id}`}
            className="project-index-category"
            aria-labelledby={`category-${category.id}-title`}
          >
            <div className="project-index-category-heading">
              <h3 id={`category-${category.id}-title`}>{category.title}</h3>
              <p>{category.projects.length} 个项目</p>
            </div>
            <ul className="project-index-list">
              {category.projects.map(project => <ProjectEntry key={project.id} project={project} category={category} />)}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
