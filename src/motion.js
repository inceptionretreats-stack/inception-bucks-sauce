import { useEffect } from 'react';

const clamp=value=>Math.max(0,Math.min(1,value));

// Scroll owns progress, CSS owns poses. Frames are requested only for input/resize,
// rather than running an offscreen animation loop.
export default function useScrollChoreography(onQuality){
  useEffect(()=>{
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const desktop=matchMedia('(min-width: 761px) and (min-height: 620px)');
    const showcase=document.querySelector('.hero-showcase');
    const natural=document.querySelector('.natural-intro');
    const words=[...document.querySelectorAll('.natural-word')];
    const ingredients=document.querySelector('.ingredients');
    const fruits=[...document.querySelectorAll('.ingredient-fruit')];
    const cards=[...document.querySelectorAll('.product-card')];
    const pack=document.querySelector('.pack-section');
    const story=document.querySelector('.story-motion');
    const values=[...document.querySelectorAll('.story-value')];
    const storyHeading=document.querySelector('.story-intro h2');
    const cursor=document.querySelector('.recipe-cursor');
    let frame=0,dirty=true,lastQuality=-1,mouse={x:-100,y:-100};
    function update(){
      frame=0;const vh=innerHeight;
      document.documentElement.dataset.scrolled=scrollY>180?'true':'false';
      if(cursor)cursor.style.transform=`translate3d(${mouse.x}px,${mouse.y}px,0)`;
      if(!dirty)return;dirty=false;
      if(reduce.matches)return;
      const heroRect=showcase?.getBoundingClientRect();
      if(heroRect&&heroRect.bottom>0)showcase.style.setProperty('--hero-scroll',clamp(-heroRect.top/heroRect.height).toFixed(4));
      const n=natural?.getBoundingClientRect();
      if(n&&n.top<vh&&n.bottom>0){const p=clamp((vh*.86-n.top)/(vh*.82));words.forEach((word,i)=>{const local=clamp((p-i/words.length*.65)/.32);word.style.opacity=(.12+local*.88).toFixed(3);word.style.transform=`translate3d(0,${(1-local)*62}px,0) rotateX(${(1-local)*-82}deg) rotate(${(1-local)*(i%2?12:-12)}deg)`;});natural.style.setProperty('--natural-p',p.toFixed(4));}
      const r=ingredients?.getBoundingClientRect();
      if(r&&r.top<vh&&r.bottom>0){const p=desktop.matches?clamp(-r.top/(r.height-vh)):clamp((vh-r.top)/(r.height+vh));ingredients.style.setProperty('--ingredient-progress',p.toFixed(4));if(desktop.matches&&r.top<=vh*.12&&r.bottom>vh*.8){const index=Math.min(3,Math.floor(p*4));if(index!==lastQuality){lastQuality=index;onQuality(index);}}fruits.forEach((fruit,i)=>{const angle=(p-.5)*(i%2?1:-1);fruit.style.transform=`translate3d(${Math.sin(angle*2.5+i)*45}px,${(p-.5)*(i%2?155:-180)}px,0) rotate(${angle*55}deg)`;});}
      cards.forEach((card,i)=>{const r=card.getBoundingClientRect();if(r.top<vh&&r.bottom>0)card.style.setProperty('--reveal',clamp((vh*.96-r.top-i*24)/(vh*.46)).toFixed(4));});
      const p=pack?.getBoundingClientRect();if(p&&p.top<vh&&p.bottom>0)pack.style.setProperty('--pack-reveal',clamp((vh-p.top)/(vh*.7)).toFixed(4));
      const heading=storyHeading?.getBoundingClientRect();if(heading&&heading.top<vh&&heading.bottom>0)storyHeading.style.setProperty('--heading-p',clamp((vh-heading.top)/(vh*.65)).toFixed(4));
      const s=story?.getBoundingClientRect();if(s&&s.top<vh&&s.bottom>0&&desktop.matches){const p=clamp(-s.top/(s.height-vh))*2;story.style.setProperty('--story-progress',p.toFixed(4));values.forEach((value,i)=>{const delta=i-p;value.style.transform=`translate3d(calc(-50% + ${delta*76}vw),${Math.abs(delta)*12}vh,0) rotate(${delta*15}deg)`;});}
    }
    function schedule(){dirty=true;if(!frame)frame=requestAnimationFrame(update);}
    function pointer(event){mouse={x:event.clientX,y:event.clientY};if(!frame)frame=requestAnimationFrame(update);}
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{entry.target.dataset.inView=String(entry.isIntersecting);}),{rootMargin:'80px'});
    document.querySelectorAll('.motion-scene').forEach(element=>observer.observe(element));
    const videos=[...document.querySelectorAll('.recipe-tile video')];
    const videoObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{const video=entry.target;if(entry.isIntersecting&&!reduce.matches&&document.visibilityState==='visible'){if(!video.src)video.src=video.dataset.src;video.play().catch(()=>{});}else video.pause();}),{threshold:.15});
    videos.forEach(video=>videoObserver.observe(video));
    function visibility(){if(document.hidden)videos.forEach(video=>video.pause());else videos.forEach(video=>{const r=video.getBoundingClientRect();if(!reduce.matches&&r.bottom>0&&r.top<innerHeight)video.play().catch(()=>{});});}
    function preference(){videos.forEach(video=>{if(reduce.matches){video.pause();return;}const r=video.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){if(!video.src)video.src=video.dataset.src;video.play().catch(()=>{});}});schedule();}
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pointermove',pointer,{passive:true});reduce.addEventListener('change',preference);document.addEventListener('visibilitychange',visibility);schedule();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();videoObserver.disconnect();videos.forEach(video=>video.pause());window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('pointermove',pointer);reduce.removeEventListener('change',preference);document.removeEventListener('visibilitychange',visibility);};
  },[onQuality]);
}
