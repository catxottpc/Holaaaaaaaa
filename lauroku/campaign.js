import {restore} from './engine.js?v=15';
export const STORAGE_KEY='murdoku-prop-campaign-v14';
export const CAMPAIGN_TITLE='Les dotze peces de la festa';
export const CAMPAIGN_PREMISE='En Puig prepara l’Arxiu Viu, una exposició itinerant de records i una festa de cloenda. La Capsa dels Dotze Sobres ha arribat incompleta: cada cas recupera una peça per descobrir qui va organitzar els trasllats i què guarda l’últim sobre.';
export function readProgress(json,cases){try{const v=JSON.parse(json);return v?.version===14&&Array.isArray(v.cases)?cases.filter(d=>v.cases.includes(d.id)).map(d=>d.id):[]}catch{return []}}
export function writeProgress(ids){return JSON.stringify({version:14,cases:[...new Set(ids)]})}
export function collect(cases,sessions,previous=[]){const found=new Set(previous);for(const d of cases){const s=sessions.get(d.id);if(s&&['reveal','complete'].includes(s.phase)&&restore(d,JSON.stringify(s)))found.add(d.id)}return cases.filter(d=>found.has(d.id)).map(d=>d.id)}
export function journal(cases,ids){const earned=new Set(ids);return cases.map(d=>earned.has(d.id)?{id:d.id,chapter:d.chapter,act:d.campaign_act,title:d.title,status:'found',clue:d.global_clue,next:d.next_teaser,nextId:d.next_case_id}:{id:d.id,chapter:d.chapter,act:d.campaign_act,title:d.title,status:'pending'})}
export function recap(d,ids){return d.previous_case_id&&ids.includes(d.previous_case_id)?d.previous_recap:'Pots investigar aquest cas ara. En Puig només relacionarà les peces dels capítols que ja hagis resolt.'}
export function endingReady(cases,ids){const original=cases.filter(d=>d.chapter<=12);return original.length===12&&original.every(d=>ids.includes(d.id))}

export function adventEndingReady(cases,ids){return cases.length===24&&cases.every(d=>ids.includes(d.id))}
