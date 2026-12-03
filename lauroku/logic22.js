// Spatial semantics shared by authoring and play. Unknown rules fail explicitly.
export const key=c=>c.join(',');
export const cells=d=>Object.values(d.zones).flat().filter(c=>!(d.blocked_cells||[]).some(b=>key(b)===key(c)));
export const zone=(d,c)=>Object.keys(d.zones).find(z=>d.zones[z].some(b=>key(b)===key(c)));
export const footprint=p=>p.cells||[[p.r,p.c]];
export function feature(d,c,f){if(!f)return true;const props=(d.furnishings||[]).filter(p=>(!f.kind||p.kind===f.kind)&&(!f.tag||p.tag===f.tag));
 switch(f.op){
 case'any':return true;case'zone':return zone(d,c)===f.zone;
 case'on':return props.some(p=>footprint(p).some(b=>key(b)===key(c)));
 case'near':return props.some(p=>!footprint(p).some(b=>key(b)===key(c))&&footprint(p).some(b=>zone(d,b)===zone(d,c)&&Math.abs(b[0]-c[0])+Math.abs(b[1]-c[1])===1));
 case'has':return props.filter(p=>footprint(p).some(b=>zone(d,b)===zone(d,c))).length>=(f.min??1);
 case'edge':return f.side==='north'?c[0]===0:f.side==='south'?c[0]===d.grid.rows-1:f.side==='west'?c[1]===0:c[1]===d.grid.cols-1;
 case'corner':return [0,d.grid.rows-1].includes(c[0])&&[0,d.grid.cols-1].includes(c[1]);
 case'wall':return (d.wall_cells||[]).some(b=>key(b)===key(c));
 case'and':return f.items.every(x=>feature(d,c,x));case'or':return f.items.some(x=>feature(d,c,x));case'not':return !feature(d,c,f.item);
 default:throw Error('Unknown spatial feature '+f.op);
 }}
