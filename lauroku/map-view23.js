// Enlarge the whole map in the document flow; never crop it to a square lens.
export function attachMapView(viewport,previous={},hooks={}){
 const canvas=viewport.querySelector('.map-canvas'),parent=viewport.parentElement;
 const clamp=v=>Math.max(1,Math.min(3.5,v));
 let scale=clamp(previous.scale||1),fit=previous.fit||viewport.clientWidth,pinch=null,blockedUntil=0,destroyed=false;
 function capture(){return {scale,fit,left:viewport.scrollLeft,top:0};}
 function notify(){viewport.dataset.zoom=scale.toFixed(2);viewport.setAttribute('aria-label','Mapa sencer ampliat al '+Math.round(scale*100)+' per cent');hooks.change?.(capture());}
 function size(){const css=getComputedStyle(parent),available=parent.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);fit=Math.min(fit,Math.max(1,available));const extent=Math.round(fit*scale);canvas.style.width=extent+'px';canvas.style.height=extent+'px';viewport.style.width=Math.min(extent,available)+'px';viewport.style.height=extent+'px';notify();}
 function enlarge(value){scale=clamp(value);size();notify();}
 function reset(){scale=1;viewport.scrollLeft=0;size();}
 function touchStart(e){if(e.touches.length<2)return;e.preventDefault();e.stopPropagation();hooks.begin?.();const[a,b]=e.touches;pinch={distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)),scale};blockedUntil=performance.now()+800;}
 function touchMove(e){if(!pinch||e.touches.length<2)return;e.preventDefault();e.stopPropagation();const[a,b]=e.touches;enlarge(pinch.scale*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.distance);blockedUntil=performance.now()+800;}
 function touchEnd(e){if(!pinch)return;e.preventDefault();e.stopPropagation();if(e.touches.length<2){pinch=null;blockedUntil=performance.now()+400;hooks.end?.();}}
 function wheel(e){if(e.ctrlKey||e.metaKey)return;e.preventDefault();hooks.begin?.();enlarge(scale*Math.exp(-e.deltaY*.0017));hooks.end?.();}
 function guard(e){if(pinch||performance.now()<blockedUntil){e.preventDefault();e.stopImmediatePropagation();}}
 viewport.addEventListener('touchstart',touchStart,{passive:false,capture:true});viewport.addEventListener('touchmove',touchMove,{passive:false,capture:true});viewport.addEventListener('touchend',touchEnd,{passive:false,capture:true});viewport.addEventListener('touchcancel',touchEnd,{passive:false,capture:true});viewport.addEventListener('wheel',wheel,{passive:false});viewport.addEventListener('click',guard,true);viewport.addEventListener('scroll',notify,{passive:true});
 const observer=new ResizeObserver(()=>{if(!destroyed)size();});observer.observe(parent);size();viewport.scrollLeft=previous.left||0;
 return {capture,zoomBy:factor=>enlarge(scale*factor),reset,busy:()=>!!pinch||performance.now()<blockedUntil,destroy(){destroyed=true;observer.disconnect();viewport.removeEventListener('touchstart',touchStart,true);viewport.removeEventListener('touchmove',touchMove,true);viewport.removeEventListener('touchend',touchEnd,true);viewport.removeEventListener('touchcancel',touchEnd,true);viewport.removeEventListener('wheel',wheel);viewport.removeEventListener('click',guard,true);viewport.removeEventListener('scroll',notify);}};
}
