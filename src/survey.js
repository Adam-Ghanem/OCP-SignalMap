// Optional data tools in the original SignalMap workspace.
document.addEventListener('DOMContentLoaded', () => {
  const get = id => document.getElementById(id);
  // A deterministic, fictional drive-test route. It passes through the same
  // validation dialog as a local file and is never loaded automatically.
  const example = 'simulated-4g-survey.csv';
  get('sampleRoute').onclick=()=>{
    get('helpDialog').close();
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
  const profile = document.createElement('details');
  profile.id = 'sampleProfile';
  profile.innerHTML='<summary>Measurement distribution</summary><div class="bin-chart"></div><div class="profile-labels"><span></span><strong></strong><span></span></div>';
  get('qualityView').querySelector('.quality-content').append(profile);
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
});
