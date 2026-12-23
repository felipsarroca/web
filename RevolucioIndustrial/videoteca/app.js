/* SPDX-License-Identifier: AGPL-3.0-or-later */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const D = window.VIDEOTECA_DADES;
const paths = {
 sliders:'M3 7h7m4 0h7M3 17h3m4 0h11M14 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
 x:'M6 6l12 12M6 18L18 6', right:'M4 12h16m-7-7 7 7-7 7', left:'M20 12H4m7-7-7 7 7 7',
 up:'M12 20V4m-7 7 7-7 7 7', external:'M6 18 18 6M6 6h12v12',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5m0-9v.3',
 star:'m12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z',
 save:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-4.8Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 frames:'M2 4h20v16H2zM2 8h20M2 16h20M8 4v4m8-4v4M8 16v4m8-4v4',
 play:'M7 4v16l13-8Z'
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(n => n.innerHTML=icon(n.dataset.icon));
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const lang = {ca:'Català',es:'Castellà',en:'Anglès',ambient:'Sense locució',de:'Alemany',ja:'Japonès',fr:'Francès',vis:'Visual'};
const types={museu:'Museu',taller:'Taller',doc:'Documental / animació'};
const art={roda:'roda-fus',teler:'cartwright',conjunt:'watt'};
const image = id => id==='norfolk'?'norfolk.svg': '../img/illustration-'+(art[id]||id)+'.webp';
const chapters={camp:'El camp',vapor:'El vapor',textil:'El cotó'};
const home='https://felipsarroca.github.io/web/RevolucioIndustrial/';
const sections = new Map(D.seccions.map(s=>[s.id,s]));
const chapterOf=id=>sections.get(id)?.capitol||'textil';
const inTab=(v,id)=>sections.has(id)?v.seccio===id:!Object.hasOwn(chapters,id)||chapterOf(v.seccio)===id;
const formats={zyoSvaPjcuc:'Imatge real i 3D',worKmsWZqYE:'Animació 3D','Di-3zUduMAg':'Esquema',dOA5op2dAkg:'Animació',toV9uIDIJMs:'Documental animat'};
const videos=D.videos.map(v=>{
 const sec=sections.get(v.seccio);
 const format=v.format||formats[v.id]||types[v.tipus];
 return {...v,format,key:v.id,seconds:v.durada.split(':').reduce((n,k)=>n*60+Number(k),0),
   text:norm([v.titol,v.canal,v.resum,...v.peces,sec.nom,sec.titol,chapters[chapterOf(v.seccio)],format,v.any,lang[v.idioma],types[v.tipus]].join(' '))};
});
const webs=D.websGrups.flatMap(g=>g.items.map(w=>({...w,key:w.url,grup:g.titol,idioma:w.idioma.toLowerCase(),
 text:norm([w.titol,w.font,w.resum,w.domini,g.titol,chapters[chapterOf(w.seccio)]].join(' '))})));
const key='ri-videoteca-desats';
const all=new Set([...videos,...webs].map(v=>v.key));
let saved=new Set();
try {saved=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(k=>all.has(k)))} catch {}
const menu=[
 ['tots','Tot el recull','grid'],['webs','Webs i museus','globe'],['desats','Desats','save'],
 ...Object.entries(chapters), ...D.seccions.map(s=>[s.id,s.nom])
];
const search=$('#input-cerca'), mobile=$('#mobile'), language=$('#sel-idioma'), type=$('#sel-tipus'),
 lengthFilter=$('#durada'), sort=$('#ordre'), stars=$('#btn-destacats'), list=$('#llistat-seccions'), modal=$('#modal-video');
