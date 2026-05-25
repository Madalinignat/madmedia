/* =========================================
   MADMEDIA — 3D Site Script
   Three.js + GSAP + Lenis
   ========================================= */

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   THREE.JS — full-page 3D background
   ========================================= */
function initThreeJS() {
  const canvas = document.getElementById('threeCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const W = () => window.innerWidth;
  const H = () => window.innerHeight;

  /* ---- Renderer ---- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(W(), H());
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  /* ---- Scene ---- */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060610);
  scene.fog = new THREE.FogExp2(0x060610, 0.016);

  /* ---- Camera ---- */
  const camera = new THREE.PerspectiveCamera(70, W() / H(), 0.1, 300);
  camera.position.set(0, 0, 13);

  /* ---- Lights ---- */
  scene.add(new THREE.AmbientLight(0x18102a, 5));
  const pl1 = new THREE.PointLight(0x7c3aed, 22, 32); pl1.position.set(-5, 6, 4);  scene.add(pl1);
  const pl2 = new THREE.PointLight(0x06b6d4, 16, 32); pl2.position.set( 6,-4, 6);  scene.add(pl2);
  const pl3 = new THREE.PointLight(0xf59e0b,  8, 26); pl3.position.set( 0,-9, 2);  scene.add(pl3);
  const pl4 = new THREE.PointLight(0xff2d78,  6, 20); pl4.position.set( 8, 8,-4);  scene.add(pl4);

  /* ---- Section groups — stacked along Z (depth), no left/right movement ---- */
  const SPREAD = 36;
  const gHero     = new THREE.Group(); gHero.position.z     =  0;
  const gServices = new THREE.Group(); gServices.position.z = -SPREAD;
  const gAbout    = new THREE.Group(); gAbout.position.z    = -SPREAD * 2;
  const gWork     = new THREE.Group(); gWork.position.z     = -SPREAD * 3;
  const gContact  = new THREE.Group(); gContact.position.z  = -SPREAD * 4;
  scene.add(gHero, gServices, gAbout, gWork, gContact);

  /* =============================================
     HELPER — waving plane factory
  ============================================= */
  function mkWavePlane(color, opacity, group) {
    const geo  = new THREE.PlaneGeometry(50, 50, 28, 28);
    const mat  = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 3.2;
    mesh.position.set(0, -6, -16);
    group.add(mesh);
    const xy = [], pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) xy.push(pos.getX(i), pos.getY(i));
    return { pos, xy };
  }

  /* =============================================
     SECTION 0 — HERO   "Digital Universe"
  ============================================= */

  /* Holographic TorusKnot */
  const knotMat = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader: `
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewPos;
      void main() {
        vUv = uv; vNormal = normalize(normalMatrix * normal);
        vec4 mvp = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvp.xyz; gl_Position = projectionMatrix * mvp;
      }`,
    fragmentShader: `
      uniform float time; varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(1.0 - abs(dot(vNormal, viewDir)), 2.2);
        float s1 = sin(vUv.y * 22.0 + time * 2.8) * 0.5 + 0.5;
        float s2 = cos(vUv.x * 14.0 - time * 2.0) * 0.5 + 0.5;
        float s3 = sin((vUv.x + vUv.y) * 10.0 + time * 1.5) * 0.5 + 0.5;
        vec3 col = mix(vec3(0.49,0.23,0.93), vec3(0.02,0.72,0.84), s1);
        col = mix(col, vec3(1.0,0.18,0.48), s3 * 0.18);
        col = mix(col, vec3(0.85,0.92,1.0), fresnel * 0.6);
        col += vec3(0.06,0.02,0.12) * s2 + vec3(fresnel * 0.4);
        gl_FragColor = vec4(col, 0.85 + fresnel * 0.14);
      }`,
    transparent: true, side: THREE.DoubleSide,
  });
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(2.3, 0.52, 200, 32), knotMat);
  gHero.add(knot);
  const halo = new THREE.Mesh(
    new THREE.TorusKnotGeometry(2.44, 0.57, 200, 32),
    new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true, transparent: true, opacity: 0.07 })
  );
  gHero.add(halo);

  /* Orbit rings */
  function mkTorus(r, color, opacity, rx, ry, rz, group) {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.016, 3, 160),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
    );
    m.rotation.set(rx, ry, rz);
    group.add(m);
    return m;
  }
  const ring1 = mkTorus(4.5,  0x7c3aed, 0.30, Math.PI/3,   0,           0,           gHero);
  const ring2 = mkTorus(6.8,  0x06b6d4, 0.22, Math.PI/5,   0,   Math.PI/6,           gHero);
  const ring3 = mkTorus(9.2,  0xa78bfa, 0.12, Math.PI/2.2, Math.PI/8,   0,           gHero);
  const ring4 = mkTorus(12.5, 0x06b6d4, 0.07, Math.PI/1.8, Math.PI/4, Math.PI/3,     gHero);

  /* DNA helix */
  const dnaGroup = new THREE.Group();
  const helixR = 5.8, helixH = 13, helixTurns = 4, helixN = helixTurns * 22;
  const sphGeo  = new THREE.SphereGeometry(0.135, 8, 6);
  const inst1 = new THREE.InstancedMesh(sphGeo, new THREE.MeshStandardMaterial({ color:0x7c3aed, emissive:0x3b0764, roughness:0.25, metalness:0.65 }), helixN);
  const inst2 = new THREE.InstancedMesh(sphGeo, new THREE.MeshStandardMaterial({ color:0x06b6d4, emissive:0x0b4458, roughness:0.25, metalness:0.65 }), helixN);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < helixN; i++) {
    const t = i/helixN, a = t*helixTurns*Math.PI*2, y = (t-0.5)*helixH;
    dummy.position.set(helixR*Math.cos(a), y, helixR*Math.sin(a));           dummy.updateMatrix(); inst1.setMatrixAt(i, dummy.matrix);
    dummy.position.set(helixR*Math.cos(a+Math.PI), y, helixR*Math.sin(a+Math.PI)); dummy.updateMatrix(); inst2.setMatrixAt(i, dummy.matrix);
  }
  inst1.instanceMatrix.needsUpdate = true; inst2.instanceMatrix.needsUpdate = true;
  dnaGroup.add(inst1, inst2);
  const rungV = [];
  for (let i = 0; i < helixN; i += 4) {
    const t = i/helixN, a = t*helixTurns*Math.PI*2, y = (t-0.5)*helixH;
    rungV.push(helixR*Math.cos(a),y,helixR*Math.sin(a), helixR*Math.cos(a+Math.PI),y,helixR*Math.sin(a+Math.PI));
  }
  const rungGeo = new THREE.BufferGeometry();
  rungGeo.setAttribute('position', new THREE.Float32BufferAttribute(rungV, 3));
  dnaGroup.add(new THREE.LineSegments(rungGeo, new THREE.LineBasicMaterial({ color:0xffffff, transparent:true, opacity:0.10 })));
  gHero.add(dnaGroup);

  /* Helical tube */
  const tubePts = [];
  for (let i = 0; i < 160; i++) {
    const t = i/160, a = t*Math.PI*5.5, r = 3.9 + Math.sin(t*Math.PI*4)*0.45;
    tubePts.push(new THREE.Vector3(r*Math.cos(a), (t-0.5)*10, r*Math.sin(a)));
  }
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tubePts), 160, 0.035, 6, false),
    new THREE.MeshBasicMaterial({ color:0x06b6d4, transparent:true, opacity:0.38 })
  );
  gHero.add(tube);

  /* Hero portal rings */
  const portalMat1 = new THREE.MeshBasicMaterial({ color:0x06b6d4, transparent:true, opacity:0.20 });
  const portalMat2 = new THREE.MeshBasicMaterial({ color:0x7c3aed, transparent:true, opacity:0.13 });
  const portalMat3 = new THREE.MeshBasicMaterial({ color:0xff2d78, transparent:true, opacity:0.08 });
  const portal1 = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.22, 20, 110), portalMat1); portal1.position.z = -12; gHero.add(portal1);
  const portal2 = new THREE.Mesh(new THREE.TorusGeometry(14,   0.14, 16, 110), portalMat2); portal2.position.z = -18; portal2.rotation.y = Math.PI/6; gHero.add(portal2);
  const portal3 = new THREE.Mesh(new THREE.TorusGeometry(18,   0.10, 12, 110), portalMat3); portal3.position.z = -24; portal3.rotation.set(0.3,0.5,0); gHero.add(portal3);

  /* Constellation */
  const nCount = 100, nPos = [];
  for (let i=0; i<nCount; i++) nPos.push((Math.random()-.5)*24,(Math.random()-.5)*22,(Math.random()-.5)*18-5);
  const nBuf = new THREE.BufferGeometry(); nBuf.setAttribute('position', new THREE.Float32BufferAttribute(nPos,3));
  const nodeDots = new THREE.Points(nBuf, new THREE.PointsMaterial({ color:0xa78bfa, size:0.22, transparent:true, opacity:0.38 }));
  gHero.add(nodeDots);
  const lV = [];
  for (let i=0; i<nCount; i++) for (let j=i+1; j<nCount; j++) {
    const dx=nPos[i*3]-nPos[j*3],dy=nPos[i*3+1]-nPos[j*3+1],dz=nPos[i*3+2]-nPos[j*3+2];
    if (dx*dx+dy*dy+dz*dz<36) lV.push(nPos[i*3],nPos[i*3+1],nPos[i*3+2],nPos[j*3],nPos[j*3+1],nPos[j*3+2]);
  }
  const constGeo = new THREE.BufferGeometry(); constGeo.setAttribute('position', new THREE.Float32BufferAttribute(lV,3));
  const constLines = new THREE.LineSegments(constGeo, new THREE.LineBasicMaterial({ color:0x7c3aed, transparent:true, opacity:0.14 }));
  gHero.add(constLines);

  /* Floaters */
  const geoFn = { ico: r => new THREE.IcosahedronGeometry(r,0), oct: r => new THREE.OctahedronGeometry(r), tet: r => new THREE.TetrahedronGeometry(r) };
  const floaters = [
    {r:0.65,p:[-6.5,3.5,-2],  c:0xa78bfa,g:'ico'},{r:0.48,p:[6.5,-2.5,-3], c:0x06b6d4,g:'oct'},
    {r:0.55,p:[-4.5,-4.2,.5], c:0x7c3aed,g:'tet'},{r:0.42,p:[5.2,4.8,-1.5],c:0xf59e0b,g:'ico'},
    {r:0.50,p:[0.5,5.5,-5],   c:0x06b6d4,g:'oct'},{r:0.45,p:[-6.2,-1.8,-6],c:0xa78bfa,g:'tet'},
    {r:0.36,p:[7.8,1.5,-7],   c:0x7c3aed,g:'ico'},{r:0.58,p:[-7.5,0.5,-4], c:0x06b6d4,g:'oct'},
  ].map(d => {
    const m = new THREE.Mesh(geoFn[d.g](d.r), new THREE.MeshBasicMaterial({ color:d.c, wireframe:true, transparent:true, opacity:0.5 }));
    m.position.set(...d.p); m.userData = { rx:(Math.random()-.5)*.022, ry:(Math.random()-.5)*.022, rz:(Math.random()-.5)*.012, baseY:d.p[1], phase:Math.random()*Math.PI*2 };
    gHero.add(m); return m;
  });

  /* Hero waving grid */
  const heroWave = mkWavePlane(0x7c3aed, 0.055, gHero);

  /* =============================================
     SECTION 1 — SERVICES  "What We Build"
  ============================================= */
  const srvWave = mkWavePlane(0x06b6d4, 0.045, gServices);

  /* Web — wireframe globe */
  const webGlobe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.2, 3),
    new THREE.MeshBasicMaterial({ color:0x7c3aed, wireframe:true, transparent:true, opacity:0.60 })
  );
  webGlobe.position.set(-9, 0, 0);
  gServices.add(webGlobe);
  /* Latitude/longitude rings */
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = Math.sin(lat*Math.PI/180)*2.2, r = Math.cos(lat*Math.PI/180)*2.2;
    const lr = new THREE.Mesh(new THREE.TorusGeometry(r,0.012,3,64), new THREE.MeshBasicMaterial({ color:0xa78bfa, transparent:true, opacity:0.30 }));
    lr.position.set(-9, y, 0); lr.rotation.x = Math.PI/2; gServices.add(lr);
  }
  const meridian = new THREE.Mesh(new THREE.TorusGeometry(2.2,0.012,3,64), new THREE.MeshBasicMaterial({ color:0xa78bfa, transparent:true, opacity:0.30 }));
  meridian.position.set(-9, 0, 0); gServices.add(meridian);

  /* App — phone shape */
  const appPhone = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 2.6, 0.18),
    new THREE.MeshBasicMaterial({ color:0x06b6d4, wireframe:true, transparent:true, opacity:0.70 })
  );
  appPhone.position.set(-3, 0, 0); gServices.add(appPhone);
  const phoneGrid = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 2.0, 8, 14),
    new THREE.MeshBasicMaterial({ color:0x67e8f9, wireframe:true, transparent:true, opacity:0.30 })
  );
  phoneGrid.position.set(-3, 0, 0.11); gServices.add(phoneGrid);
  const appOrbit = new THREE.Mesh(new THREE.TorusGeometry(2.8,0.012,3,80), new THREE.MeshBasicMaterial({ color:0x06b6d4, transparent:true, opacity:0.25 }));
  appOrbit.position.set(-3, 0, 0); appOrbit.rotation.x = Math.PI/5; gServices.add(appOrbit);

  /* Game — crystal torusknot */
  const gameCrystal = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.4, 0.38, 80, 12, 2, 3),
    new THREE.MeshBasicMaterial({ color:0xf59e0b, wireframe:true, transparent:true, opacity:0.65 })
  );
  gameCrystal.position.set(3, 0, 0); gServices.add(gameCrystal);
  const gameR1 = new THREE.Mesh(new THREE.TorusGeometry(3.2,0.014,3,80), new THREE.MeshBasicMaterial({ color:0xf59e0b, transparent:true, opacity:0.20 }));
  gameR1.position.set(3,0,0); gameR1.rotation.x = Math.PI/4; gServices.add(gameR1);
  const gameR2 = new THREE.Mesh(new THREE.TorusGeometry(4.5,0.010,3,80), new THREE.MeshBasicMaterial({ color:0xfbbf24, transparent:true, opacity:0.12 }));
  gameR2.position.set(3,0,0); gameR2.rotation.set(Math.PI/3, Math.PI/5, 0); gServices.add(gameR2);

  /* Marketing — hub + network */
  const mktN = 22, mktPos = [];
  for (let i=0; i<mktN; i++) {
    const a=(i/mktN)*Math.PI*2, r=1.5+Math.random()*2.5;
    mktPos.push(9+r*Math.cos(a), r*Math.sin(a)*0.7, (Math.random()-.5)*2);
  }
  mktPos.push(9,0,0); // center node
  const mktBuf = new THREE.BufferGeometry(); mktBuf.setAttribute('position', new THREE.Float32BufferAttribute(mktPos,3));
  gServices.add(new THREE.Points(mktBuf, new THREE.PointsMaterial({ color:0xf59e0b, size:0.28, transparent:true, opacity:0.80 })));
  const mktLV = [];
  for (let i=0; i<mktN; i++) {
    mktLV.push(mktPos[i*3],mktPos[i*3+1],mktPos[i*3+2], mktPos[mktN*3],mktPos[mktN*3+1],mktPos[mktN*3+2]);
    for (let j=i+1; j<mktN; j++) {
      const dx=mktPos[i*3]-mktPos[j*3],dy=mktPos[i*3+1]-mktPos[j*3+1];
      if (dx*dx+dy*dy<4) mktLV.push(mktPos[i*3],mktPos[i*3+1],mktPos[i*3+2],mktPos[j*3],mktPos[j*3+1],mktPos[j*3+2]);
    }
  }
  const mktLGeo = new THREE.BufferGeometry(); mktLGeo.setAttribute('position', new THREE.Float32BufferAttribute(mktLV,3));
  gServices.add(new THREE.LineSegments(mktLGeo, new THREE.LineBasicMaterial({ color:0xfbbf24, transparent:true, opacity:0.45 })));
  const mktHub = new THREE.Mesh(
    new THREE.SphereGeometry(0.35,12,8),
    new THREE.MeshStandardMaterial({ color:0xf59e0b, emissive:0xf59e0b, emissiveIntensity:0.5, roughness:0.2, metalness:0.8 })
  );
  mktHub.position.set(9,0,0); gServices.add(mktHub);

  /* Services ambient particles */
  const srvDustGeo = new THREE.BufferGeometry();
  const srvDustPos = new Float32Array(600*3);
  for (let i=0; i<600; i++) { srvDustPos[i*3]=(Math.random()-.5)*26; srvDustPos[i*3+1]=(Math.random()-.5)*20; srvDustPos[i*3+2]=(Math.random()-.5)*14-3; }
  srvDustGeo.setAttribute('position', new THREE.BufferAttribute(srvDustPos,3));
  const srvDust = new THREE.Points(srvDustGeo, new THREE.PointsMaterial({ color:0x06b6d4, size:0.08, transparent:true, opacity:0.50 }));
  gServices.add(srvDust);

  /* =============================================
     SECTION 2 — ABOUT  "Neural Intelligence"
  ============================================= */
  const abtWave = mkWavePlane(0xa78bfa, 0.040, gAbout);

  /* Core octahedra */
  const aboutCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.0),
    new THREE.MeshStandardMaterial({ color:0xa78bfa, emissive:0x4c1d95, roughness:0.2, metalness:0.7, transparent:true, opacity:0.90 })
  );
  gAbout.add(aboutCore);
  const aboutWire = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.1),
    new THREE.MeshBasicMaterial({ color:0xddd6fe, wireframe:true, transparent:true, opacity:0.22 })
  );
  gAbout.add(aboutWire);

  /* Neural network — fibonacci sphere */
  const neuN = 35, neuPos = [];
  for (let i=0; i<neuN; i++) {
    const phi=Math.acos(1-2*(i+0.5)/neuN), theta=Math.PI*(1+Math.sqrt(5))*i, r=4.5+Math.random()*2;
    neuPos.push(r*Math.sin(phi)*Math.cos(theta), r*Math.sin(phi)*Math.sin(theta), r*Math.cos(phi));
  }
  const neuBuf = new THREE.BufferGeometry(); neuBuf.setAttribute('position', new THREE.Float32BufferAttribute(neuPos,3));
  const neuralDots = new THREE.Points(neuBuf, new THREE.PointsMaterial({ color:0xc4b5fd, size:0.30, transparent:true, opacity:0.85 }));
  gAbout.add(neuralDots);
  const neuLV = [];
  for (let i=0; i<neuN; i++) {
    neuLV.push(neuPos[i*3],neuPos[i*3+1],neuPos[i*3+2], 0,0,0);
    for (let j=i+1; j<neuN; j++) {
      const dx=neuPos[i*3]-neuPos[j*3],dy=neuPos[i*3+1]-neuPos[j*3+1],dz=neuPos[i*3+2]-neuPos[j*3+2];
      if (dx*dx+dy*dy+dz*dz<42) neuLV.push(neuPos[i*3],neuPos[i*3+1],neuPos[i*3+2],neuPos[j*3],neuPos[j*3+1],neuPos[j*3+2]);
    }
  }
  const neuLGeo = new THREE.BufferGeometry(); neuLGeo.setAttribute('position', new THREE.Float32BufferAttribute(neuLV,3));
  const neuralLines = new THREE.LineSegments(neuLGeo, new THREE.LineBasicMaterial({ color:0x7c3aed, transparent:true, opacity:0.22 }));
  gAbout.add(neuralLines);

  /* About orbit rings */
  const abtRing1 = mkTorus(7,  0xa78bfa, 0.18, Math.PI/3,   0,           0, gAbout);
  const abtRing2 = mkTorus(10, 0x7c3aed, 0.10, Math.PI/2.2, Math.PI/6,   0, gAbout);

  /* Small DNA side piece */
  const aDnaGrp = new THREE.Group(); aDnaGrp.position.set(8, 0, -2); gAbout.add(aDnaGrp);
  const aR=1.2,aH=8,aT=3,aN=aT*16;
  const ai1=new THREE.InstancedMesh(new THREE.SphereGeometry(0.1,6,4),new THREE.MeshStandardMaterial({color:0x7c3aed,emissive:0x3b0764,roughness:0.3,metalness:0.6}),aN);
  const ai2=new THREE.InstancedMesh(new THREE.SphereGeometry(0.1,6,4),new THREE.MeshStandardMaterial({color:0x06b6d4,emissive:0x0b4458,roughness:0.3,metalness:0.6}),aN);
  const ad=new THREE.Object3D();
  for(let i=0;i<aN;i++){const t=i/aN,a=t*aT*Math.PI*2,y=(t-.5)*aH;ad.position.set(aR*Math.cos(a),y,aR*Math.sin(a));ad.updateMatrix();ai1.setMatrixAt(i,ad.matrix);ad.position.set(aR*Math.cos(a+Math.PI),y,aR*Math.sin(a+Math.PI));ad.updateMatrix();ai2.setMatrixAt(i,ad.matrix);}
  ai1.instanceMatrix.needsUpdate=true; ai2.instanceMatrix.needsUpdate=true;
  aDnaGrp.add(ai1,ai2);

  /* =============================================
     SECTION 3 — WORK  "Digital Gallery"
  ============================================= */
  const workWave = mkWavePlane(0xf59e0b, 0.035, gWork);

  /* Floating screens */
  const screenDefs = [
    {pos:[-6, 2.5,-3], rot:[0.15, 0.30, 0.05], sz:[4.5,2.8], c:0x7c3aed},
    {pos:[ 5, 1.0,-5], rot:[-0.1,-0.25, 0.08], sz:[3.8,2.4], c:0x06b6d4},
    {pos:[-5,-3.0,-6], rot:[0.08, 0.35,-0.04], sz:[3.4,2.1], c:0xa78bfa},
    {pos:[ 7,-2.0,-2], rot:[0.20,-0.20, 0.10], sz:[2.8,1.8], c:0xf59e0b},
  ];
  const screens = screenDefs.map((d, idx) => {
    const g = new THREE.Group(); g.position.set(...d.pos); g.rotation.set(...d.rot);
    g.userData = { baseY: d.pos[1], phase: idx * Math.PI/2 };
    g.add(new THREE.Mesh(new THREE.BoxGeometry(d.sz[0],d.sz[1],0.06), new THREE.MeshBasicMaterial({ color:d.c, wireframe:true, transparent:true, opacity:0.70 })));
    const cg = new THREE.Mesh(
      new THREE.PlaneGeometry(d.sz[0]*.88,d.sz[1]*.88,Math.round(d.sz[0]*2),Math.round(d.sz[1]*2)),
      new THREE.MeshBasicMaterial({ color:d.c, wireframe:true, transparent:true, opacity:0.20 })
    );
    cg.position.z = 0.04;
    g.add(cg);
    const diag=Math.sqrt(d.sz[0]*d.sz[0]+d.sz[1]*d.sz[1])/2;
    g.add(new THREE.Mesh(new THREE.TorusGeometry(diag*.55,.02,3,60), new THREE.MeshBasicMaterial({ color:d.c, transparent:true, opacity:0.28 })));
    gWork.add(g); return g;
  });
  const scLV=[];
  for(let i=0;i<screens.length-1;i++){const a=screens[i].position,b=screens[i+1].position;scLV.push(a.x,a.y,a.z,b.x,b.y,b.z);}
  const scLGeo=new THREE.BufferGeometry();scLGeo.setAttribute('position',new THREE.Float32BufferAttribute(scLV,3));
  gWork.add(new THREE.LineSegments(scLGeo,new THREE.LineBasicMaterial({color:0xa78bfa,transparent:true,opacity:0.22})));

  const workDustGeo=new THREE.BufferGeometry();const wdp=new Float32Array(500*3);
  for(let i=0;i<500;i++){wdp[i*3]=(Math.random()-.5)*24;wdp[i*3+1]=(Math.random()-.5)*18;wdp[i*3+2]=(Math.random()-.5)*12-3;}
  workDustGeo.setAttribute('position',new THREE.BufferAttribute(wdp,3));
  const workDust=new THREE.Points(workDustGeo,new THREE.PointsMaterial({color:0xfbbf24,size:.07,transparent:true,opacity:.45}));
  gWork.add(workDust);

  /* =============================================
     SECTION 4 — CONTACT  "Open a Portal"
  ============================================= */
  const ctcWave = mkWavePlane(0xff2d78, 0.040, gContact);

  /* Central pulsing sphere */
  const contactCore = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 32, 24),
    new THREE.MeshStandardMaterial({ color:0xff2d78, emissive:0xff2d78, emissiveIntensity:0.7, roughness:0.1, metalness:0.9 })
  );
  gContact.add(contactCore);

  /* Portal rings */
  const ctcMat1 = new THREE.MeshBasicMaterial({ color:0xff2d78, transparent:true, opacity:0.45 });
  const ctcMat2 = new THREE.MeshBasicMaterial({ color:0x7c3aed, transparent:true, opacity:0.30 });
  const ctcMat3 = new THREE.MeshBasicMaterial({ color:0x06b6d4, transparent:true, opacity:0.20 });
  const ctcRing1 = new THREE.Mesh(new THREE.TorusGeometry(3.5,  0.06, 20, 120), ctcMat1); ctcRing1.position.z=-2;  gContact.add(ctcRing1);
  const ctcRing2 = new THREE.Mesh(new THREE.TorusGeometry(6,    0.04, 16, 120), ctcMat2); ctcRing2.position.z=-6;  ctcRing2.rotation.y=Math.PI/6; gContact.add(ctcRing2);
  const ctcRing3 = new THREE.Mesh(new THREE.TorusGeometry(9.5,  0.025,12, 120), ctcMat3); ctcRing3.position.z=-12; ctcRing3.rotation.set(0.3,0.5,0); gContact.add(ctcRing3);

  /* Electromagnetic arcs converging to core */
  const arcLines = [];
  for (let i = 0; i < 16; i++) {
    const a = (i/16)*Math.PI*2, pts = [];
    for (let s = 0; s <= 32; s++) {
      const f=s/32, cr=7*(1-f);
      pts.push(new THREE.Vector3(cr*Math.cos(a+f*Math.PI), cr*Math.sin(a+f*Math.PI)*0.6, -f*3));
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: i%2===0?0xff2d78:0x7c3aed, transparent:true, opacity:0.35 })
    );
    gContact.add(line); arcLines.push(line);
  }

  /* Spiral vortex particles */
  const vortexPos = new Float32Array(500*3);
  for (let i=0; i<500; i++) {
    const f=i/500, a=f*Math.PI*14, r=f*8.5;
    vortexPos[i*3]=r*Math.cos(a); vortexPos[i*3+1]=r*Math.sin(a)*.5; vortexPos[i*3+2]=-f*4;
  }
  const vortexGeo = new THREE.BufferGeometry(); vortexGeo.setAttribute('position', new THREE.BufferAttribute(vortexPos,3));
  const vortex = new THREE.Points(vortexGeo, new THREE.PointsMaterial({ color:0xff2d78, size:0.10, transparent:true, opacity:0.65 }));
  gContact.add(vortex);

  /* =============================================
     GLOBAL — stars + dust (wide spread)
  ============================================= */
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(6000*3);
  for (let i=0; i<6000; i++) {
    const th=Math.random()*Math.PI*2, ph=Math.acos(2*Math.random()-1), r=60+Math.random()*100;
    starPos[i*3]=r*Math.sin(ph)*Math.cos(th); starPos[i*3+1]=r*Math.sin(ph)*Math.sin(th); starPos[i*3+2]=r*Math.cos(ph);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos,3));
  const starField = new THREE.Points(starGeo, new THREE.PointsMaterial({ color:0xffffff, size:0.13, transparent:true, opacity:0.44 }));
  scene.add(starField);

  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(2000*3), dCol = new Float32Array(2000*3);
  for (let i=0; i<2000; i++) {
    dPos[i*3]=(Math.random()-.5)*160; dPos[i*3+1]=(Math.random()-.5)*65; dPos[i*3+2]=(Math.random()-.5)*52-5;
    if (Math.random()<.5){dCol[i*3]=.49;dCol[i*3+1]=.23;dCol[i*3+2]=.93;}
    else                 {dCol[i*3]=.02;dCol[i*3+1]=.71;dCol[i*3+2]=.83;}
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos,3));
  dustGeo.setAttribute('color',    new THREE.BufferAttribute(dCol,3));
  const globalDust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size:0.10, transparent:true, opacity:0.37, vertexColors:true }));
  scene.add(globalDust);

  /* =============================================
     MOUSE / SCROLL / RESIZE
  ============================================= */
  let mx=0, my=0, camX=0, camY=0;
  document.addEventListener('mousemove', e => {
    mx = (e.clientX/window.innerWidth  - 0.5) * 3.0;
    my = (e.clientY/window.innerHeight - 0.5) * 2.2;
  });

  /* Scroll → scene slides horizontally between section worlds */
  let targetScrollX = 0, currentScrollX = 0, prevCurrentScrollX = 0, scrollVelocity = 0;
  lenis.on('scroll', ({ scroll }) => {
    const max = document.body.scrollHeight - window.innerHeight;
    if (max > 0) targetScrollX = (scroll / max) * 4 * SPREAD;
  });

  /* Ordered group list for carousel effect */
  const sectionGroups = [gHero, gServices, gAbout, gWork, gContact];

  window.addEventListener('resize', () => {
    camera.aspect = W()/H(); camera.updateProjectionMatrix(); renderer.setSize(W(), H());
  });

  /* =============================================
     ANIMATION LOOP
  ============================================= */
  let t = 0;
  (function tick() {
    requestAnimationFrame(tick);
    t += 0.008;

    /* Scene flies forward on Z — each section world comes into view */
    currentScrollX += (targetScrollX - currentScrollX) * 0.055;
    scene.position.z = currentScrollX;

    /* Scroll velocity (units per tick, smoothed) */
    const rawDelta = currentScrollX - prevCurrentScrollX;
    scrollVelocity += (rawDelta - scrollVelocity) * 0.14;
    prevCurrentScrollX = currentScrollX;

    /* ---- CAROUSEL WHEEL ----
       Groups ahead/behind rotate on Y — like a rolodex spinning in depth.
       Approaching = curving in from the side; receding = spinning away.   */
    sectionGroups.forEach((g, i) => {
      const dist = (i * SPREAD - currentScrollX) / SPREAD; // 0 = active section
      const targetRY = dist * Math.PI * 0.48;
      const targetRX = dist * 0.08;
      g.rotation.y += (targetRY - g.rotation.y) * 0.09;
      g.rotation.x += (targetRX - g.rotation.x) * 0.09;
    });

    /* ---- SCENE-LEVEL ROLL while scrolling (barrel-roll feel) ---- */
    const velNorm = scrollVelocity / SPREAD;
    scene.rotation.z += (-velNorm * 0.22 - scene.rotation.z) * 0.055;
    scene.rotation.y += (-velNorm * 0.05 - scene.rotation.y) * 0.055;

    /* Camera parallax from mouse + zoom-out during fast transitions */
    camX += (mx - camX) * 0.042;
    camY += (my - camY) * 0.042;
    camera.position.x = camX;
    camera.position.y = camY;
    camera.position.z = 13 + Math.abs(scrollVelocity) * 14;
    camera.lookAt(0, 0, 0);

    /* === Hero === */
    knotMat.uniforms.time.value = t;
    knot.rotation.x += 0.0038; knot.rotation.y += 0.0055;
    halo.rotation.x = knot.rotation.x; halo.rotation.y = knot.rotation.y;
    ring1.rotation.z += 0.0044; ring2.rotation.y += 0.0029;
    ring3.rotation.x += 0.0023; ring4.rotation.z -= 0.0015;
    dnaGroup.rotation.y += 0.0038;
    tube.rotation.y += 0.0022;
    portal1.rotation.z += 0.0032; portalMat1.opacity = 0.20 + Math.sin(t*.9)*.06;
    portal2.rotation.z -= 0.0024; portalMat2.opacity = 0.13 + Math.cos(t*.7)*.04;
    portal3.rotation.y += 0.0018;
    floaters.forEach(f => { f.rotation.x+=f.userData.rx; f.rotation.y+=f.userData.ry; f.rotation.z+=f.userData.rz; f.position.y=f.userData.baseY+Math.sin(t+f.userData.phase)*.4; });
    nodeDots.rotation.y += 0.00025; constLines.rotation.y += 0.00025;
    for (let i=0; i<heroWave.pos.count; i++) {
      const x=heroWave.xy[i*2],y=heroWave.xy[i*2+1];
      heroWave.pos.setZ(i, Math.sin(x*.38+t*1.6)*Math.cos(y*.34+t*1.3)*2.0);
    }
    heroWave.pos.needsUpdate = true;

    /* === Services === */
    webGlobe.rotation.y += 0.006;
    appPhone.rotation.y += 0.008;
    appOrbit.rotation.z += 0.005;
    gameCrystal.rotation.x += 0.006; gameCrystal.rotation.y += 0.009;
    gameR1.rotation.z += 0.005; gameR2.rotation.z -= 0.003;
    mktHub.rotation.y += 0.012;
    srvDust.rotation.y += 0.0003;
    for (let i=0; i<srvWave.pos.count; i++) {
      const x=srvWave.xy[i*2],y=srvWave.xy[i*2+1];
      srvWave.pos.setZ(i, Math.cos(x*.35+t*1.4)*Math.sin(y*.30+t*1.1)*1.8);
    }
    srvWave.pos.needsUpdate = true;

    /* === About === */
    aboutCore.rotation.y += 0.004; aboutCore.rotation.x += 0.003;
    aboutWire.rotation.y = aboutCore.rotation.y + 0.012;
    neuralDots.rotation.y += 0.003; neuralLines.rotation.y += 0.003;
    abtRing1.rotation.z += 0.004; abtRing2.rotation.y += 0.003;
    aDnaGrp.rotation.y += 0.005;
    for (let i=0; i<abtWave.pos.count; i++) {
      const x=abtWave.xy[i*2],y=abtWave.xy[i*2+1];
      abtWave.pos.setZ(i, Math.sin(x*.32+t*1.3)*Math.cos(y*.28+t*1.0)*1.6);
    }
    abtWave.pos.needsUpdate = true;

    /* === Work === */
    screens.forEach((s,i) => {
      s.position.y = s.userData.baseY + Math.sin(t*.7+s.userData.phase)*.5;
      s.rotation.y += 0.002*(i%2===0?1:-1);
    });
    workDust.rotation.y += 0.0004;
    for (let i=0; i<workWave.pos.count; i++) {
      const x=workWave.xy[i*2],y=workWave.xy[i*2+1];
      workWave.pos.setZ(i, Math.sin(x*.28+t*1.0)*Math.cos(y*.25+t*.8)*1.5);
    }
    workWave.pos.needsUpdate = true;

    /* === Contact === */
    contactCore.scale.setScalar(1 + Math.sin(t*2.2)*.08);
    ctcRing1.rotation.z += 0.015; ctcMat1.opacity = 0.45 + Math.sin(t*1.4)*.15;
    ctcRing2.rotation.z -= 0.010; ctcMat2.opacity = 0.30 + Math.sin(t*.8)*.10;
    ctcRing3.rotation.y += 0.006;
    vortex.rotation.z += 0.008;
    arcLines.forEach((arc,i) => arc.rotation.z += 0.002*(i%2===0?1:-1));
    for (let i=0; i<ctcWave.pos.count; i++) {
      const x=ctcWave.xy[i*2],y=ctcWave.xy[i*2+1];
      ctcWave.pos.setZ(i, Math.cos(x*.40+t*1.8)*Math.sin(y*.38+t*2.0)*2.2);
    }
    ctcWave.pos.needsUpdate = true;

    /* === Global === */
    globalDust.rotation.y += 0.00018; globalDust.rotation.x += 0.00007;
    starField.rotation.y += 0.00008;

    /* Lights pulse */
    pl1.intensity = 22 + Math.sin(t*.65)*4;
    pl2.intensity = 16 + Math.cos(t*.45)*3;
    pl4.intensity =  6 + Math.sin(t*1.10)*2;

    renderer.render(scene, camera);
  })();
}

