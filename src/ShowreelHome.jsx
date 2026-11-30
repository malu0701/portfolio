import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { siteUrl } from './sitePaths';
import LotipaHero from './LotipaHero';
import LotipaServices from './LotipaServices';
import WorkGallery from './WorkGallery';
import ProjectIndex from './ProjectIndex';
import PageTools from './PageTools';

const journey = [
  { time: '2026.08', title: '杭州博物文化科技有限公司', description: '视觉设计师 · 文创产品 / 小程序 UI / 平面视觉' },
  { time: '2025.08 — 2026.01', title: '电魂网络', description: '品牌设计实习生 · 赛事视觉 / 活动物料 / 品牌设计' },
  { time: '2023.09 — 2026.06', title: '河南大学 · 艺术设计硕士', description: '2025.02 — 2025.08　台湾中原大学 · 商业设计交换学习' },
];

export default function ShowreelHome({ categories, renderVisual, profile, capabilities }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [message, setMessage] = useState('');
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const homeRef = useRef(null);
  const messageTimer = useRef(null);
  const projectCount = categories.reduce((count, category) => count + category.projects.length, 0);
  const navigation = [['about', '关于我'], ['work', '精选作品'], ['project-index', '项目目录'], ['expertise', '设计能力']];

  useLayoutEffect(() => {
    if (window.scrollY > 0 || !window.location.hash) return;
    try {
      document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ block: 'start', behavior: 'instant' });
    } catch { /* Ignore malformed hash links. */ }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActiveSection(entry.target.id); });
    }, { rootMargin: '-12% 0px -55% 0px' });
    homeRef.current?.querySelectorAll('main > section[id]').forEach(section => observer.observe(section));

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.dataset.lotipaVisible = 'true';
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    if (!motionPreference.matches) {
      homeRef.current?.querySelectorAll('[data-lotipa-reveal]').forEach(element => {
        element.dataset.lotipaArmed = 'true';
        revealObserver.observe(element);
      });
    }
    return () => { observer.disconnect(); revealObserver.disconnect(); clearTimeout(messageTimer.current); };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event) {
      if (event.key === 'Escape') { setMenuOpen(false); menuRef.current?.focus(); }
    }
    function closeOutside(event) { if (!headerRef.current?.contains(event.target)) setMenuOpen(false); }
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    return () => { document.removeEventListener('keydown', closeOnEscape); document.removeEventListener('pointerdown', closeOutside); };
  }, [menuOpen]);

  async function copyEmail() {
    try { await navigator.clipboard.writeText(profile.email); setMessage('邮箱已复制'); }
    catch { setMessage(`联系邮箱：${profile.email}`); }
    clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(''), 4000);
  }

  return (
    <div className="lotipa-home" ref={homeRef}>
      <a className="skip-link" href="#work">跳转到作品</a>
      <PageTools />
      <header className="lotipa-header" ref={headerRef}>
        <a className="lotipa-brand" href="#home" aria-label="马潞，返回首页"><span>马潞</span><span>MA LU®</span></a>
        <nav id="lotipa-navigation" className={`lotipa-navigation${menuOpen ? ' is-open' : ''}`} aria-label="主导航">
          {navigation.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)} aria-current={activeSection === id ? 'location' : undefined}>{label}</a>)}
        </nav>
        <a className="lotipa-pill lotipa-header-contact" href="#contact" onClick={() => setMenuOpen(false)}>聊聊合作</a>
        <button className="lotipa-menu" type="button" ref={menuRef} onClick={() => setMenuOpen(open => !open)} aria-controls="lotipa-navigation" aria-expanded={menuOpen}>{menuOpen ? '关闭' : '菜单'}</button>
      </header>

      <main>
        <LotipaHero projectCount={projectCount} categoryCount={categories.length} />

        <section className="lotipa-about" id="about" aria-labelledby="lotipa-about-title">
          <div className="lotipa-section-rail"><span>ABOUT / 关于我</span><span>以好奇心出发，关注文化与生活。</span></div>
          <div className="lotipa-about-grid" data-lotipa-reveal>
            <div className="lotipa-about-heading"><p className="lotipa-label">DESIGNER, CREATOR.</p><h2 id="lotipa-about-title">让设计，<br />走进生活。</h2><p>{profile.intro}</p></div>
            <figure className="lotipa-portrait"><img src={siteUrl('/images/portrait-ma-lu-studio.webp')} alt="设计师马潞的正装个人照片" width="1087" height="1447" loading="lazy" decoding="async" /><figcaption><span>马潞 / MA LU</span><span>杭州，中国</span></figcaption></figure>
            <div className="lotipa-about-copy"><p>{profile.bio}</p><p>具备品牌及赛事视觉、文创产品、小程序 UI 设计经验，关注从创意表达、打样生产到实际交付的每一步。</p><a className="lotipa-text-link" href={`mailto:${profile.email}`}>{profile.email}</a><dl className="lotipa-facts"><div><dt>作品集项目</dt><dd>{projectCount} 项</dd></div><div><dt>设计实践方向</dt><dd>{categories.length} 类</dd></div><div><dt>研究生学习经历</dt><dd>2 段</dd></div></dl></div>
          </div>
          <div className="lotipa-journey" data-lotipa-reveal><h3>学习与实践</h3><div>{journey.map(item => <article key={item.time}><time>{item.time}</time><div><h4>{item.title}</h4><p>{item.description}</p></div></article>)}</div></div>
        </section>

        <WorkGallery categories={categories} renderVisual={renderVisual} />
        <ProjectIndex categories={categories} />
        <LotipaServices items={capabilities} />

        <section className="lotipa-contact" id="contact" aria-labelledby="lotipa-contact-title">
          <div className="lotipa-section-rail"><span>CONTACT / 保持联系</span><span>OPEN TO NEW POSSIBILITIES</span></div>
          <div className="lotipa-contact-heading" data-lotipa-reveal><h2 id="lotipa-contact-title">Let’s talk<span>.</span></h2><div><p>下一个灵感，我们一起实现。</p><a className="lotipa-pill lotipa-pill-solid" href={`mailto:${profile.email}`}>发邮件联系</a></div></div>
          <div className="lotipa-contact-grid"><div><p className="lotipa-label">关于设计与合作</p><p>期待与你一起，把有趣的想法<br />带到真实的生活里。</p></div><div><p className="lotipa-label">EMAIL</p><a className="lotipa-text-link" href={`mailto:${profile.email}`}>{profile.email}</a><button className="lotipa-copy" type="button" onClick={copyEmail}>复制邮箱</button></div><div><p className="lotipa-label">PHONE / LOCATION</p><a className="lotipa-text-link" href={`tel:${profile.phone}`}>{profile.phone}</a><p>杭州，中国</p></div></div>
          <a className="lotipa-footer-wordmark" href="#home" aria-label="马潞，返回顶部">MA LU<span aria-hidden="true">®</span></a>
          <footer className="lotipa-footer"><span>© 2026 MA LU</span><span>视觉 · 文创 · 品牌 · 插画 · UI</span><a href="#home">回到顶部</a></footer>
        </section>
      </main>
      <div className={`lotipa-toast${message ? ' is-visible' : ''}`} role="status">{message}</div>
    </div>
  );
}
