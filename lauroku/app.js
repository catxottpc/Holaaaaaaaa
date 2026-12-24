import {christmasCase} from './christmas-case.js?v=27';
import {christmasReleased, giftArt, giftCard} from './christmas-gift.js?v=25.1';
import {deduce as deduceRevised} from './logic22.js?v=22';
import {attachMapView} from './map-view23.js?v=23';
import {personState,personalMarkKey,crossKeysAt,annotationKeysAt,mapMark} from './play-ui23.js?v=23';
import {attachWitnessPress} from './press-witness23.js?v=23';
import {deduce as deduceScene,feature as sceneFeature} from './logic21.js?v=21';
import {deduce} from './deduction.js?v=20';
import * as E from './engine.js?v=22';
import * as C from './campaign.js?v=22';
import * as A from './advent.js?v=20';
import{resolveCase}from './versions.js?v=22';
import {portrait,scene,panorama,prop,furnishingPlan,standingArea,lookFor} from './art.js?v=27';
const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app=$('#app'),dialog=$('#dialog'),sessions=new Map(),portraits=new Map(),scenes=new Map();
const [latestCases,legacyCases]=await Promise.all(['cases.json?v=22','legacy-cases.json?v=22'].map(url=>fetch(url).then(r=>{if(!r.ok)throw Error('No s’han pogut carregar els casos.');return r.json()}))).catch(error=>{app.innerHTML='<main class="catalogue"><h1>No hem pogut obrir el quadern.</h1><p>'+esc(error.message)+'</p><button onclick="location.reload()">Torna-ho a provar</button></main>';throw error});let cases=latestCases;
let current=null,s=null,selected='',filter='all',view='catalogue',mobileTab='map',dossierTab='people',notesMode=false,strongGrid=false,zoom=false,solutionView=false,toastTimer,drag=null,storageAvailable=true;
let mapController=null,floatingWitness=null,noteTool='×';const mapViews=new Map();let inspectMode=false,inspectCell=null,referenceKinds=[],referenceZones=[];let settings={save:false};try{settings.save=localStorage.getItem('murdoku-prop-save')!=='no'}catch{storageAvailable=false}
cases=latestCases.map(d=>{let raw=null;if(settings.save)try{raw=localStorage.getItem('murdoku-prop-'+d.id)}catch{}return resolveCase(d,legacyCases,raw)});
let discoveries=[];try{if(settings.save)discoveries=C.readProgress(localStorage.getItem(C.STORAGE_KEY),cases)}catch{}
const face=id=>{if(!portraits.has(id))portraits.set(id,portrait(id));return portraits.get(id)};
const mapArt=d=>{if(!scenes.has(d.id))scenes.set(d.id,scene(d));return scenes.get(d.id)};
const person=()=>current?.characters.find(p=>p.id===selected)||current?.characters[0];
const isMobile=()=>matchMedia('(max-width:760px)').matches;
const notify=text=>{const t=$('#toast');t.textContent=text;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3500)};
function save(){if(s)discoveries=C.collect(cases,new Map([[current.id,s]]),discoveries);if(!settings.save)return;try{localStorage.setItem(C.STORAGE_KEY,C.writeProgress(discoveries));if(s)localStorage.setItem('murdoku-prop-'+current.id,JSON.stringify(s))}catch{storageAvailable=false;notify('El navegador no permet desar. La partida continua oberta en aquesta pestanya.')}}
function campaignIds(){
 const known=new Map(sessions);
 if(settings.save)for(const d of cases)if(!known.has(d.id))try{const raw=localStorage.getItem('murdoku-prop-'+d.id);if(raw){const restored=E.restore(d,raw);if(restored)known.set(d.id,restored)}}catch{}
 discoveries=C.collect(cases,known,discoveries);if(settings.save)try{localStorage.setItem(C.STORAGE_KEY,C.writeProgress(discoveries))}catch{storageAvailable=false}return discoveries;
}
function saveAllSessions(){if(!settings.save)return;try{for(const [id,session]of sessions)localStorage.setItem('murdoku-prop-'+id,JSON.stringify(session))}catch{storageAvailable=false}save()}
function clueThumbnail(clue){return `<svg viewBox="-48 -48 96 96" class="campaign-thumbnail" aria-hidden="true">${prop(clue.kind)}</svg>`}
function postCaseMarkup(){if(!campaignIds().includes(current.id))return '';return `<section class="campaign-discovery"><span class="eyebrow">PEÇA ${String(current.chapter).padStart(2,'0')} · TROBADA</span><div class="discovery-heading">${clueThumbnail(current.global_clue)}<h3>${esc(current.global_clue.title)}</h3></div><p>${esc(current.global_clue.text)}</p><p class="campaign-next">${esc(current.next_teaser)}</p><small>La troballa queda al Quadern d’en Puig. El teu premi es tria a part.</small></section>`}
function showCampaign(){
 const ids=campaignIds(),entries=C.journal(cases,ids),finished=C.endingReady(cases,ids);
 openDialog('El Quadern d’en Puig',`<div class="campaign-cover"><img src="assets/puig-v13.webp" alt="En Puig, guardià del quadern" width="90" height="105"><div><span class="eyebrow">${ids.length} / ${cases.length} PECES TROBADES</span><h3>${C.CAMPAIGN_TITLE}</h3><p>Una peça per cada cas resolt. Els dotze sobres de Nadal completen les peces de l’Arxiu Viu. Pots recuperar qualsevol dia que ja s’hagi obert.</p></div></div><p class="notebook-message">${settings.save?'El quadern i les partides es desen en aquest navegador.':'El quadern es conserva en aquesta pestanya. Activa el guardat a Opcions per recuperar-lo un altre dia.'}</p><div class="campaign-entries">${entries.map(e=>`<article class="campaign-entry ${e.status==='found'?'found':'pending'}" data-campaign-case="${e.id}"><span class="eyebrow">ACTE ${esc(e.act)} · CAS ${String(e.chapter).padStart(2,'0')} · ${e.status==='found'?'TROBAT':'PENDENT'}</span><h3>${esc(available(cases.find(d=>d.id===e.id))?e.title:'Sobre del '+A.dateLabel(e.chapter))}</h3>${e.status==='found'?`${clueThumbnail(e.clue)}<h4>${esc(e.clue.title)}</h4><p>${esc(e.clue.text)}</p><p class="campaign-next">${esc(e.next)}</p>`:'<p class="notebook-message">Aquesta peça encara és dins del sobre. Resol el cas per descobrir-la.</p>'}<button data-campaign-open="${e.id}" ${available(cases.find(d=>d.id===e.id))?'':'disabled'}>${e.status==='found'?'Torna al cas':available(cases.find(d=>d.id===e.id))?'Investiga aquest cas':'S’obrirà el '+A.dateLabel(e.chapter)}</button></article>`).join('')}</div>${finished?`<section class="campaign-epilogue"><span class="eyebrow">LES DOTZE PECES REUNIDES</span><h3>L’Arxiu Viu s’obre.</h3><p>${esc(cases[11].epilogue_text)}</p></section>`:`<p class="campaign-ending-locked">L’epíleg espera les dotze peces. En falten ${cases.slice(0,12).filter(d=>!ids.includes(d.id)).length}.</p>`}${C.adventEndingReady(cases,ids)?`<section class="campaign-epilogue"><span class="eyebrow">LES 24 FINESTRES OBERTES</span><h3>La invitació d’en Puig.</h3><p>${esc(cases.at(-1).epilogue_text)}</p></section>`:''}`,[{label:'Tanca el quadern',primary:true,run:closeDialog}],root=>$$('[data-campaign-open]',root).forEach(button=>button.addEventListener('click',()=>{save();closeDialog();chooseCase(button.dataset.campaignOpen)})));
}

