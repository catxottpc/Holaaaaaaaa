// Hand-directed raster assets with deterministic, unchanged puzzle geometry.
const ink='#34454a';
export const palettes={capellades:['#cdd7c9','#e8d5ad','#c4d6d9','#dfc5ae','#c4d5c8','#dbdfbf'],vilafranca:['#d5ccda','#e1cbb1','#d9bbae','#d6d0ab','#bfd4c6','#dfd2bb'],calafell:['#bfd6d4','#e0c99c','#bcd5df','#cdd1b9','#dfbead','#bdd5c7']};
const faces=['bruna','roc','lluna','nil','ona','ada','teo','greta','biel'];
export function portrait(id){
 const index=Math.max(0,faces.indexOf(id)),col=index%3,row=Math.floor(index/3);
 return `<svg xmlns="http://www.w3.org/2000/svg" class="painted-face" viewBox="${col} ${row} 1 1" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><image href="assets/portraits-v09.webp" width="3" height="3" preserveAspectRatio="none"/></svg>`;
}
const props=['vat','barrel','table','rack','paper','rug','plant','bench','amphora','boat','loom','grapes','fountain','crate','lantern','books'];
export function prop(kind){
 const index=Math.max(0,props.indexOf(kind)),col=index%4,row=Math.floor(index/4);
 return `<svg x="-44" y="-44" width="88" height="88" viewBox="${col} ${row} 1 1" preserveAspectRatio="xMidYMid meet" overflow="hidden" aria-hidden="true"><image href="assets/props-v09.webp" width="4" height="4" preserveAspectRatio="none"/></svg>`;
}
const materialSets={capellades:[0,2,3,2,3,0],vilafranca:[0,0,2,1,3,0],calafell:[0,1,0,2,0,0]};
const townProps={capellades:['vat','paper','rack','books','table','plant'],vilafranca:['barrel','grapes','table','crate','bench','plant'],calafell:['boat','amphora','loom','crate','table','bench']};
function motif(town,index,variant){const kinds=townProps[town];return kinds[(index+variant)%kinds.length]}
function floorPatterns(id){return [0,1,2,3].map(i=>`<pattern id="floor-${id}-${i}" width="192" height="192" patternUnits="userSpaceOnUse"><svg width="192" height="192" viewBox="${i%2} ${Math.floor(i/2)} 1 1" preserveAspectRatio="none"><image href="assets/floors-v09.webp" width="2" height="2" preserveAspectRatio="none"/></svg></pattern>`).join('')}
export function scene(d,{mini=false}={}){
 const n=d.grid.rows,S=96,P=24,W=n*S+P*2,colors=palettes[d.town],keys=Object.keys(d.zones),at={},id='painted-'+d.id;
 keys.forEach((z,i)=>d.zones[z].forEach(([r,c])=>at[`${r},${c}`]=i));
 let tiles='',walls='',objects='',labels='';
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){
  const zone=at[`${r},${c}`],x=P+c*S,y=P+r*S,material=materialSets[d.town][zone];
  tiles+=`<rect x="${x}" y="${y}" width="96" height="96" fill="${colors[zone]}"/><rect x="${x}" y="${y}" width="96" height="96" fill="url(#floor-${id}-${material})" opacity=".7"/><rect x="${x}" y="${y}" width="96" height="96" fill="${colors[zone]}" opacity=".22"/><path d="M${x} ${y+96}h96v-96" fill="none" stroke="#394f50" stroke-opacity=".25" stroke-width="1.3"/>`;
  if(c===0||at[`${r},${c-1}`]!==zone)walls+=`<path d="M${x} ${y}v96"/>`;
  if(r===0||at[`${r-1},${c}`]!==zone)walls+=`<path d="M${x} ${y}h96"/>`;
 }
 const landmarkCase=Object.keys(d.landmarks||{}).length>0;
 keys.forEach((zone,index)=>{
  const cells=d.zones[zone],cx=cells.reduce((a,c)=>a+c[1]+.5,0)/cells.length,cy=cells.reduce((a,c)=>a+c[0]+.5,0)/cells.length;
  const center=cells.reduce((a,c)=>Math.hypot(c[1]+.5-cx,c[0]+.5-cy)<Math.hypot(a[1]+.5-cx,a[0]+.5-cy)?c:a);
  const labelX=P+cx*S,labelY=P+(center[0]+.88)*S;
  labels+=`<text x="${labelX}" y="${labelY}" text-anchor="middle" fill="#263c43" stroke="#f7efda" stroke-width="5" paint-order="stroke" font-family="Body, sans-serif" font-size="${n===5?14:15}" font-weight="800" letter-spacing=".7">${d.zone_labels[zone].toLocaleUpperCase('ca')}</text>${zone===d.event_zone?`<path d="M${labelX-5} ${labelY-29}l5-5 5 5-5 5z" fill="#b14335" stroke="#fff7df" stroke-width="1.3"/>`:''}`;
  if(!landmarkCase){
   const corners=[cells[0],cells.at(-1)];
   corners.forEach((cell,j)=>{if(j&&cell===corners[0])return;const x=P+(cell[1]+.48)*S,y=P+(cell[0]+.39)*S;objects+=`<g transform="translate(${x} ${y}) scale(1.03)">${prop(motif(d.town,index+j,d.art_variant))}</g>`});
   if(cells.length>=10){const cell=cells[Math.floor(cells.length/2)];objects+=`<g transform="translate(${P+(cell[1]+.53)*S} ${P+(cell[0]+.38)*S}) scale(.91)">${prop(d.town==='vilafranca'?'barrel':d.town==='calafell'?'amphora':'books')}</g>`}
   // Extra room dressing stays away from clue landmarks and zone labels.
   if(cells.length>=14){const cell=cells[Math.floor(cells.length/3)];objects+=`<g transform="translate(${P+(cell[1]+.5)*S} ${P+(cell[0]+.4)*S}) scale(.83)">${prop(index%2?'lantern':'crate')}</g>`}
  }
 });
 if(landmarkCase){
  objects+=`<g transform="translate(${P+1.48*S} ${P+4.4*S}) scale(.95)">${prop('vat')}</g><g transform="translate(${P+4.45*S} ${P+4.4*S}) scale(.95)">${prop('plant')}</g>`;
  Object.values(d.landmarks).forEach(mark=>mark.cells.forEach(([r,c])=>{
   const x=P+c*S,y=P+r*S;
   objects+=`<rect x="${x+3}" y="${y+3}" width="90" height="90" rx="3" fill="${mark.prop==='rug'?'#b77462':'#70a4ab'}" opacity=".23" stroke="#344f52" stroke-opacity=".65" stroke-dasharray="3 5"/><g transform="translate(${x+48} ${y+43}) scale(.89)">${prop(mark.prop)}</g>`;
  }));
 }
 const outerWall=`<path d="M${P+n*S} ${P}v${n*S}H${P}"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" class="painted-map" role="img" aria-label="Plànol il·lustrat de ${d.venue}"><defs>${floorPatterns(id)}<clipPath id="clip-${id}"><rect x="${P}" y="${P}" width="${n*S}" height="${n*S}"/></clipPath></defs><rect x="${P-6}" y="${P-3}" width="${n*S+20}" height="${n*S+20}" rx="4" fill="#293b37" opacity=".23"/><rect x="${P-10}" y="${P-10}" width="${n*S+20}" height="${n*S+20}" rx="3" fill="#d8c6a5" stroke="#455246" stroke-width="2"/><rect x="${P-6}" y="${P-6}" width="${n*S+12}" height="${n*S+12}" fill="url(#floor-${id}-2)" opacity=".5"/><g clip-path="url(#clip-${id})">${tiles}${objects}<g stroke="#283e38" stroke-opacity=".24" stroke-width="10" transform="translate(4 5)" fill="none">${walls}${outerWall}</g><g stroke="${ink}" stroke-width="5" stroke-linecap="square" fill="none">${walls}${outerWall}</g><g opacity=".85" stroke="#f5ead2" stroke-width="1.7" transform="translate(-2 -2)" fill="none">${walls}</g>${mini?'':labels}</g></svg>`;
}
export function panorama(town,variant=0){
 const row={capellades:0,vilafranca:1,calafell:2}[town]??0;
 const crop=[0,.10,.20,.05][variant]||0,width=3-crop*2;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${crop} ${row} ${width} 1" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="assets/towns-v09.webp" width="3" height="3" preserveAspectRatio="none"/></svg>`;
}
