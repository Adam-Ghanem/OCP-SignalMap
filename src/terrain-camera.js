// Programmed camera moves only. MapLibre owns gesture inertia and cancellation.
window.SignalMapCamera = (() => {
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
  const easing = t => t*t*t*(10+t*(6*t-15));
  function motion(ms) {
    return {duration:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms, easing};
  }
  function travel(map, target, budget=3900) {
    const metres = map.getCenter().distanceTo(window.maplibregl.LngLat.convert(target.center));
    const zoom = Math.abs(map.getZoom()-target.zoom);
    const seconds = 1.25 + .18*zoom + .28*Math.log2(1+metres/100);
    const options = {...target,...motion(Math.min(budget,seconds*1000))};
    // Avoid an unnecessary pull-back when already looking at this site.
    if (metres < 65) map.easeTo(options);
    else map.flyTo({...options,curve:1.28});
  }
  function inspect(map, site, bearing, budget) {
    const {clientWidth:w,clientHeight:h} = map.getContainer();
    const stage = document.getElementById('sm3Section');
    const panel = stage.querySelector('.smreal-panel');
    const rect = panel?.getBoundingClientRect();
    const sidebar = rect && !stage.classList.contains('tools-closed') && rect.width<w*.55
      ? rect.width : 0;
    const scale = Number(document.getElementById('sm3dScale')?.value)||1;
    const metres = (site.height?.length===1 && site.height[0]>0 ? site.height[0] : 30)*scale;
    const pixels = Math.min(h*.365,(w-sidebar)*.86);
    // Web Mercator resolution (512px world at zoom zero), projected at site latitude.
    const zoom = clamp(Math.log2(40075017*Math.cos(site.lat*Math.PI/180)*pixels/(512*metres)),14,20.5);
    travel(map,{center:[site.lon,site.lat],zoom,pitch:64,bearing,offset:[sidebar*.5,pixels*.56]},budget);
  }
  return {motion,travel,inspect};
})();