let tab='tots', featured=false, current=[], index=0, timer;
function count(id){
 if(id==='desats')return saved.size;
 if(id==='tots')return all.size;
 if(id==='webs')return webs.length;
 return videos.filter(v=>inTab(v,id)).length;
}
function navItem([id,label,glyph]){
 const fig=glyph?icon(glyph):`<img alt="" src="${image(id)}">`;
 return `<button data-pestanya="${id}">${fig}${label}<small>${count(id)}</small></button>`;
}
const basic=menu.slice(0,3);
$('#pestanyes').innerHTML=basic.map(navItem).join('')+'<h2>Capítols</h2>';
mobile.innerHTML=basic.map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
for(const [id,label] of Object.entries(chapters)){
 const group=D.seccions.filter(s=>chapterOf(s.id)===id);
 $('#pestanyes').insertAdjacentHTML('beforeend',`<div class="chapter" data-chapter="${id}">
  <button class="chapter-head" data-pestanya="${id}" aria-controls="group-${id}">${label}<small>${count(id)}</small>${icon('right')}</button>
  <div id="group-${id}">${group.map(s=>navItem([s.id,s.nom])).join('')}</div>
 </div>`);
 mobile.insertAdjacentHTML('beforeend',`<optgroup label="${label}"><option value="${id}">${label} · Tot</option>${group.map(s=>`<option value="${s.id}">${s.nom}</option>`).join('')}</optgroup>`);
}
language.innerHTML='<option value="">Idioma</option>'+Object.entries(lang).map(([id,l])=>`<option value="${id}">${l}</option>`).join('');
const yt=v=>'https://www.youtube.com/watch?v='+encodeURIComponent(v.id);
const thumb=(v,i='hqdefault')=>'https://i.ytimg.com/vi/'+encodeURIComponent(v.id)+'/'+i+'.jpg';
function bookmark(v){
 const on=saved.has(v.key), label=on?'Treu dels desats':'Desa';
 return `<button class="save" data-save="${esc(v.key)}" aria-pressed="${on}" aria-label="${label} · ${esc(v.titol)}" title="${label}">${icon('save')}</button>`;
}
function card(v,i){
 const title=esc(v.titol.trim());
 return `<article class="card" data-vid="${v.id}">
 <div class="picture">
 <span class="format">${esc(v.format)}</span>
 <button class="poster" data-play="${i}" aria-label="Reprodueix · ${title}">
 <img src="${thumb(v)}" alt="" loading="${i<4?'eager':'lazy'}" decoding="async">
 <span class="play">${icon('play')}</span><span class="time">${v.durada}</span></button>
 ${bookmark(v)}
 </div>
 <div class="copy">
 <div class="meta">${v.destacat?'<span title="Imprescindible" aria-label="Imprescindible">'+icon('star')+'</span>':''}${sections.get(v.seccio).nom}<small>${esc(v.idiomaEtiqueta)}</small></div>
 <h3><button data-play="${i}" title="${title}">${title}</button></h3>
 <div class="source" title="${esc(v.canal)} · ${v.any}">${esc(v.canal)} · ${v.any}</div>
 <div class="actions"><button data-detail="${i}">${icon('frames')}Fitxa i fotogrames</button>
 <a href="${yt(v)}" target="_blank" rel="noopener noreferrer">YouTube ${icon('external')}</a></div>
 </div></article>`;
}
function webCard(w){
 return `<article class="web">${bookmark(w)}<a target="_blank" rel="noopener noreferrer" href="${esc(w.url)}">
 <div class="meta">${esc(w.font)} · ${lang[w.idioma]}</div><h3>${esc(w.titol)}</h3>
 <p>${esc(w.resum)}</p><span>${esc(w.domini)} ${icon('external')}</span></a></article>`;
}
function reset(){
 language.value=type.value=lengthFilter.value=sort.value=search.value='';featured=false;
}
function change(id,write=true){
 $('#options').setAttribute('aria-expanded','false');
 tab=menu.some(m=>m[0]===id)?id:'tots';
 const available=(tab==='webs'?webs:[...videos,...webs]).filter(v=>inTab(v,tab));
 const languages=new Set(available.map(v=>v.idioma));
 for(const opt of language.options)opt.hidden=!!opt.value&&!languages.has(opt.value);
 if(!languages.has(language.value))language.value='';
 if(tab==='webs'){type.value=lengthFilter.value=sort.value='';featured=false}
 if(write && location.hash.slice(1)!==tab){
  try{history.pushState(null,'','#'+tab)}catch{location.hash=tab}
 }
 paint();window.scrollTo(0,0);
}
function paint(){
 const sec=sections.get(tab), onlyWeb=tab==='webs', onlySaved=tab==='desats';
 const words=norm(search.value).split(' ').filter(Boolean);
 const matches=v=>(!onlySaved||saved.has(v.key))&&(!language.value||v.idioma===language.value)&&words.every(w=>v.text.includes(w));
 const durations={'':()=>true,curt:n=>n<=120,mig:n=>n>120&&n<=300,llarg:n=>n>300};
 current=onlyWeb?[]:videos.filter(v=>inTab(v,tab)&&matches(v)&&(!type.value||v.tipus===type.value)&&(!featured||v.destacat)&&durations[lengthFilter.value](v.seconds));
 const byTitle=(a,b)=>a.titol.localeCompare(b.titol,'ca');
 if(sort.value)current.sort({curts:(a,b)=>a.seconds-b.seconds,nous:(a,b)=>b.any-a.any,az:byTitle}[sort.value]);
 else {
  const ranks=new Map(), seen={};
  for(const v of current){
   const group=v.seccio+v.destacat;
   seen[group]=(seen[group]||0)+1;ranks.set(v.id,seen[group]);
  }
  current.sort((a,b)=>Number(b.destacat)-Number(a.destacat)||ranks.get(a.id)-ranks.get(b.id));
 }
 const sources=featured||type.value||lengthFilter.value?[]:webs.filter(w=>inTab(w,tab)&&matches(w));
 if(sort.value==='az')sources.sort(byTitle);
 mobile.value=tab;
 const chapter=sec?chapterOf(tab):Object.hasOwn(chapters,tab)?tab:null;
 for(const nav of document.querySelectorAll('.chapter')){
  const open=nav.dataset.chapter===chapter;
  nav.querySelector('div').hidden=!open;
  nav.querySelector('button').setAttribute('aria-expanded',String(open));
 }
 const back=$('.back');
 back.href=home+(chapter?chapter+'.html':'');
 back.innerHTML=(chapter?chapters[chapter]:'Portada')+' '+icon('right');
 document.querySelectorAll('[data-pestanya]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pestanya===tab)));
 $('[data-pestanya="desats"] small').textContent=saved.size;
 $('h1').textContent=sec?sec.nom:onlyWeb?'Webs i museus':onlySaved?'Recursos desats':chapter?'Videoteca · '+chapters[chapter]:'Videoteca';
 $('#subtitle').hidden=$('#scene').hidden=!sec;
 if(sec){
  $('#subtitle').textContent=sec.subtitol;
  $('#scene').href=sec.escenaUrl;$('#scene').innerHTML='Ves a l’escena '+icon('right');
 }
 for(const el of [stars,type,lengthFilter,sort])el.hidden=onlyWeb;
 for(const el of [language,type,lengthFilter,sort])el.classList.toggle('active',!!el.value);
 stars.setAttribute('aria-pressed',String(featured));
 $('#btn-neteja-cerca').hidden=!search.value;$('kbd').hidden=!!search.value;
 $('#clear').hidden=!(search.value||featured||type.value||language.value||lengthFilter.value||sort.value);
 const active=[featured,type.value,language.value,lengthFilter.value,sort.value].filter(Boolean).length;
 $('#oplabel').textContent=active?'Filtres · '+active:'Filtres';
 $('#options').classList.toggle('active',!!active);
 const nv=current.length,nw=sources.length;
 const videoLabel=nv+(nv===1?' vídeo':' vídeos');
 const webLabel=nw+(nw===1?' web':' webs');
 $('#comptador-viu').innerHTML=nv&&nw
   ? videoLabel+' · <button id="jump" title="Ves als recursos web">'+webLabel+'</button>'
   : nv?videoLabel:nw?webLabel:'0 resultats';
 $('#estat-buit').hidden=!!(nv+nw);
 $('#estat-buit strong').textContent=onlySaved&&!saved.size?'Prem el marcador d’un vídeo o d’una web per desar-lo aquí.':'No hi ha cap recurs amb aquests filtres.';
 let html=nv?'<div class="grid">'+current.map(card).join('')+'</div>':'';
 for(const group of D.websGrups){
  const items=sources.filter(w=>w.grup===group.titol);
  if(items.length)html+='<h2 class="group">'+esc(group.titol)+'</h2><div class="grid">'+items.map(webCard).join('')+'</div>';
 }
 list.innerHTML=html;
}

let preview=false;
const canPlay=v=>v.embed&&/^https?:$/.test(location.protocol);
function openVideo(i,details=false){
 const v=current[i];if(!v)return;
 index=i;preview=details;
 $('#modal-titol').textContent=v.titol;
 $('#modal-resum').textContent=v.canal+' · '+v.any+' · '+v.format+' · '+v.idiomaEtiqueta+' · '+v.durada+' — '+v.resum;
 $('#modal-yt-link').href=yt(v);
 $('#pos').textContent=(i+1)+' / '+current.length;
 $('#prev').disabled=i===0;$('#next').disabled=i===current.length-1;
 $('#tags').innerHTML=(v.instant?`<a id="moment" target="_blank" rel="noopener noreferrer" href="${yt(v)}&amp;t=${v.instant}s">Engranatge · 2:46 ${icon('external')}</a>`:'')+v.peces.map(p=>'<button data-tag="'+esc(p)+'">'+esc(p)+'</button>').join('')+bookmark(v);
 const frame=$('#modal-marc');
 if(details||!canPlay(v)){
  frame.innerHTML='<div class="strip">'+[1,2,3].map(n=>`<img src="${thumb(v,n)}" alt="Fotograma ${n}">`).join('')+'</div>'+
  (canPlay(v)?'<button id="watch">'+icon('play')+' Reprodueix aquí</button>':'<a target="_blank" rel="noopener noreferrer" href="'+yt(v)+'">Reprodueix a YouTube '+icon('external')+'</a>');
 }else{
  frame.innerHTML=`<iframe title="${esc(v.titol)}" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
 }
 if(!modal.open)modal.showModal();
 if(document.activeElement?.disabled)$('#modal-tanca').focus();
 modal.scrollTop=0;
}
function notify(text){
 $('#avis').textContent=text; clearTimeout(timer);
 timer=setTimeout(()=>$('#avis').textContent='',2400);
}
function toggle(btn){
 const id=btn.dataset.save;
 saved.has(id)?saved.delete(id):saved.add(id);
 try{localStorage.setItem(key,JSON.stringify([...saved]));notify(saved.has(id)?'Recurs desat':'Recurs tret dels desats')}
 catch{notify('Només es conservarà mentre tinguis oberta la pàgina.')}
 $('[data-pestanya="desats"] small').textContent=saved.size;
 document.querySelectorAll('[data-save]').forEach(b=>{
  if(b.dataset.save!==id)return;
  b.setAttribute('aria-pressed',String(saved.has(id)));
  b.title=saved.has(id)?'Treu dels desats':'Desa';
  b.setAttribute('aria-label',b.title+' · '+b.getAttribute('aria-label').split(' · ').slice(1).join(' · '));
 });
 if(tab==='desats'&&!modal.open)paint();
}
modal.onclose=()=>{
 $('#modal-marc').replaceChildren();
 if(tab==='desats'&&current.some(v=>!saved.has(v.key))){
  paint();
  const target=list.querySelector('.poster,.web a')||$('#btn-reinicia');
  target.focus({preventScroll:true});
 }
};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const r=d.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}));
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.pestanya){if(d.pestanya==='desats')reset();change(d.pestanya===tab&&Object.hasOwn(chapters,tab)?'tots':d.pestanya)}
 if(d.save)toggle(b);
 if(d.play!==undefined)openVideo(+d.play);
 if(d.detail!==undefined)openVideo(+d.detail,true);
 if(d.tag){modal.close();reset();search.value=d.tag;change('tots')}
 switch(b.id){
  case 'options':b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));break;
  case 'prev':openVideo(index-1,preview);break;
  case 'next':openVideo(index+1,preview);break;
  case 'watch':openVideo(index);$('#modal-tanca').focus();break;
  case 'modal-tanca':modal.close();break;
  case 'criteris':$('#info').showModal();break;
  case 'btn-destacats':featured=!featured;paint();break;
  case 'clear':reset();paint();break;
  case 'btn-reinicia':reset();change('tots');break;
  case 'btn-neteja-cerca':search.value='';search.focus();refresh();break;
  case 'jump':$('.group').tabIndex=-1;$('.group').focus({preventScroll:true});$('.group').scrollIntoView();break;
  case 'top':window.scrollTo(0,0);search.focus({preventScroll:true});break;
 }
});
function refresh(){paint();window.scrollTo(0,0)}
mobile.onchange=()=>{if(mobile.value==='desats')reset();change(mobile.value)};
search.oninput=refresh;
for(const el of [type,language,lengthFilter,sort])el.onchange=refresh;
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('dialog[open]')&&e.target!==search){
  e.preventDefault();search.focus();search.select();
 }
 if(modal.open&&['ArrowLeft','ArrowRight'].includes(e.key))openVideo(index+(e.key==='ArrowRight'?1:-1),preview);
});
document.addEventListener('error',e=>{
 const im=e.target;
 if(!im.matches?.('.poster img,.strip img'))return;
 im.hidden=true;
 const p=im.parentElement;
 if(p.matches('.poster')){p.classList.add('offline');p.insertAdjacentHTML('beforeend','<small>Miniatura no disponible</small>')}
 else im.replaceWith(Object.assign(document.createElement('span'),{textContent:im.alt+' no disponible'}));
},true);
window.addEventListener('scroll',()=>$('#top').hidden=scrollY<500,{passive:true});
function locationTab(){if(modal.open)modal.close();change(location.hash.slice(1),false)}
window.addEventListener('hashchange',locationTab);
locationTab();
})();
