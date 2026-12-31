import React,{useEffect} from 'react';
import {Button} from './button.jsx';
import {errors} from './error-copy.js';

export function ErrorPage({code=404,home='login',retry,onHome}){
 const info=errors[code]||errors[500];
 // Error artwork is a separate chunk. Its failure must never block recovery.
 useEffect(()=>{import('./ErrorBee.js').catch(()=>{})},[]);
 return <section className="not-found" aria-labelledby="nf-title">
  <div className="error-bee-area"><hive-error-bee><span aria-hidden="true" className="error-code-fallback">{code==='offline'?'!':code}</span></hive-error-bee></div>
  <p className="eyebrow">{info.label}</p><h1 id="nf-title">{info.title}</h1><p className="muted">{info.description}</p>
  <div className="error-actions">{retry?<Button onClick={retry} className="primary-link">Try again</Button>:null}
  <Button asChild variant={retry?'outline':'default'} className="primary-link"><a href={'#'+home} onClick={onHome}>Return to {home==='login'?'sign in':'dashboard'} →</a></Button></div>
 </section>
}
export class ErrorBoundary extends React.Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){document.title='Something went wrong | HiveVerse'}
 render(){if(this.state.failed)return <main className="standalone-error"><ErrorPage code={500} retry={()=>location.reload()} onHome={()=>{location.hash='login';location.reload()}}/></main>;return this.props.children}
}
