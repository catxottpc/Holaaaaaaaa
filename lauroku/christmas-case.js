import {cells, feature} from './logic22.js?v=22';

function rectangle(top, bottom, left, right) {
  const result = [];
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) result.push([row,col]);
  }
  return result;
}

const zones = {
  rebedor: rectangle(0,2,0,3),
  menjador: rectangle(0,2,4,8),
  habitacio: rectangle(3,5,0,3),
  sala: rectangle(3,5,4,8),
  cuina: rectangle(6,8,0,6),
  safareig: rectangle(6,8,7,8)
};

function furniture(kind, label, occupancy, ...footprint) {
  const [[r,c]] = footprint;
  return {kind,label,occupancy,r,c,cells:footprint,width:.89,height:.88};
}
const furnishings = [
  furniture('bench','Banc del rebedor','seat',[0,1],[1,1]),
  furniture('nadal-wreath','Penjador amb corona de Nadal','solid',[0,3]),
  furniture('rug','Catifa del menjador','walk',[0,4],[1,4]),
  furniture('nadal-table','Taula parada amb neules i torrons','solid',[0,5],[0,6]),
  furniture('nadal-tree','Arbre de Nadal','solid',[1,7],[2,7]),
  furniture('cabinet','Calaixera dels mitjons','solid',[4,1]),
  furniture('bed','Llit de la puigipotter habitació','seat',[5,2]),
  furniture('bookshelf','Prestatgeria de la puigipotter habitació','solid',[3,0]),
  furniture('sofa','Sofà de la sala del Tió','seat',[3,5],[4,5]),
  furniture('nadal-tio','Tió amb barretina i mocador de quadres','solid',[4,7],[4,8],[5,7],[5,8]),
  furniture('nadal-gifts','Regals embolicats','solid',[3,8]),
  furniture('chair','Cadira de la cuina','seat',[6,2]),
  furniture('cabinet-kitchen','Armari baix de la cuina','solid',[8,0],[8,1]),
  furniture('nadal-counter','Taulell de la xocolata calenta','solid',[7,5]),
  furniture('nadal-laundry','Cistell de roba del safareig','solid',[7,7])
];

const witnesses = [
  ['bruna','Bruna','Tenia els peus damunt la catifa del menjador. Ja m’hi havia tret les sabatilles, tan convençuda que trobaríem els mitjons de seguida.',{op:'on',kind:'rug'}],
  ['roc','Roc','Seia al banc del rebedor, amb una sabatilla posada i l’altra a la mà. Del segon mitjó, ni rastre.',{op:'on',kind:'bench'}],
  ['lluna','Lluna','Era al costat de l’arbre. Vaig arreplegar una bola abans que en Puig decidís que també era seva.',{op:'near',kind:'nadal-tree'}],
  ['nil','Nil','Seia al sofà quan va dringar el got. Al coixí hi havia la marca de la manta i, ben endins, un sol pèl d’en Puig. Bé, potser n’hi havia quaranta.',{op:'on',kind:'sofa'}],
  ['ona','Ona','Era al costat de la calaixera. En obrir el calaix només hi vaig trobar una boleta de borrissol. El Puig és molt meticulós quan roba mitjons.',{op:'near',kind:'cabinet'}],
  ['ada','Ada','Seia a la cadira de la cuina. En Catxott em va veure quan vaig sucar el torró a la xocolata. Va fer veure que no.',{op:'on',kind:'chair'}],
  ['teo','Teo','Era al costat del cistell de roba. Sentia el dring del got i vaig acabar de comptar: dos mitjons de ratlles, tres de llisos i un amb un forat.',{op:'near',kind:'nadal-laundry'}],
  ['greta','Greta','Era al costat del llit de la puigipotter habitació. Als peus del llit hi quedaven uns fils de llana que duien cap a la porta.',{op:'near',kind:'bed'}],
  ['biel','Biel','Era al costat del taulell de la xocolata calenta. Tenia la tassa a les mans i feia veure que era una estufa.',{op:'near',kind:'nadal-counter'}]
];

