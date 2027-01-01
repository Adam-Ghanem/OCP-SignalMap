/* SignalMap · Measurements workspace (v18)
   Progressive enhancement only: original CSV parser, renderer, map and filters remain authoritative.
   No sample readings or inferred antenna locations are created. */
(function () {
  'use strict';
  function init() {
    const dock=document.querySelector('.data-dock');
    const view=document.getElementById('measurementsView');
    const body=document.getElementById('measurementRows');
    if (!dock || !view || !body || document.getElementById('smMeasureEmpty')) return;

    const style=document.createElement('link');
    style.rel='stylesheet';
    style.href='./src/measurements-panel.css?v=survey2';
    document.head.appendChild(style);

    view.insertAdjacentHTML('afterbegin', `
      <div id="smMeasureOverview" class="sm-measure-overview" hidden>
        <h3>Measurements</h3>
        <div class="sm-measure-data-stats">
          <span class="sm-measure-pill" id="smMeasureCount" aria-live="polite">Measurements loaded</span>
          <span class="sm-measure-pill weak" title="Weak readings matching the table filters"><i></i><strong id="smMeasureWeak">0</strong> weak</span>
          <span class="sm-measure-pill good" title="Good readings matching the table filters"><i></i><strong id="smMeasureGood">0</strong> good</span>
          <span class="sm-measure-pill excellent" title="Excellent readings matching the table filters"><i></i><strong id="smMeasureExcellent">0</strong> excellent</span>
          <button id="smMeasureExport" class="sm-measure-btn" type="button" title="Download measurements matching the current filters as CSV">Export filtered CSV</button>
        </div>
      </div>
      <section id="smMeasureEmpty" class="sm-measure-empty" role="status" aria-label="Measurement workspace status" hidden>
        <div class="sm-measure-main">
          <div>
            <h2 id="smMeasureEmptyTitle"></h2>
            <p id="smMeasureEmptyText"></p>
            <div class="sm-measure-actions">
              <button class="sm-measure-btn primary" id="smMeasureUpload" type="button">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/></svg>
                Import a CSV
              </button>
              <button class="sm-measure-btn" id="smMeasureSample" type="button">Try sample CSV</button>
              <button class="sm-measure-btn" id="smMeasureGuide" type="button">CSV requirements</button>
              <button class="sm-measure-btn" id="smMeasureClear" type="button" hidden>Clear filters</button>
            </div>
          </div>
        </div>
        <div class="sm-measure-guide" id="smMeasureExample">
          <table>
            <caption>Sample CSV &middot; simulated readings</caption>
            <thead><tr><th>Latitude</th><th>Longitude</th><th>Technology</th><th>RSRP</th></tr></thead>
            <tbody>
              <tr><td>32.848000</td><td>-6.960000</td><td>4G</td><td>-82</td></tr>
              <tr><td>32.850290</td><td>-6.958225</td><td>4G</td><td>-82</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    `);

    const $=id=>document.getElementById(id);
    const empty=$('smMeasureEmpty'), overview=$('smMeasureOverview');
    const upload=$('smMeasureUpload'), guide=$('smMeasureGuide'), clear=$('smMeasureClear'), exportButton=$('smMeasureExport');
    function importCSV() {
      const file=$('csvFile');
      if (!file) return;
      file.value='';
      file.click();
    }
    upload.addEventListener('click',importCSV);
    $('smMeasureSample').addEventListener('click',()=>$('sampleRoute').click());
    guide.addEventListener('click',()=>$('helpBtn')?.click());
    clear.addEventListener('click',()=>{
      const search=$('tableSearch'),quality=$('qualityFilter'),weakOnly=$('weakOnly');
      if(search) search.value='';
      if(quality) quality.value='all';
      if(weakOnly && weakOnly.checked) {
        weakOnly.checked=false;
        weakOnly.dispatchEvent(new Event('change',{bubbles:true}));
      }
      const all=$('techTabs').querySelector('[data-tech="ALL"]');
      if(!all.classList.contains('active')) all.click();
      else renderTable(true);
      search?.focus();
    });

    // Keep every original column, including the other RF metrics, on reimport.
    exportButton.addEventListener('click',()=>$('exportCsvBtn').click());

    function sync() {
      const noRows=!!body.querySelector('tr .table-empty');
      const noImport=rowsRaw.length===0;
      dock.classList.toggle('sm-measure-is-empty',noRows);
      empty.hidden=!noRows;
      overview.hidden=noRows;
      if(noRows) {
        $('smMeasureEmptyTitle').textContent=noImport?'No measurements yet':'No matching measurements';
        $('smMeasureEmptyText').textContent=noImport
          ?'Choose a CSV with coordinates and signal readings, or try 72 simulated 4G measurements.'
          :'Check the technology, signal quality and search filters.';
        $('smMeasureSample').hidden=!noImport;
        $('smMeasureExample').hidden=!noImport;
        upload.hidden=!noImport;
        guide.hidden=!noImport;
        clear.hidden=noImport;
      } else {
        const counts={Weak:0,Good:0,Excellent:0};
        for(const {details} of tableRows) counts[details.quality]++;
        $('smMeasureCount').textContent=tableRows.length.toLocaleString()+' readings';
        for(const [quality,total] of Object.entries(counts)) $('smMeasure'+quality).textContent=total.toLocaleString();
      }
      exportButton.disabled=noRows;
    }
    let pending=false;
    function scheduleSync() {
      if(pending) return;
      pending=true;
      requestAnimationFrame(()=>{pending=false;sync();});
    }
    const observer=new MutationObserver(scheduleSync);
    observer.observe(body,{childList:true});
    // The table renderer updates rows on CSV imports, technology changes and filter edits.
    sync();
    window.SignalMapMeasurementsUI={version:'18.0',sync};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
