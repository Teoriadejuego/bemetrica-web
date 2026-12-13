(()=>{
 const svg=document.querySelector('.network'),button=document.querySelector('#motion');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const parts=[...svg.children],coords=text=>text.match(/-?[\d.]+/g).map(Number);
 const nodes=parts.filter(el=>el.matches('circle,g')).map((el,i)=>{
  const portrait=el.matches('g');
  const [x,y,size]=portrait?coords(el.getAttribute('transform')):['cx','cy','r'].map(k=>+el.getAttribute(k));
  return {el,x,y,size,portrait,eyes:[...el.querySelectorAll('circle[r="1.55"]')],phase:i*2.39};
 });
 const at=(x,y)=>nodes.find(n=>n.x===x&&n.y===y);
 const stars=[],edges=[];
 for(const el of parts.filter(e=>e.matches('path'))){
  const [x,y,u,v]=coords(el.getAttribute('d'));
  if(!el.getAttribute('d').includes('L')){stars.push(el);continue}
  edges.push({el,a:at(x,y),b:at(u,v)});
 }
 // Extra connections appear gradually as other links fade.
 for(const [a,b] of [[0,6],[1,12],[2,12],[4,14],[3,15],[7,13],[5,12]]){
  const el=edges[0].el.cloneNode();svg.insertBefore(el,svg.firstChild);
  el.setAttribute('stroke','#7e82ff');edges.push({el,a:nodes[a],b:nodes[b],extra:true});
 }
 let time=0,frame=0,last=0,visible=false,playing=!reduced.matches;
 function draw(t){
  nodes.forEach((n,i)=>{
   const p=n.phase,amp=n.portrait?(i===6?8:13):17;
   const x=n.x+amp*(.76*Math.sin(t*.85+p)+.24*Math.sin(t*1.47+p));
   const y=n.y+amp*Math.sin(t*(.85+.06*(i%6))+1.6*p);
   n.pos=x.toFixed(2)+' '+y.toFixed(2);
   if(n.portrait){
    const scale=n.size*(1+.025*Math.sin(t*1.34+p));
    n.el.setAttribute('transform','translate('+n.pos+') rotate('+2.4*Math.sin(t*.93+p)+') scale('+scale+')');
    const blink=Math.min(1,Math.abs((t+p)%(4.1+i*.36)-2)*9);
    n.eyes.forEach(e=>e.setAttribute('transform','scale(1 '+blink+')'));
   }else{
    n.el.setAttribute('transform','translate('+(x-n.x)+' '+(y-n.y)+')');
    n.el.setAttribute('r',n.size*(1+.19*Math.sin(t*2.1+p)));
   }
  });
  edges.forEach(({el,a,b,extra},i)=>{
   el.setAttribute('d','M'+a.pos+'L'+b.pos);
   const wave=(1+Math.sin(.94*t+2.4*i))/2;
   el.setAttribute('opacity',extra ? .86*wave**3:i%4===0?wave**2:.55+.45*wave);
  });
  stars.forEach((el,i)=>el.setAttribute('opacity',.58+.42*Math.cos(t*2.4+i*2)));
 }
 function tick(now){
  if(!last||now-last>=32){
   time+=last?Math.min(80,now-last)/1000:0;
   last=now;draw(time);
  }
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);last=0;
  button.hidden=false;
  const label=playing?'Pausar animación':'Reproducir animación';
  button.title=label;button.setAttribute('aria-label',label);
  button.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(playing?'M4 3h4v14H4ZM12 3h4v14h-4Z':'M5 2L18 10L5 18Z')+'"/></svg>';
  if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
 }
 button.onclick=()=>{playing=!playing;sync()};
 reduced.onchange=()=>{playing=!reduced.matches;sync()};
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(svg);
 if(playing)draw(0);else edges.filter(e=>e.extra).forEach(e=>e.el.setAttribute('opacity',0));
 sync();
})();
