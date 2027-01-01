// Keep the Leaflet viewport and the existing analysis tabs in sync.
document.addEventListener('DOMContentLoaded', () => {
  const get = id => document.getElementById(id);
  const narrow = matchMedia('(max-width: 760px)');
  const frame = get('mapFrame');
  const panel = get('panel');
  const dock = document.querySelector('.data-dock');
  const groups = dock.querySelector('.sm-clean-categories');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'dockToggle';
  toggle.setAttribute('aria-controls', 'surveyDock');
  dock.id = 'surveyDock';
  groups.append(toggle);

  function setDock(open) {
    document.body.classList.toggle('tools-open',open);
    toggle.textContent = open ? 'Close tools' : 'Open tools';
    toggle.setAttribute('aria-label',toggle.textContent);
    toggle.setAttribute('aria-expanded',String(open));
    for (const area of dock.querySelectorAll('.sm-clean-tools-row,[role="tabpanel"],.dock-footer')) {
      area.inert = !open;
    }
    if (open && narrow.matches) setPanel(false);
  }
  function setPanel(open) {
    panel.classList.toggle('hide',!open);
    panel.inert = !open;
    get('panelBtn').setAttribute('aria-expanded',String(open));
    if(open && narrow.matches) setDock(false);
  }
  get('panelBtn').addEventListener('click',()=>setPanel(!panel.classList.contains('hide')));
  get('foldPanel').onclick=()=>{setPanel(false);get('panelBtn').focus()};
  frame.querySelector('.open-filters').onclick=()=>setPanel(true);
  const starter=document.createElement('button');
  starter.className='mobile-sample';
  starter.type='button';
  starter.textContent='Try simulated 4G survey';
  starter.onclick=()=>get('sampleRoute').click();
  frame.append(starter);
  narrow.addEventListener('change',()=>setPanel(!narrow.matches));
  toggle.onclick=()=>setDock(toggle.getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',e=>{
    if(e.target.closest('#navMap')) setDock(false);
    if(e.target.closest('.sm-clean-category,#navAnalysis,.smx-action-list button,.dock-tabs button,#networkNav')) setDock(true);
  },true);
  document.addEventListener('click',e=>{
    if(e.target.closest('#networkNav')) window.SignalMapCleanUI.showGroup('network');
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||document.querySelector('[role="dialog"]:not([hidden])'))return;
    if(narrow.matches && !panel.classList.contains('hide')) setPanel(false);
    else setDock(false);
  });
  setPanel(!narrow.matches);
  setDock(false);
  const coord = frame.querySelector('.survey-coords span');
  function updatePosition(){
    const center=map.getCenter();
    const {lat,lng} = center.wrap?.() || center;
    coord.textContent = Math.abs(lat).toFixed(4)+'° '+(lat<0?'S':'N')+'    '+Math.abs(lng).toFixed(4)+'° '+(lng<0?'W':'E');
  }
  map.on('moveend',updatePosition);
  updatePosition();
  new ResizeObserver(()=>map.invalidateSize({animate:false})).observe(frame);


  // A deterministic, fictional drive-test route. It passes through the same
  // validation dialog as a local file and is never loaded automatically.
  const example = 'simulated-4g-survey.csv';
  get('sampleRoute').onclick=()=>{
    const rows=['Latitude,Longitude,Technology,RSRP,RSRQ,SINR'];
    for(let i=0;i<72;i++){
      const t=i/71;
      const lat=32.848+.064*t+.009*Math.sin(t*11);
      const lng=-6.967+.13*t+.007*Math.cos(t*9);
      const rsrp=Math.round(-96+14*Math.cos(t*16)+5*Math.sin(t*7));
      rows.push([lat.toFixed(6),lng.toFixed(6),'4G',rsrp,Math.round(-10+(rsrp+96)/4),Math.round(11+(rsrp+96)*.7)].join(','));
    }
    parseFile(new File([rows.join('\n')],example,{type:'text/csv'}));
  };
  // Show the distribution of the actual metric, in addition to threshold counts.
  const profile = document.createElement('section');
  profile.id = 'sampleProfile';
  profile.innerHTML='<h2>Measurement distribution</h2><div class="bin-chart"></div><div class="profile-labels"><span></span><strong></strong><span></span></div>';
  get('qualityView').append(profile);
  function renderProfile(){
    const values=rowsClean.map(r=>r.val).filter(Number.isFinite).sort((a,b)=>a-b);
    profile.hidden=!values.length;
    if(!values.length)return;
    const n=values.length,min=values[0],max=values[n-1],mid=Math.floor(n/2);
    const median=n%2 ? values[mid] : (values[mid-1]+values[mid])/2;
    const bins=Array(min===max?1:Math.min(26,Math.ceil(Math.sqrt(n)*2))).fill(0);
    const step=(max-min)/bins.length;
    const unit=get('legendTitle').textContent.match(/\((dBm?)\)$/)?.[1]||'';
    const fmt=v=>v.toFixed(1)+' '+unit;
    values.forEach(v=>bins[step?Math.min(bins.length-1,Math.floor((v-min)/step)):0]++);
    const peak=Math.max(...bins);
    const chart=profile.querySelector('.bin-chart');
    chart.replaceChildren();
    bins.forEach((count,i)=>{
      const bar=document.createElement('div');
      bar.style.height=(count/peak*100)+'%';
      bar.title=fmt(min+i*step)+' – '+fmt(min+(i+1)*step)+' · '+count+' readings';
      chart.append(bar);
    });
    const labels=profile.querySelector('.profile-labels').children;
    labels[0].textContent=fmt(min);
    labels[1].textContent='Median '+fmt(median);
    labels[2].textContent=fmt(max);
  }
  new MutationObserver(renderProfile).observe(get('distributionDescription'),{childList:true,subtree:true,characterData:true});
  renderProfile();
  let lastSurvey;
  function syncData(){
    const ready=get('importState').classList.contains('ready');
    document.body.classList.toggle('survey-active',ready);
    document.body.classList.toggle('survey-demo',ready&&get('datasetFile').textContent.includes(example));
    if(ready && narrow.matches && lastSurvey!==rowsRaw) setPanel(false);
    lastSurvey=rowsRaw;
  }
  new MutationObserver(syncData).observe(get('importState'),{attributes:true,attributeFilter:['class']});
  syncData();
});
