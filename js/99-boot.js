// ===== التشغيل: بيتنفذ بعد ما كل الملفات تتحمل =====
if(mergedMsg)setTimeout(()=>toast(mergedMsg),800);
applyPresent();checkBackup();
fillDevSelect();drawLayers();refresh();
setTimeout(()=>{hist.length=0;histPush()},300);
checkBackup();
