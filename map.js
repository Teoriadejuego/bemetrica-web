const $=id=>document.getElementById(id);
function menu(open){
 $('menu').classList.toggle('open',open);
 $('toggle').setAttribute('aria-expanded',open);
 $('toggle').textContent=open?'×':'☰';
}
$('toggle').onclick=()=>menu(!$('menu').classList.contains('open'));
$('menu').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('menu').classList.contains('open')){menu(false);$('toggle').focus()}});
const letters='ABCDEF';
const examples=[
 ['BAACDE','Una elección mutua','A y B se eligen. F elige a E y nadie elige a F para esta tarea. ¿Influyeron los equipos de la actividad anterior?'],
 ['BADCFE','Tres parejas','Cada persona elige a quien también la elige. ¿Cambiarían las parejas si la actividad exigiera otras habilidades?'],
 ['BAACD-','Falta una respuesta','F no respondió. Sabemos a quién eligieron las otras cinco personas, pero desconocemos la preferencia de F. Conviene comprobar la participación antes de comparar.']
];
let mode=0;
const points=[[250,71],[426,71],[74,71],[74,228],[250,228],[426,228]];
const opts=[...document.querySelectorAll('#options button')];
function draw(sel=-1){
 const [votes,title,reading]=examples[mode];
 const rows=[...votes].map((to,i)=>({from:letters[i],to,received:[...letters].filter((x,j)=>votes[j]===letters[i])}));
 const arrows=[];
 rows.forEach(({from,to},i)=>{
  const j=letters.indexOf(to);
  if(j<0)return;
  const mutual=votes[j]===from;
  if(mutual&&i>j)return;
  const [x,y]=points[i], [u,v]=points[j],dx=Math.sign(u-x),dy=Math.sign(v-y);
  const on=sel===-1||sel===i||sel===j;
  const color=on?'#3B41F8':'#c3c4db';
  function tip(a,b,d,e){return '<path d="M'+a+' '+b+'l'+(-15*d+9*e)+' '+(-15*e-9*d)+'l'+(-18*e)+' '+(18*d)+'Z" fill="'+color+'"/>'}
  arrows.push('<path d="M'+(x+38*dx)+' '+(y+38*dy)+'L'+(u-38*dx)+' '+(v-38*dy)+'" stroke="'+color+'" stroke-width="5"/>'+tip(u-34*dx,v-34*dy,dx,dy)+(mutual?tip(x+34*dx,y+34*dy,-dx,-dy):''));
 });
 $('lines').innerHTML=arrows.join('');
 const describe=r=>(r.to==='-'?r.from+' no respondió.':r.from+' elige a '+r.to+'.')+' '+(r.received.length?'Recibe la elección de '+r.received.join(' y ')+'.':'No recibe elecciones en esta tarea.');
 $('nodes').innerHTML=rows.map((r,i)=>'<button aria-pressed="'+(sel===i)+'" aria-label="'+describe(r)+'" style="left:'+points[i][0]/5+'%;top:'+points[i][1]/3+'%" class="'+(r.to==='-'?'missing':'')+'">'+r.from+'</button>').join('');
 [...$('nodes').children].forEach((node,i)=>node.onclick=()=>{draw(sel===i?-1:i);$('nodes').children[i].focus({preventScroll:true})});
 $('title').textContent=title;
 $('reading').textContent=reading;
 $('student').textContent=sel<0?'Explora el grupo':'Estudiante '+letters[sel];
 $('ties').textContent=sel<0?'Selecciona una letra para ver a quién elige y quién le elige.':describe(rows[sel]);
 $('reset').hidden=sel<0;
 $('count').textContent=rows.filter(r=>r.to!=='-').length+' de 6 respuestas · Datos ficticios';
 $('table').innerHTML=rows.map(r=>'<tr><th scope="row">'+r.from+'</th><td>'+(r.to==='-'?'Sin respuesta':r.to)+'</td><td>'+(r.received.join(', ')||'Nadie')+'</td></tr>').join('');
 opts.forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));
}
opts.forEach((b,i)=>b.onclick=()=>{mode=i;draw()});
$('reset').onclick=()=>{draw();opts[mode].focus({preventScroll:true})};
draw();

