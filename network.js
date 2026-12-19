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
  const label=english?(playing?'Pause animation':'Play animation'):playing?'Pausar animación':'Reproducir animación';
  button.title=label;button.setAttribute('aria-label',label);
  button.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(playing?'M4 3h4v14H4ZM12 3h4v14h-4Z':'M5 2L18 10L5 18Z')+'"/></svg>';
  if(!modal.open&&playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
 }
 const english=document.documentElement.lang==='en-GB';
 const cases=Array.from(document.querySelectorAll('.study'),el=>{
  const [sector,q,method,metric,values,decision]=el.children;
  const [a,b]=values.textContent.split(' · ');
  function pair(s){const parts=s.match(/^(.*) \((\d+) %\)$/);return [parts[1],Number(parts[2])]}
  return [sector.textContent,q.textContent,method.textContent,metric.textContent.split(' · ')[1],...pair(a),...pair(b),decision.textContent];
 });
 const modal=document.querySelector('#case'),by=id=>document.getElementById(id);
 const portraits=nodes.filter(n=>n.portrait);
 let current=0,origin;
 function showCase(index){
  current=(index+cases.length)%cases.length;
  const [sector,question,method,metric,a,x,b,y,decision]=cases[current];
  for(const [id,value] of Object.entries({sector,question,method,metric,decision,position:(current+1)+(english?' of ':' de ')+cases.length}))by(id).textContent=value;
  const avatar=portraits[current].el.cloneNode(true);
  avatar.querySelector('.badge').remove();avatar.querySelector('circle[fill=transparent]').remove();
  avatar.querySelectorAll('circle[r="1.55"]').forEach(el=>el.removeAttribute('transform'));
  avatar.querySelector('clipPath').id='caseClip';
  avatar.querySelector('[clip-path]').setAttribute('clip-path','url(#caseClip)');
  by('avatar').replaceChildren(...avatar.children);
  modal.querySelectorAll('.row').forEach((row,i)=>{
   const value=i?y:x;
   row.querySelector('span').textContent=i?b:a;
   row.querySelector('strong').textContent=value+(english?'%':' %');
   row.style.setProperty('--value',value+'%');
  });
  modal.scrollTop=0;
  portraits[current].el.classList.add('seen');
  jumps.forEach((j,i)=>j.setAttribute('aria-pressed',String(i===current)));
  by('tip').hidden=true;
 }
 svg.setAttribute('role','group');
 svg.setAttribute('aria-label',english?'Seven examples of how BEMetrica could help':'Siete ejemplos de aplicación de BEMetrica');
 by('explore').hidden=false;
 portraits.forEach(({el},i)=>{
  el.setAttribute('role','button');el.setAttribute('tabindex','0');
  el.setAttribute('aria-haspopup','dialog');
  el.setAttribute('aria-label',(english?'Explore a case study in ':'Abrir ejemplo de ')+cases[i][0]+'. '+cases[i][1]);
  const target=document.createElementNS(svg.namespaceURI,'circle');
  target.setAttribute('fill','transparent');
  function sizeHit(){target.setAttribute('r',Math.max(50,Math.min(71,23*640/(svg.clientWidth*portraits[i].size))))}
  sizeHit();
  window.addEventListener('resize',sizeHit);
  el.prepend(target);
  const badge=document.createElementNS(svg.namespaceURI,'g');
  badge.setAttribute('class','badge');
  badge.setAttribute('transform','translate(36 -33)');
  badge.innerHTML='<circle r="12" fill="#373be3" stroke="white" stroke-width="2.6"/><path d="M-5 0H5M0 -5V5" stroke="white" stroke-width="2.5" stroke-linecap="round"/>';
  el.append(badge);
  const tip=by('tip');
  function label(){
   if(modal.open)return;
   const box=el.getBoundingClientRect(),area=svg.parentNode.getBoundingClientRect();
   tip.textContent=cases[i][0];tip.hidden=false;
   const half=tip.offsetWidth/2;
   tip.style.left=Math.max(half,Math.min(area.width-half,box.left+box.width/2-area.left))+'px';
   tip.style.top=(box.top-area.top-tip.offsetHeight-3)+'px';
  }
  for(const name of ['focus','pointerenter'])el.addEventListener(name,label);
  for(const name of ['blur','pointerleave'])el.addEventListener(name,()=>tip.hidden=true);
  function open(){
   origin=el;showCase(i);modal.showModal();sync();
  }
  el.addEventListener('click',open);
  el.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)open()}
  });
 });
 const jumpRow=document.createElement('div');
 jumpRow.className='caseJump';
 const jumps=cases.map(([sector],i)=>{
  const j=document.createElement('button');j.type='button';
  j.setAttribute('aria-label',sector);j.title=sector;
  j.onclick=()=>showCase(i);jumpRow.append(j);return j;
 });
 by('position').closest('.caseFoot').after(jumpRow);
 let contactRequested=false;
 by('ask').onclick=()=>{contactRequested=true;modal.close()};
 by('back').onclick=()=>showCase(current-1);
 by('next').onclick=()=>showCase(current+1);
 by('dismiss').onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 modal.onclose=()=>{if(!contactRequested)origin.focus({preventScroll:true});
  if(contactRequested){by('email').focus({preventScroll:true});contactRequested=false}
  sync()};

 button.onclick=()=>{playing=!playing;sync()};
 reduced.onchange=()=>{playing=!reduced.matches;sync()};
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(svg);
 if(playing)draw(0);else edges.filter(e=>e.extra).forEach(e=>e.el.setAttribute('opacity',0));
 sync();
})();
