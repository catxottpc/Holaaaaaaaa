import{restore}from './engine.js?v=15';import{started}from './advent.js?v=18';
// Old sessions keep their exact puzzle, rather than mapping positions onto a new board.
export function resolveCase(latest,legacy,raw){if(!raw||restore(latest,raw))return latest;for(const old of legacy.filter(d=>d.id===latest.id)){const session=restore(old,raw);if(started(session))return {...old,legacy_session:true,difficulty:'Partida anterior'};}return latest;}
