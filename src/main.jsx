import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { siteUrl, stripSiteBase } from './sitePaths';
import { createRoot } from 'react-dom/client';
import { profile, projects, capabilities } from './content';
import './styles.css';
import GlassHero from './GlassHero';
import WorkGallery from './WorkGallery';
import ProjectIndex from './ProjectIndex';
import ProjectPage from './ProjectPage';
import { designCategories, findCatalogProject } from './projectCatalog';
import MaterialStar from './MaterialStar';
import './iconPlacements.css';
import './EditorialType.css';
import PageTools from './PageTools';
import './SitePolish.css';
import SectionAccent from './SectionAccent';
import ShowreelHome from './ShowreelHome';
import './LotipaTheme.css';

document.documentElement.dataset.theme = 'lotipa';

const Arrow = ({ diagonal = false, className = '' }) => <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M4 12h16m-7-7 7 7-7 7'} stroke="currentColor" strokeWidth="1.5" /></svg>;
const capabilityMaterials = {
  visual: 'sunset',
  culture: 'jelly',
  digital: 'cathode',
  delivery: 'titanium',
};

function DigitalCover() {
  return <div className="digital-art" aria-hidden="true">
    <div className="digital-label">山水有声<br/><span>EXPLORE · BAIZHANGJI</span></div>
    <div className="map-contours"><i/><i/><i/><i/></div>
    <div className="phone phone-back"><div className="phone-status">9:41 <span>••• ▰</span></div><div className="phone-map"><span>百丈漈</span><small>跟着山水，慢慢走。</small><div className="map-route"/><b className="map-pin">漈</b><b className="map-pin second">山</b></div><div className="phone-bottom"><span>探索每一步</span><small>跟随 AI，发现山水之间的故事</small><b>开启导览　↗</b></div></div>
    <div className="phone phone-front"><div className="phone-status">9:41 <span>••• ▰</span></div><div className="waterfall"><div/><span>一漈百丈高</span></div><div className="phone-detail"><small>自然与人文 / 01</small><h4>听见山水的回响</h4><p>让每一次驻足，都有故事。</p><div className="audio-player">▶ <i/> 02:36</div></div></div>
    <span className="digital-bottom">A JOURNEY BEYOND THE VIEW.</span>
  </div>;
}
function MeetupCover() {
  return <div className="meetup-art" aria-hidden="true"><div className="meetup-orbit"/><div className="meetup-heading">FOR THE<br/><em>PLAYERS.</em></div><span className="meetup-caption">梦三国 · 至尊玩家见面会</span><span className="meetup-year">20<br/>25</span><MaterialStar variant="toon" className="meetup-material-star"/><span className="meetup-foot">EVERY CONNECTION MAKES A NEW STORY.</span></div>;
}
function ProjectVisual({ project }) {
  if (project.id === 'baizhangji') return <DigitalCover/>;
  if (project.id === 'meetup') return <MeetupCover/>;
  return <img src={project.image} alt={`${project.subtitle}概念示意封面，待替换为实际作品`} loading="lazy" width="1400" height="1000"/>;
}

function renderVisual(visualId) {
  const project = projects.find(item => item.id === visualId);
  return project ? <ProjectVisual project={project}/> : null;
}

function renderCategoryVisual(category) {
  const thumbnail = category.thumbnail
    ?? category.projects.find(project => project.thumbnail)?.thumbnail
    ?? category.projects.flatMap(project => project.pieces ?? []).find(piece => piece.thumbnail)?.thumbnail;
  if (thumbnail) {
    return <img src={thumbnail} alt="" width={category.thumbnailWidth ?? 640} height={category.thumbnailHeight ?? 320} loading="lazy" decoding="async" />;
  }

  const visual = renderVisual(category.visualId);
  if (visual) return visual;

  const englishTitle = category.id === 'branding' ? 'Brand identity' : 'Illustration';
  return (
    <div className="category-type-cover" aria-hidden="true">
      <span>{englishTitle}</span>
      <strong>{category.title}</strong>
    </div>
  );
}

function DesignStatement() {
  return (
    <h2 className="design-statement">
      <span className="design-statement-line">不止于好看，</span>
      <span className="design-statement-line design-statement-line-shift">
        更在于<span className="design-statement-emphasis" data-echo="恰到好处">恰到好处</span>。
      </span>
    </h2>
  );
}