export function binary(q,a,b,d){if(!a||!b)return true;switch(q.type){case'north':return a[0]<b[0];case'west':return a[1]<b[1];case'quadrant':return Math.sign(b[0]-a[0])===q.dr&&Math.sign(b[1]-a[1])===q.dc;case'row_offset':return b[0]-a[0]===q.distance;case'col_offset':return b[1]-a[1]===q.distance;case'same_zone':case'pair_alone':return zone(d,a)===zone(d,b);case'different_zone':return zone(d,a)!==zone(d,b);default:throw Error('Unknown binary rule '+q.type)}}
const binaryTypes=new Set(['north','west','quadrant','row_offset','col_offset','same_zone','different_zone','pair_alone']);
export function initialDomains(d){const all=cells(d);return Object.fromEntries(d.characters.map(p=>{const qs=d.clues.filter(c=>c.kind==='testimony'&&c.formal.type==='unary'&&c.formal.person===p.id);return [p.id,all.filter(c=>(!d.givens?.[p.id]||key(c)===key(d.givens[p.id]))&&qs.every(q=>feature(d,c,q.formal.feature)))];}));}
const compatible=(a,b)=>a[0]!==b[0]&&a[1]!==b[1];
export function deduce(d,input){const ds=structuredClone(input||initialDomains(d)),ids=d.characters.map(p=>p.id),trace=[];let changed=true,round=0;
 const cut=(id,test,reason,kind)=>{const prev=ds[id],next=prev.filter(test);if(next.length<prev.length){ds[id]=next;changed=true;trace.push({person:id,before:prev.length,after:next.length,cells:structuredClone(next),reason,kind});}};
 while(changed&&round++<200){changed=false;
  for(const a of ids)for(const b of ids){if(a===b)continue;const qs=d.rules.filter(q=>binaryTypes.has(q.type)&&((q.a===a&&q.b===b)||(q.a===b&&q.b===a)));cut(a,x=>ds[b].some(y=>compatible(x,y)&&qs.every(q=>binary(q,q.a===a?x:y,q.b===b?y:x,d))),qs.length?qs.map(q=>q.text).join(' '):'Una persona per fila i columna: descarta les línies incompatibles amb els llocs possibles de '+d.characters.find(p=>p.id===b).name+'.',qs.length?'relation':'lines');}
  for(const q of d.rules){
   if(binaryTypes.has(q.type)){
    if(q.type==='pair_alone'){const zs=new Set(ds[q.a].map(c=>zone(d,c)).filter(z=>ds[q.b].some(c=>zone(d,c)===z)));for(const id of ids.filter(id=>![q.a,q.b].includes(id)))cut(id,c=>[...zs].some(z=>z!==zone(d,c)),q.text,'occupancy');}
    continue;
   }
   if(q.type==='count'){const yes=c=>zone(d,c)===q.zone,forced=ids.filter(id=>ds[id].length&&ds[id].every(yes)),possible=ids.filter(id=>ds[id].some(yes)),min=q.min??q.exact??0,max=q.max??q.exact??ids.length;
    if(forced.length>max||possible.length<min){ds[ids[0]]=[];return {solved:false,contradiction:true,domains:ds,trace,branches:0,rounds:round};}
    if(forced.length===max)for(const id of ids.filter(id=>!forced.includes(id)))cut(id,c=>!yes(c),q.text,'count');
    if(possible.length===min)for(const id of possible)cut(id,yes,q.text,'count');
   }else if(q.type==='unique'){for(const id of ids)cut(id,c=>feature(d,c,q.feature)===(id===q.person),q.text,'unique');
   }else if(q.type==='companion'){
    const others=ids.filter(id=>id!==q.person),supports=(x,id,y)=>compatible(x,y)&&zone(d,x)===zone(d,y)&&feature(d,y,q.feature);
    cut(q.person,x=>others.some(id=>ds[id].some(y=>supports(x,id,y))),q.text,'companion');
    const viable=others.filter(id=>ds[id].some(y=>ds[q.person].some(x=>supports(x,id,y))));if(viable.length===1){const id=viable[0];cut(id,y=>ds[q.person].some(x=>supports(x,id,y)),q.text,'companion');}
   }else if(q.type!=='one_per_row'&&q.type!=='one_per_col')throw Error('Unknown rule '+q.type);
  }
  // Hall pairs/triples: those people reserve their only available rows/columns.
  for(const axis of [0,1])for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const sets=[[ids[i],ids[j]]];if(d.grid.rows===9)for(let l=j+1;l<ids.length;l++)sets.push([ids[i],ids[j],ids[l]]);for(const set of sets){const values=new Set(set.flatMap(id=>ds[id].map(c=>c[axis])));if(values.size===set.length)for(const id of ids.filter(id=>!set.includes(id)))cut(id,c=>!values.has(c[axis]),`Aquest grup de ${set.length} persones ocupa les úniques ${set.length} ${axis?'columnes':'files'} que els queden. La resta de persones no les pot ocupar.`,'capacity');}}
  if(ids.some(id=>!ds[id].length))break;
 }
 return {solved:ids.every(id=>ds[id].length===1),contradiction:ids.some(id=>!ds[id].length),domains:ds,trace,branches:0,rounds:round};
}
export function holds(q,p,d){const ids=d.characters.map(x=>x.id);if(binaryTypes.has(q.type)){if(!binary(q,p[q.a],p[q.b],d))return false;if(q.type==='pair_alone'&&p[q.a])return ids.filter(id=>![q.a,q.b].includes(id)).every(id=>!p[id]||zone(d,p[id])!==zone(d,p[q.a]));return true;}
 if(q.type==='one_per_row'||q.type==='one_per_col')return true;
 if(q.type==='count'){const count=Object.values(p).filter(c=>zone(d,c)===q.zone).length,left=ids.length-Object.keys(p).length;return count<=(q.max??q.exact??ids.length)&&count+left>=(q.min??q.exact??0);}
 if(q.type==='unique')return ids.every(id=>!p[id]||feature(d,p[id],q.feature)===(id===q.person));
 if(q.type==='companion'){if(!p[q.person])return true;return ids.some(id=>id!==q.person&&(!p[id]||(zone(d,p[id])===zone(d,p[q.person])&&feature(d,p[id],q.feature))));}
 throw Error('Unknown rule '+q.type);
}
export function solve(d,limit=2){const initial=deduce(d);if(initial.contradiction)return [];if(initial.solved)return [Object.fromEntries(Object.entries(initial.domains).map(([id,cs])=>[id,cs[0]]))];const out=[],p={},ids=d.characters.map(p=>p.id);let nodes=0;
 function go(){if(++nodes>500000)throw Error('Search limit '+d.id);if(Object.keys(p).length===ids.length){out.push(structuredClone(p));return;}let best,options;for(const id of ids.filter(id=>!p[id])){const cs=initial.domains[id].filter(c=>{if(Object.values(p).some(b=>!compatible(c,b)))return false;p[id]=c;const ok=d.rules.every(q=>holds(q,p,d));delete p[id];return ok;});if(!cs.length)return;if(!options||cs.length<options.length){best=id;options=cs;}}for(const c of options){p[best]=c;go();delete p[best];if(out.length>=limit)return;}}
 go();return out;
}
