(()=>{
 const film=document.querySelector('.film'), people=[...film.querySelectorAll('.person')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const titles=['El grupo','Trabajo en parejas','Nuevos vínculos'];
 const layouts=[
 [[310,95],[502,102],[116,112],[110,313],[309,310],[505,302]],
 [[310,122],[505,122],[110,85],[110,324],[310,292],[505,292]],
 [[320,87],[516,125],[130,99],[105,290],[285,320],[500,302]]
 ];
 const bars=[...film.querySelectorAll('.timeline i')];
 const letters="ABCDEF",examples=[["BAACDE"],["BADCFE"],["CEAFBD"]];
 let index=0,elapsed=0,last=0,playing=!reduce.matches,visible=false,frame=0;
 const duration=5600;
 function render(){
  const t=elapsed/duration;
  const u=reduce.matches?1:Math.min(1,t*5),ease=u*u*(3-2*u);
  const pts=layouts[index].map(([x,y],i)=>{
   const [a,b]=layouts[(index+2)%3][i];
   const xx=a+(x-a)*ease, yy=b+(y-b)*ease+(reduce.matches?0:6*Math.sin(t*2*Math.PI+i));
   people[i].setAttribute('transform','translate('+xx+' '+yy+')');
   
   return [xx,yy];
  });
  const votes=examples[index][0];
  let paths='';
  for(let i=0;i<6;i++){
   const j=letters.indexOf(votes[i]);if(j<0)continue;
   const two=votes[j]===letters[i];if(two&&j<i)continue;
   const [x,y]=pts[i],[a,b]=pts[j],L=Math.hypot(a-x,b-y)-124;
   const angle=Math.atan2(b-y,a-x)*180/Math.PI;
   const p=reduce.matches?1:Math.max(0,Math.min(1,(t-.055*i)*5));
   if(!p)continue;
   const color=two?'#ffb18e':'white';
   paths+='<g transform="translate('+x+' '+y+') rotate('+angle+') translate(62 0)" fill="'+color+'">'+
    '<path d="M0 0H'+L*p+'" stroke="'+color+'" stroke-width="5"/>'+
    '<circle cx="'+L*p+'" r="7"/></g>';
  }
  $('traces').innerHTML=paths;
  bars.forEach((b,i)=>b.style.setProperty('--played',i<index?1:i>index?0:t));
  $('scene').textContent=titles[index];
 }
 function tick(now){
  if(last&&now-last<33){frame=requestAnimationFrame(tick);return}
  elapsed+=last?Math.min(100,now-last):0;last=now;
  if(elapsed>=duration){elapsed=0;index=(index+1)%3}
  render();frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);last=0;
  $('play').setAttribute('aria-label',playing?'Pausar animación':'Reproducir animación');
  $('play').innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(playing?'M4 3h4v14H4ZM12 3h4v14h-4Z':'M5 2L18 10L5 18Z')+'"/></svg>';
  if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
 }
 function go(step){index=(index+step+3)%3;elapsed=duration*.54;playing=false;render();sync()}
 $('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);
 $('play').onclick=()=>{playing=!playing;sync()};
 reduce.onchange=()=>go(0);
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(film);
 elapsed=duration*.54;render();sync();
})();
