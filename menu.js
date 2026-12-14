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
