export const YEAR=2026,TIME_ZONE='Europe/Madrid';
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit'});
export function dateKey(now=new Date()){const parts=Object.fromEntries(formatter.formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));return Number(parts.year)*10000+Number(parts.month)*100+Number(parts.day);}
export function releaseKey(day){if(!Number.isInteger(day)||day<1||day>24)throw Error('Invalid Advent day');return YEAR*10000+1200+day;}
export function released(day,now=new Date()){return dateKey(now)>=releaseKey(day);}
export function isToday(day,now=new Date()){return dateKey(now)===releaseKey(day);}
export function started(session){return !!session&&(Object.keys(session.placements||{}).some(id=>!session.fixed?.[id])||Object.keys(session.confirmed||{}).length>0||session.validations>0||session.hints>0||!!session.notes||Object.keys(session.marks||{}).length>0||session.phase!=='investigate');}
export function canOpen(day,session,now=new Date()){return released(day,now)||started(session);}
export function dateLabel(day){return `${day} de desembre`;} 
