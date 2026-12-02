import {sprites15} from './sprites-v15.js?v=15';
import {sprites16} from './sprites-v16.js?v=16';
import {sprites17} from './sprites-v17.js?v=17';
import {roomColors,atmosphere} from './scenography.js?v=16';
import {lookFor,architecture,floorMaterial} from './scene-layout.js?v=20';
export {lookFor} from './scene-layout.js?v=20';
const ink='#293349',faces=['bruna','roc','lluna','nil','ona','ada','teo','greta','biel'];let sequence=0;
export const palettes={capellades:['#b7d4c8','#c5d6e9','#d5c7e1','#e5cfc0','#d4dcb9','#dcd4ab'],vilafranca:['#c7d6e8','#d9c5df','#bad8d4','#e6cebd','#d3dcbb','#dfd5ad'],calafell:['#bad8dd','#e2d4b6','#c9cbe7','#dfc7d4','#c4d9c0','#d5ddbd']};
const legacy=['vat','barrel','table','rack','paper','rug','plant','bench','amphora','boat','loom','grapes','fountain','crate','lantern','books','bookshelf','cabinet','chair','sofa','paperpress','toolboard','rope','net','fish','pastries','telescope','camera','winepress','sluice','kiln','trellis','stage','speaker','bar','picnic','programme','bunting','water','foldingchair','coca','cups','mixer','festivalbench','planetree','volunteers','cloth','flowers'];
palettes.fontrubi=['#c4dace','#d5c8df','#bad8d8','#e7c9ba','#d4dcba','#dcd1ae'];
export const props=[...legacy,'bed',...Object.keys(sprites16),...Object.keys(sprites17)];
export const standingArea={x:.21,y:.40,width:.58,height:.58};
export function portrait(id){const i=Math.max(0,faces.indexOf(id));return `<svg xmlns="http://www.w3.org/2000/svg" class="flat-face" viewBox="${i%3+.012} ${Math.floor(i/3)+.012} .976 .976" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><image href="assets/portraits-v10.webp" width="3" height="3" preserveAspectRatio="none"/></svg>`}
export function prop(kind){const clip='sprite16-'+sequence++,p=sprites17[kind]||sprites16[kind]||sprites15[kind];let graphic;
 if(p){const k=88/Math.max(p.w,p.h);graphic=`<image href="assets/${p.asset}.webp" x="${(-p.x-p.w/2)*k}" y="${(-p.y-p.h/2)*k}" width="${p.aw*k}" height="${p.ah*k}" preserveAspectRatio="none"/>`}
 else{const i=Math.max(0,legacy.indexOf(kind)),local=i%16;graphic=`<image href="assets/${i<16?'props-v10':i<32?'furnishings-v10':'festival-v12'}.webp" x="${-48-local%4*96}" y="${-48-Math.floor(local/4)*96}" width="384" height="384" preserveAspectRatio="none"/>`}
 return `<defs><clipPath id="${clip}" clipPathUnits="userSpaceOnUse"><rect x="-48" y="-48" width="96" height="96"/></clipPath></defs><g clip-path="url(#${clip})" aria-hidden="true">${graphic}${kind==='programme'?'<image href="assets/fmp-logo.png" x="-18" y="-16" width="36" height="36"/>':''}</g>`;
}
export function furnishingPlan(d){return d.furnishings||[]}
export function ambientStrip(){return ''}
function mix(hex,amount){const v=hex.slice(1).match(/../g).map(x=>Math.round(parseInt(x,16)*(1-amount)+255*amount));return '#'+v.map(x=>x.toString(16).padStart(2,'0')).join('')}
function zoneLabel(d,z,index,P,S,color,occupied){
 const cells=d.zones[z],free=cells.filter(c=>!occupied.has(c.join(','))),runs=[];
 for(const r of [...new Set((free.length?free:cells).map(c=>c[0]))].sort((a,b)=>a-b)){const cols=(free.length?free:cells).filter(c=>c[0]===r).map(c=>c[1]).sort((a,b)=>a-b);let run=[];for(const c of cols){if(run.length&&c!==run.at(-1)+1){runs.push({r,cols:run});run=[]}run.push(c)}if(run.length)runs.push({r,cols:run})}
 const text=d.zone_labels[z].toLocaleUpperCase('ca'),need=text.length*6.4+18,run=runs.find(a=>a.cols.length*S-10>=need)||runs.sort((a,b)=>b.cols.length-a.cols.length||a.r-b.r)[0],width=Math.min(need,run.cols.length*S-10),x=P+(run.cols[0]+run.cols.length/2)*S,y=P+run.r*S+3;
 const lines=[''];for(const word of text.split(' ')){const i=lines.length-1;if(lines[i]&&(lines[i]+' '+word).length*6.2>width-12)lines.push(word);else lines[i]+=(lines[i]?' ':'')+word}const h=lines.length*13+5;
 return `<g class="zone-label" data-zone-color="${color}"><rect x="${x-width/2}" y="${y}" width="${width}" height="${h}" rx="7" fill="${mix(color,.60)}" stroke="${color}" stroke-width="1.5"/>${lines.map((line,i)=>`<text x="${x}" y="${y+12+i*13}" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="12">${line}</text>`).join('')}${z===d.event_zone?`<circle cx="${x+width/2-4}" cy="${y+4}" r="3" fill="#ba5668"/>`:''}</g>`;
}
export function scene(d,{mini=false}={}){
 const n=d.grid.rows,S=96,P=24,W=n*S+48,id='room16-'+sequence++,outdoor=d.architecture?.open||['festival','festa','bassa'].includes(d.atmosphere_theme),colors=roomColors(d,palettes[d.town]),plan=furnishingPlan(d),occupied=new Set(plan.map(p=>[p.r,p.c].join(',')));let defs='',floors='',grid='',labels='',landmarks='';
 Object.entries(d.zones).forEach(([z,cells],i)=>{const color=colors[i],path=cells.map(([r,c])=>`M${P+c*S} ${P+r*S}h96v96h-96z`).join('');defs+=`<linearGradient id="${id}-${i}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${mix(color,.22)}"/><stop offset="1" stop-color="${color}"/></linearGradient>`;floors+=`<path data-zone-floor="${z}" d="${path}" fill="url(#${id}-${i})"/>${d.architecture?floorMaterial(d,z,P,S,id):''}`;if(!mini)labels+=zoneLabel(d,z,i,P,S,color,occupied)});
 for(let i=0;i<=n;i++)grid+=`M${P+i*S} ${P}v${n*S}M${P} ${P+i*S}h${n*S}`;
 for(const [i,mark]of Object.values(d.landmarks||{}).entries())for(const [r,c]of mark.cells)landmarks+=`<rect class="clue-floor" x="${P+c*S+5}" y="${P+r*S+5}" width="86" height="86" rx="15" fill="${colors[i]}" fill-opacity=".35" stroke="${ink}" stroke-opacity=".22" stroke-width="1.5" stroke-dasharray="3 5"/>`;
 const objects=plan.map(p=>{const look=lookFor(d,p),span=look.span,fy=p.kind==='bookshelf'||p.kind==='cabinet'?.48:.55;return `<g data-prop="${p.kind}" data-display-prop="${look.kind}" data-occupancy="${p.occupancy}" transform="translate(${P+(p.c+.5)*S} ${P+(p.r+fy)*S}) scale(${span})"><rect data-furniture-footprint="${p.r},${p.c}" x="-48" y="-48" width="96" height="96" fill="transparent"/>${prop(look.kind)}</g>`}).join('');
 const board=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" class="flat-map" data-outdoor="${outdoor}" data-furnishing-count="${plan.length}" role="img" aria-label="Plànol il·lustrat de ${d.venue}"><defs>${defs}<pattern id="${id}-grain" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="5" cy="8" r=".6" fill="#344b58" opacity=".08"/><circle cx="18" cy="19" r=".8" fill="#fff" opacity=".15"/></pattern></defs><rect width="${W}" height="${W}" fill="${outdoor?'#bfd3c6':'#7b8da3'}"/><rect x="18" y="18" width="${n*S+12}" height="${n*S+12}" rx="5" fill="#95a9a7" stroke="${ink}" stroke-width="2"/>${floors}<rect x="${P}" y="${P}" width="${n*S}" height="${n*S}" fill="url(#${id}-grain)"/><path d="${grid}" stroke="#52677c" stroke-width="1" opacity=".24" fill="none"/>${atmosphere(d,P,S)}${landmarks}${objects}${architecture(d,P,S)}${boundaryClues(d,P,S)}${labels}</svg>`;
 return board;
}
export function panorama(town){return `<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="${palettes[town][0]}"/><g transform="translate(160 90) scale(1.5)">${prop(town==='capellades'?'paperpress':town==='vilafranca'?'barrel':'amphora')}</g></svg>`}

function boundaryClues(d,P,S){if(!d.visual_landmarks)return '';return '<g data-visual-boundary="'+d.visual_landmarks.kind+'">'+d.visual_landmarks.fronts.map(([r,c])=>{const x=P+(c+.5)*S,y=P+10;return d.visual_landmarks.kind==='window'?`<g data-window-front="${r},${c}"><rect x="${x-25}" y="${y-15}" width="50" height="27" rx="3" fill="#d5e8e7" stroke="#293349" stroke-width="3"/><path d="M${x} ${y-14}v25m-24-12h48" stroke="#6e8d96" stroke-width="2"/><path d="M${x-28} ${y+14}h56" stroke="#775d4d" stroke-width="4"/></g>`:`<g data-lantern-front="${r},${c}"><path d="M${x} ${y-8}v27m-9 0h18" stroke="#293349" stroke-width="3" fill="none"/><rect x="${x-9}" y="${y-21}" width="18" height="19" rx="3" fill="#eed29a" stroke="#293349" stroke-width="2.5"/><path d="M${x-12} ${y-22}l12-6 12 6z" fill="#7e9c9b" stroke="#293349" stroke-width="2"/></g>`;}).join('')+'</g>';}
