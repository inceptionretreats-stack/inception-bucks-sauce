import { useEffect, useRef, useState } from 'react';

const A = '/assets/';
const ORDER = [3, 0, 1, 2];

export function FruitCharacter({ kind, className = '' }) {
  return <div className={`fruit-character ${className}`} data-kind={kind} aria-hidden="true">
    <img src={`${A}${kind === 'garlic' ? 'garlic' : `hero-${kind}-face`}.webp`} alt="" />
    <svg className="character-face" viewBox="0 0 200 200"><g className="character-eyes"><ellipse cx="78" cy="101" rx="20" ry="28" fill="white" stroke="#160c03" strokeWidth="4" /><ellipse cx="122" cy="101" rx="20" ry="28" fill="white" stroke="#160c03" strokeWidth="4" /><g className="character-pupils" fill="#160c03"><ellipse cx="84" cy="105" rx="8" ry="14" /><ellipse cx="116" cy="105" rx="8" ry="14" /></g></g><path d="M59 65q15-17 34-4M107 61q20-16 36 6" stroke="#160c03" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M79 140q20 29 43 0q-22 12-43 0" fill="white" stroke="#160c03" strokeWidth="4" strokeLinejoin="round" /></svg>
  </div>;
}

export function IntroLoader() {
  return <div className="loader-overlay" aria-hidden="true"><div className="loader-rings"><i /><i /><i /></div><div className="loader-brand"><img src={`${A}logo.svg`} alt="" /><div className="loader-orbit">{['habanero','cherry','peach','pineapple'].map((kind,index)=><img key={kind} className={`loader-fruit loader-fruit-${index}`} src={`${A}hero-${kind}-face.webp`} alt="" />)}</div></div></div>;
}

export default function Hero({ products, ready }) {
  const [slide,setSlide] = useState(0);
  const [previous,setPrevious] = useState(null);
  const [direction,setDirection] = useState(1);
  const down = useRef(null);
  const stage = useRef(null);
  const active=products[ORDER[slide]];
  useEffect(()=>{if(previous===null)return;const timer=setTimeout(()=>setPrevious(null),850);return()=>clearTimeout(timer);},[previous,slide]);
  function change(step){setDirection(step);setPrevious(active);setSlide(current=>(current+step+ORDER.length)%ORDER.length);}
  function pointer(event){if(event.pointerType!=='mouse')return;const r=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty('--pointer-x',((event.clientX-r.left)/r.width-.5).toFixed(3));event.currentTarget.style.setProperty('--pointer-y',((event.clientY-r.top)/r.height-.5).toFixed(3));}
  function bottle(product,outgoing=false){return <div key={`${product.id}-${outgoing?'out':'in'}`} className={`hero-slide ${outgoing?'is-outgoing':'is-incoming'}`} style={{'--slide-color':product.color,'--direction':direction}} aria-hidden={outgoing||undefined}>
    <div className="hero-circle" />
    <div className="hero-bottle-tilt"><img className="showcase-bottle" src={`${A}${product.id}.webp`} alt={outgoing?'':`${product.name} sauce bottle`} width="300" height="780" /></div>
    <FruitCharacter kind={product.id} className="showcase-character" />
    <img className="showcase-fruit" src={`${A}${product.id==='peach'?'peach-2.webp':product.fruit}`} alt="" />
  </div>;}
  return <section className="hero-showcase motion-scene" id="top" data-ready={ready} aria-labelledby="hero-title">
    <h1 id="hero-title" className="hero-headline"><span><i><b className="outline">The BBQ sauce</b> that</i></span><span><i>Makes other sauces</i></span><span><i>Insecure</i></span></h1>
    <div className="showcase-stage" ref={stage} role="region" tabIndex="0" aria-label="Sauce carousel. Use the previous and next buttons, arrow keys, or swipe." aria-roledescription="carousel" onKeyDown={event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();change(event.key==='ArrowRight'?1:-1);}}} onPointerMove={pointer} onPointerLeave={()=>{stage.current?.style.setProperty('--pointer-x','0');stage.current?.style.setProperty('--pointer-y','0');}} onPointerDown={event=>{down.current=event.clientX;}} onPointerUp={event=>{if(down.current!==null&&Math.abs(event.clientX-down.current)>55)change(event.clientX<down.current?1:-1);down.current=null;}}>
      <div className="hero-meta"><span>Product no.0{slide+1}</span><strong aria-live="polite">{active.name}</strong></div>
      {previous&&bottle(previous,true)}{bottle(active)}
      <button className="hero-arrow hero-prev" aria-label="Previous sauce" onClick={()=>change(-1)}>←</button><button className="hero-arrow hero-next" aria-label="Next sauce" onClick={()=>change(1)}>→</button>
      <a className="solid-button hero-shop" href="#shop">Shop now</a>
      <div className="hero-dots" aria-label="Choose a sauce">{ORDER.map((productIndex,index)=><button key={productIndex} aria-label={`Show ${products[productIndex].name}`} aria-current={slide===index?'true':undefined} onClick={()=>{if(index!==slide){setDirection(index>slide?1:-1);setPrevious(active);setSlide(index);}}} />)}</div>
    </div>
  </section>;
}

export function RollText({children}){return <span className="roll-text"><span>{children}</span><span aria-hidden="true">{children}</span></span>;}

export const NATURAL_TEXT = 'Our BBQ sauces use real, natural stuff like it’s the 1800s. Slap it on anything you grill and act surprised when people think you can cook.';

export function NaturalIntro(){return <section className="natural-intro motion-scene" id="natural" aria-label="Real, natural ingredients"><p aria-label={NATURAL_TEXT}>{NATURAL_TEXT.split(' ').map((word,index)=><span className="natural-word" key={index} aria-hidden="true">{word}{word==='1800s.'&&<i className="word-splat">✹</i>}{' '}</span>)}</p><img className="natural-peach" src={`${A}peach-2.webp`} alt="" /></section>;}
