export const sameCell=(a,b)=>a[0]===b[0]&&a[1]===b[1];
export function furnitureAt(d,cell){return (d.furnishings||[]).find(p=>(p.cells||[[p.r,p.c]]).some(c=>sameCell(c,cell)))}
export function canOccupy(d,cell){return Array.isArray(cell)&&cell.length===2&&cell.every((v,i)=>Number.isInteger(v)&&v>=0&&v<(i?d.grid.cols:d.grid.rows))&&!(d.blocked_cells||[]).some(b=>sameCell(b,cell))}
