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
 const cases=english?[
  ['Healthcare','What gets lost at shift handover?',
   'In a hospital simulation, BEMetrica would randomly assign one of two handover formats. The incoming team would need to identify three outstanding tasks in each mock report.',
   'Handovers where all three tasks were identified','Free-text report',62,'Report with a checklist',84,
   'Test the checklist across more shifts and measure how long each handover takes.'],
  ['Banking','Do customers know when a fee applies?',
   'We would show two versions of a sample agreement to comparable groups. Each person would identify when they would have to pay a fee and explain their reasoning.',
   'People who identified every situation correctly','Original clause',46,'Clause with examples',73,
   'Rewrite the parts that cause the most confusion and test the new wording with readers of different ages.'],
  ['Manufacturing','Do ideas from the shop floor reach the engineering team?',
   'We would track suggestions from the shop floor to the engineering team, compare two review processes and identify where delays build up.',
   'Suggestions answered within seven days','Shared inbox',38,'Named contact in each department',67,
   'Trial a named contact in each department and check whether the quality of replies improves too.'],
  ['Customer service','Why do customers have to explain the problem twice?',
   'We would simulate customer enquiries that move from an online chat to a phone call. We would compare calls where the second adviser receives the full chat history with those where they receive a summary of outstanding issues.',
   'Enquiries where customers had to repeat the issue','Full chat history',57,'Summary of the enquiry',24,
   'Try summaries for longer enquiries and check whether any important details go missing.'],
  ['Education · Classroom','Who misses out on a chance to speak in group work?',
   'In a science lesson, we would compare groups that organise themselves with groups where pupils take turns coordinating, running the experiment and presenting the results.',
   'Groups where everyone contributes an idea','Pupils choose their roles',49,'Rotating roles',76,
   'Try rotating roles in another subject and ask pupils whether they feel their ideas influence the final decision.'],
  ['Children · Public spaces','Who is the park designed for?',
   'At a council workshop, we would vary the order in which children see two models of the same square. Each child would point out where they could play with someone who prefers a different activity.',
   'Children who found something to do together','One central court',41,'Several play areas',69,
   'Set up temporary play areas and observe how children of different ages use them.'],
  ['Business management','What happens when the person connecting two teams is away?',
   'BEMetrica would map requests between sales and operations. We would simulate the absence of the person linking the teams and test a second route for coordination.',
   'Requests resolved on the same day','One point of contact',34,'Two trained contacts',78,
   'Train a second person for the processes that rely most heavily on a single point of contact.']
 ]:[

  ['Sanidad','¿Qué se pierde en el cambio de turno?',
   'En una simulación hospitalaria, BEMetrica asignaría al azar dos formatos de relevo. El equipo entrante tendría que identificar tres tareas pendientes en cada parte ficticio.',
   'Relevos con las tres tareas identificadas','Parte de texto libre',62,'Parte con lista de tareas',84,
   'Probar la lista en más turnos y medir también cuánto tiempo requiere completar el relevo.'],
  ['Banca','¿Se entiende cuándo cambia una comisión?',
   'Mostraríamos dos versiones de un contrato ficticio a grupos comparables. Cada persona elegiría en qué situaciones tendría que pagar una comisión y explicaría su elección.',
   'Personas que identifican todos los supuestos','Cláusula original',46,'Cláusula con ejemplos',73,
   'Reescribir los supuestos que generan más confusión y probar el nuevo texto con lectores de distintas edades.'],
  ['Industria','¿Llegan las ideas del taller a ingeniería?',
   'Seguiríamos propuestas de mejora desde el taller hasta la oficina técnica. Compararíamos dos circuitos de revisión y localizaríamos en qué paso se acumulan las esperas.',
   'Propuestas con respuesta en siete días','Buzón compartido',38,'Responsable por sección',67,
   'Ensayar la asignación por sección y comprobar si también mejora la calidad de las respuestas.'],
  ['Atención al cliente','¿Por qué hay que contar el problema dos veces?',
   'Simularíamos consultas que pasan de un chat a una llamada. Compararíamos cómo continúa la conversación cuando el segundo agente recibe el historial completo o un resumen de lo pendiente.',
   'Consultas que obligan a repetir el motivo','Historial completo',57,'Resumen de la consulta',24,
   'Probar el resumen en las consultas más largas y revisar si se pierde algún detalle importante.'],
  ['Educación · Aula','¿Quién se queda sin voz en un trabajo en grupo?',
   'En una actividad de ciencias, compararíamos equipos que se organizan libremente con otros que rotan los papeles de coordinación, experimentación y presentación.',
   'Equipos donde todos aportan una idea','Reparto libre',49,'Papeles rotativos',76,
   'Probar la rotación en otra asignatura y preguntar al alumnado si siente que sus ideas influyen en la decisión final.'],
  ['Infancia · Espacio público','¿Para quién está pensado el parque?',
   'En un taller municipal, presentaríamos dos maquetas de la misma plaza en distinto orden. Cada participante señalaría dónde jugaría con alguien que prefiere una actividad diferente.',
   'Participantes que encuentran un plan compartido','Una pista central',41,'Varias zonas de juego',69,
   'Construir una versión temporal de las zonas de juego y observar cómo las usan niños de distintas edades.'],
  ['Dirección de empresas','¿Qué pasa cuando falta quien conecta a dos equipos?',
   'BEMetrica trazaría la red de consultas entre ventas y operaciones. Simularíamos la ausencia de la persona que conecta ambas áreas y probaríamos una segunda vía de coordinación.',
   'Solicitudes resueltas en el mismo día','Un único enlace',34,'Dos enlaces formados',78,
   'Priorizar la formación de una segunda persona en los procesos que más dependen de un único enlace.']
 ];
 const modal=document.querySelector('#case'),by=id=>document.getElementById(id);
 const portraits=nodes.filter(n=>n.portrait);
 let current=0,origin;
 function showCase(index){
  current=(index+cases.length)%cases.length;
  const [sector,question,method,metric,a,x,b,y,decision]=cases[current];
  for(const [id,value] of Object.entries({sector,question,method,metric,decision,position:(current+1)+(english?' of ':' de ')+cases.length}))by(id).textContent=value;
  const avatar=portraits[current].el.cloneNode(true);
  avatar.querySelector('.badge').remove();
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
 }
 svg.setAttribute('role','group');
 svg.setAttribute('aria-label',english?'Seven examples of how BEMetrica could help':'Siete ejemplos de aplicación de BEMetrica');
 by('explore').hidden=false;
 portraits.forEach(({el},i)=>{
  el.setAttribute('role','button');el.setAttribute('tabindex','0');
  el.setAttribute('aria-haspopup','dialog');
  el.setAttribute('aria-label',(english?'Explore a case study in ':'Explorar ejemplo de ')+cases[i][0]);
  const badge=document.createElementNS(svg.namespaceURI,'g');
  badge.setAttribute('class','badge');
  badge.setAttribute('transform','translate(36 -33)');
  badge.innerHTML='<circle r="12" fill="#373be3" stroke="white" stroke-width="2.6"/><path d="M-5 0H5M0 -5V5" stroke="white" stroke-width="2.5" stroke-linecap="round"/>';
  el.append(badge);
  function open(){
   origin=el;showCase(i);modal.showModal();sync();
  }
  el.addEventListener('click',open);
  el.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)open()}
  });
 });
 by('back').onclick=()=>showCase(current-1);
 by('next').onclick=()=>showCase(current+1);
 by('dismiss').onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 modal.onclose=()=>{origin.focus({preventScroll:true});sync()};

 button.onclick=()=>{playing=!playing;sync()};
 reduced.onchange=()=>{playing=!reduced.matches;sync()};
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(svg);
 if(playing)draw(0);else edges.filter(e=>e.extra).forEach(e=>e.el.setAttribute('opacity',0));
 sync();
})();