const archivedSessions=new Map();
function archiveKey(d){return d.id+':'+d.puzzle_revision+':'+d.layout_revision}
function readArchives(){if(settings.save)try{const data=JSON.parse(localStorage.getItem('lauroku-archives20')||'{}');for(const [k,v]of Object.entries(data))archivedSessions.set(k,v)}catch{}return archivedSessions}
function versionBanner(){const archived=[...readArchives().keys()].some(k=>k.startsWith(current.id+':'));return (current.legacy_session?'<p class="legacy-notice">Estàs continuant la partida anterior, amb les pistes antigues. <button data-action="upgrade-case">Juga al cas revisat</button><small>La partida anterior es conservarà i la podràs recuperar.</small></p>':'')+(archived?'<button class="plain" data-action="saved-versions">Recupera una altra versió desada d’aquest cas</button>':'');}
function switchVersion(next,raw){inspectMode=false;inspectCell=null;referenceKinds=[];referenceZones=[];
 if(!next)return;readArchives();const previous=JSON.stringify(s),key=archiveKey(current);archivedSessions.set(key,previous);
 if(settings.save){try{localStorage.setItem('lauroku-archives20',JSON.stringify(Object.fromEntries(archivedSessions)));}catch{notify('No hi ha espai per conservar les dues partides. La partida actual continua oberta.');return;}}
 const session=raw?E.restore(next,raw):E.restore(next,archivedSessions.get(archiveKey(next))||'')||E.createSession(next);if(!session){notify('No s’ha pogut recuperar aquesta versió.');return;}
 current=next;cases=cases.map(d=>d.id===next.id?next:d);scenes.delete(next.id);s=session;sessions.set(next.id,s);selected=next.characters.find(p=>!next.givens?.[p.id])?.id||next.characters[0].id;solutionView=false;notesMode=false;save();closeDialog();renderGame();scrollToMap();
}
function showSavedVersions(){const versions=[latestCases.find(d=>d.id===current.id),...legacyCases.filter(d=>d.id===current.id)].filter(d=>archiveKey(d)!==archiveKey(current)&&readArchives().has(archiveKey(d)));openDialog('Partides conservades', '<p>Cada versió conserva les seves posicions, notes, intents i premis.</p>',[...versions.map(d=>({label:d.puzzle_revision===22?'Recupera les pistes visuals':'Recupera la partida anterior · versió '+d.puzzle_revision,run:()=>switchVersion(d.puzzle_revision===22?d:{...d,legacy_session:true,difficulty:'Partida anterior'},archivedSessions.get(archiveKey(d)))})),{label:'Continua la partida actual',run:closeDialog}]);}

