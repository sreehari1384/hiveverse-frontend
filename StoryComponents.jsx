import React, { useEffect, useRef } from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import {Button} from './button.jsx';
import hiveVerseLogo from './hiveverse-logo.webp?inline';
import {storyRoutes} from './data.js';
import { stories, releaseLabels, countStories } from './stories.js';

const issueUrl = id => 'https://github.com/Amrita-Uni/Amrita_Agile/issues/' + id;

export function Brand({ subtitle, href="login" }) {
  return <div className="brand hiveverse-brand">
    <a className="logo-link" href={'#'+href} aria-label="HiveVerse home"><img className="hiveverse-logo" src={hiveVerseLogo} width="1300" height="520" alt="HiveVerse — One Hive. A Universe of Opportunities." /></a>
    {subtitle && <div className="brand-sub">{subtitle}</div>}
  </div>;
}

function Dialog({ children, onClose, titleId }) {
  const ref = useRef(null);
  const reduced=useReducedMotion();
  useEffect(() => {
    const dialog=ref.current;
    if (!dialog.open) dialog.showModal();
    return () => { if(dialog.open) dialog.close(); };
  }, []);
  return <motion.dialog initial={reduced?false:{opacity:0,scale:.97,y:8}} animate={{opacity:1,scale:1,y:0}} transition={{duration:.22,ease:"easeOut"}} ref={ref} className="detail-dialog" aria-labelledby={titleId}
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===e.currentTarget) {const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) onClose();}}}>
    {children}
  </motion.dialog>;
}

function StatusPill({status}) { return <span className={'pill '+(status==='Done'?'green':status==='In Progress'?'gold':'gray')}>{status}</span>; }
function Priority({priority}) { return <span className={'priority '+priority.toLowerCase()}><i aria-hidden="true"/>{priority}</span>; }
function StoryTitle({story,onSelect}) {return <Button variant="plain" className="story-title" type="button" onClick={()=>onSelect(story)}><span>{story.title}</span><small>#{story.id}</small></Button>;}
export function StoryDetails({story,onClose}) {
  return <Dialog onClose={onClose} titleId="story-detail-title">
    <header className="detail-head"><div><p className="eyebrow">HIVEVERSE · ISSUE #{story.id}</p><h2 id="story-detail-title">{story.title}</h2></div><Button variant="plain" type="button" className="close" onClick={onClose} aria-label="Close">×</Button></header>
    <div className="detail-body">
      <div className="detail-meta">{[['Theme',story.theme],['Priority',story.priority],['Status',story.status],['Release',releaseLabels[story.release]]].map(([key,value])=><div key={key}><small>{key}</small><b>{value}</b></div>)}</div>
      <div><h3>UI design implication</h3><p>{story.summary}</p></div>
      <div className="notice">The design note is a proposed UI interpretation of the existing story title, not the original issue text. The original issue may require Amrita-Uni access.</div>
      <div className="detail-actions"><Button asChild variant="outline" className="external"><a href={'#'+storyRoutes[story.id]} onClick={onClose}>Open feature →</a></Button><Button variant="outline" className="secondary" onClick={onClose}>Close</Button><Button asChild variant="outline" className="external"><a href={issueUrl(story.id)} target="_blank" rel="noopener noreferrer">GitHub issue ↗</a></Button></div>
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
