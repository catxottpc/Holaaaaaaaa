import {cells, feature} from './logic22.js?v=22';

function rectangle(top, bottom, left, right) {
  const result = [];
  for (let row = top; row <= bottom; row++)
    for (let col = left; col <= right; col++) result.push([row,col]);
  return result;
}

const zones = {
  rebedor: rectangle(0,2,0,3),
  menjador: rectangle(0,2,4,6),
  dormitori: rectangle(3,4,0,2),
  sala: rectangle(3,4,3,6),
  cuina: rectangle(5,6,0,3),
  safareig: rectangle(5,6,4,6)
};

function furniture(kind, label, occupancy, ...footprint) {
  const [[r,c]] = footprint;
  return {kind,label,occupancy,r,c,cells:footprint,width:.89,height:.88};
}
const furnishings = [
  furniture('bench','Banc del rebedor','seat',[0,1],[1,1]),
  furniture('rug','Catifa del menjador','walk',[0,4],[1,4]),
  furniture('nadal-tree','Arbre de Nadal','solid',[2,5]),
  furniture('table','Taula de Nadal','solid',[0,6],[1,6]),
  furniture('cabinet','Calaixera dels mitjons','solid',[4,1]),
  furniture('sofa','Sofà de la manta mossegada','seat',[3,3],[4,3]),
  furniture('nadal-tio','Tió de Nadal','solid',[4,5]),
  furniture('chair','Cadira de la cuina','seat',[5,2]),
  furniture('pastries','Safata de neules','solid',[6,0]),
  furniture('crate','Caixa de roba del safareig','solid',[5,5])
];
const witnesses = [
  ['bruna','Bruna','Tenia els peus damunt la catifa. Encara hi vaig trobar una agulla de l’arbre enganxada al mitjó.',{op:'on',kind:'rug'}],
  ['roc','Roc','Seia al banc del rebedor, amb una sabatilla posada i l’altra a la mà.',{op:'on',kind:'bench'}],
  ['lluna','Lluna','Era al costat de l’arbre de Nadal, en una casella que hi toca per un costat. Vaig salvar una bola just abans que rodolés.',{op:'near',kind:'nadal-tree'}],
  ['nil','Nil','Seia al sofà quan vaig descobrir la mossegada a la manta. En Puig feia cara de no saber de què parlàvem.',{op:'on',kind:'sofa'}],
  ['ona','Ona','Era al costat de la calaixera, en una casella que hi toca per un costat. Vaig obrir el calaix i no hi quedava ni un mitjó desaparellat.',{op:'near',kind:'cabinet'}],
  ['ada','Ada','Seia a la cadira de la cuina, amb una neula a cada mà. En Catxott em va veure.',{op:'on',kind:'chair'}],
  ['teo','Teo','Era al costat de la caixa de roba, en una casella que hi toca per un costat. Feia recompte: dos de ratlles, tres de llisos i un amb un forat.',{op:'near',kind:'crate'}]
];
const observations = [
  {id:'nadal-nord-1',type:'north',a:'bruna',b:'roc',text:'La Bruna era més al nord que en Roc.'},
  {id:'nadal-nord-2',type:'north',a:'nil',b:'ona',text:'En Nil era més al nord que l’Ona.'},
  {id:'nadal-safareig',type:'count',zone:'safareig',exact:1,text:'Al safareig hi havia una sola persona.'}
];

export const christmasCase = {
  id:'nadal_25', chapter:25, schema_version:1, puzzle_revision:25, layout_revision:25,
  art_variant:'flat_v15', deduction_model:'scene22', difficulty:'Mitjà', grid:{rows:7,cols:7},
  title:'El Tió té els peus freds', town:'capellades', town_name:'Capellades',
  venue:'La casa d’en Catxott', event_zone:'safareig', event_zone_name:'Safareig',
  zones, zone_labels:{rebedor:'Rebedor',menjador:'Menjador',dormitori:'Dormitori',sala:'Sala del Tió',cuina:'Cuina',safareig:'Safareig'},
  architecture:{type:'christmas-house',edge:'house',materials:['tile','wood','wood','wood','tile','tile'],outside:[],stations:[]},
  furnishings, landmarks:{}, blocked_cells:furnishings.filter(p=>p.occupancy==='solid').flatMap(p=>p.cells),
  givens:{ada:[5,2]}, wall_cells:[], local_sources:[],
  local_context:'Aquesta casa és inventada. El Tió, ben tapat i atipat abans de fer-lo cagar, és el convidat d’honor del cas.',
  signal:'El dring de la cullereta d’en Catxott contra el got',
  objective:'Situa els set convidats en l’instant del dring i esbrina qui va posar els mitjons i la manta fora de l’abast d’en Puig.',
  intro:'Fa fred a Capellades. El Tió espera a la sala amb la barretina posada. Mentrestant, en Puig ha buidat el calaix dels mitjons i ha deixat una mossegada a la manta del sofà. Quan en Catxott pica el got amb la cullereta, tothom s’atura. Algú ha posat el botí a resguard al safareig. Qui hi era?',
  puig_welcome:'Ei, soc en Catxott! En Puig ha saquejat el calaix dels mitjons i ha fet un tast de la manta del sofà. Ara el Tió té fred i nosaltres tenim els peuets glaçats. Just quan he fet dringar el got, algú ho ha posat tot a resguard al safareig. M’ajudes a trobar qui era?',
  reveal_text:'En Teo havia arreplegat els mitjons d’en Puig i els havia guardat al safareig amb la manta. La va girar perquè la mossegada quedés a sota i el Tió va tornar a estar ben tapat. Tothom va recuperar els mitjons, tret d’en Roc, que en duia un de ratlles i un de llis i va dir que era moda. En Puig es va adormir al sofà. I encara queda un regal per obrir…',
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