/* =========================================
   LENIS SMOOTH SCROLL
   ========================================= */
const lenis = new Lenis({
  duration: 1.25,
  easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

const nav = document.getElementById('nav');
lenis.on('scroll', ({ scroll }) => nav.classList.toggle('scrolled', scroll > 50));

const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  mobileMenu.classList.remove('open');
  hamburger.classList.remove('open');
}));

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -72, duration: 1.6 });
  });
});

/* =========================================
   CUSTOM CURSOR
   ========================================= */
const isTouch   = !window.matchMedia('(hover: hover)').matches;
const cursor    = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');

if (!isTouch && cursor && cursorDot) {
  const xTo  = gsap.quickTo(cursor,    'x', { duration: 0.55, ease: 'power3.out' });
  const yTo  = gsap.quickTo(cursor,    'y', { duration: 0.55, ease: 'power3.out' });
  const dxTo = gsap.quickTo(cursorDot, 'x', { duration: 0.08 });
  const dyTo = gsap.quickTo(cursorDot, 'y', { duration: 0.08 });
  document.addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); dxTo(e.clientX); dyTo(e.clientY); });

  const grow   = () => gsap.to(cursor, { scale: 2.8, duration: 0.3, ease: 'power2.out' });
  const shrink = () => gsap.to(cursor, { scale: 1,   duration: 0.3, ease: 'power2.out' });
  document.querySelectorAll('a, button, .service-card, .work-card, .testi-card, .hero-card').forEach(el => {
    el.addEventListener('mouseenter', grow); el.addEventListener('mouseleave', shrink);
  });
  document.addEventListener('mousedown',  () => gsap.to([cursor, cursorDot], { scale: 0.75, duration: 0.1 }));
  document.addEventListener('mouseup',    () => gsap.to([cursor, cursorDot], { scale: 1,    duration: 0.2 }));
  document.addEventListener('mouseleave', () => gsap.to([cursor, cursorDot], { opacity: 0,  duration: 0.3 }));
  document.addEventListener('mouseenter', () => gsap.to([cursor, cursorDot], { opacity: 1,  duration: 0.3 }));
}

