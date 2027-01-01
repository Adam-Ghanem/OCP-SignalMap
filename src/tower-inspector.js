// Share the terrain layer's loader and Three.js runtime. No geographic data is added.
window.createTowerInspector = async function(host, loadTower, Three, OrbitControls) {
  const {parts}=await loadTower();
  const renderer=new Three.WebGLRenderer({antialias:true,alpha:true});
  const scene=new Three.Scene();
  const camera=new Three.PerspectiveCamera(34,1,.004,9);
  renderer.setPixelRatio(Math.min(2,Math.max(1.35,devicePixelRatio)));
  // The structure is stationary. Bake its light-space depth once per viewer.
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=1; // PCFShadowMap
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  host.append(renderer.domElement);
  for(const part of parts){
    const mesh=new Three.Mesh(part.geometry,part.material);
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    scene.add(mesh);
  }
  const sun=new Three.DirectionalLight(0xfff3de,2.85);
  sun.position.set(3,4,2);
  sun.target.position.set(0,.5,0);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-.22,right:.22,top:.49,bottom:-.49,near:4,far:6});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.00032;
  sun.shadow.bias=-.00004;
  scene.add(sun.target);
  const sky=new Three.DirectionalLight(0xc8e9ff,1.65);
  sky.position.set(-2,3,-4);
  scene.add(new Three.HemisphereLight(0xf4faff,0x758683,1.95),sun,sky);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;
  controls.dampingFactor=.085;
  controls.minDistance=.125;
  controls.maxDistance=3;
  controls.maxPolarAngle=Math.PI*.55;
  controls.rotateSpeed=.64;
  controls.zoomSpeed=.7;
  const shots={
    mast:[.465,.97,1.04,2.03],
    crown:[.886,.222,.985,.382],
    links:[.654,-.323,.79,.46]
  };
  let frame=0,flight=null;
  const dialog=host.closest('dialog');
  function wake(){
    if(!frame && dialog.open)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(!dialog.open)return;
    if(flight){
      const {start,center,height,angle,turn,radius,distance,eye,tilt}=flight;
      const t=Math.min(1,Math.max(0,(now-start)/1250));
      const f=t*t*t*(10+t*(6*t-15));
      controls.target.set(0,center+(height-center)*f,0);
      // Travel around the mast even if the previous view was rotated 180°.
      const a=angle+turn*f, r=radius+(distance-radius)*f;
      camera.position.set(Math.sin(a)*r,eye+tilt*f,Math.cos(a)*r);
      if(t===1)flight=null;
      else wake();
    }
    if(controls.update())wake();
    renderer.render(scene,camera);
  }
  function show(key,instant=false){
    const [height,x,y,z]=shots[key];
    const to=camera.position.clone().set(x,y-height,z);
    const minAspect=key==='mast'?.28:.69;
    to.multiplyScalar(Math.max(1,minAspect/camera.aspect));
    to.y+=height;
    // Drain residual orbit inertia before taking over the camera.
    controls.enableDamping=false;
    controls.update();
    controls.enableDamping=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(instant||!controls.enableDamping){
      flight=null;
      controls.target.set(0,height,0);
      camera.position.copy(to);
    }else{
      const pos=camera.position;
      const angle=Math.atan2(pos.x,pos.z), delta=Math.atan2(to.x,to.z)-angle;
      flight={start:performance.now(),center:controls.target.y,height,
        angle,turn:Math.atan2(Math.sin(delta),Math.cos(delta)),
        radius:Math.hypot(pos.x,pos.z),distance:Math.hypot(to.x,to.z),
        eye:pos.y,tilt:to.y-pos.y};
    }
    wake();
  }
  controls.addEventListener('start',()=>{flight=null;});
  controls.addEventListener('change',wake);
  function resize(){
    const {clientWidth:w,clientHeight:h}=host;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    wake();
  }
  new ResizeObserver(resize).observe(host);
  resize();
  return show;
};

window.installTowerInspector = function(cameraPage,tourPage){
  const dialog=document.createElement('dialog');
  dialog.className='mast-viewer';
  dialog.setAttribute('aria-label','Antenna model');
  dialog.innerHTML=`<header><div><strong>Antenna model</strong><small>Illustrative structure</small></div>
    <form method="dialog"><button aria-label="Close model" autofocus>×</button></form></header>
    <div class="mast-canvas"><span role="status">Loading model…</span></div>
    <div class="mast-views" role="group" aria-label="Camera views">
      <button data-shot="mast">Full tower</button><button data-shot="crown">Antennas</button><button data-shot="links">Dishes</button>
    </div><small>Drag to rotate · Scroll or pinch to zoom</small>`;
  document.getElementById('sm3Immersive').append(dialog);
  const host=dialog.querySelector('.mast-canvas');
  const state=host.querySelector('span');
  const buttons=dialog.querySelectorAll('[data-shot]');
  let viewer;
  async function select(key,initial=false){
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.shot===key));
    try{
      viewer??=window.previewSignalTower(host);
      const move=await viewer;
      state.hidden=true;
      if(dialog.open)move(key,initial);
    }catch{
      viewer=null;
      state.textContent='Model unavailable. Select a view to retry.';
    }
  }
  for(const b of buttons)b.onclick=()=>select(b.dataset.shot);
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  for(const page of [cameraPage,tourPage]){
    const open=document.createElement('button');
    open.type='button';
    open.className='mast-launch';
    open.textContent='Inspect antenna model';
    open.onclick=()=>{
      const studio=window.SignalMap3DStudio;
      if(studio.state.playing&&!studio.state.paused)studio.pause();
      dialog.showModal();
      select('mast',true);
    };
    page.prepend(open);
  }
};
