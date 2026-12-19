const $=id=>document.getElementById(id);
function menu(open){
 $('menu').classList.toggle('open',open);
 $('toggle').setAttribute('aria-expanded',open);
 $('toggle').textContent=open?'×':'☰';
}
$('toggle').onclick=()=>menu(!$('menu').classList.contains('open'));
$('menu').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('menu').classList.contains('open')){menu(false);$('toggle').focus()}});

const languageLink=document.querySelector('.langs a');
function keepSection(){languageLink.hash=location.hash}
keepSection();
window.addEventListener('hashchange',keepSection);

const en=document.documentElement.lang==='en-GB';
const copy=$('copy'),feedback=$('feedback');
copy.hidden=false;
copy.onclick=async()=>{
 const address='aalfonso@us.es';
 try{await navigator.clipboard.writeText(address);feedback.textContent=en?'Email address copied':'Correo copiado'}
 catch{
  const range=document.createRange();range.selectNodeContents($('email').firstChild);
  const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
  feedback.textContent=en?'Copy the selected email address':'Copia la dirección seleccionada';
 }
};
const links=Array.from(document.querySelectorAll('nav a'));
function activeSection(){
 const link=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=120).pop();
 links.forEach(a=>a===link&&$('contacto').getBoundingClientRect().top>120?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
activeSection();window.addEventListener('scroll',activeSection,{passive:true});
document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)});
