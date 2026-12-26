/* An imaginary archipelago. Elevations, routes and landmarks are generated in model space. */
function createRelief(T, surface, glow) {
  const scene=new T.Scene(),tilt=new T.Group(),map=new T.Group(),routes=new T.Group(),base=new T.Group();
  scene.add(tilt);tilt.add(map);map.add(base,routes);
  const tau=2*Math.PI,half=Math.PI/2,R=3.04;
  const {sin,cos,abs,max,min,exp,sqrt,hypot,floor}=Math;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x));
  let seed=193;
  const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
  const lattice=Float32Array.from({length:65536},()=>random()*2-1);
  const val=(x,y)=>lattice[((y&255)<<8)+(x&255)];
  function noise(x,z){
    const i=floor(x),j=floor(z);
    let u=x-i,v=z-j;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    return (val(i,j)*(1-u)+val(i+1,j)*u)*(1-v)+(val(i,j+1)*(1-u)+val(i+1,j+1)*u)*v
  }
  function mountain(x,z){
    const r=hypot(x,z);
    if(r>R)return 0;
    let u=x+.22*noise(x*1.8+17,z*1.8),v=z+.2*noise(x*1.8,z*1.8+7);
    const peak=(a,b,w,d)=>exp(-((u-a)*(u-a)/w+(v-b)*(v-b)/d));
    const range=1.95*peak(-.43,-.38,.88,.76)+.84*peak(.53,-.05,.77,.44)
      +1.05*peak(1.56,-1,.55,.53)+.93*peak(-1.94,.11,.45,.68)+.68*peak(-.9,1.1,.66,.35)
      +.63*peak(1.3,1.49,.71,.31)+.73*peak(-1.6,-1.63,.67,.44)+.34*peak(.6,-1.77,2.45,1.46);
    let a=.52,f=0;
    for(let i=0;i<7;i++){
      const n=noise(u*1.95+36.5,v*1.95+22.5);
      f+=a*(1-abs(n));
      [u,v]=[1.66*u-1.21*v,1.21*u+1.66*v];a*=.51
    }
    const h=(.50+.72*f)*range*.89+f*.47-.339;
    return max(0,h)*clamp((R-r)*2.9)
  }
  const mat=(color,opacity=1,add=false)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide,blending:add?T.AdditiveBlending:T.NormalBlending});
  function mesh(parent,geo,m,x=0,y=0,z=0){
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o
  }
  function ring(parent,r,w,y,color,opacity=1,start=0,length=tau,x=0,z=0){
    const m=mesh(parent,new T.RingGeometry(r-w,r,max(10,Math.ceil(250*length/tau)),1,start,length),mat(color,opacity),x,y,z);
    m.rotation.x=-half;return m
  }
  function lines(parent,coords,color,opacity){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    const o=new T.LineSegments(geo,new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false}));
    parent.add(o);return o
  }
  function sprite(parent,texture,x,y,z,d,alpha,add=false,clr=0xffffff){
    const o=new T.Sprite(new T.SpriteMaterial({map:texture,color:clr,transparent:true,depthWrite:false,opacity:alpha,blending:add?T.AdditiveBlending:T.NormalBlending}));
    o.scale.setScalar(d);o.position.set(x,y,z);parent.add(o);return o
  }
  const radius=3.08;
  const grid=new T.PlaneGeometry(2*radius,2*radius,316,316);grid.rotateX(-half);
  const pos=grid.attributes.position, rocks=new Float32Array(pos.count);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i);
    pos.setY(i,mountain(x,z));rocks[i]=random()
  }
  grid.setAttribute('grit',new T.Float32BufferAttribute(rocks,1));
  grid.computeVertexNormals();
  const tick={value:0},isoline={value:0};
  const relief=new T.ShaderMaterial({
    uniforms:{tick,isoline},side:T.DoubleSide,
    vertexShader:`
      varying vec3 p,n;
      attribute float grit;
      varying float grain;

      void main(){
        p=position;n=normal;grain=grit;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,position.y,position.z,1.);
      }`,
    fragmentShader:`
      varying vec3 p,n;
      varying float grain;
      uniform float tick,isoline;
      float lines(float v){
        float width=max(fwidth(v),.0001);
        return clamp(.88-abs(fract(v-.5)-.5)/width,0.,1.)*clamp(1.-width*.68,0.,1.);
      }
      void main(){
        float r=length(p.xz);
        if(r>3.032)discard;
        vec3 N=normalize(n);
        float slope=max(0.,dot(normalize(vec3(-.76,.62,.31)),N));
        float h=p.y;
        float land=smoothstep(.002,.075,h);
        float hash=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        float light=slope*.61+.27*grain+.07*hash+.34*smoothstep(.2,1.68,h);
        vec3 stone=mix(vec3(.056,.115,.122),vec3(.60,.71,.68),smoothstep(.23,1.01,light));
        stone=mix(stone,vec3(.99,.99,.94),smoothstep(.92,1.35,light));
        vec3 night=vec3(.024,.118,.121)+vec3(.045,.099,.088)*grain;
        float terrain=lines(h*10.7);
        float contour=lines(h*2.14);
        float gr=max(lines(p.x*3.),lines(p.z*3.));
        vec3 mint=vec3(.22,1.,.77);
        vec3 col=mix(night,stone,land);
        col+=gr*mix(.18,.044,land)*mint;
        col+=land*(terrain*.246+contour*.37)*mint;
        vec3 chart=vec3(.018,.102,.107)+.19*stone+(terrain*.57+contour*.55)*mint*land+gr*.12*mint;
        col=mix(col,chart,isoline);
        col+=mint*.38*(1.-smoothstep(.01,.05,abs(h-.025)))*land;
        float radar=mod(atan(p.x,p.z)-tick*.52,6.283185);
        float band=exp(-radar*3.7);
        col+=mint*(.20*band+.5*exp(-radar*96.))*smoothstep(.05,.52,r);
        float ripple=mod(r-tick*.59,1.7);
        col+=.11*mint*exp(-ripple*13.);
        col+=mint*(.16*lines(r*1.5)+.08*lines(r*6.))*(1.-land);
        gl_FragColor=vec4(col,1.);
      }`
  });
  mesh(map,grid,relief);
  mesh(base,new T.CylinderGeometry(3.035,2.86,.25,192,1,true),mat(0x091619),0,-.135);
  mesh(base,new T.CylinderGeometry(2.82,2.77,.115,192),mat(0x192d2f),0,-.39);
  ring(base,3.049,.023,.003,0xabffe9);
  ring(base,2.886,.06,-.272,0x22fabb);
  ring(base,3.23,.009,-.17,0x84fada,.64);
  ring(base,2.928,.014,-.43,0x8ffde9,.65);
  ring(base,2.74,.034,-.51,0x4efaca,.46);
  const compass=new T.Group();base.add(compass);
  const ticks=[],bands=[],metal=[];
  for(let k=0;k<360;k++){
    const a=tau*k/360,c=cos(a),s=sin(a),r=k%30===0?3.43:k%5===0?3.275:3.18;
    ticks.push(c*3.084,.007,s*3.084,c*r,.007,s*r);
    if(k%3===0)bands.push(3.033*c,-.023,3.033*s,2.91*c,-.213,2.91*s);
    if(k%30===0)metal.push(2.83*c,-.4,2.83*s,3.35*c,-.4,3.35*s);
  }
  lines(base,ticks,0xe8fff8,.62);lines(base,bands,0xa8ffe9,.4);lines(base,metal,0x64ffe2,.64);
  for(let k=0;k<8;k++){
    const a=k*tau/8;
    ring(compass,3.35,k%2?.012:.034,-.14,k%2?0x83ffcc:0x5affce,.89,a,k%2?.43:.22);
    ring(base,2.967,.071,-.24,0x39e2ac,.76,a,.42)
  }
  const glowUnder=sprite(base,glow,0,-.39,.025,8,.42,true,0x24e9c0);glowUnder.scale.y=5.25;
  function landmark(x,z,dist){
    let best=[x,z], height=0;
    for(let i=-dist;i<dist;i+=.027)for(let j=-dist;j<dist;j+=.027){
      const h=mountain(x+i,z+j);
      if(h>height){height=h;best=[x+i,z+j]}
    }
    return best
  }
  const pins=[landmark(-.43,-.38,.34),landmark(-1.96,.13,.35),landmark(1.53,-1.03,.29),[1.56,1.42],[-1.13,1.68],[.35,-2.1]];
  const nodes=pins.map(([x,z],i)=>{
    const point=new T.Group();routes.add(point);point.position.set(x,mountain(x,z)+.036,z);
    const center=i===0,r=center?.21:.117,colour=center?0xffc444:0x65ffd5;
    const h=center?.72:.55;
    ring(point,r*1.5,.019,.01,colour,1);
    const pulse=ring(point,1,.035,.018,colour,.65);
    mesh(point,new T.CylinderGeometry(.012,.012,h,8),mat(colour),0,h*.5,0);
    sprite(point,glow,0,.04,0,center?1.95:.9,.87,true,colour);
    sprite(point,glow,0,h,0,center?1.39:.58,.66,true,colour);
    const icon=surface(256,g=>{
      g.translate(256,256);g.lineJoin='miter';
      g.strokeStyle=center?'#ffe695':'#bcfff1';g.lineWidth=center?17:28;g.fillStyle='#0e2628';
      if(center){
        g.rotate(Math.PI/4);
        g.fillRect(-145,-145,290,290);g.strokeRect(-145,-145,290,290);
        g.fillStyle='#ffd167';g.fillRect(-99,-99,198,198);
        g.fillStyle='#151b1b';g.fillRect(-41,-41,82,82)
      }else{
        g.beginPath();g.arc(0,0,160,0,tau);g.fill();g.stroke();
        g.fillStyle='#49ffd0';g.beginPath();g.arc(0,0,89,0,tau);g.fill();
      }
    });
    const pin=sprite(point,icon,0,h,0,center?.62:.235,1);
    return {point,pin,pulse,h,x,z}
  });
  const paths=[[0,1],[0,2],[0,3],[0,4],[2,5],[1,4],[2,3],[1,5]].map(([a,b],i)=>{
    const start=nodes[a].point.position.clone(),end=nodes[b].point.position.clone();
    start.y+=nodes[a].h;end.y+=nodes[b].h;
    const sample=p=>{const v=start.clone().lerp(end,p);v.y+=sin(p*Math.PI)*(i<4?.65:.58);return v};
    const c=[];
    for(let j=0;j<96;j++){if(i>=4&&j%3===0)continue;c.push(...sample(j/96).toArray(),...sample((j+1)/96).toArray())}
    const line=lines(routes,c,i<4?0xffedb9:0xaafff1,i<4?.95:.75);
    const pulse=sprite(routes,glow,0,0,0,.2,1,true,i<4?0xffc03a:0x6bffe2);
    const dot=mesh(routes,new T.OctahedronGeometry(.032,0),mat(0xfff9dd));
    return {line,pulse,dot,sample}
  });
  const dust=[];
  for(let i=0;i<540;i++){
    const a=tau*random(),r=1.7+random()*1.8;
    dust.push(r*cos(a),random()*3.1-.65,r*sin(a))
  }
  const points=new T.BufferGeometry();points.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  const stars=new T.Points(points,new T.PointsMaterial({size:1.35,transparent:true,opacity:.63,depthWrite:false,color:0x9cffda}));
  map.add(stars);
  tilt.position.y=-.36;tilt.rotation.x=.61;
  return function render(renderer,camera,t,ease,yaw,pitch,hide,contour,start) {
    map.rotation.y+=(yaw-map.rotation.y)*ease;
    tilt.rotation.x+=(clamp(.59+pitch,.20,1.16)-tilt.rotation.x)*ease;
    tilt.position.y=-.36+.032*sin(t*1.07);
    map.scale.y=.72+.28*start;
    tick.value=t;isoline.value+=(Number(contour)-isoline.value)*ease;
    routes.visible=!hide;
    compass.rotation.y=-t*.067;
    stars.rotation.y=t*.032;
    for(const [i,{point,pulse}] of nodes.entries()){
      const a=(t*.57+i*.23)%1;
      pulse.scale.setScalar((i?.145:.34)*(1+a*1.58));pulse.material.opacity=(1-a)*.97
    }
    for(const [i,path] of paths.entries()){
      const a=(t*(.295+(i%3)*.044)+i*.17)%1;
      path.pulse.position.copy(path.sample(a));path.dot.position.copy(path.pulse.position)
    }
    renderer.render(scene,camera)
  }
}
