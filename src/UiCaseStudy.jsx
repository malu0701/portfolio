import React from 'react';
import './UiCaseStudy.css';

function Spark({ className = '' }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 72 72" fill="none"><path d="M36 4C39 24 48 33 68 36C48 39 39 48 36 68C33 48 24 39 4 36C24 33 33 24 36 4Z" fill="currentColor" /></svg>;
}

function Phone({ image, hero = false, className = '' }) {
  if (!image) return null;
  return (
    <figure className={`ui-case-phone ${className}`}>
      <a className="ui-case-device" href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`${image.caption || image.alt || '界面设计'}，查看完整设计图`}>
        <span className="ui-case-device-screen">
          <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading={hero ? 'eager' : 'lazy'} decoding="async" />
        </span>
      </a>
      {!hero && <figcaption><span>{image.caption || '界面设计'}</span><span>查看原图</span></figcaption>}
    </figure>
  );
}

function Detail({ detail, images }) {
  const image = images[detail.imageIndex];
  if (!image) return null;
  const fraction = Math.min(1, Math.max(0.1, detail.height ?? 0.3));
  const top = Math.min(1 - fraction, Math.max(0, detail.top ?? 0));
  const ratio = (image.width || 1280) / ((image.height || 2781) * fraction);
  return (
    <figure className="ui-case-detail">
      {detail.label && <figcaption>{detail.label}</figcaption>}
      <a className="ui-case-detail-window" href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`${detail.label || image.caption || '界面细节'}，查看完整设计图`} style={{ aspectRatio: ratio }}>
        <img src={image.src} alt={`${detail.label || '界面细节'}局部展示`} width={image.width} height={image.height} loading="lazy" decoding="async" style={{ top: `${-100 * top / fraction}%` }} />
      </a>
    </figure>
  );
}

function SectionHeading({ section }) {
  return (
    <div className="ui-case-section-heading">
      {section.eyebrow && <p className="ui-case-eyebrow">{section.eyebrow}</p>}
      <h2 id={`ui-case-${section.id}`}>{section.title}</h2>
      {section.description && <p className="ui-case-section-description">{section.description}</p>}
    </div>
  );
}

function Callouts({ callouts = [] }) {
  if (!callouts.length) return null;
  return (
    <div className="ui-case-callouts">
      {callouts.map(callout => (
        <div className="ui-case-callout" key={callout.title}>
          <h3><span aria-hidden="true">{'{'}</span>{callout.title}<span aria-hidden="true">{'}'}</span></h3>
          <p>{callout.body}</p>
        </div>
      ))}
    </div>
  );
}

function CaseSection({ section, images }) {
  const selectedImages = (section.imageIndices || []).map(index => images[index]).filter(Boolean);
  if (!selectedImages.length) return null;
  const isFocus = section.layout === 'focus';
  const variant = isFocus ? 'focus' : section.layout === 'gallery' ? 'gallery' : 'pair';
  return (
    <section className={`ui-case-section ui-case-section-${variant}`} aria-labelledby={`ui-case-${section.id}`}>
      <SectionHeading section={section} />
      {isFocus ? (
        <div className="ui-case-focus-layout">
          <div className="ui-case-focus-stage">
            <span className="ui-case-stage-orbit" aria-hidden="true" />
            <Phone image={selectedImages[0]} className="ui-case-focus-phone" />
          </div>
          <div className="ui-case-focus-notes">
            <Callouts callouts={section.callouts} />
            {section.details?.length > 0 && <div className="ui-case-details">{section.details.map((detail, index) => <Detail detail={detail} images={images} key={`${detail.imageIndex}-${index}`} />)}</div>}
          </div>
        </div>
      ) : (
        <>
          <div className={`ui-case-phones-stage ui-case-phones-count-${selectedImages.length}`}>
            <div className="ui-case-stage-field" aria-hidden="true"><span>{section.eyebrow}</span><Spark /></div>
            {selectedImages.map((image, index) => <Phone key={`${image.src}-${index}`} image={image} className={index % 2 ? 'ui-case-phone-offset' : ''} />)}
          </div>
          <Callouts callouts={section.callouts} />
          {section.details?.length > 0 && <div className="ui-case-details ui-case-details-row">{section.details.map((detail, index) => <Detail detail={detail} images={images} key={`${detail.imageIndex}-${index}`} />)}</div>}
        </>
      )}
    </section>
  );
}

export default function UiCaseStudy({ project }) {
  const study = project.caseStudy || {};
  const images = project.images || [];
  const words = study.heroTitle || [project.title];
  const sections = study.sections?.length ? study.sections : images.length ? [{ id: 'collection', eyebrow: 'INTERFACE COLLECTION', title: '界面一览', layout: 'gallery', imageIndices: images.map((_, index) => index) }] : [];
  const style = {
    '--ui-case-accent': study.accent || '#275bde',
    '--ui-case-soft': study.accentSoft || '#edf2ff',
    '--ui-case-ink': study.ink || '#172843',
  };
  return (
    <article className={`ui-case-study${images.length ? '' : ' ui-case-study-no-images'}`} style={style} aria-label={`${project.title} UI 设计作品展示`}>
      <header className="ui-case-hero">
        <div className="ui-case-hero-rail"><span>UI / UX DESIGN</span><span>{study.eyebrow || 'DIGITAL EXPERIENCE'}</span></div>
        <h1>{project.title}</h1>
        <div className="ui-case-hero-type" aria-hidden="true">{words.map((word, index) => <span key={`${word}-${index}`}>{word}</span>)}</div>
        <span className="ui-case-hero-orbit ui-case-hero-orbit-one" aria-hidden="true" />
        <span className="ui-case-hero-orbit ui-case-hero-orbit-two" aria-hidden="true" />
        <Spark className="ui-case-hero-spark" />
        {images[0] && <div className="ui-case-hero-device"><Phone image={images[0]} hero /></div>}
        <div className="ui-case-hero-bottom"><p>DESIGNED FOR<br />EVERYDAY EXPLORATION.</p><span aria-hidden="true">{images.length ? 'INTERFACE COLLECTION' : 'DIGITAL EXPERIENCE'}</span></div>
      </header>

      <section className="ui-case-overview" aria-label="项目介绍与设计思路">
        <div className="ui-case-overview-heading">
          <p className="ui-case-eyebrow">ABOUT THE PROJECT</p>
          <h2>{study.lead || project.title}</h2>
          {study.tags?.length > 0 && <ul className="ui-case-tags">{study.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
        </div>
        <div className="ui-case-overview-copy">
          {study.introduction && <div><h3>项目介绍</h3><p>{study.introduction}</p></div>}
          {study.approach && <div><h3>设计思路</h3><p>{study.approach}</p></div>}
        </div>
      </section>

      {images.length > 0 && <div className="ui-case-interface-heading"><p className="ui-case-eyebrow">INTERFACE DISPLAY</p><h2>界面展示<span aria-hidden="true">.</span></h2></div>}
      {sections.map(section => <CaseSection key={section.id} section={section} images={images} />)}
      <div className="ui-case-end" aria-hidden="true"><span>{study.eyebrow || project.title}</span><Spark /><span>THANK YOU FOR WATCHING</span></div>
    </article>
  );
}
