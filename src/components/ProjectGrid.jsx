import { useMemo, useState } from 'react';

export default function ProjectGrid({ projects }) {
  const cats = useMemo(() => ['全部', ...new Set(projects.map((p) => p.category))], [projects]);
  const [cat, setCat] = useState('全部');
  const shown = cat === '全部' ? projects : projects.filter((p) => p.category === cat);
  return (
    <div>
      <div className="filters" role="group" aria-label="项目分类">
        {cats.map((c) => (
          <button key={c} className={c === cat ? 'chip active' : 'chip'} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <p className="results" role="status" aria-live="polite">展示 {shown.length} 个项目</p>
      <div className="grid">
        {shown.map((p, i) => (
          <article className="card" id={`project-${p.id}`} key={p.id} style={{ '--delay': `${i * 70}ms` }}>
            <div className="card-top"><span className="cat">{p.category}</span><span className="status">{p.status}</span></div>
            <figure className={'thumb ' + (p.media ? 'has-media' : '')}>
              {p.media ? <><img className="thumb-img" src={p.media} alt={p.mediaAlt || p.title} loading="lazy" decoding="async" /><figcaption>{p.mediaKind === 'screenshot' ? '应用截图' : '原创技术示意图'}</figcaption></> : <div aria-hidden="true"><span className="pixel p1" /><span className="pixel p2" /><span className="pixel p3" /><span className="thumb-title">{p.title.split('·')[0].trim()}</span></div>}
            </figure>
            <h3>{p.title}</h3>
            <p>{p.summary}</p>
            <div className="stack">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
            <div className="card-bottom">{p.repo && <a className="repo" href={p.repo} target="_blank" rel="noopener noreferrer">查看仓库 ↗</a>}{p.evidence?.[0] && p.evidence[0] !== p.repo && <a className="evidence" href={p.evidence[0]} target="_blank" rel="noopener noreferrer">技术资料 ↗</a>}</div>
          </article>
        ))}
      </div>
    </div>
  );
}