function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimeout = useRef(null);
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    function updateHeader() {
      frame = 0;
      headerRef.current?.classList.toggle('is-scrolled', window.scrollY > 72);
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(updateHeader); }
    window.addEventListener('scroll', schedule, { passive: true });
    updateHeader();
    return () => { window.removeEventListener('scroll', schedule); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event) {
      if (event.key === 'Escape') { setMenuOpen(false); menuButtonRef.current?.focus(); }
    }
    function closeOutside(event) {
      if (!headerRef.current?.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    return () => { document.removeEventListener('keydown', closeOnEscape); document.removeEventListener('pointerdown', closeOutside); };
  }, [menuOpen]);

  useLayoutEffect(() => {
    if (window.scrollY < 1 && window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll('main > section[id]');
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActiveSection(entry.target.id); });
    }, { rootMargin: '-15% 0px -55% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
    return () => { sectionObserver.disconnect(); revealObserver.disconnect(); clearTimeout(toastTimeout.current); };
  }, []);

  async function copyEmail() {
    try { await navigator.clipboard.writeText(profile.email); setToast('邮箱已复制，期待与你交流'); }
    catch { setToast(`联系邮箱：${profile.email}`); }
    clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setToast(''), 4500);
  }

  const navItems = [['about', '关于我'], ['work', '精选作品'], ['project-index', '项目目录'], ['expertise', '设计能力']];
  return <>
    <a className="skip-link" href="#about">跳转到主要内容</a>
    <PageTools />
    <header className="site-header glass-header" ref={headerRef}><div className="nav-inner wrap">
      <a className="brand" href="#home" aria-label="马潞，返回首页"><MaterialStar variant="aurora" className="brand-material-star"/><span>马潞 <b>MA LU</b></span></a>
      <nav id="main-navigation" aria-label="主导航" className={menuOpen ? 'nav-links open' : 'nav-links'}>{navItems.map(([id, label]) => <a href={`#${id}`} key={id} onClick={() => setMenuOpen(false)} aria-current={activeSection === id ? 'location' : undefined}>{label}</a>)}</nav>
      <a className="nav-contact" href="#contact" onClick={() => setMenuOpen(false)}>聊聊合作 <Arrow diagonal/></a>
      <button ref={menuButtonRef} className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-controls="main-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? '关闭导航' : '打开导航'}>{menuOpen ? '关闭' : '菜单'}</button>
    </div></header>

    <main>
      <GlassHero projectCount={designCategories.length}/>

      <section className="about section-pad" id="about"><div className="wrap">
        <div className="section-label reveal"><span>01 / 关于我</span><span>THE PERSON BEHIND THE WORK</span></div>
        <div className="about-grid">
          <div className="portrait-column reveal"><div className="portrait-frame"><img src={siteUrl('/images/portrait-ma-lu-studio.webp')} alt="设计师马潞的正装个人照片" loading="lazy" decoding="async" width="1087" height="1447"/><div className="portrait-mark"><MaterialStar variant="frosted" className="profile-material-star"/><span className="portrait-mark-caption">CURIOUS MIND.<br/>THOUGHTFUL DESIGN.</span></div></div><div className="portrait-caption"><span>马潞 / MA LU</span><span>DESIGNER, CREATOR.</span></div></div>
          <div className="about-copy reveal"><div className="about-eyebrow-row"><span className="eyebrow">HELLO, I'M MA LU.</span><SectionAccent variant="intro" /></div><h2>以好奇心出发，<br/>让设计<span className="muted">走进生活。</span></h2><p className="about-lead">{profile.intro}</p><p className="body-copy">{profile.bio} 具备品牌及赛事视觉、文创产品、小程序 UI 设计经验，关注从创意表达、打样生产到实际交付的每一步。</p><div className="about-meta"><span><MaterialStar variant="clay" className="location-material-star"/>杭州，中国</span><a href={`mailto:${profile.email}`}>{profile.email}<Arrow diagonal/></a></div>
            <div className="stats"><div><strong>{designCategories.reduce((total, category) => total + category.projects.length, 0)}<span>项</span></strong><p>作品集项目</p></div><div><strong>05<span>类</span></strong><p>设计实践方向</p></div><div><strong>02<span>段</span></strong><p>研究生学习经历</p></div></div>
          </div>
        </div>
        <div className="experience-grid reveal"><div className="experience-heading"><span className="eyebrow">MY JOURNEY</span><h3>学习与实践</h3><span className="journey-line">持续探索，持续生长。<Arrow diagonal/></span></div><div className="timeline"><article><time>2026.08</time><div><h4>杭州博物文化科技有限公司</h4><p>视觉设计师 · 文创产品 / 小程序 UI / 平面视觉</p></div></article><article><time>2025.08 — 2026.01</time><div><h4>电魂网络</h4><p>品牌设计实习生 · 赛事视觉 / 活动物料 / 品牌设计</p></div></article><article><time>2023.09 — 2026.06</time><div><h4>河南大学 <span>艺术设计 · 硕士</span></h4><p>2025.02 — 2025.08　台湾中原大学 · 商业设计交换学习</p></div></article></div></div>
      </div></section>

      <WorkGallery categories={designCategories} renderVisual={renderCategoryVisual}/>
      <ProjectIndex categories={designCategories}/>

      <section className="expertise section-pad" id="expertise"><div className="wrap"><div className="section-label reveal"><span>03 / 设计能力</span><span>A MULTIDISCIPLINARY APPROACH</span></div><div className="expertise-heading reveal"><DesignStatement/><div className="expertise-heading-note"><SectionAccent variant="intro" /><p>用系统思考找到方向，<br/>用细节与执行回应每一个设计命题。</p></div></div><div className="capability-grid reveal">{capabilities.map(item => <article className="capability" key={item.number}><div className="cap-top"><MaterialStar variant={capabilityMaterials[item.icon]} className="capability-material-star"/><span>/{item.number}</span></div><span className="cap-en">{item.en}</span><h3>{item.title}</h3><p>{item.body}</p><span className="cap-skills">{item.skills}</span></article>)}</div><div className="tools-line reveal"><span>我的创作工具</span><p>Photoshop <i/> Illustrator <i/> AI 生成工具</p><span className="mono">TOOLS CHANGE. CURIOSITY STAYS.</span></div></div></section>

      <section className="contact" id="contact"><div className="wrap contact-inner"><div className="section-label"><span>04 / 保持联系</span><span>EVERY GOOD THING STARTS WITH A CONVERSATION</span></div><div className="contact-main"><span className="eyebrow"><MaterialStar variant="quicksand" className="contact-material-star"/> OPEN TO NEW POSSIBILITIES</span><div className="contact-title-group"><h2>下一个灵感，<br/>我们<span>一起</span>实现。<a href={`mailto:${profile.email}`} aria-label="发邮件联系马潞"><Arrow diagonal/></a></h2><SectionAccent variant="contact" /></div><p>关于设计、合作，或是一个有趣的想法。<br/>期待听到你的声音。</p><a className="email-link" href={`mailto:${profile.email}`}>{profile.email}<Arrow diagonal/></a><div className="contact-actions"><button className="copy-email" onClick={copyEmail}>复制邮箱 <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1" stroke="currentColor"/><path d="M12 4V3H3v9h1" stroke="currentColor"/></svg></button><a href={`tel:${profile.phone}`}>电话 / {profile.phone}<Arrow diagonal/></a></div></div><footer><a className="brand" href="#home"><MaterialStar variant="aurora" className="brand-material-star"/><span>马潞 <b>MA LU</b></span></a><span>© 2026 MA LU. DESIGNED WITH CURIOSITY.</span><a href="#home">回到顶部 ↑</a></footer></div><div className="contact-watermark" aria-hidden="true">LET’S CREATE.</div></section>
    </main>
    <div className={`toast ${toast ? 'show' : ''}`} role="status">{toast}</div>
  </>;
}

const routePath = stripSiteBase(window.location.pathname);
const projectRoute = routePath.match(/^\/projects\/([a-z0-9-]+)\/?$/);
const catalogEntry = projectRoute ? findCatalogProject(projectRoute[1]) : null;
let page = <ShowreelHome categories={designCategories} renderVisual={renderCategoryVisual} profile={profile} capabilities={capabilities} />;

if (catalogEntry) {
  const { category, project } = catalogEntry;
  document.title = `${project.title} — 马潞作品集`;
  page = <ProjectPage category={category} project={project} renderVisual={renderVisual}
    baseProject={projects.find(item => item.id === project.visualId)}/>;
} else if (routePath.startsWith('/projects/')) {
  page = <main className="project-page-main wrap"><h1>找不到该项目</h1><a href={siteUrl('/#project-index')}>返回项目目录 ↗</a></main>;
}

createRoot(document.getElementById('root')).render(page);
