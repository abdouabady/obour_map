// ===== الخريطة: الطبقات، الدبابيس، أسماء الأماكن =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- map ----------
const OBOUR_BOUNDS=[[30.165,31.44],[30.30,31.595]];
function homeBounds(){const pts=(window.PROJECTS||[]).filter(p=>p.location&&p.location.lat).map(p=>[+p.location.lat,+p.location.lng]);if(pts.length<2)return OBOUR_BOUNDS;const la=pts.map(x=>x[0]),ln=pts.map(x=>x[1]);return [[Math.min(...la),Math.min(...ln)],[Math.max(...la),Math.max(...ln)]]}
const map=L.map('map',{zoomControl:true,preferCanvas:false}).fitBounds(homeBounds(),{padding:[10,10]});
(function(){const O={};['flyTo','flyToBounds','fitBounds','setView'].forEach(fn=>O[fn]=map[fn].bind(map));
 const hidden=()=>{const el=document.getElementById('map');return !el||el.offsetWidth<10||el.offsetHeight<10};
 const safeSet=(c,z)=>{try{O.setView(c,z,{animate:false})}catch(e){}return map};
 map.flyTo=function(c,z,o){if(hidden())return safeSet(c,z||map._zoom||13);try{return O.flyTo(c,z,o)}catch(e){return safeSet(c,z||13)}};
 map.setView=function(c,z,o){if(hidden())return safeSet(c,z==null?(map._zoom||13):z);try{return O.setView(c,z,o)}catch(e){return map}};
 ['flyToBounds','fitBounds'].forEach(fn=>map[fn]=function(b,o){if(hidden()){if(!map._loaded)safeSet([30.232,31.517],12);return map}try{return O[fn](b,o)}catch(e){return map}});
 if(!map._loaded)safeSet([30.232,31.517],12)})();
const sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:21,maxNativeZoom:19,attribution:'Esri, Maxar, Earthstar Geographics'}).addTo(map);
const street=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:21,maxNativeZoom:19,attribution:'© OpenStreetMap'});
const esriLabels=L.layerGroup([L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{maxZoom:21,maxNativeZoom:19}),L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:21,maxNativeZoom:19})]);
const osmLabels=L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png',{subdomains:'abcd',maxZoom:21,maxNativeZoom:20,attribution:'© OpenStreetMap © CARTO',pane:'overlayPane'}).addTo(map);
const gDist=L.layerGroup().addTo(map),gRoads=L.layerGroup().addTo(map),gEnt=L.layerGroup().addTo(map),gLm=L.layerGroup().addTo(map),gPins=L.layerGroup().addTo(map);
L.control.layers({'قمر صناعي':sat,'خريطة شوارع':street},{'أسماء الشوارع والميادين':osmLabels,'أسماء الطرق (Esri)':esriLabels,'الأحياء':gDist,'الطرق الرئيسية':gRoads,'المداخل والمخارج':gEnt,'معالم':gLm,'المشاريع':gPins},{position:'topleft',collapsed:true}).addTo(map);
L.control.scale({imperial:false,position:'bottomleft'}).addTo(map);
function drawLayers(){
 [gDist,gRoads,gEnt,gLm].forEach(g=>g.clearLayers());const Ls=DB.layers||{};
 (Ls.districts||[]).forEach(d=>L.marker([d.lat,d.lng],{icon:L.divIcon({className:'',html:`<div class="dlbl" style="transform:translate(-50%,-50%)">${esc(d.name)}</div>`}),interactive:false}).addTo(gDist));
 (Ls.roads||[]).forEach(d=>L.marker([d.lat,d.lng],{icon:L.divIcon({className:'',html:`<span class="rlbl ${d.kind}">${esc(d.name)}</span>`}),interactive:false}).addTo(gRoads));
 (Ls.entrances||[]).forEach(d=>L.marker([d.lat,d.lng],{icon:L.divIcon({className:'',html:`<span class="ent">⇄ ${esc(d.name)}</span>`}),interactive:false}).addTo(gEnt));
 (Ls.landmarks||[]).forEach(d=>L.marker([d.lat,d.lng],{icon:L.divIcon({className:'',html:`<span class="lmk">◆ ${esc(d.name)}</span>`}),interactive:false}).addTo(gLm));
}
// hide minor labels when zoomed out
var lastZBand=null;map.on('zoomend',()=>{const z=map.getZoom();z<13?map.removeLayer(gLm):map.addLayer(gLm);const band=z>=14;if(lastZBand!==null&&band!==lastZBand&&typeof drawPins==='function')drawPins();lastZBand=band});
