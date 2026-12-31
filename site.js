'use strict';
const q=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a};
const add=(a,...items)=>{a.append(...items.flat().filter(Boolean));return a};
const href=s=>s==='home'?'index.html':s.includes('#')?s.split('#')[0]+'.html#'+s.split('#')[1]:s+'.html';
const link=(slug,text,cls='')=>Object.assign(q('a',cls,text),{href:href(slug)});
const sec=(cls,...children)=>add(q('section',cls),...children);
const wrap=(...children)=>add(q('div','wrap'),...children);
const textBlock=t=>add(q('div','text-block'),(t||'').split(/\n\s*\n/).filter(Boolean).map(s=>q('p','',s)));
const pathFix=p=>p.replace(/^\/images\//,'images/');
function crop(src,c,alt,cls=''){
 const f=q('div','crop '+cls);const a=q('img','',undefined);
 a.src=pathFix(src);a.alt=alt||'';a.decoding='async';
 const [x,y,w,h,iw,ih]=c.split(',').map(Number);
 f.style.aspectRatio=w+'/'+h;
 Object.assign(a.style,{width:iw/w*100+'%',height:ih/h*100+'%',left:-x/w*100+'%',top:-y/h*100+'%'});
 return add(f,a);
}
function photo(e,cls=''){
 if(!e)return null;const f=q('figure','photo '+cls);
 if(e.foto){const a=q('img','original');a.src=pathFix(e.foto);a.alt=e.alt||'';a.loading=cls.includes('hero')?'eager':'lazy';a.decoding='async';f.append(a)}
 else if(e.bron&&e.uitsnede){let a=crop(e.bron,e.uitsnede,e.alt);a.firstChild.loading=cls.includes('hero')?'eager':'lazy';f.append(a)}
 else return null;
 return f
}
const logo=C=>{const a=link('home','','brand');a.setAttribute('aria-label',C.naam+' — Home');
 if(C.logo){let i=q('img','custom-logo');i.src=pathFix(C.logo);i.alt=C.naam;a.append(i)}
 else a.append(crop('images/visitekaartje.webp','325,340,845,345,1536,1016',C.naam,'logo-crop'));
 return a
};
const flower=()=>{let f=crop('images/visitekaartje.webp','105,116,467,444,1536,1016','','flower');f.setAttribute('aria-hidden','true');return f};
const ornamentHeading=(tag,title)=>add(q('div','ornament-heading'),flower(),q(tag,'',title));
const sectionHead=(title,body)=>add(q('div','section-heading'),q('h2','',title),body?q('p','',body):null);
const instagram=C=>C.prototype?q('span','insta-link','Instagram (voorbeeld)'):C.instagram&&/^https?:\/\//i.test(C.instagram)?Object.assign(q('a','insta-link','Instagram ↗'),{href:C.instagram,target:'_blank',rel:'noopener noreferrer'}):null;
function header(C,page){
 const nav=q('nav','nav');nav.setAttribute('aria-label','Hoofdnavigatie');
 const menu=q('div','menu');menu.id='menu';
 C.paginas.forEach(p=>{const a=link(p.slug,p.menu,p.slug==='contact'?'nav-contact':'');if(p===page)a.setAttribute('aria-current','page');menu.append(a)});
 const b=q('button','menu-toggle','Menu');b.type='button';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','menu');
 const toggle=open=>{menu.classList.toggle('open',open);b.setAttribute('aria-expanded',String(open));b.textContent=open?'Sluiten':'Menu'};
 b.addEventListener('click',()=>toggle(!menu.classList.contains('open')));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){toggle(false);b.focus()}});
 document.querySelector('#site-header').replaceChildren(add(nav,logo(C),b,menu));
}
function pageIntro(page){return sec('page-heading',wrap(add(q('div','page-title-row'),flower(),add(q('div','page-title-copy'),q('h1','',page.titel),q('p','lead',page.intro)))))}
function showOffers(C,isHome){
 const cards=q('div','offer-grid');
 C.aanbod.forEach(s=>{
  if(isHome){let a=link('fotoshoots#'+s.id,'','offer-card');a.append(photo(s,'offer-photo'),add(q('div','offer-copy'),q('h3','',s.titel),q('p','',s.kort),q('span','arrow','Ontdek meer ↗')));cards.append(a)}
  else{let a=add(q('article','offer-card price-card'),photo(s,'offer-photo'),add(q('div','offer-copy'),q('h2','',s.titel),q('p','',s.tekst),q('p','price',s.prijs),link('contact','Informeer naar een shoot','button outline')));a.id=s.id;cards.append(a)}
 });
 return sec(isHome?'offers home-offers':'offers session-offers',wrap(isHome?sectionHead(C.aanbodKop,C.aanbodIntro):null,cards))
}
function lightbox(C,entries,start){
 const d=q('dialog','lightbox');const area=q('div','lightbox-photo'),caption=q('p','lightbox-caption');
 const close=q('button','lb-close','Sluiten ×'),prev=q('button','lb-arrow','←'),next=q('button','lb-arrow','→');
 prev.setAttribute('aria-label','Vorige foto');next.setAttribute('aria-label','Volgende foto');
 let index=start;function render(){area.replaceChildren(photo(entries[index],'large-photo'));caption.textContent=entries[index].alt||'';prev.disabled=entries.length<2;next.disabled=entries.length<2}
 prev.onclick=()=>{index=(index+entries.length-1)%entries.length;render()};next.onclick=()=>{index=(index+1)%entries.length;render()};close.onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click()});d.addEventListener('close',()=>d.remove());
 d.append(close,add(q('div','lightbox-row'),prev,area,next),caption);document.body.append(d);render();d.showModal();close.focus();
}
function gallery(C){
 const filters=q('div','filters'),grid=q('div','gallery-grid');const categories=[['','Alles'],...C.aanbod.map(s=>[s.id,s.titel])];
 function render(cat){const entries=C.galerij.filter(e=>!cat||e.categorie===cat);grid.replaceChildren();if(!entries.length)grid.append(q('p','empty','Binnenkort meer foto’s.'));entries.forEach((e,i)=>{const b=q('button','gallery-item');b.type='button';b.setAttribute('aria-label','Bekijk foto: '+(e.alt||'Portfoliofoto'));b.append(photo(e,'gallery-photo'));b.onclick=()=>lightbox(C,entries,i);grid.append(b)});[...filters.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===cat)))}
 categories.forEach(([id,label])=>{let b=q('button','filter',label);b.type='button';b.dataset.category=id;b.onclick=()=>render(id);filters.append(b)});render('');
 return sec('gallery',wrap(filters,grid,add(q('div','gallery-end'),instagram(C))))
}
function contact(C,page){
 const form=q('form','contact-form');
 const field=(title,type,id,required)=>{const f=q('div','field'),l=q('label','',title),input=q(type==='textarea'?'textarea':'input');l.htmlFor=id;if(type!=='textarea')input.type=type;input.id=id;input.name=id;input.required=required;if(type==='textarea')input.rows=5;return add(f,l,input)};
 const email=C.prototype?'':C.email?.trim();let s=q('select');s.name=s.id='onderwerp';[['','Maak een keuze'],...C.aanbod.map(x=>[x.titel,x.titel]),['Anders','Iets anders']].forEach(([v,t])=>s.append(Object.assign(q('option','',t),{value:v})));let l=q('label','','Waar gaat je vraag over?');l.htmlFor='onderwerp';
 let status=q('p','form-status');status.setAttribute('role','status');
 const button=q('button','button',C.prototype?'Verstuur bericht':email?'Open bericht in e-mail':'Kopieer mijn bericht');button.type='submit';
 form.append(field('Je naam','text','naam',true),field('Je e-mailadres','email','email',true),add(q('div','field'),l,s),field('Je bericht','textarea','bericht',true),button,status);
 form.addEventListener('submit',async e=>{e.preventDefault();if(C.prototype){status.textContent='Dit is een showmodel. Je bericht is niet verzonden of opgeslagen.';return;}const d=new FormData(form);const subject=d.get('onderwerp')||'Vraag over een fotoshoot';const message='Naam: '+d.get('naam')+'\nE-mailadres: '+d.get('email')+'\n\n'+d.get('bericht');if(email){location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);status.textContent='Verstuur je bericht in je e-mailprogramma.'}else{try{await navigator.clipboard.writeText('Onderwerp: '+subject+'\n\n'+message);status.textContent='Het bericht is gekopieerd. Er is niets verstuurd.'}catch{status.textContent='Kopiëren is niet gelukt. Selecteer de tekst en kopieer deze zelf.'}}});
 const info=add(q('div','contact-copy'),ornamentHeading('h2','Ik hoor graag van je!'),textBlock(page.tekst),email?Object.assign(q('a','text-link',email),{href:'mailto:'+email}):null,instagram(C),C.prototype?q('p','note','Voorbeeldformulier: er zijn nog geen echte contactgegevens gekoppeld. Er wordt niets verzonden of opgeslagen.'):!email?q('p','note','Er is nog geen e-mailadres gekoppeld.'):null);
 return sec('contact-section',wrap(add(q('div','contact-grid'),info,form)))
}
async function boot(){
 const r=await fetch('content.json',{cache:'no-store'});if(!r.ok)throw Error('Inhoud niet beschikbaar');const C=await r.json();const page=C.paginas.find(x=>x.slug===document.body.dataset.p)||C.paginas[0],main=document.querySelector('#main');
 document.title=page.menu+' | '+C.naam;document.querySelector('meta[name=description]').content=page.intro;
 header(C,page);main.replaceChildren();
 if(page.slug==='home'){
  const copy=add(q('div','hero-copy'),add(q('div','hero-title'),add(q('div','eyebrow-row'),flower(),q('p','eyebrow',C.merkregel)),q('h1','',page.titel)),add(q('div','hero-detail'),q('p','lead',page.intro),add(q('div','actions'),link('portfolio','Bekijk mijn portfolio','button light-button'),link('fotoshoots','Ontdek de fotoshoots','text-link'))));
  const heroEntries=[...C.hero.slice(0,2),C.galerij.find(e=>e.categorie==='honden' && e.alt!==C.hero[0]?.alt && e.uitsnede!==C.hero[0]?.uitsnede && e.uitsnede) || C.aanbod[0]].filter(Boolean);
  const visuals=add(q('div','hero-visuals'),heroEntries.map((e,i)=>photo(e,'hero-image hero-'+i)));
  main.append(sec('hero',visuals,wrap(copy)),sec('intro-strip',wrap(flower(),q('p','',page.tekst))),showOffers(C,true));
  main.append(sec('about-preview',wrap(add(q('div','about-grid'),photo(C.over,'about-photo'),add(q('div','about-copy'),ornamentHeading('h2',C.over.titel),textBlock(C.over.tekst),link('over-adinda','Leer mij kennen','button outline'))))));
 }else if(page.slug==='portfolio'){main.append(pageIntro(page),gallery(C))}
 else if(page.slug==='fotoshoots'){main.append(pageIntro(page),showOffers(C,false),sec('story',wrap(textBlock(page.tekst))))}
 else if(page.slug==='over-adinda'){
  main.append(pageIntro(page),sec('about-page',wrap(add(q('div','about-grid'),photo({...C.over,foto:page.foto||C.over.foto,alt:page.alt||C.over.alt},'about-photo'),add(q('div','about-copy'),ornamentHeading('h2',page.sectietitel),textBlock(page.tekst),link('portfolio','Bekijk mijn werk','button'))))));
 }else if(page.slug==='contact'){main.append(pageIntro(page),contact(C,page))}
 if(page.slug!=='contact')main.append(sec('callout',flower(),wrap(add(q('div','callout-inner'),add(q('div'),q('h2','',C.kennismaken.titel),q('p','',C.kennismaken.tekst)),link('contact',C.kennismaken.knop,'button light-button')))));
 const footer=document.querySelector('#footer');
 footer.replaceChildren(wrap(add(q('div','footer-main'),logo(C),add(q('div','footer-links'),C.paginas.map(p=>link(p.slug,p.menu))),instagram(C)),add(q('div','footer-bottom'),q('span','','© '+new Date().getFullYear()+' '+C.naam),C.prototype?q('span','','Websiteconcept · Tijdelijke beelden uit Instagram'):null)));
 if(location.hash){let t=document.getElementById(location.hash.slice(1));if(t)requestAnimationFrame(()=>t.scrollIntoView())}
}
boot().catch(err=>{document.querySelector('#main').replaceChildren(q('p','loading','De website kon niet worden geladen. Probeer het opnieuw.'));console.error(err)});

