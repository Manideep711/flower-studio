import * as T from './vendor/three.module.js';
import {ready,getSprite,tintAsset,greenery} from './illustrator.js';
const v=(x,y,z)=>new T.Vector3(x,y,z),geometries=new Map(),textures=new Map();
const geo=(key,create)=>{if(!geometries.has(key))geometries.set(key,create());return geometries.get(key)};
function texture(key,canvas){if(!textures.has(key)){const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.set(key,t)}return textures.get(key)}
function surface(rows,cols,fn,uvFn){const p=[],uv=[],index=[];for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const t=r/rows,u=c/cols*2-1,point=fn(t,u);p.push(...point);uv.push(...(uvFn?uvFn(t,u,point):[(point[0]+.58)/1.16,(point[1]+.58)/1.16]))}for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a=r*(cols+1)+c;index.push(a,a+cols+1,a+1,a+1,a+cols+1,a+cols+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g}
function merge(parts){const positions=[],normals=[],uvs=[];for(const source of parts){const g=source.index?source.toNonIndexed():source,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');for(let i=0;i<p.count;i++){positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));uvs.push(uv.getX(i),uv.getY(i))}if(g!==source)g.dispose();source.dispose()}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));return g}
function projectUV(g,r=.58){const pos=g.getAttribute('position'),uv=[];for(let i=0;i<pos.count;i++)uv.push((pos.getX(i)+r)/(r*2),(pos.getY(i)+r)/(r*2));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}
function petal(angle,length,width,base,zBase,lift,curl,uvRadius=.58){return surface(12,7,(t,u)=>{const breadth=Math.pow(Math.sin(Math.PI*t),.65),r=base+t*length,w=breadth*width*u;return[Math.sin(angle)*r+Math.cos(angle)*w,Math.cos(angle)*r-Math.sin(angle)*w,zBase+Math.sin(t*Math.PI)*lift+curl*t**3+.035*u*u*breadth]},(t,u,p)=>[(p[0]+uvRadius)/(uvRadius*2),(p[1]+uvRadius)/(uvRadius*2)])}
function flowerGeometry(kind){return geo(kind,()=>{const parts=[];
 if(kind==='rose'||kind==='ranunculus'){
  // A closed sculpted corolla under individually curled overlapping petals.
  parts.push(surface(14,48,(t,u)=>{const a=(u+1)*Math.PI,r=t*.49;return[Math.sin(a)*r,Math.cos(a)*r,.18*(1-t*t)-.025]},(t,u,p)=>[(p[0]+.51)/1.02,(p[1]+.51)/1.02]));
  const radii=kind==='rose'?[.49,.39,.29,.19,.10]:[.49,.41,.33,.25,.17,.09];
  radii.forEach((radius,ring)=>{const count=ring<2?7:5;for(let i=0;i<count;i++){const a=i/count*Math.PI*2+ring*.81;parts.push(surface(10,9,(t,u)=>{const breadth=Math.sin(t*Math.PI*.8)**.65,r=.015+t*radius*(1-.17*u*u),w=radius*.62*u*breadth,z=-.10+(.23+ring*.032)*Math.sin(t*Math.PI/2)-.06*t**6+.06*u*u*t;return[Math.sin(a)*r+Math.cos(a)*w,Math.cos(a)*r-Math.sin(a)*w,z]},(t,u,p)=>[(p[0]+.51)/1.02,(p[1]+.51)/1.02]))}});
 }else if(kind==='lily'){
  for(let i=0;i<6;i++)parts.push(petal(i*Math.PI/3+.2,.70,i%2?.16:.20,.02,-.10,.24,-.14,.74));
 }else if(kind==='sunflower'){
  for(let ring=0;ring<2;ring++)for(let i=0;i<24;i++)parts.push(petal(i/24*Math.PI*2+ring*.13,.32+ring*.025,.062,.25,-ring*.025,.065,-.06,.62));
  const disk=new T.SphereGeometry(.265,28,14);disk.scale(1,1,.34);disk.translate(0,0,.045);parts.push(projectUV(disk,.62));
 }else if(kind==='tulip'){
  for(let i=0;i<6;i++){const a=i*Math.PI/3;parts.push(surface(14,9,(t,u)=>{const angle=a+u*.66,r=.05+.27*Math.sin(t*Math.PI*.74);return[Math.sin(angle)*r,Math.cos(angle)*r,-.23+t*.60-.06*u*u*t]},(t,u,p)=>[(p[0]+.35)/.7,t]));}
 }else if(kind==='lavender'){
  for(let r=0;r<8;r++)for(let i=0;i<5;i++){const a=i/5*Math.PI*2+r*.7,g=new T.SphereGeometry(.058,7,5);g.scale(1,1.3,.8);g.translate(Math.sin(a)*.075,r*.07-.24,Math.cos(a)*.075);parts.push(g)}
 }else{
  const n=kind==='daisy'?16:8;for(let ring=0;ring<2;ring++)for(let i=0;i<n;i++)parts.push(petal(i/n*Math.PI*2+ring*.18,.39,kind==='daisy'?.05:.145,.045,ring*.015,.06,-.035,.48));
  const disk=new T.SphereGeometry(.11,16,8);disk.scale(1,1,.45);disk.translate(0,0,.04);parts.push(projectUV(disk,.48));
 }
 return merge(parts);
})}
function paperTexture(color){const key=`paper:${color}`;if(!textures.has(key)){const source=tintAsset('paper',color),c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,256,256);ctx.drawImage(source,365,260,200,200,0,0,256,256);texture(key,c)}return textures.get(key)}
function fabricTexture(color){const key=`fabric:${color}`;if(!textures.has(key)){const source=tintAsset('bow',color),c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,256,256);ctx.drawImage(source,115,110,115,125,0,0,256,256);texture(key,c)}return textures.get(key)}
function ribbonGeometry(curve,width){return surface(32,5,(t,u)=>{const p=curve.getPoint(t),tangent=curve.getTangent(t),across=v(-tangent.y,tangent.x,.4*Math.sin(t*5)).normalize();p.addScaledVector(across,width*u/2);p.z+=.012*Math.cos(u*Math.PI);return p.toArray()},(t,u)=>[(u+1)/2,t])}
export async function createSpatial(canvas){await ready;const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,50);camera.position.set(0,.55,9.6);camera.lookAt(0,.04,0);scene.add(new T.HemisphereLight('#fffaf0','#a8a096',2.7));const light=new T.DirectionalLight('#fff4e6',1.6);light.position.set(-3,5,5);scene.add(light);const fill=new T.DirectionalLight('#e8edff',.75);fill.position.set(4,1,-3);scene.add(fill);
 let bunch=new T.Group(),yaw=0,pitch=-.04,zoom=9.6,scheduled=false;scene.add(bunch);
 function render(){scheduled=false;renderer.render(scene,camera)}function request(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
 function resize(){const r=canvas.parentElement.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();request()}
 function clear(){const mats=new Set();bunch.traverse(o=>{if(o.isMesh){mats.add(o.material);if(o.userData.unique)o.geometry.dispose()}});mats.forEach(m=>m.dispose());scene.remove(bunch);bunch=new T.Group();bunch.rotation.set(pitch,yaw,0);scene.add(bunch)}
 function update(state){clear();const leafMat=new T.MeshStandardMaterial({color:'#627456',roughness:1,side:T.DoubleSide}),stemMat=new T.MeshStandardMaterial({color:'#60764c',roughness:1}),paperMat=new T.MeshStandardMaterial({map:paperTexture(state.wrap),roughness:1,side:T.DoubleSide}),innerMat=new T.MeshStandardMaterial({map:paperTexture(state.wrap),color:'#f7eee5',roughness:1,side:T.DoubleSide}),bowMat=new T.MeshStandardMaterial({map:fabricTexture(state.ribbon||'#b97985'),roughness:1,side:T.DoubleSide});
  const add=(g,m,unique=true,parent=bunch)=>{const mesh=new T.Mesh(g,m);mesh.userData.unique=unique;parent.add(mesh);return mesh};
  const n=state.stems.length,stems=[],density=Math.min(1,Math.sqrt(10/n));
  state.stems.forEach((s,i)=>{const a=i*2.399963,r=n===1?0:Math.sqrt((i+.3)/n),x=Math.cos(a)*r*1.10,y=.97+Math.sin(a)*r*.78,z=.10+Math.sqrt(1-r*r)*.67,point=v(x,y,z);stems.push(new T.TubeGeometry(new T.QuadraticBezierCurve3(v((i%3-1)*.03,-1.65,0),v(x*.50,-.3,z*.6),point),10,.014,5,false));
   const map=texture(`${s.kind}:${s.color}`,getSprite(s.kind,s.color)),mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:'#ffffff',emissiveIntensity:.14,roughness:1,side:T.DoubleSide,alphaTest:.14});const head=new T.Group();head.position.copy(point);head.rotation.set(-.14+Math.sin(i*4)*.10,x*.30,Math.sin(i*7)*.20);head.scale.setScalar(s.size*density*(s.kind==='lily'?.95:1));bunch.add(head);add(flowerGeometry(s.kind),mat,false,head);
   const calyx=add(geo('calyx',()=>new T.SphereGeometry(.28,12,8)),leafMat,false,head);calyx.position.z=-.16;calyx.scale.set(1,1,.45);
   if(s.kind==='lily'){const threads=[];for(let j=0;j<6;j++){const a=j*Math.PI/3,tip=v(Math.sin(a)*.15,Math.cos(a)*.15,.28);threads.push(new T.TubeGeometry(new T.LineCurve3(v(0,0,-.02),tip),1,.006,4,false));const anther=add(geo('anther',()=>new T.SphereGeometry(.022,7,5)),new T.MeshStandardMaterial({color:'#976b3e',roughness:1}),false,head);anther.position.copy(tip);anther.scale.set(.6,1.8,.6)}add(merge(threads),new T.MeshStandardMaterial({color:'#aeb97b',roughness:1}),true,head)}
  });add(merge(stems),stemMat);
  // Leaves curve through space, giving the bouquet a finished reverse as well.
  const leafGeo=geo('leaf',()=>surface(9,6,(t,u)=>[Math.sin(t*Math.PI)**.7*u*.11,t*.48,.07*Math.sin(t*Math.PI)+u*u*.03],(t,u)=>[(u+1)/2,t]));
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2,tip=v(Math.cos(a)*1.10,.85+Math.sin(a)*.85,-.04),curve=new T.QuadraticBezierCurve3(v(0,-1.18,-.08),v(tip.x*.7,-.2,-.1),tip);add(new T.TubeGeometry(curve,8,.008,4,false),stemMat);for(let j=0;j<5;j++){const pos=curve.getPoint(.43+j*.11);for(const side of [-1,1]){const leaf=add(leafGeo,leafMat,false);leaf.position.copy(pos);leaf.rotation.set(.2,a,side*.65-Math.atan2(tip.x,tip.y+1.1));leaf.scale.setScalar(.65+j*.06)}}}
  if(state.foliage!=='bare'){const branch=greenery('breath'),map=texture('breath',branch),mat=new T.MeshStandardMaterial({map,roughness:1,side:T.DoubleSide,alphaTest:.18}),g=geo('breath',()=>surface(8,5,(t,u)=>[u*.30,t*.95,.08*Math.cos(u*2+t*4)],(t,u)=>[(u+1)/2,t]));const count=state.foliage==='lush'?12:7;for(let i=0;i<count;i++){const a=i/count*Math.PI*2,leaf=add(g,mat,false);leaf.position.set(Math.cos(a)*1.16,.25+Math.sin(a)*.67,.25);leaf.rotation.z=-Math.cos(a)*.45;leaf.rotation.y=Math.cos(a)*.2}}
  // Opaque paper sheets overlap around a complete three-dimensional collar.
  const sheet=(a,spread,top,radius)=>surface(14,14,(t,u)=>{const angle=a+u*spread,r=.19+(radius-.19)*t**.83+.035*Math.cos(u*7+a)*Math.sin(t*Math.PI);return[Math.sin(angle)*r,-1.15+(top+1.15+Math.abs(u)*.18)*t,Math.cos(angle)*r*.74]},(t,u)=>[(u+1)/2,t]);
  for(let i=0;i<8;i++){const a=Math.PI/2+i*Math.PI/7;add(sheet(a,.35,1.12+i%2*.16,1.50),i%2?paperMat:innerMat)}
  for(const side of [-1,1]){add(sheet(side*.8,.50,.18,1.47),paperMat);add(sheet(side*.4,.38,-.14,1.18),innerMat)}add(sheet(0,.50,-.39,.88),paperMat);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(surface(9,7,(t,u)=>{const r=.19+t*.21,angle=a+u*.57;return[Math.sin(angle)*r,-1.1-t*.82+.10*Math.abs(u)*t,Math.cos(angle)*r]},(t,u)=>[(u+1)/2,t]),i%2?paperMat:innerMat)}
  const knot=add(geo('knot',()=>new T.SphereGeometry(.09,12,8)),bowMat,false);knot.position.set(0,-1.10,.28);knot.scale.set(1.15,.8,.35);
  for(const side of [-1,1]){const loop=new T.CubicBezierCurve3(v(0,-1.08,.29),v(side*.8,-.75,.35),v(side*.72,-1.40,.43),v(side*.04,-1.13,.31));add(ribbonGeometry(loop,.21),bowMat);const tail=new T.CubicBezierCurve3(v(side*.04,-1.12,.3),v(side*.12,-1.45,.4),v(side*.44,-1.70,.38),v(side*.35,-1.99,.29));add(ribbonGeometry(tail,.13),bowMat)}
  request();
 }
 let pointer=null,last=[0,0];canvas.addEventListener('pointerdown',e=>{pointer=e.pointerId;last=[e.clientX,e.clientY];if(e.pointerType==='mouse')canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;const dx=e.clientX-last[0],dy=e.clientY-last[1];yaw+=dx*.012;pitch=T.MathUtils.clamp(pitch+dy*.007,-.65,.65);bunch.rotation.set(pitch,yaw,0);last=[e.clientX,e.clientY];request()});const stop=()=>pointer=null;window.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
 canvas.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();zoom=T.MathUtils.clamp(zoom+e.deltaY*.005,7.5,12.5);camera.position.z=zoom;request()},{passive:false});canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')yaw-=.3;if(e.key==='ArrowRight')yaw+=.3;if(e.key==='ArrowUp')pitch=Math.max(-.65,pitch-.1);if(e.key==='ArrowDown')pitch=Math.min(.65,pitch+.1);bunch.rotation.set(pitch,yaw,0);request()}});
 new ResizeObserver(resize).observe(canvas.parentElement);resize();return{update,resize,reset(){yaw=0;pitch=-.04;zoom=9.6;camera.position.z=zoom;bunch.rotation.set(pitch,yaw,0);request()},image(){render();return canvas.toDataURL('image/png')}};
}
