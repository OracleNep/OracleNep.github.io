/* Procedural artwork for OracleNep. All decals, geometry and lighting are generated locally. */
function createAssembly(canvas, still) {
  const T=window.THREE, TAU=Math.PI*2, half=Math.PI/2;
  if (!T) return null;
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  if (!gl) return null;
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-4,4,4,-4,.01,50);
  camera.position.z=12;
  const rig=new T.Group(), body=new T.Group(), core=new T.Group(), dust=new T.Group();
  scene.add(rig,dust);rig.add(body);body.add(core);
  let seed=37;
  const random=()=>((seed=(seed*16807)%2147483647)-1)/2147483646;
  function surface(size,paint) {
    const c=document.createElement('canvas'); c.width=c.height=size;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.scale(size/512,size/512);paint(g);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy());
    return map;
  }
  function decal(code) {
    return surface(512,g=>{
      const light=code<4;
      const ink=light?'#182123':'#c4ccca';
      const fill=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
      const label=(text,x,y,font,color=ink)=>{g.fillStyle=color;g.font=font;g.fillText(text,x,y)};
      const plate=g.createLinearGradient(0,0,440,510);
      plate.addColorStop(0,light?'#eceee8':'#485053');plate.addColorStop(1,light?'#bfc5c1':'#20282b');
      fill(plate,0,0,512,512);
      for(let i=0;i<13;i++){
        const a=.16*(1-i/13);
        g.strokeStyle='rgba(0,0,0,'+a+')';g.strokeRect(i,i,512-2*i,512-2*i);
      }
      const frame=(x,y,w,h,r=15)=>{
        g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.lineTo(x+w,y+r);g.lineTo(x+w,y+h-r);g.lineTo(x+w-r,y+h);g.lineTo(x+r,y+h);g.lineTo(x,y+h-r);g.lineTo(x,y+r);g.closePath();
        g.strokeStyle='rgba(255,255,255,.42)';g.translate(1.5,1.5);g.stroke();g.translate(-1.5,-1.5);
        g.strokeStyle='rgba(4,12,15,.68)';g.lineWidth=2;g.stroke();
      };
      frame(14,14,484,484,29);
      for (const x of [49,463]) for(const y of [49,463]){
        const bevel=g.createLinearGradient(x,y-10,x,y+10);bevel.addColorStop(0,'#0c1011');bevel.addColorStop(1,'#9caaa9');
        g.fillStyle=bevel;g.beginPath();g.arc(x,y,10,0,TAU);g.fill();
        fill('#14191b',x-5,y-2,10,4);
      }
      const bar=(x,y,n)=>{
        for(let i=0;i<n;i++){const w=random()*6+1;fill(ink,x,y,w,25);x+=w+1+random()*3}
      };
      if(code===0){
        g.save();g.translate(36,26);g.scale(.83,1);
        label('01',26,324,'1000 357px Arial');g.restore();
        label('O R A C L E   /   N E P',82,397,'bold 18px monospace');
        fill(ink,83,416,326,3);bar(90,445,19);
        for(let i=0;i<4;i++)fill(ink,364+i*15,446,7,24);
      } else if(code===1){
        frame(69,68,374,325,30);frame(83,82,346,297,17);
        // Monogram on the outer cover
        g.save();g.translate(143,130);g.scale(2.2,2.2);
        g.fillStyle=ink;g.fill(new Path2D('M0 31 47 4 95 31 48 58 29 47 57 31 47 25 19 41ZM0 42 38 64 38 87 0 65ZM48 64 95 37 95 60 48 87Z'));g.restore();
        label('ORACLE  //  SYSTEMS',130,438,'bold 21px monospace');bar(186,455,13);
      } else if(code===2){
        frame(63,62,388,118);
        for(let x=98;x<425;x+=20){fill('#9caaa5',x+1,90,11,66);fill('#161c1c',x,88,10,66)}
        fill(ink,66,364,380,4);label('N-01',58,343,'bold 122px Arial');
        label('MODULAR ASSEMBLY',67,402,'bold 21px monospace');bar(81,426,32);
      } else if(code===3){
        frame(60,57,389,383,23);frame(86,83,337,331,16);
        for(let i=0;i<19;i++)for(let j=0;j<18;j++){
          if((i<3||i>15)&&(j<3||j>14))continue;
          fill('#434e4f',111+i*15.6,112+j*15.5,7,6)
        }
        label('03   /   AIR INTAKE',107,474,'bold 18px monospace');
      } else if(code===4){
        frame(64,65,388,380,12);frame(80,81,356,348,12);
        for(let i=0;i<11;i++){fill('#0c1213',110,103+i*28,292,18);fill('#676f6f',110,119+i*28,292,2);}
        label('///   CAUTION',91,474,'bold 18px monospace');bar(327,451,13)
      } else {
        frame(59,58,394,261,25);bar(115,250,26);
        label('ON–03',94,217,'bold 100px Arial');fill(ink,93,375,322,3);
        label('C O R E   /   S Y S T E M',92,413,'bold 19px monospace');
        for(let i=0;i<8;i++)fill(ink,104+i*23,439,13,26)
      }
      for(let i=0;i<240;i++){
        fill(random()>.5?'#23272830':'#ffffff55',random()*512,random()*512,random()*10,.7)
      }
      const img=g.getImageData(0,0,512,512);
      for(let i=0;i<img.data.length;i+=4){
        const d=30*(random()-.5);
        img.data[i]+=d;img.data[i+1]+=d;img.data[i+2]+=d
      }g.putImageData(img,0,0)
    });
  }
  const metal=(color,gloss=18,shine=0x383e40,map=null)=>new T.MeshPhongMaterial({color,shininess:gloss,specular:shine,map});
  const unlit=color=>new T.MeshBasicMaterial({color});
  const enamel=metal(0xabb6b3),edge=metal(0x748184,38),dark=metal(0x1b2224,28,0x272e32),black=metal(0x080c0e,10,0x0c1216),
        steel=metal(0x393f42,35,0x475356),aqua=unlit(0x39ffc7),glass=metal(0x00a677,36,0x72ffee),pearl=unlit(0xd4fff5);
  const labels=[0,1,2,3,4,5].map(i=>metal(0xffffff,30,0x212322,decal(i)));
  const halo=surface(128,g=>{
    const gr=g.createRadialGradient(256,256,0,256,256,256);gr.addColorStop(0,'#ffffff');gr.addColorStop(.16,'#b7ffea8f');gr.addColorStop(.45,'#a9ffda33');gr.addColorStop(1,'#a9ffda00');
    g.fillStyle=gr;g.fillRect(0,0,512,512)
  });
  function sprite(parent,x,y,z,d,o) {
    const s=new T.Sprite(new T.SpriteMaterial({color:0x07ffb2,map:halo,transparent:true,depthWrite:false,opacity:o,blending:T.AdditiveBlending}));
    s.position.set(x,y,z);s.scale.set(d,d,1);parent.add(s);return s;
  }
  const boxgeo=new T.BoxGeometry(),plane=new T.PlaneGeometry();
  function part(target,geom,mat,x,y,z,rx=0,ry=0,rz=0){
    const m=new T.Mesh(geom,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);target.add(m);return m;
  }
  function box(target,mat,x,y,z,w,h,d,b=0){
    const geo=b?new T.RoundedBoxGeometry(w,h,d,1,b):boxgeo;
    const m=part(target,geo,mat,x,y,z);if(!b)m.scale.set(w,h,d);
    return m;
  }
  function compress(group){
    const packs=new Map();
    group.updateMatrixWorld(true);
    const invert=group.matrixWorld.clone().invert();
    group.traverse(node=>{
      if(!node.isMesh)return;
      const geo=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(invert,node.matrixWorld));
      if(!packs.has(node.material))packs.set(node.material,[]);
      packs.get(node.material).push(geo);
    });
    group.clear();
    for(const [mat,geo] of packs){group.add(new T.Mesh(T.mergeGeometries(geo),mat));geo.forEach(g=>g.dispose())}
  }
  const corners=[],lights=[];
  function armor(group,axis,dir,code,flip){
    const node=new T.Group();group.add(node);
    if(axis===0)node.rotation.y=dir*half;else if(axis===1)node.rotation.x=-dir*half;else if(dir<0)node.rotation.y=Math.PI;
    const outer=code<4?enamel:steel;
    box(node,black,0,0,.676,1.335,1.335,.11,.044);
    box(node,outer,0,0,.749,1.285,1.285,.10,.033);
    part(node,plane,labels[code],0,0,.8001).scale.set(1.24,1.24,1);
    const sign=flip?1:-1;
    box(node,dark,0,.60*sign,.817,.66,.094,.06,.014);
    box(node,black,0,.60*sign,.85,.5,.04,.012);
    box(node,code===4?steel:aqua,-.14,.60*sign,.857,.154,.017,.003);
    for(const i of [-1,1]){
      box(node,steel,.623*i,-.32*sign,.80,.085,.26,.06,.009);
      box(node,black,.623*i,-.32*sign,.834,.045,.168,.008);
      box(node,edge,.623*i,-.32*sign,.84,.025,.083,.008);
    }
    if(code===4)for(let i=0;i<11;i++)box(node,steel,0,(i-5)*.067+.012,.824,.69,.026,.06);
    if(code===3){
      for(const s of [-1,1]){
        box(node,dark,.46*s,0,.846,.064,.79,.09,.014);box(node,edge,.46*s,0,.898,.024,.64,.025);
      }
    }
  }
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    const panel=new T.Group(), vector=new T.Vector3(x,y,z);
    body.add(panel);
    box(panel,black,0,0,0,1.28,1.28,1.28,.065);
    box(panel,steel,0,0,0,1.205,1.205,1.205,.034);
    const index=corners.length;
    armor(panel,0,x,y>0?(z>0?1:4):(z>0?5:2),y<0);
    armor(panel,1,y,y<0?4:(z<0?(x<0?1:2):(x<0?3:4)),x>0);
    armor(panel,2,z,z>0?(y>0?(x<0?0:2):(x<0?4:3)):(y>0?1:5),y>0);
    for(let i=0;i<3;i++){
      const inside=new T.Group();panel.add(inside);
      if(i===0)inside.rotation.y=-x*half;else if(i===1)inside.rotation.x=y*half;else if(z>0)inside.rotation.y=Math.PI;
      box(inside,steel,0,0,.633,1.277,1.277,.072,.018);
      box(inside,black,0,0,.687,1.19,1.19,.063,.021);
      box(inside,glass,0,0,.72,1.12,1.12,.035,.012);
      box(inside,dark,0,0,.74,.97,.97,.046,.023);
      for(let j=-3;j<=3;j++)box(inside,j===0?aqua:edge,j*.122,0,.769,.044,.81,.038);
      for(let s of [-1,1]){
        box(inside,dark,.655*s,0,.665,.05,1.33,.083);
        box(inside,edge,.66*s,0,.687,.051,.66,.052);
        box(inside,aqua,.682*s,.04,.679,.012,.33,.036);
      }
    }
    compress(panel);corners.push({panel,vector,index});
  }
  // A luminous cross runs beneath the eight removable shell sections.
  for(let i=0;i<3;i++){
    const beam=new T.Group();core.add(beam);
    if(i===1)beam.rotation.z=half;if(i===2)beam.rotation.y=half;
    box(beam,dark,0,0,0,2.82,2.82,.09,.024);
    for(const side of [-1,1]){
      box(beam,glass,0,0,side*.05,2.72,2.72,.024,.008);
      box(beam,black,0,0,side*.072,2.6,2.6,.023,.012);
      for(let k=-7;k<=7;k++){
        box(beam,steel,k*.165,0,side*.093,.107,2.51,.035,.008);
        if(k%2===0)box(beam,aqua,k*.165,0,side*.115,.018,2.43,.007);
      }
      for(const sy of [-1,1]){
        box(beam,black,0,sy*1.09,side*.11,2.56,.225,.026);
        box(beam,aqua,0,sy*1.13,side*.13,2.48,.026,.022);
        for(let k=-7;k<=7;k++)
          box(beam,k%3===0?pearl:edge,k*.161,sy*1.034,side*.13,.086,.048,.021)
      }
    }
    for(const side of [-1,1]){
      box(beam,aqua,0,1.425*side,0,2.8,.045,.096);
      box(beam,pearl,0,1.45*side,0,2.72,.014,.031);
      for(let j=-6;j<=6;j++) if(j)box(beam,black,j*.215,1.449*side,0,.014,.02,.108);
    }
  }
  box(core,black,0,0,0,1.32,1.32,1.32,.065);
  box(core,aqua,0,0,0,1.355,1.355,1.355,.14);
  compress(core);
  for(const [x,y,z] of [[0,0,1.52],[1.52,0,0],[0,1.52,0],[0,0,-1.52],[-1.52,0,0],[0,-1.52,0]]){
    lights.push(sprite(core,x,y,z,1.9,.68));
  }
  const cage=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(3.54,3.54,3.54)),new T.LineBasicMaterial({color:0xb3ffea,transparent:true,opacity:.28}));
  body.add(cage);
  const hem=new T.HemisphereLight(0xe4f2ff,0x597371,1.15);scene.add(hem);
  function sun(color,intensity,x,y,z){
    const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
  }
  sun(0xfff8e9,2.5,-4,7,3);sun(0xc9fff5,1.1,4,3,-4);sun(0x4cffcd,.6,-5,-4,-2);
  const pieces=[];
  for(let i=0;i<54;i++){
    const d=.016+random()**4*.119;
    const a=random()*TAU,r=2.62+random()*1.05, x=Math.cos(a)*r,y=Math.sin(a)*r*.84;
    const p=box(dust,[aqua,dark,edge,enamel,steel][i%5],x,y,random()*4-2,d,d*(.4+random()),d*(1+random()));
    p.rotation.set(random()*6,random()*6,random()*6);
    pieces.push({p,x,y,r:random()+.6,ang:a});
  }
  const coords=[];
  for(let i=0;i<730;i++)coords.push((random()-.5)*9,(random()-.5)*8,(random()-.5)*6);
  const dots=new T.BufferGeometry();dots.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  dust.add(new T.Points(dots,new T.PointsMaterial({color:0xbdfff1,opacity:.62,transparent:true,size:.011,depthWrite:false})));
  // Reveal a technical drawing behind a moving clipping plane. The line work
  // uses the actual edges of the shell and radiator assemblies.
  let scan=false, slice=0;
  const cut={value:4},clock={value:0};
  const edgeMat=new T.ShaderMaterial({
    uniforms:{cut,clock},transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 viewPos;
      void main(){
        vec4 pos=modelViewMatrix*vec4(position,1.);
        viewPos=pos.xyz;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying vec3 viewPos;
      uniform float cut,clock;
      void main(){
        float d=viewPos.y+viewPos.x*.15-cut;
        if(d<-.012)discard;
        float scanline=pow(.5+.5*sin(viewPos.y*3.2+clock*2.1),12.);
        float fade=clamp((viewPos.z+14.5)*.23,.12,1.);
        vec3 neon=mix(vec3(.2,1.,.75),vec3(.83,1.,.97),scanline);
        gl_FragColor=vec4(neon,(.255+scanline*.12+1.8*exp(-d*20.))*fade*fade);
      }`
  });
  const wires=[],materials=new Set();
  for(const parent of [...corners.map(c=>c.panel),core]){
    const parts=[];
    for(const item of parent.children)if(item.isMesh) {
      materials.add(item.material);
      if(parent===core&&item.material!==black&&item.material!==dark)continue;
      if(item.material!==aqua&&item.material!==black&&item.material!==steel&&item.material!==edge&&item.material!==enamel&&item.material!==dark)continue;
      parts.push(new T.EdgesGeometry(item.geometry,30))
    }
    const lines=new T.LineSegments(T.mergeGeometries(parts),edgeMat);
    if(parent===core)lines.scale.setScalar(.998);
    parts.forEach(g=>g.dispose());wires.push(lines);parent.add(lines)
  }
  for(const material of materials){
    material.onBeforeCompile=shader=>{
      shader.uniforms.cut=cut;
      shader.vertexShader='varying float sectionY;\n'+shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nsectionY=mvPosition.y+mvPosition.x*.15;');
      shader.fragmentShader='varying float sectionY;uniform float cut;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
        'if(sectionY>cut) discard; outgoingLight+=vec3(.1,1.0,.64)*2.5*exp(-abs(sectionY-cut)*48.);\n#include <opaque_fragment>');
    }
  }
  const renderRelief=createRelief(T,surface,halo);
  const poses=[0,1,0,0];
  let view=0,preset=0,split=false,drag=null,dx=0,dy=0,mx=0,my=0,spin=0,run=0,transition=0,last=0,elapsed=0,playing=!still,raf=0,visible=true;
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8,1600/w));renderer.setSize(w,h,false);
    camera.top=3.86;camera.bottom=-3.86;camera.right=3.86*w/h;camera.left=-camera.right;camera.updateProjectionMatrix();request();
  }
  function frame(now) {
    raf=0;
    const dt=last?clamp((now-last)/1000,0,.05):.016;last=now;
    if(playing){elapsed+=dt;run=Math.min(1,run+dt*.85)}else run=1;
    const ease=playing?1-Math.exp(-dt*7):1;
    if(view===0){
      const t=elapsed;
      renderRelief(renderer,camera,t,ease,dx+Math.sin(t*.29)*.15+mx*.18,dy+my*.12,split,scan,1-(1-run)**3);
      if(playing&&!document.hidden)request();
      return
    }
    if(!visible)return;
    transition+=((split?1:0)-transition)*ease;
    spin+=([0,1.38,3.05,4.31][preset]-spin)*ease;
    for(let i=0;i<4;i++) poses[i]+=((preset===i?1:0)-poses[i])*ease;
    slice=clamp(slice+(scan?1:-1)*(playing?dt*1.08:1),0,1);
    cut.value=4-8*slice*slice*(3-2*slice);clock.value=elapsed;
    wires.forEach(w=>w.visible=slice>.005);
    const t=elapsed;
    const a=playing?1:0;
    const initial=(1-run)**3;
    const yaw=-.65 + spin + dx + mx*.14 + Math.sin(t*.37)*.14*a - initial*1.35;
    const pitch=.49 + dy + my*.085 + Math.cos(t*.34)*.056*a;
    rig.rotation.x+=(pitch-rig.rotation.x)*ease;
    rig.rotation.z+=((-.115+Math.sin(t*.4)*.037*a)-rig.rotation.z)*ease;
    body.rotation.y+=(yaw-body.rotation.y)*ease;
    rig.position.y=Math.sin(t*1.03)*.073*a;
    const sc=1-transition*.20-poses[1]*.077-poses[2]*.10-poses[3]*.092;
    const [,cluster,stack,flow]=poses;
    const open=transition*.87;
    const gapX=cluster*.34+flow*.3, gapY=stack*.64, gapZ=cluster*.34+flow*.17;
    core.scale.set(1+gapX*.36,1+gapY*.39,1+gapZ*.36);
    core.rotation.y=stack*Math.sin(t*.53)*.09;
    rig.scale.setScalar(sc);
    corners.forEach(({panel,vector,index})=>{
      const stagger=clamp((run-index*.024)*1.21,0,1);
      const fly=(1-stagger)**4;
      const w=transition*(.82+Math.sin(t*1.25+index)*.058*a);
      panel.position.copy(vector).multiplyScalar(.884+fly*2.1+w+.016*Math.sin(t*1.9)*a);
      const {x,y,z}=vector;
      const pivot=stack*y*(.43+.12*Math.sin(t*.68));
      const sx=x*(.884+gapX+fly*2.1+w)+flow*z*.47;
      const sz=z*(.884+gapZ+fly*2.1+w);
      panel.position.x=sx*Math.cos(pivot)+sz*Math.sin(pivot);
      panel.position.z=sz*Math.cos(pivot)-sx*Math.sin(pivot);
      panel.position.y+=y*gapY+flow*x*.42+cluster*Math.sin(t*.91+index)*.078;
      panel.scale.set(1-.13*flow,1-stack*.37-cluster*.06,1-.12*flow);
      panel.rotation.y=pivot+fly*.8+transition*.10*x*z+cluster*x*z*.13;
      panel.rotation.x=fly*.5+transition*.08*y;
      panel.rotation.z=flow*.065*y;
    });
    cage.scale.set(1+open*.52+gapX*.51+flow*.22,1+open*.52+gapY*.38+flow*.21,1+open*.52+gapZ*.55);
    cage.material.opacity=.22+transition*.28;
    pieces.forEach(({p,x,y,r,ang},i)=>{
      p.position.x=x+Math.sin(t*.4*r+ang)*.17;
      p.position.y=y+Math.sin(t*.53*r+i)*.2;
      p.rotation.y=t*r*.42+i;p.rotation.x=t*.26*r;
    });
    lights.forEach((s,i)=>s.material.opacity=(1-slice*.91)*(.87+a*.18*Math.sin(t*2.7+i*.45)));
    dust.rotation.z=t*.021;
    renderer.render(scene,camera);
    if(playing && visible && !document.hidden)request();
  }
  function request(){if(!raf)raf=requestAnimationFrame(frame)}
  function reset(){dx=dy=0;split=false;request()}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,dx,dy};canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('grabbing')
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return;
    dx=drag.dx+(e.clientX-drag.x)*.012;
    dy=clamp(drag.dy+(e.clientY-drag.y)*.009,-1.65,.74);
    request()
  });
  const stop=()=>{drag=null;canvas.classList.remove('grabbing')};
  canvas.addEventListener('lostpointercapture',stop);
  window.addEventListener('pointermove',e=>{
    if(drag||!playing||e.pointerType!=='mouse')return;
    mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible)request()});
  resize();
  return {
    reset, turn(x,y){dx+=x;dy=clamp(dy+y,-1.65,.74);request()},
    motion(value){playing=value;request()},
    xray(value){scan=value;request()},
    explode(value){split=value;request()},
    change(page,n){
      if(view!==page){
        run=0;transition=0;slice=0;spin=[1.38,3.05,4.31][n]||0;mx=my=0;
      }
      view=page;preset=page===1?n+1:0;visible=page!==2;reset()
    }
  };
}