const observations = [
  {id:'nadal-nord-1',type:'north',a:'bruna',b:'roc',text:'La Bruna era més al nord que en Roc.'},
  {id:'nadal-nord-2',type:'north',a:'nil',b:'ona',text:'En Nil era més al nord que l’Ona.'},
  {id:'nadal-est',type:'west',a:'teo',b:'lluna',text:'La Lluna era més a llevant que en Teo.'},
  {id:'nadal-safareig',type:'count',zone:'safareig',exact:1,text:'Al safareig hi havia una sola persona.'}
];

export const christmasCase = {
  id:'nadal_25_9x9', chapter:25, schema_version:1, puzzle_revision:26, layout_revision:26,
  art_variant:'flat_v15', deduction_model:'scene22', difficulty:'Difícil', grid:{rows:9,cols:9},
  title:'El Tió té els peus freds', town:'capellades', town_name:'Capellades',
  venue:'La casa d’en Catxott', event_zone:'safareig', event_zone_name:'Safareig',
  zones,
  zone_labels:{rebedor:'Rebedor',menjador:'Menjador',habitacio:'Puigipotter habitació',sala:'Sala del Tió',cuina:'Cuina',safareig:'Safareig'},
  architecture:{type:'christmas-house',edge:'house',materials:['tile','wood','wood','wood','tile','tile'],outside:[],stations:[]},
  furnishings, landmarks:{}, blocked_cells:furnishings.filter(p=>p.occupancy==='solid').flatMap(p=>p.cells),
  givens:{ada:[6,2]}, wall_cells:[], local_sources:[],
  local_context:'Aquesta casa és inventada. El Tió, ben tapat i atipat abans de fer-lo cagar, és el convidat d’honor del cas.',
  signal:'El dring de la cullereta d’en Catxott contra el got',
  objective:'Situa els nou convidats quan en Catxott fa dringar el got i esbrina qui va desar la manta al safareig.',
  intro:'Fa fred a Capellades. En Puig ha portat la manta del sofà a la puigipotter habitació. Quan en Catxott l’hi va a buscar, només hi troba uns fils de llana. Fa dringar el got amb la cullereta i tothom s’atura. Algú ha posat la manta a resguard al safareig. Qui hi era?',
  puig_welcome:"Aaaaaa (crit agut catxotil)! El Puig ha buidat el calaix dels mitjons i s'ha endut la manta del sofà a la puigipotter habitació. Però, quan l'he anat a buscar ja no hi era!!!! Ens congelarem els peuets!",
  christmas_instruction:'Salva la manta, salvem els peuets!',
  reveal_text:'En Teo havia seguit els fils de llana des de la puigipotter habitació. Va arreplegar la manta i els mitjons i ho va posar tot a resguard al safareig. La manta va tornar a la sala i tothom va poder escalfar-se els peus. En Roc va acabar amb un mitjó de ratlles i un de llis i va dir que era moda. En Puig, mentrestant, ja roncava al sofà. I encara queda un regal per obrir…',
  deduction_guide:'Al costat vol dir una casella que comparteix un costat, dins la mateixa estança.',
  rules:[{type:'one_per_row'},{type:'one_per_col'},...observations],
  clues:[
    ...witnesses.map(([id,name,testimony,test])=>({id:'witness-'+id,kind:'testimony',speaker:name,text:testimony,formal:{type:'unary',person:id,feature:test}})),
    ...observations.map(rule=>({id:rule.id,kind:'evidence',speaker:'Catxott',text:rule.text,formal:rule}))
  ]
};
christmasCase.characters = witnesses.map(([id,name,testimony,test])=>({
  id,name,testimony,role:'Convidat de Nadal',description:testimony,appearance:'',
  candidate_cells:cells(christmasCase).filter(cell=>feature(christmasCase,cell,test))
}));
