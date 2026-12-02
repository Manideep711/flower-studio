// Layered botanical artwork: each chosen stem remains individually editable.
const atlas=new Image(),wrapping=new Image(),foliage=new Image();
atlas.src='art/botanical-flowers.png';wrapping.src='art/botanical-wrapping.png';foliage.src='art/botanical-foliage.png';
export const ready=Promise.all([atlas.decode(),wrapping.decode(),foliage.decode()]);
const rects={rose:[0,0,452,443],lily:[454,0,461,443],sunflower:[915,0,464,443],tulip:[1380,0,394,443],daisy:[0,443,457,444],cosmos:[464,443,456,444],ranunculus:[932,447,455,430],lavender:[1435,443,300,444]};
const originals={rose:'#dd9fae',lily:'#dd8ca7',sunflower:'#efb722',tulip:'#e8a06b',daisy:'#fff9dd',cosmos:'#b384b5',ranunculus:'#e1bb64',lavender:'#9886b8'};
const sprites=new Map();
function hsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;if(!d)return[0,0,l];const s=d/(1-Math.abs(2*l-1));let h=max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;return[(h*60+360)%360,s,l]}
function rgb(h,s,l){const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h/60%2-1)),m=l-c/2;let p=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return p.map(v=>(v+m)*255)}
export function getSprite(kind,color){const key=`${kind}:${color}`;if(sprites.has(key))return sprites.get(key);const c=document.createElement('canvas'),rect=rects[kind]||rects.rose;c.width=Math.ceil(rect[2]);c.height=Math.ceil(rect[3]);const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(atlas,...rect,0,0,c.width,c.height);
 if(color!==originals[kind]){const pixel=cx.getImageData(0,0,c.width,c.height),d=pixel.data,raw=parseInt(color.slice(1),16),target=hsl(raw>>16,(raw>>8)&255,raw&255);for(let i=0;i<d.length;i+=4){if(d[i+3]<6)continue;const [h,s,l]=hsl(d[i],d[i+1],d[i+2]);const green=h>65&&h<165&&s>.14,brown=(kind==='sunflower'||kind==='daisy'||kind==='cosmos'||kind==='lily')&&h>15&&h<80&&l<.54&&s>.22;if(green||brown)continue;const mappedL=target[2]>.82?.53+l*.45:Math.max(.07,Math.min(.95,target[2]+(l-.70)*.82)),out=rgb(target[0],target[2]>.82?.12:Math.min(.9,target[1]*(.75+s*.45)),mappedL);d[i]=out[0];d[i+1]=out[1];d[i+2]=out[2]}cx.putImageData(pixel,0,0)}
 sprites.set(key,c);return c;
}
export function tintAsset(name,color){const key=`${name}:${color}`;if(sprites.has(key))return sprites.get(key);const c=document.createElement('canvas'),rect=name==='paper'?[0,0,1010,887]:[1034,0,740,887];c.width=rect[2];c.height=rect[3];const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(wrapping,...rect,0,0,c.width,c.height);
 const base=name==='paper'?'#f2eee3':'#b97985';if(color!==base){const raw=parseInt(color.slice(1),16),target=hsl(raw>>16,(raw>>8)&255,raw&255),pixels=ctx.getImageData(0,0,c.width,c.height),d=pixels.data;for(let i=0;i<d.length;i+=4){if(d[i+3]<5)continue;const [h,s,l]=hsl(d[i],d[i+1],d[i+2]),dark=target[2]<.28,mapped=dark?l*.48+target[2]-.32:l+(target[2]-(name==='paper'?.89:.67))*.85,out=rgb(target[0],Math.min(.85,target[1]*(name==='paper'?.8:.95)),Math.max(.035,Math.min(.98,mapped)));d[i]=out[0];d[i+1]=out[1];d[i+2]=out[2]}ctx.putImageData(pixels,0,0)}sprites.set(key,c);return c;
}
export function greenery(kind){const key=`green-${kind}`;if(sprites.has(key))return sprites.get(key);const rect=kind==='eucalyptus'?[130,20,600,980]:[795,20,675,980],c=document.createElement('canvas');c.width=rect[2];c.height=rect[3];const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(foliage,...rect,0,0,c.width,c.height);const p=ctx.getImageData(0,0,c.width,c.height);for(let i=3;i<p.data.length;i+=4)p.data[i]=Math.max(0,Math.min(255,(p.data[i]-90)*255/165));ctx.putImageData(p,0,0);sprites.set(key,c);return c}
export function iconMarkup(kind,color){return `<canvas class="botanical-icon" width="100" height="100" data-flower="${kind}" data-pigment="${color}" aria-hidden="true"></canvas>`}
export function paintIcons(root=document){ready.then(()=>{for(const canvas of root.querySelectorAll('canvas.botanical-icon')){if(canvas.dataset.painted)continue;const sprite=getSprite(canvas.dataset.flower,canvas.dataset.pigment),ctx=canvas.getContext('2d'),size=90,ratio=Math.min(size/sprite.width,size/sprite.height);ctx.clearRect(0,0,100,100);ctx.drawImage(sprite,(100-sprite.width*ratio)/2,(100-sprite.height*ratio)/2,sprite.width*ratio,sprite.height*ratio);canvas.dataset.painted='true'}}).catch(()=>{})}
function drawAsset(ctx,img,x,y,w,h,angle=0,alpha=1){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha;ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore()}
function layout(stems){const n=stems.length;return stems.map((s,i)=>{const a=i*2.399963,r=n===1?0:Math.sqrt((i+.3)/n),radius=195+Math.min(35,n*2),x=450+Math.cos(a)*r*radius,y=330+Math.sin(a)*r*145;return{...s,x,y,angle:Math.sin(i*7)*.22,depth:y,size:(s.kind==='lily'?260:s.kind==='sunflower'?250:s.kind==='lavender'?235:218)*s.size*Math.min(1,Math.sqrt(10/n))}}).sort((a,b)=>a.depth-b.depth)}
export function createViewer(canvas,onFailure){const ctx=canvas.getContext('2d');if(!ctx){onFailure();return{update(){},resize(){},reset(){},image(){return null}}}let state=null,loaded=false,tilt=0,zoom=1,down=false,last=0,scheduled=false;
 function render(){scheduled=false;const box=canvas.parentElement.getBoundingClientRect();if(!box.width||!box.height)return;const ratio=Math.min(devicePixelRatio||1,2),w=Math.round(box.width*ratio),h=Math.round(box.height*ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}ctx.clearRect(0,0,w,h);if(!loaded||!state){ctx.fillStyle='#9a817d';ctx.font=`${14*ratio}px Instrument,serif`;ctx.textAlign='center';ctx.fillText('Gathering your flowers…',w/2,h/2);return}
  const scale=Math.min(w/900,h/1110)*zoom;ctx.save();ctx.translate(w/2,h/2);ctx.scale(scale,scale);ctx.rotate(tilt);ctx.translate(-450,-550);
  const paper=tintAsset('paper',state.wrap),ribbon=tintAsset('bow',state.ribbon||'#b97985'),heads=layout(state.stems);
  // Soft paper shadow; the artwork itself supplies all petal shading.
  ctx.save();ctx.shadowColor='rgba(100,71,58,.11)';ctx.shadowBlur=30;ctx.shadowOffsetY=18;drawAsset(ctx,paper,450,687,680,597,-.025);ctx.restore();
  if(state.foliage!=='bare'){
   const leaf=greenery('eucalyptus'),sprig=greenery('breath');
   for(const [x,y,a,flip] of [[252,390,-.49,1],[657,420,.5,-1],[348,295,-.25,1],[575,290,.28,-1],[267,535,-.62,1],[653,550,.58,-1]]){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(flip,1);ctx.drawImage(leaf,-85,-205,170,410);ctx.restore()}
   const count=state.foliage==='lush'?8:5;for(let i=0;i<count;i++){const a=i/count*Math.PI*2,x=450+Math.cos(a)*228,y=365+Math.sin(a)*155;drawAsset(ctx,sprig,x,y,138,230,Math.cos(a)*.55)}
  }
  for(const flower of heads){const sprite=getSprite(flower.kind,flower.color),ratio=sprite.height/sprite.width,fw=flower.kind==='lavender'?flower.size*.55:flower.size,fh=fw*ratio;ctx.save();ctx.shadowColor='rgba(72,47,41,.09)';ctx.shadowBlur=7;ctx.shadowOffsetY=4;drawAsset(ctx,sprite,flower.x,flower.y,fw,fh,flower.angle);ctx.restore()}
  // Foreground paper covers the stem bases without hiding the flower heads.
  ctx.save();ctx.beginPath();ctx.moveTo(80,625);ctx.bezierCurveTo(260,560,360,622,450,640);ctx.bezierCurveTo(570,614,665,590,820,600);ctx.lineTo(850,1050);ctx.lineTo(50,1050);ctx.closePath();ctx.clip();drawAsset(ctx,paper,450,687,680,597,-.025);ctx.restore();
  drawAsset(ctx,ribbon,453,889,286,343,.025);
  ctx.restore();
 }
 function request(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
 ready.then(()=>{loaded=true;request()}).catch(onFailure);new ResizeObserver(request).observe(canvas.parentElement);
 canvas.addEventListener('pointerdown',e=>{down=true;last=e.clientX});canvas.addEventListener('pointermove',e=>{if(!down)return;tilt=Math.max(-.13,Math.min(.13,tilt+(e.clientX-last)*.0015));last=e.clientX;request()});window.addEventListener('pointerup',()=>down=false);window.addEventListener('pointercancel',()=>down=false);
 canvas.addEventListener('wheel',e=>{if(!e.ctrlKey){e.preventDefault();zoom=Math.max(.85,Math.min(1.3,zoom-e.deltaY*.0005));request()}},{passive:false});canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();tilt=Math.max(-.13,Math.min(.13,tilt+(e.key==='ArrowLeft'?-.025:.025)));request()}if(e.key==='+'||e.key==='='){zoom=Math.min(1.3,zoom+.05);request()}if(e.key==='-'){zoom=Math.max(.85,zoom-.05);request()}});
 return{update(value){state=value;request()},resize:request,reset(){tilt=0;zoom=1;request()},async image(){try{await ready;loaded=true;render();return canvas.toDataURL('image/png')}catch{return null}}};
}
