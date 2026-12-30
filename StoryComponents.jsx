import React, { useEffect, useMemo, useRef, useState } from 'react';
import {storyRoutes} from './data.js';
import { stories, releaseLabels, filterStories, countStories } from './stories.js';

const projectUrl = 'https://github.com/orgs/Amrita-Uni/projects/11/views/8';
const issueUrl = id => 'https://github.com/Amrita-Uni/Amrita_Agile/issues/' + id;

export function Brand({ subtitle }) {
  return <div className="brand">
    <span className="brand-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none">
      <path d="m16 3 8 4.6v9.2L16 21l-8-4.2V7.6L16 3Zm0 9-8 4.8v9.1l8 4.1 8-4.1v-9.1L16 12Z" stroke="currentColor" strokeWidth="2.5"/>
      <path d="M16 3v27M8 8l16 9M24 8 8 17" stroke="currentColor" strokeWidth="1.8"/>
    </svg></span><div>HiveVerse<div className="brand-sub">{subtitle}</div></div>
  </div>;
}

function Dialog({ children, onClose, titleId }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog=ref.current;
    if (!dialog.open) dialog.showModal();
    return () => { if(dialog.open) dialog.close(); };
  }, []);
  return <dialog ref={ref} className="detail-dialog" aria-labelledby={titleId}
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===e.currentTarget) {const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) onClose();}}}>
    {children}
  </dialog>;
}

function StatusPill({status}) { return <span className={'pill '+(status==='Done'?'green':status==='In Progress'?'gold':'gray')}>{status}</span>; }
function Priority({priority}) { return <span className={'priority '+priority.toLowerCase()}><i aria-hidden="true"/>{priority}</span>; }
function StoryTitle({story,onSelect}) {return <button className="story-title" type="button" onClick={()=>onSelect(story)}><span>{story.title}</span><small>#{story.id}</small></button>;}
export function StoryDetails({story,onClose}) {
  return <Dialog onClose={onClose} titleId="story-detail-title">
    <header className="detail-head"><div><p className="eyebrow">HIVEVERSE · ISSUE #{story.id}</p><h2 id="story-detail-title">{story.title}</h2></div><button type="button" className="close" onClick={onClose} aria-label="Close">×</button></header>
    <div className="detail-body">
      <div className="detail-meta">{[['Theme',story.theme],['Priority',story.priority],['Status',story.status],['Release',releaseLabels[story.release]]].map(([key,value])=><div key={key}><small>{key}</small><b>{value}</b></div>)}</div>
      <div><h3>UI design implication</h3><p>{story.summary}</p></div>
      <div className="notice">The design note is a proposed UI interpretation of the existing story title, not the original issue text. Open the issue for its full requirements.</div>
      <div className="detail-actions"><a className="external" href={'#'+storyRoutes[story.id]} onClick={onClose}>Open feature →</a><button className="secondary" onClick={onClose}>Close</button><a className="external" href={issueUrl(story.id)} target="_blank" rel="noopener noreferrer">Open issue ↗</a></div>
    </div>
  </Dialog>;
}
export function Stats() {
  const counts=countStories(stories);
  const cards=[['Stories in preview',counts.total,'Verified titles',''],['MVP stories',counts.mvp,'Release 1','gold'],['Done',counts.done,'Board status','green'],['In progress',counts.inProgress,'Board status','gray']];
  return <section className="stats" aria-label="Story snapshot summary">{cards.map(([title,count,caption,color])=><div className="stat" key={title}><div className="stat-top">{title}<span className={'dot '+color}/></div><strong>{count}</strong><small>{caption}</small></div>)}</section>;
}
export function StoryTable({items,onSelect}) {
  return <><div className="table-scroll"><table className="story-table"><thead><tr>{['Story','Theme','Priority','Status','Release'].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>
    {items.map(s=><tr key={s.id}><td><StoryTitle story={s} onSelect={onSelect}/></td><td><span className="theme">{s.theme}</span></td><td><Priority priority={s.priority}/></td><td><StatusPill status={s.status}/></td><td><span className="release">{releaseLabels[s.release]}</span></td></tr>)}
  </tbody></table></div><div className="mobile-cards">
    {items.map(s=><article className="story-card" key={s.id}><div className="card-top"><StoryTitle story={s} onSelect={onSelect}/><StatusPill status={s.status}/></div><div className="card-meta"><span className="theme">{s.theme}</span><Priority priority={s.priority}/><span className="release">{releaseLabels[s.release]}</span></div></article>)}
  </div></>;
}
