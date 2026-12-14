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
  ['Healthcare','Does the next shift know what still needs doing?',
   'We would compare two handover formats in a hospital simulation. Can the incoming team identify all three outstanding tasks more easily with a checklist or a written note?',
   'Handovers where all three tasks were identified','Free-text report',62,'Report with a checklist',84,
   'Try the checklist on more shifts and see how much time each handover takes.'],
  ['Banking','Do customers know when a fee applies?',
   'We would give two groups the same terms, one with examples and one without. Each reader would identify when they would pay a fee.',
   'People who identified every situation correctly','Original clause',46,'Clause with examples',73,
   'Rewrite the parts that cause confusion and try them with readers of different ages.'],
  ['Manufacturing','Which ideas from the shop floor go unanswered?',
   'We would track how quickly suggestions get a reply through a shared inbox and compare that with a named contact in each department.',
   'Suggestions answered within seven days','Shared inbox',38,'Named contact in each department',67,
   'Try a named contact and check whether staff find the replies more useful.'],
  ['Customer service','Why do customers have to explain the problem twice?',
   'When a chat turns into a call, does the adviser need the full conversation or just a summary? We would compare how often customers have to repeat themselves.',
   'Enquiries where customers had to repeat the issue','Full chat history',57,'Summary of the enquiry',24,
   'Try summaries on longer calls and check whether advisers have enough information to resolve the issue.'],
  ['Education · Classroom','Does everyone get a say in group work?',
   'In a science lesson, some groups would choose their own roles. Others would take turns leading the experiment and presenting the findings. We would count how many groups hear an idea from every pupil.',
   'Groups where everyone contributes an idea','Pupils choose their roles',49,'Rotating roles',76,
   'Try rotating roles in another subject and ask pupils whether their ideas influenced the group’s decision.'],
  ['Children · Public spaces','Which playground layout helps children with different interests play together?',
   'We would show children two models of the same square and ask where they could play with someone who enjoys a different activity.',
   'Children who found something to do together','One central court',41,'Several play areas',69,
   'Set up temporary play areas and observe how children of different ages use them.'],
  ['Business management','Can two teams keep working together when their main contact is away?',
   'We would map how sales and operations handle requests. Then we would simulate a day without their usual contact and see what changes if a colleague can step in.',
   'Requests resolved on the same day','One point of contact',34,'Two trained contacts',78,
   'Train a second person and check how many requests the teams can handle during absences.']
 ]:[

  ['Sanidad','¿Sabe el siguiente turno qué tareas quedan pendientes?',
   'Compararíamos dos formas de hacer el relevo en un hospital. ¿Con cuál identifica mejor el equipo las tres tareas pendientes, con un texto libre o con una lista?',
   'Relevos con las tres tareas identificadas','Parte de texto libre',62,'Parte con lista de tareas',84,
   'Probar la lista en más turnos y medir también cuánto tiempo lleva hacer el relevo.'],
  ['Banca','¿Saben los clientes cuándo tienen que pagar una comisión?',
   'Dos grupos leerían las mismas condiciones, uno con ejemplos y otro sin ellos. Les pediríamos que identificaran en qué situaciones pagarían una comisión.',
   'Personas que identifican todos los supuestos','Cláusula original',46,'Cláusula con ejemplos',73,
   'Reescribir los puntos que generan dudas y probarlos con lectores de distintas edades.'],
  ['Industria','¿Qué ideas del taller se quedan sin respuesta?',
   'Compararíamos cuánto tarda cada propuesta en recibir respuesta cuando se envía a un buzón común y cuando la recibe un responsable de sección.',
   'Propuestas con respuesta en siete días','Buzón compartido',38,'Responsable por sección',67,
   'Probar un responsable por sección y comprobar si las respuestas también resultan más útiles para el taller.'],
  ['Atención al cliente','¿Por qué tiene que repetir el cliente su problema?',
   'Cuando una consulta pasa del chat al teléfono, ¿ayuda más leer el historial o un resumen? Mediríamos cuántas veces tiene que volver a explicarse el cliente en cada caso.',
   'Consultas que obligan a repetir el motivo','Historial completo',57,'Resumen de la consulta',24,
   'Probar el resumen en las consultas más largas y comprobar si el segundo agente tiene la información necesaria para resolverlas.'],
  ['Educación · Aula','¿Participa todo el alumnado en el trabajo en grupo?',
   'En una clase de ciencias, unos equipos elegirían sus tareas y otros se turnarían para dirigir el experimento y presentar los resultados. Contaríamos en cuántos equipos aporta una idea cada estudiante.',
   'Equipos donde todos aportan una idea','Reparto libre',49,'Papeles rotativos',76,
   'Probar los turnos en otra asignatura y preguntar al alumnado si sus ideas influyeron en la decisión del grupo.'],
  ['Infancia · Espacio público','¿Qué diseño de la plaza facilita que jueguen juntos niños con gustos distintos?',
   'Mostraríamos dos maquetas de la misma plaza. Cada participante señalaría dónde podría jugar con alguien que disfruta de otra actividad.',
   'Participantes que encuentran un plan compartido','Una pista central',41,'Varias zonas de juego',69,
   'Montar zonas de juego temporales y observar cómo las usan niños de distintas edades.'],
  ['Dirección de empresas','¿Pueden dos equipos coordinarse si falta su persona de enlace?',
   'Seguiríamos las consultas entre ventas y operaciones. Simularíamos un día sin su contacto habitual para ver qué cambia si otra persona puede tomar el relevo.',
   'Solicitudes resueltas en el mismo día','Un único enlace',34,'Dos enlaces formados',78,
   'Formar a una segunda persona y comprobar cuántas consultas resuelven los equipos durante las ausencias.']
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
  el.setAttribute('aria-label',(english?'Explore a case study in ':'Abrir ejemplo de ')+cases[i][0]+'. '+cases[i][1]);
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
