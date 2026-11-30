import React, { useEffect, useRef } from 'react';
import { useWorkMotion } from './useWorkMotion';
import './WorkGallery.css';
import './WorkMotion.css';
import SectionAccent from './SectionAccent';

export default function WorkGallery({ categories, renderVisual }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const gridRef = useRef(null);
  const skippedWithKeyboard = useRef(false);
  const { motion, settled, skip } = useWorkMotion({
    sectionRef, stageRef, gridRef, itemCount: categories.length, enabled: categories.length > 1,
  });

  useEffect(() => {
    if (settled && skippedWithKeyboard.current) {
      skippedWithKeyboard.current = false;
      gridRef.current?.querySelector('a')?.focus({ preventScroll: true });
    }
  }, [settled]);

  function skipIntro(event) {
    skippedWithKeyboard.current = event.detail === 0;
    skip();
  }

  return (
    <section
      id="work"
      className="work-gallery"
      aria-labelledby="work-gallery-title"
      data-motion={motion}
      data-settled={settled}
      ref={sectionRef}
    >
      <div className="work-gallery-stage" ref={stageRef}>
        <div className="work-gallery-backdrop" aria-hidden="true">
          <span>SELECTED</span><span>WORK</span>
        </div>
        <div className="work-gallery-inner wrap">
          <header className="work-gallery-header">
            <div className="work-gallery-heading">
              <span>2025 — 2026</span>
              <div className="section-title-group"><h2 className="work-display-title" id="work-gallery-title">精选作品</h2><SectionAccent variant="gallery" /></div>
            </div>
            <div className="work-gallery-tools">
              <button type="button" className="work-gallery-skip" onClick={skipIntro} hidden={settled}>
                直接查看作品 <span aria-hidden="true">↓</span>
              </button>
              <a className="work-gallery-directory" href="#project-index">项目目录 <span aria-hidden="true">↘</span></a>
            </div>
          </header>

          <div className="work-gallery-grid" ref={gridRef} inert={!settled}>
            {categories.map(category => (
              <article className="work-gallery-item" key={category.id}>
                <a
                  className="work-gallery-card"
                  href={`#category-${category.id}`}
                  aria-label={`浏览${category.title}项目`}
                >
                  <div className={`work-gallery-visual work-gallery-visual-${category.id}`}>
                    {renderVisual(category)}
                    <span className="work-gallery-open" aria-hidden="true">↗</span>
                  </div>
                  <div className="work-gallery-caption">
                    <div>
                      <h3 className="work-category-title">{category.title}</h3>
                    </div>
                    <span className="work-gallery-type">{category.projects.length} 个项目</span>
                  </div>
                </a>
              </article>
            ))}
          </div>

          <div className="work-gallery-footer">
            <span className="work-gallery-progress" hidden={settled}>
              <span className="work-gallery-progress-line" aria-hidden="true"><i /></span>
              滚动展开作品
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