function loadSession(d){if(sessions.has(d.id))return sessions.get(d.id);let result=null;if(settings.save)try{result=E.restore(d,localStorage.getItem('murdoku-prop-'+d.id)||'')}catch{}result??=E.createSession(d);if(result.restoredFromBlockedCells)notify('Hem tornat al quadern '+result.restoredFromBlockedCells+' retrats que ocupaven un moble. Les notes i els intents es conserven.');sessions.set(d.id,result);return result}
function topbar(inGame=false){return `<header class="topbar"><button class="brand" data-action="home" aria-label="Lauroku, obre el calendari"><span class="brand-mark">L</span><span class="brand-name">LAUROKU</span><span class="brand-sub">CASOS<br>DE PROP</span></button><nav class="top-actions" aria-label="Navegació"><button class="icon-button campaign-nav" data-action="campaign" aria-label="Quadern d’en Puig" title="Quadern d’en Puig">▤</button><span class="version">ADVENT 2026 · 2D</span>${inGame?'<button class="plain" data-action="home">Calendari</button>':''}<button class="icon-button" data-action="help" aria-label="Com es juga">?</button><button class="icon-button" data-action="settings" aria-label="Opcions">⚙</button></nav></header>`}
function calendarSession(d){if(sessions.has(d.id))return sessions.get(d.id);if(!settings.save)return null;try{const raw=localStorage.getItem('murdoku-prop-'+d.id);return raw?E.restore(d,raw):null}catch{return null}}
function available(d){return A.canOpen(d.chapter,calendarSession(d))}
function adventDoor(d){const session=calendarSession(d),open=available(d),today=A.isToday(d.chapter),done=session?.phase==='complete',resume=A.started(session),label=A.dateLabel(d.chapter);return `<button class="advent-door ${open?'available':'locked'} ${today?'today':''} ${done?'finished':''}" data-case="${d.id}" ${open?'':'disabled'} ${today?'aria-current="date"':''} aria-label="${esc(open?'Dia '+d.chapter+': '+d.title:label+', encara tancat')}"><span class="advent-day">${String(d.chapter).padStart(2,'0')}</span><span class="advent-date">${today?'AVUI':label}</span>${open?`<div class="advent-art">${scene(d,{mini:true})}</div><span class="advent-title">${esc(d.title)}</span><span class="advent-status">${done?'Resolt ✓':resume?'Reprèn el cas':today?'Obre el cas d’avui':'Disponible'}</span>`:'<span class="advent-seal" aria-hidden="true">L</span><span class="advent-status">S’obrirà el '+label+'</span>'}</button>`}
function renderCatalogue(){witnessPress.cancel();hideWitnessPeek();mapController?.destroy();mapController=null;floatingWitness=null;
 view='catalogue';solutionView=false;cancelDrag();const unlocked=cases.filter(d=>available(d)).length,completed=cases.filter(d=>calendarSession(d)?.phase==='complete').length;
 app.innerHTML=topbar()+`<main class="catalogue advent-calendar"><section class="catalogue-intro"><div><span class="eyebrow">L’ADVENT D’EN PUIG · DE L’1 AL 24 DE DESEMBRE DE 2026</span><h1>Un dia.<br>Un nou misteri.</h1><p>Vint-i-quatre finestres, vint-i-quatre casos. Cada dia se n’obre un de nou. Els dies que et perdis t’esperen aquí: pots jugar-hi més endavant.</p></div><aside class="ticket"><span class="eyebrow">EL TEU CALENDARI</span><strong>${completed} / 24 casos resolts.</strong><p>${unlocked} ${unlocked===1?'cas disponible':'casos disponibles'} · S’obren a mitjanit, hora de Catalunya.</p><button data-action="campaign">El Quadern d’en Puig</button></aside></section>${giftCard(christmasProgress())}<div class="advent-key"><span><i class="advent-dot"></i>Disponible</span><span><i class="advent-dot solved"></i>Resolt</span><span>Els casos oberts es queden disponibles.</span></div><section class="advent-grid" aria-label="Calendari d’advent: 24 dies">${cases.map(adventDoor).join('')}</section><footer class="catalogue-footer"><span>Històries de ficció en llocs de veritat. Les partides començades es poden reprendre.</span><button class="label-button" data-action="credits">Referències i crèdits</button></footer></main>`;
 observe();
}
function christmasProgress(){
 const session=calendarSession(christmasCase);
 return {released:christmasReleased(),opened:!!session,solved:session?.phase==='complete'};
}
function showChristmasGift(){
 const progress=christmasProgress();
 if(!progress.released)return;
 if(progress.opened){chooseCase(christmasCase.id,true);return;}
 openDialog('Un regal per Nadal',`<div class="gift-opening" data-step="0">${giftArt}
  <p id="gift-message" aria-live="polite">El llaç aguanta el paper. Per on comencem?</p>
  <button class="primary" id="gift-next">Desfés el llaç</button>
  <form id="gift-password" hidden><label for="gift-key" class="field-label">Contrasenya del Lauroku 2026</label>
   <input id="gift-key" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" required>
   <p class="form-error" id="gift-error" role="alert"></p>
   <button class="primary" type="submit">Obre el cas de Nadal</button>
  </form></div>`,[],root=>{
  const opening=$('.gift-opening',root),next=$('#gift-next',root),form=$('#gift-password',root),key=$('#gift-key',root),message=$('#gift-message',root);
  next.addEventListener('click',()=>{
   if(opening.dataset.step==='0'){
    opening.dataset.step='1';
    message.textContent='Llaç desfet! Què hi deu haver sota el paper?';
    next.textContent='Treu el paper de regal';
    return;
   }
   opening.dataset.step='2';
   message.textContent='Sota el paper hi ha una capsa amb pany.';
   next.hidden=true;
   form.hidden=false;
   key.focus();
  });
  form.addEventListener('submit',event=>{
   event.preventDefault();
   if(key.value.trim().toLowerCase()!==E.PASSWORD.toLowerCase()){
    $('#gift-error',root).textContent='Aquesta paraula no obre la capsa. Prova la del calendari.';
    key.select();
    return;
   }
   chooseCase(christmasCase.id,true);
  });
 });
}
function showChristmasPrize(){
 if(s.phase==='reveal')E.choosePrize(s,0);
 if(s.phase!=='complete')return;
 save();
 renderGame();
 openDialog('Bon Nadal!',`<p>${esc(current.reveal_text)}</p><img class="christmas-prize" src="assets/nadal25-premi.png" width="1080" height="1080" alt="El regal de Nadal: una escapada a Amsterdam amb en Puig.">`,[
  {label:'Torna al calendari',primary:true,run:()=>{closeDialog();renderCatalogue();}},
  {label:'Mira la reconstrucció',run:closeDialog}
 ]);
}
function chooseCase(id, openedGift=false){
 const isChristmas=id===christmasCase.id;
 if(isChristmas&&(!openedGift||!christmasReleased()))return;
 const d=isChristmas?christmasCase:cases.find(x=>x.id===id);if(!d)return;if(!isChristmas&&!available(d)){notify('Aquest sobre s’obrirà el '+A.dateLabel(d.chapter)+'. Els dies anteriors continuen disponibles.');return}current=d;s=loadSession(d);selected=d.characters.find(p=>!d.givens?.[p.id])?.id||d.characters[0].id;view='game';floatingWitness=null;inspectMode=false;inspectCell=null;referenceKinds=[];referenceZones=[];notesMode=false;solutionView=false;zoom=false;mobileTab='map';dossierTab='people';renderGame();
 if(isChristmas){save();if(s.phase==='complete'){showChristmasPrize();return;}}
 showIntro();
}
function mapStatus(){
 if(solutionView)return 'Consulta de la solució. La teva reconstrucció es conserva.';
 if(s.phase==='complete')return current===christmasCase?'Cas resolt. Pots tornar a veure el regal.':'Cas tancat. El premi triat és: '+E.PRIZES[s.prize]+'.';
 if(s.phase==='reveal')return 'Cas resolt. Pots revisar les posicions i triar el premi.';
 if(s.phase==='accuse')return 'Secret obert. Presenta l’acusació amb la prova del lloc del fet.';
 if(s.phase==='exhausted')return 'Has esgotat els tres intents. Reinicia per tornar-ho a provar.';
 if(s.validated)return 'Reconstrucció correcta. Uneix els fragments i obre el secret.';
 return notesMode?'Toca una casella per marcar ×, ? o buit.':person().name+': toca una casella per situar-la. Els retrats es poden arrossegar.';
}
function showReferences(id){floatingWitness=null;referenceKinds=[];referenceZones=[];const visit=f=>{if(!f)return;if(f.kind)referenceKinds.push(f.kind);if(f.zone)referenceZones.push(f.zone);(f.items||[]).forEach(visit);if(f.item)visit(f.item)};for(const c of current.clues.filter(c=>c.formal.person===id))visit(c.formal.feature);if(!referenceKinds.length&&!referenceZones.length){notify('Aquest testimoni es resol amb les proves creuades o la posició coneguda.');return;}inspectMode=true;inspectCell=null;renderGame();scrollToMap();notify('Es ressalten els objectes i les estances citats; pots tocar-los per consultar-los.');}
function mountMapView(){const key=current.id+':'+current.layout_revision,vp=$('.map-scroll'),original=vp.getBoundingClientRect(),scroll=($('.map-panel')?.scrollTop||0)+($('.play-layout')?.scrollTop||0),available=innerHeight-$('.game-footer').getBoundingClientRect().height-original.top-scroll-12;if(available>180)vp.style.width=Math.min(original.width,Math.max(200,available))+'px';mapController=attachMapView(vp,mapViews.get(key),{begin:()=>{cancelDrag();suppressClickUntil=performance.now()+400},end:()=>{suppressClickUntil=performance.now()+350},change:state=>{mapViews.set(key,state);const label=$('[data-zoom-percent]');if(label)label.textContent=Math.round(state.scale*100)+' %';const out=$('[data-action="zoom-out"]');if(out)out.disabled=state.scale<=1.001;const into=$('[data-action="zoom-in"]');if(into)into.disabled=state.scale>=3.499;if(mapController)observe();}});mapController.viewKey=key;}
function zoomToolsMarkup(){return '<div class="map-zoom-tools" aria-label="Ampliació del mapa"><button data-action="zoom-out" aria-label="Redueix el mapa">−</button><span data-zoom-percent aria-live="polite">100 %</span><button data-action="zoom-in" aria-label="Amplia el mapa">+</button><button data-action="map-fit">Ajusta el mapa</button><small>Pinça amb dos dits · Roda del ratolí</small></div>';}
function observationCardsMarkup(){return current.clues.slice(current.characters.length).map((clue,i)=>`<label class="clue-card ${s.marks['clue-'+i]?'checked':''}"><input type="checkbox" data-clue="${i}" ${s.marks['clue-'+i]?'checked':''}><div><small>OBSERVACIÓ ${String(i+1).padStart(2,'0')}</small><p>${esc(clue.text)}</p></div></label>`).join('');}
function observationsEntryMarkup(){const n=current.clues.length-current.characters.length;return '<div class="observations-entry"><button data-action="observations">'+(current===christmasCase?'En Catxott':'En Puig')+' · '+n+' observacions obligatòries</button><small>Combina-les amb totes les cartes personals.</small></div>';}
function showObservations(){openDialog(current===christmasCase?'Les observacions d’en Catxott':'Les observacions d’en Puig',`<div class="puig-observations"><img src="assets/${current===christmasCase?'catxott-nadal25.webp':'puig-v13.webp'}" width="64" height="74" alt="${current===christmasCase?'En Catxott':'En Puig'}"><p>Aquestes observacions són pistes obligatòries. Cal combinar-les totes amb les cartes personals i amb la regla de files i columnes.</p></div>${observationCardsMarkup()}<p class="notebook-message">Les caselles de control són marques teves; no validen la reconstrucció ni consumeixen intents.</p>`,[{label:'Torna al mapa',primary:true,run:closeDialog}]);}
function quickPeopleMarkup(){return `<div class="quick-witness-area"><small class="quick-hint">Toca per situar · Mantén premut per llegir el testimoni</small><div class="quick-witnesses" aria-label="Testimonis a mà">${current.characters.map(p=>{const state=personState(s,current,p.id);return `<button class="quick-person state-${state.kind} ${p.id===selected?'selected':''}" data-quick-person="${p.id}" aria-pressed="${p.id===selected}" aria-label="Selecciona ${esc(p.name)} · ${esc(state.label)}. Mantén premut per llegir el testimoni."><span class="quick-face">${face(p.id)}</span><span>${esc(p.name)}</span>${state.kind==='confirmed'?'<b class="quick-check" aria-hidden="true">✓</b>':''}</button>`}).join('')}</div></div>`;}
function hideWitnessPeek(){document.querySelector('.witness-peek')?.remove();floatingWitness=null;observe();}
function showWitnessPeek(id,target){const p=current?.characters.find(p=>p.id===id);if(!p||dialog.open)return;hideWitnessPeek();floatingWitness=id;const bubble=document.createElement('aside');bubble.className='witness-peek';bubble.setAttribute('role','tooltip');bubble.innerHTML=`<h3>${esc(p.name)}</h3><small>${esc(personState(s,current,p.id).label)}</small><p>${esc(p.testimony)}</p>`;document.body.append(bubble);const r=target.getBoundingClientRect(),b=bubble.getBoundingClientRect(),height=window.visualViewport?.height||innerHeight;const below=r.bottom+8,top=below+b.height<height-12?below:Math.max(12,r.top-b.height-8);bubble.style.top=top+'px';bubble.style.left=Math.max(12,Math.min(innerWidth-b.width-12,r.left+r.width/2-b.width/2))+'px';observe();}
const witnessPress=attachWitnessPress({show:showWitnessPeek,hide:hideWitnessPeek});
function chooseQuickWitness(id){if(!current.characters.some(p=>p.id===id))return;if(current.givens?.[id]){notify('Aquesta posició ja és coneguda. Mantén premut per llegir el testimoni.');return;}selected=id;notesMode=false;inspectMode=false;referenceKinds=[];referenceZones=[];renderGame();}
function notesToolbarMarkup(){if(!notesMode)return '';return `<section class="map-note-tools" aria-label="Marques sobre el mapa"><p><b>Marques generals</b> · Es mantenen quan canvies de personatge.</p><div><button data-note-tool="×" aria-pressed="${noteTool==='×'}">× Descarta</button><button data-note-tool="?" aria-pressed="${noteTool==='?'}">? Possible</button><button data-note-tool="erase" aria-pressed="${noteTool==='erase'}">Esborra</button><button data-action="clear-person-marks">Neteja les marques</button></div><small>Toca una X per treure-la. Es poden desfer; no són una validació.</small></section>`;}
function clearCurrentMarks(){const keys=Object.keys(s.marks).filter(key=>/^\d+,\d+$/.test(key)||key.startsWith('note:'));if(E.clearMarks(s,keys))updateAfterEdit('Marques esborrades. Ho pots desfer.');}
function inspectMarkup(){if(!inspectMode||!inspectCell)return '';const cell=inspectCell.split(',').map(Number),piece=E.furnitureAt(current,cell),z=Object.keys(current.zones).find(z=>current.zones[z].some(c=>E.same(c,cell)));return '<p class="legacy-notice map-inspection" role="status"><b>'+esc(current.zone_labels[z])+'</b> · '+esc(piece?piece.label:'Terra lliure')+'. '+(piece?.occupancy==='solid'?'Moble fix: no s’hi pot situar una persona.':'Casella ocupable.')+'</p>';}
function boardMarkup(){
 const layout=solutionView?E.solve(current)[0]:s.placements,n=current.grid.rows,total=n*96+48,inset=24/total*100,culprit=solutionView||['reveal','complete'].includes(s.phase)?E.culprit(current):null;
 const furniture=new Map(furnishingPlan(current).flatMap(p=>(p.cells||[[p.r,p.c]]).map(c=>[c.join(','),p])));
 const floorStyle=`--floor-x:${standingArea.x*100}%;--floor-y:${standingArea.y*100}%;--floor-w:${standingArea.width*100}%;--floor-h:${standingArea.height*100}%`;
 const cells=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++){
  const id=Object.keys(layout).find(id=>E.same(layout[id],[r,c])),p=current.characters.find(p=>p.id===id),key=`${r},${c}`,state=p?personState(s,current,id):null,noteKey=personalMarkKey(selected,key),note=mapMark(s.marks,key,selected);
  const blocked=!id&&Object.entries(layout).some(([other,cell])=>other!==selected&&(cell[0]===r||cell[1]===c));
  const zone=Object.keys(current.zones).find(z=>current.zones[z].some(cell=>E.same(cell,[r,c]))),mark=Object.values(current.landmarks||{}).find(m=>m.cells.some(cell=>E.same(cell,[r,c])));
  const piece=furniture.get(key),solid=piece?.occupancy==='solid',terrain=piece?.occupancy||'floor';
  const label=`Fila ${r+1}, columna ${c+1}. ${current.zone_labels[zone]}.${mark?' '+mark.label+'.':''}${piece?' '+lookFor(current,piece).label+'. '+(solid?'Moble fix: no transitable.':terrain==='seat'?'Hi pots seure o reposar.':'Espai transitable.'):''}${p?' '+p.name+'. '+state.label+'.':' Casella buida.'}`;
  cells.push(`<button class="cell ${blocked?'row-block':''} terrain-${terrain}" style="${floorStyle}" data-cell="${key}" ${referenceKinds.includes(piece?.kind)||referenceZones.includes(zone)?'data-reference="true"':''} data-terrain="${terrain}" aria-label="${esc(label)}" ${!inspectMode&&(solutionView||solid)?'aria-disabled="true"':''}>${p?`<span class="token ${selected===id?'selected':''} ${id===culprit?'culprit':''} ${state?.kind==='confirmed'?'confirmed':''}" ${current.givens?.[id]?'data-fixed="true"':`data-drag="${id}"`} aria-label="${esc(p.name)} · ${esc(state?.label)}">${face(id)}${state?.kind==='confirmed'?'<span class="confirmation-tick" aria-hidden="true">✓</span>':''}</span>`:note?`<span class="mark" data-note-scope="${note==='×'||s.marks[key]?'global':'person'}" aria-label="${note==='×'||s.marks[key]?'Marca general; toca per treure-la':'Marca de '+esc(person().name)}">${esc(note)}</span>`:''}</button>`);
 }
 return `${observationsEntryMarkup()}<div class="map-heading"><span>PLÀNOL DE L’ESCENA · ${n} × ${n}</span><span class="compass">N <span aria-hidden="true">↑</span></span></div>${quickPeopleMarkup()}${zoomToolsMarkup()}<div class="map-scroll" tabindex="0"><div class="map-canvas"><div class="map-frame ${strongGrid?'strong-grid':''}" data-testid="board">${mapArt(current)}<div class="cell-grid" style="--n:${n};inset:${inset}%">${cells.join('')}</div></div></div></div><div class="map-legend"><span><i class="event-dot"></i>Lloc del fet: <b>${esc(current.event_zone_name)}</b></span><span>Una persona per fila i columna</span>${current.deduction_model?`<span>${esc(current.deduction_guide)}</span>`:''}<span class="terrain-key">${current===christmasCase?'Vora de punts: casella ocupada per un objecte fix':'Mobles fixos: no · Catifes i seients: sí'}</span></div>${solutionView?`<div class="scene-reveal">La figura en vermell és ${current.characters.find(p=>p.id===culprit).name}, l’única persona a «${current.event_zone_name}».</div>`:''}<div class="selected-witness"><div class="portrait-drag" data-drag="${selected}">${face(selected)}</div><div class="selected-witness-copy" aria-live="polite"><b>Ara situes: ${esc(person().name)}</b><small>Toca una casella per situar el personatge.</small><p class="selected-testimony">${esc(person().testimony)}</p><small>${esc(personState(s,current,selected).label)}</small></div><button data-action="view-witnesses">Tots els testimonis</button></div>${notesToolbarMarkup()}<div class="map-tools"><button data-action="undo" ${!s.history.length||!E.canEdit(s)||solutionView?'disabled':''} aria-label="Desfés l’últim moviment">Desfer</button><button data-action="redo" ${!s.future.length||!E.canEdit(s)||solutionView?'disabled':''}>Refés</button><button data-action="marks" aria-pressed="${notesMode}" ${!E.canEdit(s)||solutionView?'disabled':''}>${notesMode?'Marques: sí':'Marques'}</button><button data-action="inspect-map" aria-pressed="${inspectMode}">${inspectMode?'Consulta: sí':'Consulta'}</button><button data-action="grid" aria-pressed="${strongGrid}">Retícula</button></div><p class="map-status" role="status">${inspectMode?'Toca una casella per consultar el seu objecte i l’estança. Torna a prémer Consulta per situar persones.':mapStatus()}</p>${inspectMarkup()}`;
}
function placeName(p){return s.placements[p.id]?'Canvia de lloc: '+p.name:'Situa '+(['roc','nil','teo','biel'].includes(p.id)?'en ':'la ')+p.name}