/* =========================================
   PRELOADER
   ========================================= */
function runPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) { launchSite(); return; }

  document.body.style.overflow = 'hidden';
  const counter = document.getElementById('preCounter');
  const bar     = document.getElementById('preBar');
  const count   = { val: 0 };

  gsap.set('.pre-logo',    { y: 40, opacity: 0 });
  gsap.set('.pre-tagline', { y: 20, opacity: 0 });
  gsap.set('.pre-bottom',  { opacity: 0 });

  gsap.timeline({
    onComplete() { document.body.style.overflow = ''; gsap.set(preloader, { display: 'none' }); launchSite(); }
  })
    .to('.pre-logo',    { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.2)
    .to('.pre-tagline', { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0.45)
    .to('.pre-bottom',  { opacity: 1, duration: 0.4 }, 0.65)
    .to(count, { val: 100, duration: 2.2, ease: 'power2.inOut',
        onUpdate() { if (counter) counter.textContent = String(Math.floor(count.val)).padStart(2, '0'); } }, 0.7)
    .to(bar, { width: '100%', duration: 2.2, ease: 'power2.inOut' }, 0.7)
    .to('.pre-content',      { opacity: 0, y: -15, duration: 0.35, ease: 'power2.in' }, '-=0.4')
    .to('.pre-panel-top',    { yPercent: -100, duration: 1.1, ease: 'power4.inOut' }, '-=0.05')
    .to('.pre-panel-bottom', { yPercent:  100, duration: 1.1, ease: 'power4.inOut' }, '<');
}

/* =========================================
   HERO ENTRANCE
   ========================================= */
function animateHero() {
  gsap.timeline({ delay: 0.05 })
    .to('.hero-badge',       { y: 0, opacity: 1, duration: 0.7,  ease: 'power3.out' })
    .to('.hero-title .line', { y: '0%', duration: 0.95, ease: 'power4.out', stagger: 0.14 }, '-=0.4')
    .to('.hero-sub',         { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }, '-=0.45')
    .to('.hero-cta > *',     { y: 0, opacity: 1, duration: 0.5,  ease: 'power3.out', stagger: 0.12 }, '-=0.4')
    .to('.hero-stats',       { y: 0, opacity: 1, duration: 0.5,  ease: 'power3.out' }, '-=0.35')
    .to('.hero-card',        { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.5)', stagger: 0.1 }, '-=0.55');
}

/* =========================================
   SCROLL ANIMATIONS
   ========================================= */
function initScrollAnims() {
  gsap.utils.toArray('.section-label').forEach(el =>
    gsap.from(el, { y: 16, opacity: 0, duration: 0.6, scrollTrigger: { trigger: el, start: 'top 92%' } }));

  gsap.utils.toArray('.section-title').forEach(el =>
    gsap.from(el, { y: 55, opacity: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 87%' } }));

  gsap.utils.toArray('.section-desc').forEach(el =>
    gsap.from(el, { y: 25, opacity: 0, duration: 0.8, scrollTrigger: { trigger: el, start: 'top 90%' } }));

  gsap.from('.services-grid .service-card', { y: 70, opacity: 0, duration: 0.85, ease: 'power3.out', stagger: 0.13, scrollTrigger: { trigger: '.services-grid', start: 'top 80%' } });
  gsap.utils.toArray('.work-card').forEach(c => gsap.from(c, { y: 55, opacity: 0, scale: 0.96, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 86%' } }));
  gsap.from('.about-img-wrap', { x: -70, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.about-grid', start: 'top 75%' } });
  gsap.from('.about-right > *', { y: 35, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '.about-right', start: 'top 80%' } });
  gsap.from('.feature', { x: -35, opacity: 0, duration: 0.65, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.about-features', start: 'top 85%' } });
  gsap.from('.floating-badge', { scale: 0, opacity: 0, duration: 0.7, ease: 'back.out(2)', stagger: 0.25, scrollTrigger: { trigger: '.about-img-wrap', start: 'top 75%' } });
  gsap.from('.process-step', { y: 45, opacity: 0, duration: 0.75, ease: 'power3.out', stagger: 0.16, scrollTrigger: { trigger: '.process-steps', start: 'top 80%' } });
  gsap.from('.testi-card',   { y: 55, opacity: 0, duration: 0.75, ease: 'power3.out', stagger: 0.16, scrollTrigger: { trigger: '.testimonials-grid', start: 'top 80%' } });
  gsap.from('.contact-left',  { x: -55, opacity: 0, duration: 0.95, ease: 'power3.out', scrollTrigger: { trigger: '.contact-inner', start: 'top 80%' } });
  gsap.from('.contact-right', { x:  55, opacity: 0, duration: 0.95, ease: 'power3.out', scrollTrigger: { trigger: '.contact-inner', start: 'top 80%' } });
}

/* =========================================
   COUNTERS
   ========================================= */
function initCounters() {
  gsap.utils.toArray('.stat-num').forEach(el => {
    const target = parseInt(el.dataset.target, 10), obj = { val: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true,
      onEnter() { gsap.to(obj, { val: target, duration: 2.2, ease: 'power2.out', onUpdate() { el.textContent = Math.floor(obj.val); } }); }
    });
  });
}

/* =========================================
   MAGNETIC BUTTONS
   ========================================= */
function initMagnetic() {
  if (isTouch) return;
  document.querySelectorAll('.btn-primary, .btn-ghost, .btn-nav').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      gsap.to(btn, { x:(e.clientX-r.left-r.width/2)*.28, y:(e.clientY-r.top-r.height/2)*.28, duration:0.35, ease:'power2.out' });
    });
    btn.addEventListener('mouseleave', () => gsap.to(btn, { x:0, y:0, duration:0.7, ease:'elastic.out(1,0.45)' }));
  });
}

/* =========================================
   3D CARD TILT
   ========================================= */
function initTilt() {
  if (isTouch) return;
  document.querySelectorAll('.service-card, .testi-card, .hero-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      gsap.to(card, { rotationY:((e.clientX-r.left)/r.width-.5)*14, rotationX:((e.clientY-r.top)/r.height-.5)*-14, transformPerspective:900, duration:0.4, ease:'power2.out' });
    });
    card.addEventListener('mouseleave', () => gsap.to(card, { rotationY:0, rotationX:0, duration:0.65, ease:'power3.out' }));
  });
}

/* =========================================
   CONTACT FORM
   ========================================= */
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    gsap.to(btn, { scale:0.96, duration:0.1, yoyo:true, repeat:1 });
    btn.innerHTML = '<span>Sending...</span>'; btn.disabled = true;
    setTimeout(() => {
      form.innerHTML = `<div class="form-success show"><div class="check">✅</div><h3>Message Sent!</h3><p>Thank you! We'll get back to you within 24 hours.</p></div>`;
      gsap.from('.form-success', { y:24, opacity:0, duration:0.7, ease:'power3.out' });
    }, 1200);
  });
}

