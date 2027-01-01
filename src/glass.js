// Keep the original map, data handlers and tab nodes in place.
document.addEventListener('DOMContentLoaded', () => {
  const byId = id => document.getElementById(id);
  const dock = document.querySelector('.data-dock');
  const categories = dock.querySelector('.sm-clean-categories');
  if (!categories) return;
  const icon = path => '<svg class="glass-icon" width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>';
  const antenna = 'M12 12 8 21m4-9 4 9M9.5 18h5M12 9v.1M8.5 5.5a5 5 0 0 0 0 7M15.5 5.5a5 5 0 0 1 0 7M5.7 2.7a9 9 0 0 0 0 12.6m12.6-12.6a9 9 0 0 1 0 12.6';
  const route = 'M8 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm14 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 5h8.5a3.5 3.5 0 0 1 0 7h-9a3.5 3.5 0 0 0 0 7H16';
  const icons = {
    overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    coverage:'M3 19v-3m6 3v-7m6 7V8m6 11V4',
    field:route,
    network:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10'
  };
  const nav = byId('networkNav');
  if (nav) {
    nav.setAttribute('aria-label','Antennas');
    nav.innerHTML = icon(antenna)+'<span>Antennas</span>';
    byId('pdfReportBtn').before(nav);
  }
  document.querySelectorAll('.app-header nav .nav-item').forEach(item=>{
    item.title=item.getAttribute('aria-label');
  });
  const actions = document.querySelector('.header-right');
  actions.prepend(document.querySelector('.export-wrap'),byId('headerUploadBtn'));
  const sample = document.createElement('button');
  sample.type = 'button';
  sample.className = 'glass-sample';
  sample.innerHTML = icon(route)+'Try sample survey';
  sample.onclick = () => byId('sampleRoute').click();
  byId('dropZone').after(sample);
  byId('panel').querySelector('h2').textContent='Survey data';
  const layers = document.querySelector('.network-main-controls');
  if (layers) {
    const details=document.createElement('details');
    details.className='glass-layers';
    details.innerHTML='<summary>Antenna layers</summary>';
    layers.before(details);
    details.append(layers);
  }
  const close = document.createElement('button');
  close.type='button';
  close.className='glass-close';
  close.setAttribute('aria-label','Close survey settings');
  close.innerHTML=icon('M6 6l12 12M18 6 6 18');
  close.onclick=()=>{
    byId('panelBtn').click();
    byId('panelBtn').focus({preventScroll:true});
  };
  byId('replaceFileBtn').after(close);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'glass-drawer';
  toggle.setAttribute('aria-controls','surveyDock');
  dock.id = 'surveyDock';
  toggle.innerHTML = '<span></span>'+icon('m6 15 6-6 6 6');
  const small = window.matchMedia('(max-width:760px)');
  const placeSample = () => {
    if (small.matches) byId('mapFrame').append(sample);
    else byId('dropZone').after(sample);
  };
  categories.after(toggle);
  small.addEventListener('change',()=>{
    placeSample();
    byId('panel').classList.toggle('hide',small.matches);
    syncPanel();
  });
  placeSample();
  function expand(open) {
    document.body.classList.toggle('dock-folded',!open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Collapse analysis panel':'Open analysis panel');
    const current = dock.querySelector('.dock-tabs [aria-selected="true"]');
    toggle.querySelector('span').textContent = open?'Collapse':current?.textContent.trim() || 'Measurements';
  }
  toggle.onclick = () => expand(document.body.classList.contains('dock-folded'));
  for (const button of categories.querySelectorAll('button')) {
    button.insertAdjacentHTML('afterbegin',icon(icons[button.dataset.category]));
    button.addEventListener('click',()=>expand(true));
  }
  // Other entry points can activate the same data panels without clicking a tab.
  for (const id of ['navAnalysis','networkNav']) byId(id)?.addEventListener('click',()=>expand(true));
  byId('navMap').addEventListener('click',()=>expand(false));
  document.querySelector('.smx-action-list')?.addEventListener('click',e=>{
    if (e.target.closest('button')) expand(true);
  });
  let selected=byId('measurementsTab');
  new MutationObserver(()=>{
    const next=dock.querySelector('.dock-tabs [aria-selected="true"]');
    if(next && next!==selected && next!==byId('measurementsTab')) expand(true);
    selected=next;
  }).observe(dock.querySelector('.dock-tabs'),{subtree:true,attributes:true,attributeFilter:['aria-selected']});
  const status=byId('importState');
  let loaded=false;
  function reflectData(){
    const ready=status.classList.contains('ready');
    document.body.classList.toggle('survey-loaded',ready);
    if(ready && !loaded) {
      expand(true);
      // The data panel changes the size of the map after the first import.
      requestAnimationFrame(()=> {
        map.invalidateSize({animate:false,pan:false});
        if(bounds?.isValid()) fitSurveyBounds(bounds);
      });
    }
    loaded=ready;
  }
  new MutationObserver(reflectData).observe(status,{attributes:true,attributeFilter:['class']});
  document.body.classList.add('glass-map');
  expand(false);
  reflectData();
});