function peopleMarkup(){return '<div class="witness-list">'+current.characters.map(p=>{const state=personState(s,current,p.id);return `<article class="witness-card state-${state.kind} ${p.id===selected?'active':''}" data-witness="${p.id}"><div class="witness-heading"><div class="portrait-drag" ${current.givens?.[p.id]?'data-fixed="true"':`data-drag="${p.id}"`}>${face(p.id)}</div><div><h2>${esc(p.name)}</h2><span class="witness-state" data-person-state="${state.kind}">${esc(state.label)}</span></div></div><small>EL SEU TESTIMONI</small><p class="witness-testimony">${esc(p.testimony)}</p><p class="cross-clue-reminder">Combina’l amb les observacions ${current===christmasCase?'d’en Catxott':'d’en Puig'}.</p><div class="witness-buttons">${['scene21','scene22'].includes(current.deduction_model)?`<button data-reference-person="${p.id}">Veure referències</button>`:''}<button data-action="observations">Observacions</button><button class="primary" data-person="${p.id}" aria-pressed="${p.id===selected}" ${current.givens?.[p.id]||!E.canEdit(s)||solutionView?'disabled':''}>${current.givens?.[p.id]?'Posició coneguda':placeName(p)}</button>${!current.givens?.[p.id]&&s.placements[p.id]&&E.canEdit(s)&&!solutionView?`<button data-remove-person="${p.id}">Treu del plànol</button>`:''}</div></article>`}).join('')+'</div>'}

function cluesMarkup(){return `<div class="eyebrow">OBSERVACIONS ${current===christmasCase?'D’EN CATXOTT':'D’EN PUIG'} · PISTES OBLIGATÒRIES</div><h2 style="margin:8px 0">També formen part del cas.</h2><p class="notebook-message">Cal complir-les totes, juntament amb les cartes personals i les files i columnes. Les caselles de control només són anotacions teves.</p>${observationCardsMarkup()}<label for="notes" class="notes-label">El teu quadern</label><textarea id="notes" placeholder="Qui descarto? Quina pista em falta comprovar?">${esc(s.notes)}</textarea><p class="notebook-message">${settings.save?'El quadern es desa en aquest navegador.':'Notes conservades en aquesta pestanya.'}</p><button data-action="hint">Necessito una pista</button>`}

