// Use the same tab handlers, terrain engine and saved settings in both layouts.
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const dock = $('surveyDock');
  if (!dock) return;
  const button = (label, cls, action) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = label;
    b.onclick = action;
    return b;
  };
  const expand = button('Expand','studio-size',()=>{
    const big = document.body.classList.toggle('reading-survey');
    expand.setAttribute('aria-pressed',String(big));
    expand.textContent = big ? 'Split view' : 'Expand';
    window.dispatchEvent(new Event('resize'));
  });
  expand.setAttribute('aria-pressed','false');
  dock.querySelector('.glass-drawer').before(expand);
  function split() {
    if (document.body.classList.contains('reading-survey')) expand.click();
  }
  dock.querySelector('.glass-drawer').addEventListener('click',split);
  for(const id of ['navMap','smfAreaStart','smfReplayPlay','smnSwipeEnable','networkTerrain']) $(id)?.addEventListener('click',split);
  dock.addEventListener('click',event=>{
    if(event.target.closest('.table-map-button,.smx-list button,.smp-list button,.network-table-wrap button')) split();
  });
  const overlay = $('sm3Immersive'), stage = $('sm3Section'), terrain = window.SignalMapRealTerrain3D;
  if (!overlay || !stage || !terrain) return;
  const aside = stage.querySelector('.smreal-panel');
  const header = stage.querySelector('.sm3-heading');
  const controls = header.querySelector('.sm3-head-tools');
  const heading = header.querySelector('.smt-card-heading');
  const logo = document.querySelector('.header-logo img').cloneNode();
  logo.alt='SignalMap';
  heading.querySelector('span').replaceWith(logo);
  heading.querySelector('h3').textContent='Terrain 3D';
  heading.querySelector('p').textContent='Drag to pan · Right-drag to tilt and rotate';
  header.insertBefore($('smrealBadge'),controls);
  const mobile = matchMedia('(max-width: 800px)');
  function setTools(on) {
    stage.classList.toggle('tools-closed',!on);
    toggle.setAttribute('aria-expanded',String(on));
    toggle.textContent=on?'Hide tools':'Tools';
  }
  const toggle = button('Tools','terrain-switch',()=>setTools(stage.classList.contains('tools-closed')));
  aside.id='terrainTools';
  toggle.setAttribute('aria-controls',aside.id);
  controls.insertBefore(toggle,$('sm3Fullscreen'));
  setTools(!mobile.matches);
  mobile.addEventListener('change',()=>setTools(!mobile.matches));
  function revealMap() {
    if (mobile.matches) {
      setTools(false);
      toggle.focus({preventScroll:true});
    }
  }
  // Collapse the phone tray on explicit navigation, never on an automatic frame.
  aside.addEventListener('click', e=>{
    if(e.target.closest('#s4Next,#s4Prev,#s4Play,#s4Fit,#sm3dFitSites,#sm3dFocusSite,#sm3dRestoreCamera,#smrealFly')) revealMap();
  });
  $('s4Site').addEventListener('change',revealMap);
  const tabs = document.createElement('div');
  tabs.className='terrain-tabs';
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','Terrain tools');
  aside.prepend(tabs);
  const groups = new Map();
  function select(name) {
    for(const [key,{tab,body}] of groups) {
      tab.setAttribute('aria-pressed',String(name===key));
      body.hidden=name!==key;
    }
    aside.scrollTop=0;
  }
  function group(name,...items) {
    const body=document.createElement('div');
    body.className='terrain-page';
    const tab=button(name,'terrain-tab',()=>select(name));
    tabs.append(tab);
    aside.append(body);
    body.append(...items.filter(Boolean));
    groups.set(name,{tab,body});
    return body;
  }
  const row = id => $(id).parentElement;
  const local = $('smrealLegacy');
  const viewer = button('Local elevation viewer','local-open',()=>{
    local.open=true;
    local.scrollIntoView({block:'start'});
    window.SignalMapTwin3D.refresh();
  });
  const source = document.createElement('div');
  source.className='terrain-sources';
  source.append($('smrealDemOnly'),$('smrealLocalDEM'));
  group('Map',row('smrealBasemap'),row('smrealExag'),row('smrealMeasurements'),
    aside.querySelector('.network-3d-tools'),row('smosmGo'),row('smrealFly'),$('smrealStatus'),viewer,source);
  const cameraPage=group('Camera',$('sm3dFocusPanel'));
  group('RF',row('smrealOverlay'),row('smrealLat').parentElement,row('smrealApplyGPS'),
    ...aside.querySelectorAll('.smreal-control'),row('smrealLOSToggle'),row('smrealRefresh'),$('smrealStats'),
    stage.querySelector('.smreal-legend'),stage.querySelector('.smreal-disclaimer'));
  const tourPage=group('Tour',$('sm3dCinema'));
  window.installTowerInspector(cameraPage,tourPage);
  group('Sites',row('smcellsJump'),$('smosmPanel'));
  $('smosmGo').addEventListener('click',()=>select('Sites'));
  $('smosmGo').textContent='Find public antenna sites';
  $('smcellsJump').textContent='Open antenna inventory';
  $('smrealRefresh').textContent='Update RF scenario';
  $('smrealApplyGPS').textContent='Confirm site coordinates';
  $('smrealFly').textContent='Reset view';
  $('smrealQA').textContent='Check elevation';
  $('smrealDemOnly').textContent='Elevation only';
  $('smrealLocalDEM').textContent='Elevation CSV';
  $('smrealStart').textContent='Load satellite terrain';
  $('smrealPlaceholder').querySelector('strong').textContent='Satellite terrain';
  $('smrealPlaceholder').querySelector('span').textContent='Satellite imagery and elevation need an internet connection. Open Tools for local elevation files.';
  $('smrealPlaceholder').querySelector('.smreal-recovery').append(
    button('Local viewer','local-launch',()=>viewer.click()));
  $('smrealStatus').textContent='The map uses satellite tiles and terrain elevations. You can also import a local elevation file.';
  stage.querySelector('.smreal-mapinfo strong').textContent='Location';
  const title=cameraPage.querySelector('.sm3d-title strong');
  if(title) title.textContent='Camera and towers';
  $('smrealMeasurements').parentElement.lastChild.textContent=' Show survey measurements';
  $('smrealLOSToggle').parentElement.lastChild.textContent=' Inspect line of sight on click';
  $('sm3Simulate').textContent='Generate local scene';
  const legacyActions = document.createElement('div');
  legacyActions.className='terrain-sources';
  legacyActions.append(button('Back to terrain','local-back',()=>{overlay.scrollTop=0;}),button('Reset model camera','local-reset',()=>window.SignalMapTwin3D.resetModelCamera()));
  legacyActions.append($('sm3Simulate'));
  local.querySelector('summary').after(legacyActions);
  select('Map');
  // Highlight unresolved data sources without reporting synthetic elevations as surveyed.
  // Keep survey framing independent from the 2D map position.
  const fit=button('Fit survey','survey-frame',()=>{
    const m=terrain.map;
    if(!m || !bounds?.isValid()) return;
    const left=mobile.matches||stage.classList.contains('tools-closed')?40:Math.min(385,Math.round(scene.clientWidth*.43));
    if(mobile.matches) setTools(false);
    m.fitBounds([[bounds.getWest(),bounds.getSouth()],[bounds.getEast(),bounds.getNorth()]],{
      padding:{left,right:76,top:125,bottom:90},maxZoom:16,...SignalMapCamera.motion(2100),pitch:43,bearing:-15
    });
  });
  const key=document.createElement('div');
  key.className='survey-key';
  key.innerHTML='<span><i class="dot weak"></i> Weak</span><span><i class="dot good"></i> Good</span><span><i class="dot excellent"></i> Excellent</span>';
  row('smrealMeasurements').after(key,fit);
  $('smrealMeasurements').addEventListener('change',syncScene);
  const load=$('smrealStart');
  const placeholder=$('smrealPlaceholder');
  function syncScene(){
    const ready=placeholder.hidden && !!terrain.map;
    stage.classList.toggle('scene-ready',ready);
    stage.classList.toggle('scene-loading',!ready && load.disabled);
    fit.disabled=!ready||!bounds?.isValid();
    key.hidden=fit.disabled||!$('smrealMeasurements').checked;
    $('sm3ResetCamera').disabled=!ready&&!local.open;
    for(const id of ['smrealFly','smrealQA','smrealRefresh']) $(id).disabled=!ready;
  }
  const changes=new MutationObserver(()=>{
    syncScene();
    if(placeholder.hidden && !fit.disabled && !window.SignalMapNetwork?.activeKey) {
      // Let the inventory renderer finish its own initial camera positioning.
      const target=terrain.map;
      const initial=target.getCenter();
      target.once('idle',()=>{
        if(!overlay.hidden && target===terrain.map && !target.isMoving() && !window.SignalMapNetwork?.activeKey
          && initial.distanceTo(target.getCenter())<2000 && Math.abs(target.getPitch()-55)<1 && (!mobile.matches || stage.classList.contains('tools-closed'))) fit.click();
      });
    }
  });
  changes.observe(placeholder,{attributes:true,attributeFilter:['hidden']});
  changes.observe(load,{attributes:true,attributeFilter:['disabled']});
  local.addEventListener('toggle',syncScene);
  syncScene();
  const scene=$('smrealMap');
  let resizeId;
  new ResizeObserver(()=>{
    cancelAnimationFrame(resizeId);
    resizeId=requestAnimationFrame(()=>{
      if(scene.clientWidth && scene.clientHeight) terrain.map?.resize();
    });
  }).observe(scene);
  const background=[document.querySelector('.app-header'),document.querySelector('.summary-strip'),$('mapFrame'),dock];
  let lastFocus;
  new MutationObserver(()=>{
    const open=!overlay.hidden;
    background.forEach(el=>el.inert=open);
    if(!open) {
      $('s4Stop')?.click();
      terrain.map?.stop();
      if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
      return;
    }
    lastFocus=document.activeElement;
    overlay.scrollTop=0;
    syncScene();
    setTools(!mobile.matches);
    select('Map');
    $('sm3Fullscreen').focus({preventScroll:true});
    if(document.body.classList.contains('smn-offline') || !navigator.onLine) {
      if(placeholder.hidden) viewer.click();
      return;
    }
    if(terrain.map && placeholder.hidden) {
      terrain.map.resize();
      terrain.updateData();
    } else if (!load.disabled) {
      load.click();
    }
  }).observe(overlay,{attributes:true,attributeFilter:['hidden']});
  overlay.setAttribute('role','dialog');
  overlay.setAttribute('aria-modal','true');
  overlay.setAttribute('aria-label','3D terrain');
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && overlay.hidden) split();
  });
});