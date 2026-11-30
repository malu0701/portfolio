import React, { useLayoutEffect } from 'react';
import { siteUrl } from './sitePaths';
import MaterialStar from './MaterialStar';
import UiCaseStudy from './UiCaseStudy';
import PageTools from './PageTools';
import ProjectImage from './ProjectImage';
import SectionAccent from './SectionAccent';
import { uiCaseStudies } from './uiCaseStudies';
import './ProjectPage.css';

function BackArrow() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 12H4m7-7-7 7 7 7" /></svg>;
}

function ProjectMedia({ entry, renderVisual }) {
  if (entry.mediaSections?.length) {
    return (
      <div className="project-page-media-sections">
        {entry.mediaSections.length > 1 && (
          <nav className="project-page-media-sections-nav" aria-label={`${entry.title}展示内容`}>
            {entry.mediaSections.map(section => <a key={section.id} href={`#${section.id}`}>{section.title}</a>)}
          </nav>
        )}
        {entry.mediaSections.map(section => (
          <section className="project-page-media-section" key={section.id} aria-labelledby={section.id}>
            <h3 id={section.id}>{section.title}</h3>
            {section.description && <p className="project-page-media-section-description">{section.description}</p>}
            <ProjectMedia entry={section} renderVisual={renderVisual} />
          </section>
        ))}
      </div>
    );
  }

  if (entry.images?.length) {
    return (
      <div className={`project-page-gallery${entry.imageLayout ? ` project-page-gallery-${entry.imageLayout}` : ''}`}>
        {entry.images.map(({ src, alt, caption, width, height, fullRow }) => (
          <figure className={`project-page-figure${fullRow ? ' project-page-figure-full' : ''}`} key={src}>
            <div className="project-page-media">
              <ProjectImage src={src} alt={alt} width={width} height={height} />
            </div>
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        ))}
      </div>
    );
  }

  const preview = !entry.image && entry.visualId ? renderVisual?.(entry.visualId) : null;

  if (entry.image || preview) {
    return (
      <figure className={`project-page-figure${entry.imageHeight > entry.imageWidth * 2 ? ' project-page-figure-tall' : ''}`}>
        <div className={`project-page-media${preview ? ' project-page-preview' : ''}`}>
          {entry.image ? (
            <ProjectImage src={entry.image} alt={entry.imageAlt || `${entry.title}作品展示`} width={entry.imageWidth} height={entry.imageHeight} loading="eager" />
          ) : preview}
        </div>
        {preview && <figcaption>概念示意封面</figcaption>}
      </figure>
    );
  }

  if (entry.video) return null;

  return <div className="project-page-media project-page-placeholder"><p>作品图待补充</p></div>;
}

function ProjectVideo({ entry }) {
  const title = `${entry.title}视频`;

  return (
    <div className="project-page-video">
      <h3>项目视频</h3>
      {entry.videoSrc ? (
        <video controls playsInline preload="metadata" poster={entry.videoPoster} src={entry.videoSrc} aria-label={title}>
          {entry.videoCaptions && <track kind="captions" src={entry.videoCaptions} srcLang="zh" label="中文" default />}
          当前浏览器无法播放此视频。
        </video>
      ) : (
        <div className="project-page-media project-page-placeholder project-page-video-placeholder" role="group" aria-label={title}>
          <span className="project-page-video-mark" aria-hidden="true">16:9</span>
          <p>视频待补充</p>
        </div>
      )}
    </div>
  );
}

export default function ProjectPage({ category, project, renderVisual, baseProject }) {
  const pieces = project.pieces ?? [];
  const hasPieces = pieces.length > 0;
  const hasVideo = pieces.some(piece => piece.video);
  const description = project.description ?? (hasPieces ? null : baseProject?.description);
  const responsibilities = project.responsibilities ?? (hasPieces ? null : baseProject?.responsibilities);
  const categoryHref = siteUrl(`/#category-${category.id}`);
  const caseStudy = category.id === 'ui' && project.images?.length ? uiCaseStudies[project.id] : null;

  useLayoutEffect(() => {
    let anchorId;
    try {
      anchorId = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;
    }
    const catalogAnchorIds = new Set([
      ...pieces.map(piece => piece.id),
      ...(project.mediaSections ?? []).map(section => section.id),
      ...pieces.flatMap(piece => (piece.mediaSections ?? []).map(section => section.id)),
    ]);
    if (anchorId && catalogAnchorIds.has(anchorId)) {
      document.getElementById(anchorId)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [project]);

  return (
    <div className="project-page">
      <PageTools />
      <header className="project-page-header wrap">
        <a className="brand" href={siteUrl()} aria-label="马潞，返回首页">
          <MaterialStar variant="aurora" className="brand-material-star" />
          <span>马潞 <b>MA LU</b></span>
        </a>
        <a className="project-page-return" href={categoryHref}><BackArrow />返回{category.title}</a>
      </header>

      <main className={`project-page-main wrap${caseStudy ? ' project-page-main-ui' : ''}`}>
        {caseStudy ? <UiCaseStudy project={{ ...project, caseStudy }} /> : <>
        <div className="project-page-intro">
          <a className="project-page-category" href={categoryHref}>{category.title}</a>
          <div className="project-title-group"><h1>{project.title}</h1><SectionAccent variant="intro" /></div>
          {description && <p className="project-page-description">{description}</p>}
          {hasPieces && (
            <nav className="project-page-contents" aria-label="项目包含的作品">
              {pieces.map(piece => <a key={piece.id} href={`#${piece.id}`}>{piece.title} <span aria-hidden="true">↓</span></a>)}
            </nav>
          )}
        </div>

        {hasPieces ? (
          <div className={`project-page-pieces${hasVideo || project.pieceLayout === 'stack' ? ' project-page-pieces-stacked' : ''}`}>
            {pieces.map(piece => (
              <section className="project-page-piece" key={piece.id} aria-labelledby={piece.id}>
                <h2 id={piece.id}>{piece.title}</h2>
                {piece.description && <p className="project-page-piece-description">{piece.description}</p>}
                <ProjectMedia entry={piece} renderVisual={renderVisual} />
                {piece.video && <ProjectVideo entry={piece} />}
              </section>
            ))}
          </div>
        ) : <ProjectMedia entry={project} renderVisual={renderVisual} />}

        {responsibilities?.length > 0 && (
          <section className="project-page-responsibilities" aria-labelledby="project-responsibilities-title">
            <h2 id="project-responsibilities-title">设计内容</h2>
            <ul>{responsibilities.map(item => <li key={item}>{item}</li>)}</ul>
          </section>
        )}
        </>}
      </main>

      <footer className="project-page-footer wrap">
        <a className="project-page-return" href={categoryHref}><BackArrow />返回{category.title}</a>
        <a href={siteUrl('/#contact')}>聊聊合作 <span aria-hidden="true">↗</span></a>
      </footer>
    </div>
  );
}