function localStoryMarkup(expanded=false){return `<section class="story-objective"><small>QUÈ CAL RESOLDRE</small><p>${esc(current.objective)}</p><p><strong>El senyal:</strong> ${esc(current.signal)}.</p></section><details class="local-background" ${expanded?'open':''}><summary>El lloc i la seva memòria</summary><p>${esc(current.local_context)}</p><p class="story-references">${(current.local_sources||[]).map(source=>`<a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.label)}</a>`).join(' · ')}</p><p class="notebook-message">El cas, els personatges i el plànol són ficticis. El rerefons del lloc està documentat.</p></details>`}
function contextMarkup(){return `<article class="case-context"><span class="eyebrow">${esc(current.venue)}</span><h2 style="margin-top:9px">L’instant que falta.</h2><p>${esc(current.intro)}</p>${localStoryMarkup(true)}<div class="event-box"><small>EL LLOC DEL FET</small><h3 style="margin:8px 0">${esc(current.event_zone_name)}</h3><p>La persona responsable hi era sola en l’instant del senyal.</p></div><div class="rule"><b>1</b><p>Una persona per fila i per columna. Les files van de nord a sud; les columnes, de ponent a llevant.</p></div><div class="rule"><b>2</b><p>Cada testimoni parla del mateix instant. Les exclusions i les relacions són literals. Les feines prèvies són context, no una prova de posició.</p></div><div class="rule"><b>3</b><p>Tens tres validacions. Cada persona nova ben situada dona un fragment de la paraula secreta.</p></div><button data-action="solution-password">Consulta la solució</button><p class="hint-label">Els llocs són reals. Els personatges, els fets i la distribució dels espais són ficticis.</p></article>`}
function renderGame(){
 witnessPress.cancel();hideWitnessPeek();
 if(mapController&&current){mapViews.set(mapController.viewKey||current.id+':'+current.layout_revision,mapController.capture());mapController.destroy();mapController=null;}cancelDrag();view='game';const previousTop=$('.dossier-content')?.scrollTop||0,previousMap=$('.map-panel')?.scrollTop||0,previousPlay=$('.play-layout')?.scrollTop||0,previousQuick=$('.quick-witnesses')?.scrollLeft||0,focusedCell=document.activeElement?.closest('[data-cell]')?.dataset.cell;
 const complete=Object.keys(s.placements).length,frag=E.fragments(current),word=current.characters.map(p=>s.confirmed[p.id]?frag[p.id]:'_'.repeat(frag[p.id].length)).join('·');
 const mainLabel=solutionView?'Torna a la partida':s.phase==='exhausted'?'Reinicia el cas':s.phase==='accuse'?'Veure el desenllaç':['reveal','complete'].includes(s.phase)?s.prize===null?'Tria el premi':'El teu premi':s.validated?'Obre el secret':'Valida';
 app.innerHTML=topbar(true)+`<section class="case-heading"><div><span class="eyebrow">${esc(current.town_name)} · CAS ${String(current.chapter).padStart(2,'0')}</span><h1>${esc(current.title)}</h1></div><div class="meta"><span class="difficulty">${current.difficulty} · ${current.grid.rows} × ${current.grid.rows}</span><button class="label-button" data-action="intro">Llegeix el cas</button></div></section><main class="play-layout witness-layout"><section class="map-panel" aria-label="Plànol del cas">${versionBanner()}${boardMarkup()}</section><section class="witness-section" aria-label="Tots els testimonis"><span class="eyebrow">${current.characters.length} PERSONATGES · TOTS ELS TESTIMONIS</span><h2>Qui era a cada lloc?</h2><div class="case-dossier"><section class="personal-witnesses">${peopleMarkup()}</section><section class="witness-evidence" aria-label="Proves i relacions">${cluesMarkup()}</section></div></section></main><footer class="game-footer"><div class="progress-group"><div><small>PARAULA SECRETA</small><div class="secret-word" aria-label="Fragments obtinguts: ${esc(word)}">${word}</div></div><div><small>VALIDACIONS</small><div class="attempts">${s.validations} de 3</div></div></div><div class="footer-actions">${!solutionView?`${current===christmasCase?'':'<button class="solution-link" data-action="solution-password">La solució</button>'}<button class="hint-button" data-action="hint">Una pista</button>`:''}<button class="primary" data-action="primary">${mainLabel}</button></div></footer>`;
 if($('.dossier-content'))$('.dossier-content').scrollTop=previousTop;$('.play-layout').scrollTop=previousPlay;$('.map-panel').scrollTop=previousMap;
 if(focusedCell)$(`[data-cell="${focusedCell}"]`)?.focus({preventScroll:true});
 if($('.quick-witnesses'))$('.quick-witnesses').scrollLeft=previousQuick;mountMapView();observe();
}
function updateAfterEdit(message){save();renderGame();if(message)notify(message)}
function scrollToMap(){const area=$('.play-layout');if(area)area.scrollTo({top:0,behavior:'auto'});$('.map-heading')?.setAttribute('tabindex','-1');$('.map-heading')?.focus({preventScroll:true})}
function selectPerson(id){floatingWitness=null;inspectMode=false;referenceKinds=[];referenceZones=[];if(current.givens?.[id]||!current.characters.some(p=>p.id===id))return;selected=id;notesMode=false;renderGame();scrollToMap()}
function changeTab(tab){if(tab==='map')scrollToMap();else $('.witness-section')?.scrollIntoView({block:'start'});observe()}
function openDialog(title,html,actions=[],mount){
 witnessPress.cancel();hideWitnessPeek();
 cancelDrag();if(dialog.open)dialog.close();$('#dialog-title').textContent=title;$('#dialog-body').innerHTML=html;
 if(actions.length){const row=document.createElement('div');row.className='dialog-actions';for(const a of actions){const b=document.createElement('button');b.textContent=a.label;b.className=a.primary?'primary':a.red?'red':'';b.addEventListener('click',a.run);row.append(b)}$('#dialog-body').append(row)}
 dialog.showModal();dialog.scrollTop=0;mount?.($('#dialog-body'));observe();
}
function closeDialog(){dialog.close();observe()}
$('#close-dialog').addEventListener('click',closeDialog);dialog.addEventListener('close',observe);
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}});
function showIntro(){
 if(current===christmasCase){
  openDialog(current.title,`<section class="puig-welcome"><img class="christmas-guide" src="assets/catxott-nadal25.webp" width="480" height="480" alt="Retrat il·lustrat d’en Catxott"><div class="puig-bubble"><span class="eyebrow">EN CATXOTT ET POSA AL DIA</span><p>${esc(current.puig_welcome)}</p><p><strong>Instruccions:</strong> ${esc(current.christmas_instruction)}</p></div></section><p>${esc(current.objective)}</p><p class="notebook-message">Nou convidats, una persona per fila i columna i tres validacions.</p>`,[{label:'Som-hi, obre el plànol',primary:true,run:closeDialog}]);
  return;
 }
 const resumed=A.started(s);
 openDialog(current.title,`<section class="puig-welcome" aria-label="La benvinguda d’en Puig"><img class="puig-guide" src="assets/puig-v13.webp" alt="En Puig: gos blanc amb taques fosques, morro pigallat i arnès lila" width="280" height="320"><div class="puig-bubble"><span class="eyebrow">EN PUIG ET POSA AL DIA</span><p>${esc(current.puig_welcome)}</p>${resumed?`<small class="resume-message">${s.phase==='complete'?'Aquest cas ja el tens resolt. Pots tornar a mirar-lo!':'Tornem-hi! He guardat la reconstrucció tal com l’has deixada.'}</small>`:''}</div></section><div class="welcome-place">${current.chapter===1?'<img src="assets/fmp-logo.png" alt="Logotip de la Festa Major Popular de Capellades" width="52" height="52">':''}<span>${esc(current.town_name)}<br><b>${esc(current.venue)}</b></span></div><p class="notebook-message">${current.characters.length} persones · ${current.grid.rows} × ${current.grid.rows} · tres validacions</p><details class="campaign-recap"><summary>El fil de la història</summary><p>${esc(current.chapter===1?C.CAMPAIGN_PREMISE:C.recap(current,campaignIds()))}</p></details><details class="welcome-story"><summary>Llegeix el cas complet</summary><div class="intro-panorama">${scene(current,{mini:true})}</div><p>${esc(current.intro)}</p>${localStoryMarkup()}<p><b>El lloc del fet és «${esc(current.event_zone_name)}».</b> La persona responsable hi era sola.</p></details>`,[{label:'Som-hi, obre el plànol',primary:true,run:closeDialog}]);
}
function showProfile(){const p=person();openDialog(p.name+' · '+p.role,`<div class="dialog-portrait">${face(p.id)}</div><p>${esc(p.description)}</p><p class="person-bio">${esc(p.appearance)}</p><div style="clear:both"></div><small>EL SEU TESTIMONI</small><blockquote class="testimony">«${esc(p.testimony)}»</blockquote>`,[{label:'Situa '+p.name+' al mapa',primary:true,run:()=>{closeDialog();changeTab('map')}},{label:'Tanca',run:closeDialog}])}
function primary(){
 if(solutionView){solutionView=false;renderGame();return}
 if(s.phase==='exhausted'){restart();return}
 if(s.phase==='accuse'){showEnding();return}
 if(['reveal','complete'].includes(s.phase)){showPrizes();return}
 if(s.validated){passwordDialog(false);return}
 if(Object.keys(s.placements).length!==current.characters.length){notify('Col·loca totes les persones abans de validar. Aquesta acció no consumeix cap intent.');return}
 openDialog('Validar aquesta reconstrucció?',`<p>Faràs servir la validació <b>${s.validations+1} de 3</b>. Cada persona nova ben situada et donarà el seu fragment. Els encerts repetits no donen fragments nous.</p><p>Recorda complir també totes les observacions ${current===christmasCase?'d’en Catxott':'d’en Puig'}. Les cartes personals, per si soles, no són totes les pistes.</p>`,[{label:'Confirma la validació',primary:true,run:()=>{const result=E.validate(s,current);save();closeDialog();renderGame();showValidation(result)}},{label:'Continua investigant',run:closeDialog}]);
}
function showValidation(result){
 if(current===christmasCase&&result.complete&&E.finishCase(s,current,E.PASSWORD)){
  showChristmasPrize();
  return;
 }
 const parts=E.fragments(current);let text=result.error?`<p>${esc(result.error)}</p>`:result.awards.length?`<p>${result.awards.length===1?'Una persona nova ben situada.':result.awards.length+' persones noves ben situades.'} Aquests són els fragments nous:</p>${result.awards.map(id=>`<div class="award-row"><span>${current.characters.find(p=>p.id===id).name}</span><strong class="fragment">${parts[id]}</strong></div>`).join('')}`:'<p>No hi ha encerts nous. Les confirmacions i els fragments anteriors es conserven.</p>';const confirmed=current.characters.filter(p=>s.confirmed[p.id]);if(confirmed.length)text+=`<section class="validation-confirmations"><b>Confirmacions acumulades: ${confirmed.length} de ${current.characters.length}</b><p>${confirmed.map(p=>esc(p.name)).join(' · ')}</p><small>El mapa i les targetes les recorden. Si mous una persona confirmada, s’indica que has canviat la seva posició.</small></section>`;if(result.spent&&result.issues?.length)text+=`<section class="validation-issues"><h3>Pistes que aquesta reconstrucció contradiu</h3><ul>${result.issues.map(q=>`<li>${esc(q.text)}</li>`).join('')}</ul></section>`;text+=`<p>${result.complete?'Totes les persones són al lloc correcte. Uneix els fragments per obrir el secret.':result.exhausted?'Has esgotat les tres validacions. Reinicia el cas per tornar-ho a intentar.':'Repassa conjuntament cartes i observacions. Les confirmacions ja obtingudes es mantenen.'}</p>`;openDialog(result.complete?'Tot quadra.':result.exhausted?'Aquest fil s’ha acabat.':'Resultat de la validació',text,[{label:result.complete?'Escriu la contrasenya':result.exhausted?'Reinicia el cas':'Torna al plànol',primary:true,run:()=>{closeDialog();if(result.complete)passwordDialog(false);else if(result.exhausted)restart()}}]);}

