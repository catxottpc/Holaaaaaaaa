import {canOccupy} from './terrain.js?v=21';
import {ruleHolds} from './deduction.js?v=20';
import {solve as solveScene,holds as holdsScene} from './logic21.js?v=21';
import {solve as solveRevised,holds as holdsRevised} from './logic22.js?v=22';
export {canOccupy} from './terrain.js?v=21';
export const PASSWORD='Amsterdam';
export const PRIZES=['Anar a la platja','Massatge','Anar a dinar/sopar fora','Anar a fer el vermut al poble que tu vulguis'];
export const same=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];
export function relation(rule,p,d){
 if(d?.deduction_model==='scene22')return holdsRevised(rule,p,d);
 if(d?.deduction_model==='scene21')return holdsScene(rule,p,d);
 if(d?.deduction_model==='visual20')return ruleHolds(rule,p,d);
 const a=p[rule.a],b=p[rule.b],c=p[rule.c];if(!a||!b)return true;
 switch(rule.type){case'row_before':return a[0]<b[0];case'col_before':return a[1]<b[1];case'row_distance':return Math.abs(a[0]-b[0])===rule.distance;case'col_distance':return Math.abs(a[1]-b[1])===rule.distance;case'between_rows':return !c||((a[0]<c[0]&&c[0]<b[0])||(b[0]<c[0]&&c[0]<a[0]));default:return true}
}
const solutionCache=new Map();
export function solve(d,limit=2){
 if(d.deduction_model==='scene22')return solveRevised(d,limit);
 if(d.deduction_model==='scene21')return solveScene(d,limit);
 const cacheKey=d.id+':'+(d.layout_revision||0);if(solutionCache.has(cacheKey))return structuredClone(solutionCache.get(cacheKey));
 const out=[],p={};let nodes=0;
 function go(){
  if(++nodes>500000)throw Error('El cas supera el límit de cerca.');
  if(Object.keys(p).length===d.characters.length){out.push(structuredClone(p));return}
  let best,opts;
  for(const person of d.characters){if(p[person.id])continue;
   const cells=person.candidate_cells.filter(cell=>{if(!canOccupy(d,cell)||Object.values(p).some(v=>v[0]===cell[0]||v[1]===cell[1]))return false;p[person.id]=cell;const ok=d.rules.every(r=>relation(r,p,d));delete p[person.id];return ok});
   if(!cells.length)return;if(!opts||cells.length<opts.length){opts=cells;best=person.id}
  }
  for(const cell of opts){p[best]=cell;go();delete p[best];if(out.length>=limit)return}
 }
 go();if(limit>=2)solutionCache.set(cacheKey,structuredClone(out));return out;
}
export function createSession(d){const s={caseId:d.id,revision:d.puzzle_revision,layoutRevision:d.layout_revision||0,phase:'investigate',placements:structuredClone(d.givens||{}),confirmed:{},validations:0,validated:false,unlocked:false,notes:'',marks:{},history:[],future:[],prize:null,hints:0,accused:null};Object.defineProperty(s,'fixed',{value:d.givens||{},enumerable:false});return s}
export function canEdit(s){return s.phase==='investigate'&&!s.validated&&s.validations<3}
function snapshot(s){s.history.push({placements:structuredClone(s.placements),marks:structuredClone(s.marks)});if(s.history.length>60)s.history.shift();s.future=[]}
export function place(s,d,id,cell){
 if(!canEdit(s)||d.givens?.[id]||!d.characters.some(p=>p.id===id)||!canOccupy(d,cell))return false;
 if(Object.entries(s.placements).some(([other,pos])=>other!==id&&same(pos,cell)))return false;
 if(same(s.placements[id],cell))return true;snapshot(s);s.placements[id]=[...cell];return true;
}
export function remove(s,id){if(!canEdit(s)||s.fixed?.[id]||!s.placements[id])return false;snapshot(s);delete s.placements[id];return true}
export function mark(s,key,value){if(!canEdit(s))return false;if(value!==undefined&&!['×','?',''].includes(value))return false;snapshot(s);const next=value===undefined?(s.marks[key]==='×'?'?':s.marks[key]==='?'?'':'×'):value;if(next)s.marks[key]=next;else delete s.marks[key];return true}
export function clearMarks(s,keys){if(!canEdit(s)||!keys.some(key=>Object.hasOwn(s.marks,key)))return false;snapshot(s);for(const key of keys)delete s.marks[key];return true}
export function undo(s,redo=false){if(!canEdit(s))return false;const from=redo?s.future:s.history,to=redo?s.history:s.future;if(!from.length)return false;to.push({placements:structuredClone(s.placements),marks:structuredClone(s.marks)});Object.assign(s,from.pop());return true}
export function fragments(d){if(d.characters.length===5)return {bruna:'Am',roc:'st',lluna:'er',nil:'da',ona:'m'};const n=d.characters.length;return Object.fromEntries(d.characters.map((p,i)=>[p.id,PASSWORD.slice(Math.floor(i*9/n),Math.floor((i+1)*9/n))]))}
export function validate(s,d){
 if(!canEdit(s))return {error:'Aquesta partida ja no admet més validacions.',spent:false};
 if(Object.keys(s.placements).length!==d.characters.length)return {error:'Col·loca totes les persones. Aquesta acció no consumeix cap intent.',spent:false};
 const solutions=solve(d);if(solutions.length!==1)return {error:'El cas no té una solució única.',spent:false};
 s.validations++;const solution=solutions[0],awards=[];
 for(const p of d.characters)if(same(s.placements[p.id],solution[p.id])&&!s.confirmed[p.id]){s.confirmed[p.id]=[...solution[p.id]];awards.push(p.id)}
 s.validated=d.characters.every(p=>same(s.placements[p.id],solution[p.id]));
 if(s.validations===3&&!s.validated)s.phase='exhausted';
 return {spent:true,awards,confirmed:Object.keys(s.confirmed),issues:checkVisibleClues(d,s.placements),complete:s.validated,exhausted:s.phase==='exhausted'};
}
// Used after a paid validation, never as live correctness feedback while moving.
export function checkVisibleClues(d,placements){const issues=[];for(const p of d.characters){if(placements[p.id]&&!p.candidate_cells.some(c=>same(c,placements[p.id])))issues.push({kind:'testimony',id:p.id,text:p.name+': '+p.testimony});}for(let i=0;i<d.characters.length;i++)for(let j=i+1;j<d.characters.length;j++){const a=d.characters[i],b=d.characters[j],x=placements[a.id],y=placements[b.id];if(x&&y&&(x[0]===y[0]||x[1]===y[1]))issues.push({kind:'line',text:a.name+' i '+b.name+' comparteixen una fila o una columna.'});}for(const c of d.clues.filter(c=>c.kind==='evidence'))if(c.formal&&!relation(c.formal,placements,d))issues.push({kind:'observation',id:c.id,text:c.text});return issues;}
export function unlock(s,value){if(s.phase!=='investigate'||!s.validated||s.validations<1||typeof value!=='string'||value.trim()!==PASSWORD)return false;s.unlocked=true;s.phase='accuse';return true}
export function culprit(d,layout=solve(d)[0]){const ids=d.characters.filter(p=>d.zones[d.event_zone].some(cell=>same(cell,layout[p.id]))).map(p=>p.id);return ids.length===1?ids[0]:null}
export function accuse(s,d,id,proof){if(!s.unlocked||s.phase!=='accuse'||id!==culprit(d)||proof!=='alone')return false;s.accused=id;s.phase='reveal';return true}
export function finishCase(s,d,password){if(s.phase==='investigate'&&!unlock(s,password))return false;if(s.phase!=='accuse'||!s.unlocked||!s.validated)return false;return accuse(s,d,culprit(d),'alone')}
export function choosePrize(s,index){if(s.phase!=='reveal'||s.prize!==null||!Number.isInteger(index)||index<0||index>=PRIZES.length)return false;s.prize=index;s.phase='complete';return true}
export function restore(d,json){
 try{const value=JSON.parse(json),s=createSession(d);if(!value||typeof value!=='object'||Array.isArray(value)||value.caseId!==d.id||value.revision!==d.puzzle_revision)return null;
  if(value.layoutRevision!==undefined&&(!Number.isInteger(value.layoutRevision)||value.layoutRevision<0||value.layoutRevision>(d.layout_revision||0)))return null;
  if(!['investigate','exhausted','accuse','reveal','complete'].includes(value.phase)||!Number.isInteger(value.validations)||value.validations<0||value.validations>3)return null;
  if(typeof value.notes!=='string'||!value.marks||typeof value.marks!=='object'||Array.isArray(value.marks))return null;
  if(typeof value.validated!=='boolean'||typeof value.unlocked!=='boolean'||!Number.isInteger(value.hints)||value.hints<0)return null;
  if(!value.placements||typeof value.placements!=='object'||Array.isArray(value.placements)||!value.confirmed||typeof value.confirmed!=='object'||Array.isArray(value.confirmed))return null;
  const ids=d.characters.map(p=>p.id),cells=Object.entries(value.placements||{});
  if(cells.some(([id,c])=>!ids.includes(id)||!Array.isArray(c)||c.length!==2||c.some(n=>!Number.isInteger(n)||n<0||n>=d.grid.rows)))return null;
  if(cells.some(([id,c],i)=>cells.slice(i+1).some(([,b])=>same(c,b))))return null;
  if(Object.entries(d.givens||{}).some(([id,c])=>!same(value.placements[id],c)))return null;
  for(const key of Object.keys(s))if(!['history','future','confirmed','layoutRevision'].includes(key)&&Object.hasOwn(value,key))s[key]=value[key];
  const obstructed=Object.entries(s.placements).filter(([,cell])=>!canOccupy(d,cell));
  if(obstructed.length){if((value.layoutRevision||0)>=(d.layout_revision||0)||value.validated)return null;s.placements=structuredClone(s.placements);for(const [id]of obstructed)delete s.placements[id];Object.defineProperty(s,'restoredFromBlockedCells',{value:obstructed.length,enumerable:false})}
  const solutions=solve(d);if(solutions.length!==1)return null;const solution=solutions[0];
  for(const [id,c]of Object.entries(value.confirmed)){if(!ids.includes(id)||!same(c,solution[id]))return null;s.confirmed[id]=c}
  const confirmed=Object.keys(s.confirmed).length;
  if(confirmed&&s.validations===0)return null;
  if(s.validated&&(s.validations===0||confirmed!==ids.length||!ids.every(id=>same(s.placements[id],solution[id]))))return null;
  if((s.phase!=='investigate'&&s.phase!=='exhausted')&&(!s.validated||!s.unlocked))return null;
  if(['investigate','exhausted'].includes(s.phase)&&s.unlocked)return null;
  if(s.phase==='exhausted'&&(s.validations!==3||s.validated))return null;
  if(s.validations===3&&!s.validated)s.phase='exhausted';
  if(s.phase==='complete'&&s.prize===null)return null;
  if(s.prize!==null&&(!Number.isInteger(s.prize)||s.prize<0||s.prize>=PRIZES.length||s.phase!=='complete'))return null;
  if(['reveal','complete'].includes(s.phase)){if(s.accused!==culprit(d,solution))return null}else if(s.accused!==null)return null;
  return s;
 }catch{return null}
}

export {furnitureAt} from './terrain.js?v=21';
