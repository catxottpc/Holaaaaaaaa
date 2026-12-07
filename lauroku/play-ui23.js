export {personState,personalMarkKey} from './play-ui22.js?v=22';
// Old saved X marks remain visible, even when they were attached to a person.
export const annotationKeysAt=(marks,cell)=>Object.keys(marks).filter(key=>key===cell||key.startsWith('note:')&&key.endsWith(':'+cell));
export const crossKeysAt=(marks,cell)=>annotationKeysAt(marks,cell).filter(key=>marks[key]==='×');
export const mapMark=(marks,cell,person)=>crossKeysAt(marks,cell).length?'×':marks[cell]||marks['note:'+person+':'+cell];