function passwordDialog(forSolution){
 if(forSolution&&current===christmasCase)return;
 openDialog(forSolution?'La solució, sota clau':'Obre el secret',`<p>${forSolution?'La consulta completa demana la contrasenya. No altera la teva partida ni consumeix validacions.':'Escriu la paraula que has reconstruït amb els fragments.'}</p><form id="password-form"><label for="password" class="field-label">Contrasenya</label><input id="password" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" required><p id="password-error" class="form-error" role="alert"></p><button class="primary" type="submit">${forSolution?'Mostra la solució':'Obre el secret'}</button></form>`,[],root=>{
  $('#password-form',root).addEventListener('submit',event=>{event.preventDefault();const value=$('#password',root).value;
   if(forSolution?value.trim()===E.PASSWORD:E.finishCase(s,current,value)){closeDialog();if(forSolution){solutionView=true;mobileTab='map'}else save();renderGame();if(!forSolution)showEnding()}
   else{$('#password-error',root).textContent='La contrasenya no coincideix. Revisa majúscules i fragments.';$('#password',root).select()}
  });setTimeout(()=>$('#password')?.focus(),50);
 });
}
function showEnding(){if(s.phase==='accuse'&&!E.finishCase(s,current))return;if(!['reveal','complete'].includes(s.phase))return;save();renderGame();openDialog('Cas resolt.',`<span class="end-stamp">TOT QUADRA</span><p>${esc(current.reveal_text)}</p>${postCaseMarkup()}<p>${esc(current.characters.find(p=>p.id===s.accused)?.name)} era l’única persona a «${esc(current.event_zone_name)}». El mapa reconstrueix l’instant i assenyala la persona responsable en vermell.</p>`,[{label:s.prize===null?'Tria el premi':'El teu premi',primary:true,run:showPrizes},{label:'Quadern d’en Puig',run:showCampaign},{label:'Mira la reconstrucció',run:closeDialog}]);}

