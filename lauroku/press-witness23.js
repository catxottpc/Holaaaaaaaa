// A hold peeks at testimony; a tap keeps the normal accessible button click.
export function attachWitnessPress(hooks){
 let press=null,timer=null,suppressUntil=0;
 function cancel(){clearTimeout(timer);timer=null;if(press?.shown)hooks.hide();press=null;}
 function down(e){if(press){suppressUntil=performance.now()+500;cancel();return;}const target=e.target.closest('[data-quick-person]');if(!target||e.button!==0)return;suppressUntil=0;press={pointer:e.pointerId,x:e.clientX,y:e.clientY,target,shown:false};timer=setTimeout(()=>{if(!press)return;press.shown=true;hooks.show(target.dataset.quickPerson,target);},380);}
 function move(e){if(!press||press.pointer!==e.pointerId)return;if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>10){suppressUntil=performance.now()+500;cancel();}}
 function up(e){if(!press||press.pointer!==e.pointerId)return;if(press.shown){suppressUntil=performance.now()+500;e.preventDefault();}cancel();}
 function click(e){if(performance.now()<suppressUntil&&e.target.closest('[data-quick-person]')){e.preventDefault();e.stopImmediatePropagation();}}
 document.addEventListener('pointerdown',down);document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerup',up);document.addEventListener('click',click,true);document.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);window.addEventListener('resize',cancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-quick-person]'))e.preventDefault();});
 return {cancel};
}
