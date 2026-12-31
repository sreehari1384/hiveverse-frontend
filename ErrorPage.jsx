import React,{useEffect} from 'react';
import {Button} from './button.jsx';
import {errors} from './error-copy.js';

export function ErrorPage({code=404,home='login',retry,onHome}){
 const info=errors[code]||errors[500];
 // Error artwork is a separate chunk. Its failure must never block recovery.
 useEffect(()=>{import('./ErrorBee.js').catch(()=>{})},[]);
 return <section className="not-found" aria-labelledby="nf-title">
  <div style={{width:'min(340px,100%)',minHeight:180}}><hive-error-bee><svg role="img" aria-label="Purple bee" viewBox="0 0 120 90" width="140" height="140"><ellipse cx="31" cy="38" rx="15" ry="25" fill="#dfd2fb" transform="rotate(-35 31 38)"/><ellipse cx="89" cy="38" rx="15" ry="25" fill="#dfd2fb" transform="rotate(35 89 38)"/><ellipse cx="60" cy="58" rx="24" ry="26" fill="#a782e8"/><path d="M38 56h44M43 69h34" stroke="#6443a5" strokeWidth="8"/><circle cx="60" cy="30" r="24" fill="#a782e8"/><path d="M50 10l-5 -8M70 10l5 -8" stroke="#6443a5" strokeWidth="4" strokeLinecap="round"/><circle cx="51" cy="29" r="4" fill="#30204e"/><circle cx="69" cy="29" r="4" fill="#30204e"/><path d="M55 38q5 5 10 0" fill="none" stroke="#30204e" strokeWidth="2" strokeLinecap="round"/></svg></hive-error-bee></div>
  <p className="eyebrow">{info.label}</p><h1 id="nf-title">{info.title}</h1><p className="muted">{info.description}</p>
  {retry?<Button onClick={retry} className="primary-link">Try again</Button>:null}
  <Button asChild variant={retry?'outline':'default'} className="primary-link"><a href={'#'+home} onClick={onHome}>Return to {home==='login'?'sign in':'dashboard'} →</a></Button>
 </section>
}
export class ErrorBoundary extends React.Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){document.title='Something went wrong | HiveVerse'}
 render(){if(this.state.failed)return <main className="standalone-error"><ErrorPage code={500} retry={()=>location.reload()} onHome={()=>{location.hash='login';location.reload()}}/></main>;return this.props.children}
}