function showPrizes(){
 if(current===christmasCase){showChristmasPrize();return;}
 if(s.prize!==null){openDialog('El teu premi',`<span class="end-stamp">CAS TANCAT</span><h3>${E.PRIZES[s.prize]}</h3>${postCaseMarkup()}<p style="margin-top:15px">Un únic premi per aquest cas. Ha quedat triat.</p>`,[...(current.next_case_id?[{label:'Segueix la campanya',primary:true,run:()=>{save();closeDialog();chooseCase(current.next_case_id)}}]:[]),{label:'Quadern d’en Puig',primary:!current.next_case_id,run:showCampaign},{label:'Els altres casos',primary:false,run:()=>{closeDialog();renderCatalogue()}},{label:'Tanca',run:closeDialog}]);return}
 openDialog('Un cas resolt es mereix un premi.',`<p>Tria’n un. Quan el confirmis, quedarà vinculat a aquest cas.</p><div class="prize-list">${E.PRIZES.map((p,i)=>`<button data-prize="${i}">${p}</button>`).join('')}</div>`,[],root=>$$('[data-prize]',root).forEach(button=>button.addEventListener('click',()=>{const index=Number(button.dataset.prize);openDialog('Aquest és el teu premi?',`<h3>${E.PRIZES[index]}</h3><p style="margin-top:14px">La tria és única per aquest cas.</p>`,[{label:'Confirma el premi',primary:true,run:()=>{if(E.choosePrize(s,index)){save();renderGame();showPrizes()}}},{label:'Tria’n un altre',run:showPrizes}])})));
}
function restart(){openDialog('Tornar a començar?',`<p>Reiniciaràs aquest cas: es buidaran les posicions, les notes i els fragments i tornaràs a tenir tres validacions.</p>`,[{label:'Reinicia el cas',red:true,run:()=>{if(current.legacy_session){readArchives();archivedSessions.set(archiveKey(current),JSON.stringify(s));if(settings.save)try{localStorage.setItem('lauroku-archives20',JSON.stringify(Object.fromEntries(archivedSessions)))}catch{notify('No s’ha pogut conservar la partida anterior.');return;}current=latestCases.find(d=>d.id===current.id);cases=cases.map(d=>d.id===current.id?current:d);scenes.delete(current.id);selected=current.characters.find(p=>!current.givens?.[p.id])?.id||current.characters[0].id;}s=E.createSession(current);sessions.set(current.id,s);solutionView=false;notesMode=false;save();closeDialog();renderGame();showIntro()}},{label:'Conserva la partida',run:closeDialog}])}
function showHint(){if(['scene21','scene22'].includes(current.deduction_model)){const r=(current.deduction_model==='scene22'?deduceRevised:deduceScene)(current),steps=r.trace.filter(t=>t.after===1),step=steps[s.hints%steps.length]||r.trace[0];s.hints++;save();const p=current.characters.find(p=>p.id===step.person);openDialog('Estira aquest fil.',`<p>Repassa els llocs possibles de ${esc(p.name)}.</p><p>${esc(step.reason)}</p><p class="notebook-message">Aquesta deducció combina les pistes visibles. No consumeix cap validació ni assenyala la casella correcta.</p>`,[{label:'Continua investigant',primary:true,run:closeDialog}]);return;}if(current.deduction_model){const report=deduce(current),steps=report.trace.filter(t=>t.after===1),step=steps[s.hints%steps.length];s.hints++;save();const p=current.characters.find(p=>p.id===step.person),other=current.characters.find(p=>p.id===step.against);openDialog('Estira aquest fil.',`<p>Repassa el testimoni de ${esc(p.name)} i el de ${esc(other.name)}. ${step.rules.length?'Creua la relació entre aquestes dues persones amb els llocs que admeten els testimonis.':'Comprova quina fila o columna ja ocupa l’altra persona. Aquesta línia queda descartada per a la resta.'}</p><p class="notebook-message">Abans de combinar aquestes pistes hi havia ${step.before} possibilitats per a ${esc(p.name)}. Només n’ha de quedar una. No consumeix cap validació.</p>`,[{label:'Continua investigant',primary:true,run:closeDialog}]);return;}const clues=current.clues.slice(current.characters.length);const clue=clues[s.hints%clues.length];s.hints++;save();openDialog('Estira aquest fil.',`<p>${esc(clue?.text||'Comença per les marques del terra que cita cada persona.')}</p><p class="notebook-message">${current.grid.rows===5?'Compara primer les files i les columnes. Una persona ben situada et permet descartar altres llocs.':'Una distància no imposa una direcció. Si hi ha una fila entremig, la diferència de files és dos.'} Aquesta ajuda no consumeix cap validació ni mostra una posició de la solució.</p>`,[{label:'Continua investigant',primary:true,run:closeDialog}])}
function showHelp(){openDialog('Com es juga',`<p>Reconstrueix l’instant del senyal. Tots els testimonis són certs; cal interpretar-los junts.</p><div class="help-grid"><div><strong>1. Escolta.</strong>Llegeix tots els testimonis que tens sota el mapa.</div><div><strong>2. Situa.</strong>Arrossega el retrat o toca una casella. Una persona per fila i columna.</div><div><strong>3. Contrasta.</strong>Llegeix també les observacions d’en Puig. Són pistes obligatòries.</div></div><p>El nord és a dalt. Ponent és a l’esquerra. Una diferència de dues files deixa una fila entremig. «Entre» no vol dir necessàriament al mig exacte.</p><p>Els mobles fixos, les tines i els testos bloquegen la seva casella. Les catifes són transitables; als llits, bancs i cadires hi pots situar una persona asseguda o reposant. Els escenaris també admeten persones. Les caselles buides, les catifes i les tarimes són espais on pots situar personatges.</p><p>Tens tres validacions confirmades. Una reconstrucció incompleta no en gasta cap. Cada persona nova ben situada dona el seu fragment una sola vegada. Si els intents s’acaben, reinicia el cas.</p><p>Uneix els fragments, escriu Amsterdam i llegeix directament el desenllaç. Després podràs triar el premi. La consulta directa de la solució també demana contrasenya.</p><p class="notebook-message">Mòbil: prem «Situa» al testimoni que vulguis. Tornaràs al mapa per tocar la casella. Teclat: 1–9 trien persona, les fletxes recorren el plànol i Enter situa. Ctrl+Z desfà; Ctrl+Y refà. Esc tanca finestres.</p>`,[{label:'Entesos',primary:true,run:closeDialog}])}
function showSettings(){openDialog('El teu quadern',`<label class="option-row"><input id="save-setting" type="checkbox" ${settings.save?'checked':''}><span><strong>Desa les partides en aquest navegador</strong><br><span class="muted">Una partida independent per cas. Si ho desactives, el progrés només es manté mentre aquesta pestanya és oberta.</span></span></label>${!storageAvailable?'<p class="storage-warning">Aquest navegador ha bloquejat l’emmagatzematge.</p>':''}<p class="notebook-message">La versió anterior es conserva al projecte. Aquesta edició 2D comença una col·lecció nova i no esborra les partides antigues.</p>${current?'<button id="restart-setting">Reinicia aquest cas</button>'+(current===christmasCase?'':'<button id="solution-setting" style="margin-left:8px">Consulta la solució</button>'):''}`,[],root=>{
  $('#save-setting',root).addEventListener('change',event=>{settings.save=event.target.checked;try{localStorage.setItem('murdoku-prop-save',settings.save?'yes':'no');if(!settings.save){localStorage.removeItem(C.STORAGE_KEY);for(const d of cases)localStorage.removeItem('murdoku-prop-'+d.id)}}catch{storageAvailable=false}if(settings.save)saveAllSessions();notify(settings.save?'Guardat local activat.':'Guardat local desactivat.');});
  $('#restart-setting',root)?.addEventListener('click',restart);$('#solution-setting',root)?.addEventListener('click',()=>passwordDialog(true));
 });}
