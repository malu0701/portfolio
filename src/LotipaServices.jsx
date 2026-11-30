import React from 'react';
import { capabilities } from './content';
import './LotipaServices.css';

function Plus() {
  return (
    <svg className="lotipa-services-plus" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

export default function LotipaServices({ items = capabilities }) {
  return (
    <section className="lotipa-services" id="expertise" aria-labelledby="lotipa-services-title">
      <div className="wrap">
        <header className="lotipa-services-heading">
          <h2 id="lotipa-services-title">设计能力</h2>
          <p>用视觉表达想法，<br />把创意带进真实生活。</p>
        </header>

        <div className="lotipa-services-grid">
          {items.map((item, index) => (
            <details className="lotipa-services-card" key={item.icon || item.title} open={index === 0}>
              <summary>
                <h3>
                  <span className="lotipa-services-label" lang="en">{item.en}</span>
                  <span className="lotipa-services-card-title"><span>{item.title}</span><Plus /></span>
                </h3>
              </summary>
              <div className="lotipa-services-content">
                <p>{item.body}</p>
                <div className="lotipa-services-skills">
                  <span>相关实践</span>
                  <p>{item.skills}</p>
                </div>
              </div>
            </details>
          ))}
        </div>

        <div className="lotipa-services-tools">
          <p>创作工具</p>
          <ul aria-label="创作工具">
            <li>Photoshop</li>
            <li>Illustrator</li>
            <li>AI 生成工具</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
