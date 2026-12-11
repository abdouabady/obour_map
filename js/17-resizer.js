// ===== سحب عرض اللوحة الجانبية =====
// ---------- side panel resizer ----------
(function(){const side=document.getElementById('side'),rz=document.getElementById('resizer');const KEY='obour_atlas_side_w';let raf=0;
 const apply=w=>{w=Math.max(280,Math.min(window.innerWidth-220,w));side.style.width=w+'px';cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{try{map.invalidateSize()}catch(e){}});return w};
 try{const w=parseInt(localStorage.getItem(KEY));if(w>0&&window.innerWidth>800)apply(w)}catch(e){}
 let drag=false;
 rz.addEventListener('pointerdown',e=>{if(window.innerWidth<=800)return;drag=true;rz.classList.add('drag');document.body.classList.add('resizing');rz.setPointerCapture(e.pointerId);e.preventDefault()});
 rz.addEventListener('pointermove',e=>{if(!drag)return;apply(side.getBoundingClientRect().right-e.clientX)});
 const end=()=>{if(!drag)return;drag=false;rz.classList.remove('drag');document.body.classList.remove('resizing');try{localStorage.setItem(KEY,parseInt(side.style.width))}catch(e){}};
 rz.addEventListener('pointerup',end);rz.addEventListener('pointercancel',end);
 rz.addEventListener('dblclick',()=>{side.style.width='';try{localStorage.removeItem(KEY)}catch(e){};setTimeout(()=>{try{map.invalidateSize()}catch(e){}},50)});
})();