function showCredits(){openDialog('Llocs reals. Històries inventades.',`<p>Direcció visual: plànols en 2D amb trames, contorns i ombres curtes. Retrats i elements de mobiliari generats amb IA i dirigits per a aquesta edició. En Puig s’ha il·lustrat a partir de les fotografies aportades. El logotip de la FMP és el que s’ha facilitat per a aquest cas.</p><p>La referència aportada és un trencaclosques de <a href="https://murdoku.com" target="_blank" rel="noopener">Murdoku, de Manuel Garand</a>. Aquesta és una adaptació independent; no reprodueix les il·lustracions del PDF.</p><p>Referències dels llocs: <a href="https://www.capellades.cat/el-municipi/equipaments/museu-moli-paperer-decapellades.html" target="_blank" rel="noopener">Museu Molí Paperer i la Bassa</a>; <a href="https://www.turismevilafranca.com/organitzat/un-dia-vilafranca" target="_blank" rel="noopener">patrimoni de Vilafranca</a>; <a href="https://visit.calafell.cat/llocs-dinteres/" target="_blank" rel="noopener">patrimoni de Calafell</a>.</p><p class="notebook-message">Personatges i successos ficticis. Els plànols són escenes de joc, no reproduccions arquitectòniques. Fonts: DM Sans i Bricolage Grotesque; llicències incloses amb el projecte.</p>`,[{label:'Tanca',run:closeDialog}])}
const actions={'christmas-gift':showChristmasGift,'zoom-in':()=>mapController?.zoomBy(1.25),'zoom-out':()=>mapController?.zoomBy(.8),'map-fit':()=>{mapController?.reset();$('.map-scroll')?.scrollIntoView({block:'nearest'})},observations:showObservations,'close-witness':()=>{floatingWitness=null;renderGame()},'clear-person-marks':clearCurrentMarks,'inspect-map':()=>{inspectMode=!inspectMode;inspectCell=null;renderGame()},'upgrade-case':()=>switchVersion(latestCases.find(d=>d.id===current.id)),'saved-versions':showSavedVersions,'view-witnesses':()=>$('.witness-section')?.scrollIntoView({block:'start'}),campaign:showCampaign,home:()=>{save();current=null;s=null;closeDialog();renderCatalogue()},help:showHelp,settings:showSettings,credits:showCredits,intro:showIntro,profile:showProfile,primary,hint:showHint,'solution-password':()=>passwordDialog(true),'place-selected':()=>{changeTab('map');notify('Toca una casella per situar '+person().name)},remove:()=>{if(E.remove(s,selected))updateAfterEdit('Persona retornada al quadern.')},undo:()=>{if(E.undo(s))updateAfterEdit()},redo:()=>{if(E.undo(s,true))updateAfterEdit()},marks:()=>{notesMode=!notesMode;inspectMode=false;floatingWitness=null;renderGame()},grid:()=>{strongGrid=!strongGrid;renderGame()},zoom:()=>{if((mapController?.capture().scale||1)>1)mapController.reset();else mapController?.zoomBy(2)}};
document.addEventListener('click',event=>{
 if(drag?.moved)return;const target=event.target.closest('[data-quick-person],[data-note-tool],[data-reference-person],[data-action],[data-case],[data-filter],[data-person],[data-remove-person],[data-tab],[data-dossier],[data-cell],[data-drag]');if(!target)return;
 if(target.dataset.quickPerson){chooseQuickWitness(target.dataset.quickPerson);return;}if(target.dataset.noteTool){noteTool=target.dataset.noteTool;renderGame();return;}if(target.dataset.referencePerson){showReferences(target.dataset.referencePerson);return;}if(target.dataset.action){actions[target.dataset.action]?.();return}
 if(target.dataset.case){chooseCase(target.dataset.case);return}
 if(target.dataset.filter){filter=target.dataset.filter;renderCatalogue();return}
 if(target.dataset.removePerson){if(E.remove(s,target.dataset.removePerson))updateAfterEdit();return}
 if(target.dataset.person){selectPerson(target.dataset.person);return}
 if(target.dataset.tab){changeTab(target.dataset.tab);return}
 if(target.dataset.dossier){dossierTab=target.dataset.dossier;if(isMobile())mobileTab=dossierTab==='context'?'clues':dossierTab;renderGame();return}
 if(target.dataset.cell){cellClick(target.dataset.cell);return}
 if(target.dataset.drag)selectPerson(target.dataset.drag);
});
function cellClick(key){if(mapController?.busy())return;if(inspectMode){inspectCell=key;renderGame();return;}if(solutionView)return;const cell=key.split(',').map(Number),occupant=Object.keys(s.placements).find(id=>E.same(s.placements[id],cell));
 const crosses=crossKeysAt(s.marks,key);if(crosses.length){if(E.clearMarks(s,crosses))updateAfterEdit();return;}
 if(notesMode&&occupant){notify('Aquesta casella ja té una persona. Les marques s’apliquen a caselles buides.');return;}if(notesMode){if(noteTool==='erase')E.clearMarks(s,annotationKeysAt(s.marks,key));else E.mark(s,key,noteTool);updateAfterEdit();return}
 if(!E.canOccupy(current,cell)){notify('Aquest moble ocupa la casella. Tria terra lliure, una catifa o un seient.');return}
 if(occupant){selectPerson(occupant);return}
 if(E.place(s,current,selected,cell))updateAfterEdit();else notify(s.validated?'La reconstrucció ja està validada.':'Aquesta partida ja no es pot editar.');
}
document.addEventListener('input',event=>{if(event.target.id==='notes'){s.notes=event.target.value;save();observe()}});
document.addEventListener('change',event=>{
 if(event.target.id==='person-picker')selectPerson(event.target.value);
 if(event.target.dataset.clue!==undefined){const i=event.target.dataset.clue,checked=event.target.checked;s.marks['clue-'+i]=checked;for(const input of $$('[data-clue="'+i+'"]')){input.checked=checked;input.closest('.clue-card').classList.toggle('checked',checked)}save();observe()}
});
function clearDrag(){const ghost=$('#drag-ghost');ghost.hidden=true;document.body.classList.remove('dragging');$$('.drop-ok,.drop-no').forEach(c=>c.classList.remove('drop-ok','drop-no'))}
function cancelDrag(){drag=null;clearDrag()}
document.addEventListener('pointerdown',event=>{
 suppressClickUntil=0;
 const target=event.target.closest('[data-drag]');if(mapController?.busy()||!target||event.button!==0||!s||!E.canEdit(s)||solutionView||inspectMode||dialog.open)return;
 drag={id:target.dataset.drag,pointer:event.pointerId,x:event.clientX,y:event.clientY,moved:false,target};
});
document.addEventListener('pointermove',event=>{
 if(mapController?.busy()){cancelDrag();return;}if(!drag||drag.pointer!==event.pointerId)return;
 if(!drag.moved&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8)return;
 if(!drag.moved){drag.moved=true;selected=drag.id;const ghost=$('#drag-ghost');ghost.innerHTML=face(drag.id);ghost.hidden=false;document.body.classList.add('dragging');if(isMobile()||drag.target.closest('[data-witness]'))changeTab('map')}
 event.preventDefault();const ghost=$('#drag-ghost');ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';
 $$('.drop-ok,.drop-no').forEach(c=>c.classList.remove('drop-ok','drop-no'));const cell=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-cell]');
 if(cell){const destination=cell.dataset.cell.split(',').map(Number),occupied=Object.entries(s.placements).some(([id,pos])=>id!==drag.id&&E.same(pos,destination));cell.classList.add(occupied||crossKeysAt(s.marks,cell.dataset.cell).length||!E.canOccupy(current,destination)?'drop-no':'drop-ok')}
},{passive:false});
document.addEventListener('pointerup',event=>{
 if(mapController?.busy()){cancelDrag();return;}if(!drag||event.pointerId!==drag.pointer)return;const old=drag;drag=null;clearDrag();if(!old.moved)return;
 event.preventDefault();suppressClickUntil=performance.now()+400;
 const cell=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-cell]');
 if(cell){if(crossKeysAt(s.marks,cell.dataset.cell).length){notify('Treu primer la X tocant-la.');return;}if(E.place(s,current,old.id,cell.dataset.cell.split(',').map(Number))){notesMode=false;selected=old.id;updateAfterEdit(old.id===selected?'Persona situada.':'Moviment completat.')}else notify(E.canOccupy(current,cell.dataset.cell.split(',').map(Number))?'Casella ocupada. El moviment es conserva al lloc anterior.':'Aquest moble no és transitable. El personatge es queda al lloc anterior.')}
 else notify('Moviment cancel·lat. La persona es queda on era.');
});
let suppressClickUntil=0;
document.addEventListener('click',event=>{if(performance.now()<suppressClickUntil){event.stopImmediatePropagation();event.preventDefault()}},true);
document.addEventListener('pointercancel',cancelDrag);window.addEventListener('blur',cancelDrag);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrag()});
window.addEventListener('pointerout',event=>{if(drag&&!event.relatedTarget)cancelDrag()});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&drag){cancelDrag();notify('Moviment cancel·lat.');return}
 if(dialog.open||view!=='game'||event.target.matches('input,textarea,select'))return;
 if(event.ctrlKey&&(event.key.toLowerCase()==='z'||event.key.toLowerCase()==='y')){event.preventDefault();if(E.undo(s,event.key.toLowerCase()==='y'||event.shiftKey))updateAfterEdit();return}
 if(/^[1-9]$/.test(event.key)){const p=current.characters[Number(event.key)-1];if(p)selectPerson(p.id)}
 const cell=event.target.closest('[data-cell]');if(cell&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)){
  event.preventDefault();let [r,c]=cell.dataset.cell.split(',').map(Number);r+=event.key==='ArrowDown'?1:event.key==='ArrowUp'?-1:0;c+=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;r=Math.min(current.grid.rows-1,Math.max(0,r));c=Math.min(current.grid.rows-1,Math.max(0,c));$(`[data-cell="${r},${c}"]`)?.focus();
 }
});
function observe(){if(!new URLSearchParams(location.search).has('qa'))return;window.__murdokuQA=Object.freeze({build:'0.27.0-nadal',mapView:mapController?.capture(),marks:structuredClone(s?.marks||{}),floatingWitness,revision:current?.puzzle_revision,view,caseId:current?.id,selected,validations:s?.validations||0,placements:structuredClone(s?.placements||{}),confirmed:structuredClone(s?.confirmed||{}),phase:s?.phase,notes:s?.notes,prize:s?.prize,solutionView,modal:dialog.open,dragging:!!drag?.moved,mobileTab})}
window.addEventListener('resize',()=>{cancelDrag();observe()});
// Measure the fitted map only after the two existing web fonts are ready.
await Promise.allSettled([document.fonts.load('16px Body'),document.fonts.load('700 24px Display')]);
renderCatalogue();

function calendarAvailabilityKey() {
 return A.dateKey() + ':' + christmasReleased();
}
let calendarKey = calendarAvailabilityKey();
function refreshCalendarAvailability() {
 const key = calendarAvailabilityKey();
 if (key === calendarKey) return;
 calendarKey = key;
 if (view === 'catalogue') renderCatalogue();
}
setInterval(refreshCalendarAvailability, 30000);
document.addEventListener('visibilitychange', () => {
 if (!document.hidden) refreshCalendarAvailability();
});