/* =========================================
   INITIAL STATES
   ========================================= */
function setInitialStates() {
  gsap.set('.hero-badge',       { y: 24, opacity: 0 });
  gsap.set('.hero-title .line', { y: '110%' });
  gsap.set('.hero-sub',         { y: 20, opacity: 0 });
  gsap.set('.hero-cta > *',     { y: 20, opacity: 0 });
  gsap.set('.hero-stats',       { y: 20, opacity: 0 });
  gsap.set('.hero-card',        { y: 40, opacity: 0, scale: 0.9 });
}

/* =========================================
   3D NAVIGATION
   ========================================= */
function initNav3D() {
  if (isTouch) return;

  document.querySelectorAll('.nav-item-3d').forEach(link => {
    const front = link.querySelector('.nav-f');
    const back  = link.querySelector('.nav-b');
    link.addEventListener('mouseenter', () => {
      gsap.to(front, { rotationX: 90, opacity: 0, duration: 0.28, ease: 'power2.in' });
      gsap.fromTo(back, { rotationX: -90, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.28, ease: 'power2.out', delay: 0.14 });
    });
    link.addEventListener('mouseleave', () => {
      gsap.to(back,  { rotationX: -90, opacity: 0, duration: 0.24, ease: 'power2.in' });
      gsap.fromTo(front, { rotationX: 90, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.28, ease: 'power2.out', delay: 0.12 });
    });
  });

  const logo = document.querySelector('.nav .logo');
  if (logo) {
    const mad = logo.querySelector('.logo-mad'), media = logo.querySelector('.logo-media');
    logo.addEventListener('mouseenter', () => {
      gsap.to(mad,   { rotationY: -20, x: -4, duration: 0.45, ease: 'power2.out' });
      gsap.to(media, { rotationY:  20, x:  4, duration: 0.45, ease: 'power2.out' });
    });
    logo.addEventListener('mouseleave', () => {
      gsap.to(mad,   { rotationY: 0, x: 0, duration: 0.7, ease: 'elastic.out(1,0.5)' });
      gsap.to(media, { rotationY: 0, x: 0, duration: 0.7, ease: 'elastic.out(1,0.5)' });
    });
  }
}

function launchSite() { animateHero(); initScrollAnims(); initCounters(); initMagnetic(); initTilt(); initNav3D(); }

/* =========================================
   BOOT
   ========================================= */
initThreeJS();
setInitialStates();
runPreloader();
