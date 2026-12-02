// Deductions use only visible clues, furniture and the one-person-per-line rule.
export const key=c=>c.join(',');
export function zoneOf(d,c){return Object.keys(d.zones).find(z=>d.zones[z].some(v=>key(v)===key(c)))}
export function ruleHolds(q,p,d){const a=p[q.a],b=p[q.b],c=p[q.c];if(!a||!b)return true;
 switch(q.type){case'row_before':return a[0]<b[0];case'col_before':return a[1]<b[1];case'row_distance':return Math.abs(a[0]-b[0])===q.distance;case'col_distance':return Math.abs(a[1]-b[1])===q.distance;case'row_offset':return b[0]-a[0]===q.distance;case'col_offset':return b[1]-a[1]===q.distance;case'quadrant':return Math.sign(b[0]-a[0])===q.dr&&Math.sign(b[1]-a[1])===q.dc;case'same_zone':return zoneOf(d,a)===zoneOf(d,b);case'between_rows':return !c||((a[0]<c[0]&&c[0]<b[0])||(b[0]<c[0]&&c[0]<a[0]));default:return true}
}
export function unaryCells(q,d){let out=[];const n=d.grid.rows;
 if(q.type==='given')out=[d.givens[q.person]];
 if(q.type==='edge_front')out=d.visual_landmarks.fronts;
 if(q.type==='on_furniture')out=d.furnishings.filter(p=>p.kind===q.kind).map(p=>[p.r,p.c]);
 if(q.type==='beside_furniture')out=d.furnishings.filter(p=>p.kind===q.kind).map(p=>[p.r+q.dr,p.c+q.dc]);
 if(q.type==='touching_furniture')out=d.furnishings.filter(p=>p.kind===q.kind).flatMap(p=>[[1,0],[-1,0],[0,1],[0,-1]].map(([dr,dc])=>[p.r+dr,p.c+dc]).filter(c=>zoneOf(d,c)===zoneOf(d,[p.r,p.c])));
 if(q.type==='in_zones')out=q.zones.flatMap(z=>d.zones[z]);
 if(q.type==='outside_zone')out=Object.entries(d.zones).filter(([z])=>z!==q.zone).flatMap(([,cs])=>cs);
 if(q.type==='anywhere')out=Object.values(d.zones).flat();
 return out.filter((c,i)=>c&&out.findIndex(v=>v&&key(v)===key(c))===i&&c.every(v=>v>=0&&v<n)&&!(d.blocked_cells||[]).some(b=>key(b)===key(c)));
}
export function deduce(d){const ids=d.characters.map(p=>p.id),domains=Object.fromEntries(d.characters.map(p=>[p.id,structuredClone(p.candidate_cells)])),trace=[];let changed=true,round=0;
 while(changed&&round++<150){changed=false;
  for(const a of ids)for(const b of ids){if(a===b)continue;const rules=d.rules.filter(q=>q.a&&q.b&&[q.a,q.b].includes(a)&&[q.a,q.b].includes(b)&&!q.c),before=domains[a];
   const next=before.filter(x=>domains[b].some(y=>x[0]!==y[0]&&x[1]!==y[1]&&rules.every(q=>ruleHolds(q,{[a]:x,[b]:y},d))));
   if(next.length<before.length){domains[a]=next;changed=true;trace.push({person:a,against:b,before:before.length,after:next.length,cells:structuredClone(next),rules:rules.map(q=>q.type),reason:rules.length?'testimoni i relació amb una altra persona':'una persona per fila i columna'});}
  }
 }
 return {solved:ids.every(id=>domains[id].length===1),contradiction:ids.some(id=>!domains[id].length),branches:0,rounds:round,domains,trace};
}
