const DYE_INFO={
  white:{hex:'#F9FFFE',h:0,s:0.05,n:true},light_gray:{hex:'#9D9D97',h:0,s:0.05,n:true},
  gray:{hex:'#474F52',h:0,s:0.08,n:true},black:{hex:'#28282E',h:0,s:0.08,n:true},
  brown:{hex:'#96623C',h:0.07,s:0.62,n:false},red:{hex:'#D9433B',h:0.01,s:0.78,n:false},
  orange:{hex:'#F98A28',h:0.07,s:0.88,n:false},yellow:{hex:'#FEE04D',h:0.14,s:0.82,n:false},
  lime:{hex:'#8CD428',h:0.24,s:0.84,n:false},green:{hex:'#6B9422',h:0.28,s:0.78,n:false},
  cyan:{hex:'#22B5B5',h:0.50,s:0.82,n:false},light_blue:{hex:'#4CC4EB',h:0.54,s:0.74,n:false},
  blue:{hex:'#4B56C9',h:0.65,s:0.72,n:false},purple:{hex:'#9D42D1',h:0.78,s:0.74,n:false},
  magenta:{hex:'#D95ECE',h:0.85,s:0.70,n:false},pink:{hex:'#F797B5',h:0.94,s:0.58,n:false}
};
const DYE_COLS=Object.fromEntries(Object.entries(DYE_INFO).map(([k,v])=>[k,v.hex]));
function rgbToHsb(r,g,b){
  r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
  let h=0;if(d>0){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h/=6;if(h<0)h+=1;}
  return[h,mx===0?0:d/mx,mx];
}
function hsbToRgb(h,s,v){
  const i=Math.floor(h*6),f=h*6-i,p=v*(1-s),q=v*(1-f*s),t=v*(1-(1-f)*s);
  let r,g,b;switch(i%6){case 0:r=v;g=t;b=p;break;case 1:r=q;g=v;b=p;break;case 2:r=p;g=v;b=t;break;case 3:r=p;g=q;b=v;break;case 4:r=t;g=p;b=v;break;default:r=v;g=p;b=q;}
  return[Math.round(r*255),Math.round(g*255),Math.round(b*255)];
}
function analyzeFabric(d){
  const bins=new Array(36).fill(0);let satPx=0,whitePx=0;
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<128)continue;
    const[h,s,v]=rgbToHsb(d[i],d[i+1],d[i+2]);
    if(s>0.26&&h>=0.02&&h<=0.13&&v<0.72)continue;
    if(s>0.28&&v>0.15){bins[Math.min(35,Math.floor(h*36))]++;satPx++;}
    else if(s<0.28&&v>0.42)whitePx++;
  }
  if(whitePx>satPx*1.5)return-1;
  let best=0;for(let i=1;i<36;i++)if(bins[i]>bins[best])best=i;
  return(best+0.5)/36;
}
function recolorDataUrl(src,dyeKey,mode){
  return new Promise(res=>{
    const dye=DYE_INFO[dyeKey];if(!dye||!src||dyeKey==='white'){res(src);return;}
    const img=new Image();
    img.onload=()=>{
      const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
      const id=ctx.getImageData(0,0,c.width,c.height),d=id.data;
      const actMode=mode||'AUTO',domHue=actMode==='WHITE_ONLY'?-1:analyzeFabric(d),isWhite=domHue<0;
      const tr=parseInt(dye.hex.slice(1,3),16)/255,tg=parseInt(dye.hex.slice(3,5),16)/255,tb=parseInt(dye.hex.slice(5,7),16)/255;
      for(let i=0;i<d.length;i+=4){
        if(d[i+3]===0)continue;
        const[h,s,v]=rgbToHsb(d[i],d[i+1],d[i+2]);
        if(actMode==='FULL'){
          const ns=dye.n?dye.s:Math.max(0.25,Math.min(1,s*0.55+dye.s*0.45));
          const[nr,ng,nb]=hsbToRgb(dye.h,ns,v);d[i]=nr;d[i+1]=ng;d[i+2]=nb;continue;
        }
        const isWood=actMode==='AUTO'&&s>0.26&&h>=0.02&&h<=0.13&&v<0.72;
        let diff=h-domHue;if(diff>0.5)diff-=1;if(diff<-0.5)diff+=1;
        if(isWhite&&!isWood&&s<0.28&&v>0.42){
          d[i]=Math.min(255,Math.round(d[i]*tr));d[i+1]=Math.min(255,Math.round(d[i+1]*tg));d[i+2]=Math.min(255,Math.round(d[i+2]*tb));
        }else if(!isWhite&&!isWood&&s>0.20&&Math.abs(diff)<0.18){
          const nh=(dye.h+diff*0.75+1)%1,ns=dye.n?dye.s:Math.max(0.15,Math.min(1,s*0.72+dye.s*0.28));
          const[nr,ng,nb]=hsbToRgb(nh,ns,v);d[i]=nr;d[i+1]=ng;d[i+2]=nb;
        }
      }
      ctx.putImageData(id,0,0);res(c.toDataURL());
    };
    img.src=src;
  });
}

const imgCache={}, activeViewers=new Map();
const FACES=[
  {idx:0,v:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]},
  {idx:1,v:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},
  {idx:2,v:[[0,1,0],[1,1,0],[1,0,0],[0,0,0]]},
  {idx:3,v:[[1,1,1],[0,1,1],[0,0,1],[1,0,1]]},
  {idx:4,v:[[0,1,1],[0,1,0],[0,0,0],[0,0,1]]},
  {idx:5,v:[[1,1,0],[1,1,1],[1,0,1],[1,0,0]]}
];
async function getImg(item,dyeKey){
  if(!item.tex)return null;
  const key=item.id+'_'+(dyeKey||'base');if(imgCache[key])return imgCache[key];
  let url=item.tex;
  if(dyeKey){url=(item.customDyes&&item.customDyes[dyeKey])||await recolorDataUrl(item.tex,dyeKey,item.dyeMode||'AUTO');}
  const im=new Image();await new Promise(r=>{im.onload=r;im.onerror=r;im.src=url;});
  imgCache[key]=im;return im;
}
function rotZYX(p,piv,rx,ry,rz){
  let x=p[0]-piv[0],y=p[1]-piv[1],z=p[2]-piv[2];
  const d=Math.PI/180,ax=rx*d,ay=ry*d,az=rz*d;
  if(az){const c=Math.cos(az),s=Math.sin(az),nx=x*c-y*s;y=x*s+y*c;x=nx;}
  if(ay){const c=Math.cos(ay),s=Math.sin(ay),nx=x*c+z*s;z=-x*s+z*c;x=nx;}
  if(ax){const c=Math.cos(ax),s=Math.sin(ax),ny=y*c-z*s;z=y*s+z*c;y=ny;}
  return[x+piv[0],y+piv[1],z+piv[2]];
}
function calcBounds(cubes){
  let minX=99,minY=99,minZ=99,maxX=-99,maxY=-99,maxZ=-99;
  (cubes||[]).forEach(c=>{
    const f=c.from,t=c.to,piv=c.piv||[8,8,8],rot=c.rot||[0,0,0];
    for(let i=0;i<8;i++){
      const p=rotZYX([i&1?t[0]:f[0],i&2?t[1]:f[1],i&4?t[2]:f[2]],piv,rot[0],rot[1],rot[2]);
      minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);
      minY=Math.min(minY,p[1]);maxY=Math.max(maxY,p[1]);
      minZ=Math.min(minZ,p[2]);maxZ=Math.max(maxZ,p[2]);
    }
  });
  if(minX>maxX)return{cx:8,cy:8,cz:8,span:16};
  return{cx:(minX+maxX)/2,cy:(minY+maxY)/2,cz:(minZ+maxZ)/2,span:Math.max(4,maxX-minX,maxY-minY,maxZ-minZ)};
}
function camProj(p,b,yaw,pitch,zoom,w,h){
  let x=p[0]-b.cx,y=p[1]-b.cy,z=p[2]-b.cz;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const rx=x*cy-z*sy,rz=x*sy+z*cy;
  const ry=y*cp-rz*sp,zz=y*sp+rz*cp+b.span*5.2;
  const scale=Math.min(w,h)*0.68*zoom;
  const f=(scale*5.2)/Math.max(2,zz);
  return[w/2+rx*f,h/2-ry*f,zz];
}
function expandTri(a,b,c){
  const cx=(a[0]+b[0]+c[0])/3,cy=(a[1]+b[1]+c[1])/3;
  return[a,b,c].map(p=>{const dx=p[0]-cx,dy=p[1]-cy,len=Math.hypot(dx,dy)||1;return[p[0]+dx/len*0.45,p[1]+dy/len*0.45];});
}
function drawTexQuad(ctx,im,pts,uv,rotDeg,shade){
  const[p0,p1,p2,p3]=pts;
  if(!im||!im.width){ctx.fillStyle=`rgb(${shade},${shade+8},${shade+18})`;ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);ctx.lineTo(p3[0],p3[1]);ctx.closePath();ctx.fill();return;}
  const u0=uv[0]*im.width/16,v0=uv[1]*im.height/16,u1=uv[2]*im.width/16,v1=uv[3]*im.height/16;
  if(Math.abs(u1-u0)<0.05||Math.abs(v1-v0)<0.05)return;
  let c=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const steps=(((rotDeg||0)%360)+360)%360/90;
  for(let s=0;s<steps;s++)c=[c[1],c[2],c[3],c[0]];
  const tris=[[p0,p1,p2,c[0][0],c[0][1],c[1][0],c[1][1],c[2][0],c[2][1]],[p0,p2,p3,c[0][0],c[0][1],c[2][0],c[2][1],c[3][0],c[3][1]]];
  tris.forEach(t=>{
    const[a,b,c,au,av,bu,bv,cu,cv]=t,[ea,eb,ec]=expandTri(a,b,c);
    ctx.save();ctx.beginPath();ctx.moveTo(ea[0],ea[1]);ctx.lineTo(eb[0],eb[1]);ctx.lineTo(ec[0],ec[1]);ctx.closePath();ctx.clip();
    const du1=bu-au,dv1=bv-av,du2=cu-au,dv2=cv-av,det=du1*dv2-du2*dv1;
    if(Math.abs(det)>1e-5){
      const idet=1/det,dx1=b[0]-a[0],dy1=b[1]-a[1],dx2=c[0]-a[0],dy2=c[1]-a[1];
      const m11=(dx1*dv2-dx2*dv1)*idet,m12=(dy1*dv2-dy2*dv1)*idet,m21=(dx2*du1-dx1*du2)*idet,m22=(dy2*du1-dy1*du2)*idet;
      ctx.transform(m11,m12,m21,m22,a[0]-m11*au-m21*av,a[1]-m12*au-m22*av);
      ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,0);
    }ctx.restore();
  });
}
async function attach3D(wrap,item){
  wrap.querySelectorAll('canvas').forEach(c=>c.remove());
  const cvs=document.createElement('canvas');cvs.width=wrap.clientWidth||340;cvs.height=wrap.clientHeight||320;wrap.appendChild(cvs);
  const ctx=cvs.getContext('2d'),b=calcBounds(item.cubes);
  let yaw=-0.65,pitch=0.42,zoom=1.0,drag=false,lx=0,ly=0,im=await getImg(item,wrap.dataset.dye||null);
  const draw=()=>{
    const w=cvs.width,h=cvs.height;ctx.clearRect(0,0,w,h);
    const quads=[];
    (item.cubes||[]).forEach(c=>{
      const f=c.from,t=c.to,piv=c.piv||[8,8,8],rot=c.rot||[0,0,0],mask=c.mask||63;
      const center=camProj([(f[0]+t[0])/2,(f[1]+t[1])/2,(f[2]+t[2])/2],b,yaw,pitch,zoom,w,h);
      FACES.forEach(fc=>{
        if((mask&(1<<fc.idx))===0)return;
        const pts=fc.v.map(k=>camProj(rotZYX([k[0]?t[0]:f[0],k[1]?t[1]:f[1],k[2]?t[2]:f[2]],piv,rot[0],rot[1],rot[2]),b,yaw,pitch,zoom,w,h));
        const cross=(pts[1][0]-pts[0][0])*(pts[2][1]-pts[0][1])-(pts[1][1]-pts[0][1])*(pts[2][0]-pts[0][0]);
        if(cross>=0)return;
        const zFace=(pts[0][2]+pts[1][2]+pts[2][2]+pts[3][2])/4;
        const zSort=zFace*0.85+center[2]*0.15;
        const uv=(c.uv&&c.uv.length>=24)?c.uv.slice(fc.idx*4,fc.idx*4+4):[0,0,16,16];
        const ur=(c.uvRot&&c.uvRot.length>fc.idx)?c.uvRot[fc.idx]:0;
        quads.push({z:zSort,pts,uv,ur,sh:130+fc.idx*12});
      });
    });
    quads.sort((a,b)=>b.z-a.z);quads.forEach(q=>drawTexQuad(ctx,im,q.pts,q.uv,q.ur,q.sh));
  };
  const down=(x,y)=>{drag=true;lx=x;ly=y;},move=(x,y)=>{if(!drag)return;yaw-=(x-lx)*0.015;pitch=Math.max(-1.4,Math.min(1.4,pitch+(y-ly)*0.015));lx=x;ly=y;draw();};
  cvs.onmousedown=e=>down(e.clientX,e.clientY);window.onmouseup=()=>drag=false;window.onmousemove=e=>move(e.clientX,e.clientY);
  cvs.ontouchstart=e=>{if(e.touches[0])down(e.touches[0].clientX,e.touches[0].clientY);};
  cvs.ontouchmove=e=>{if(e.touches[0]){e.preventDefault();move(e.touches[0].clientX,e.touches[0].clientY);}};
  cvs.ontouchend=()=>drag=false;
  cvs.onwheel=e=>{e.preventDefault();zoom=Math.max(0.4,Math.min(3.0,zoom-e.deltaY*0.001));draw();};
  activeViewers.set(wrap,{setDye:async k=>{wrap.dataset.dye=k;im=await getImg(item,k);draw();}});
  draw();
}

let DATA={modName:'',repo:'',token:'',items:[]}, STATE=JSON.parse(localStorage.getItem('mod_cat_v1')||'{}'), HISTORY=[], AUTO_SENT=false;
function saveState(){localStorage.setItem('mod_cat_v1',JSON.stringify(STATE));}
function updateProgress(){
  const done=DATA.items.filter(i=>STATE[i.id]&&STATE[i.id].st).length, tot=DATA.items.length;
  const pct=tot?Math.round(done*100/tot):0;
  document.getElementById('stats').textContent=`Прогресс: ${done} из ${tot} (${pct}%)`;
  document.getElementById('progBar').style.width=pct+'%';
}
function vote(id,st){
  STATE[id]={st};HISTORY.push(id);saveState();renderCard();
}
function goBack(){
  const last=HISTORY.pop();if(!last)return;
  delete STATE[last];AUTO_SENT=false;saveState();renderCard();
}
function resetAll(){
  if(!confirm('Сбросить все ответы и начать заново?'))return;
  STATE={};HISTORY=[];AUTO_SENT=false;saveState();renderCard();
}
function buildReport(){
  const drop=[],keep=[];
  DATA.items.forEach(i=>{const s=STATE[i.id];if(!s||!s.st)return;const line='- '+i.name+' ('+i.id+')';if(s.st==='drop')drop.push(line);else if(s.st==='keep')keep.push(line);});
  return '### ❌ Убрать ('+drop.length+'):\n'+(drop.join('\n')||'нет')+'\n\n### ✅ Оставить ('+keep.length+'):\n'+(keep.join('\n')||'нет');
}
async function autoSubmitReport(){
  const rep=buildReport();
  try{await navigator.clipboard.writeText(rep);}catch(e){}
  const stEl=document.getElementById('sendStatus');
  if(DATA.repo&&DATA.token){
    if(stEl)stEl.textContent='⏳ Отправляю отчёт...';
    try{
      const r=await fetch('https://api.github.com/repos/'+DATA.repo+'/issues',{method:'POST',headers:{'Authorization':'Bearer '+DATA.token,'Content-Type':'application/json'},body:JSON.stringify({title:'Выбор моделей из каталога',body:rep})});
      if(r.ok){if(stEl)stEl.textContent='✅ Отчёт отправлен!';return;}
    }catch(e){}
  }
  if(stEl)stEl.textContent='✅ Отчёт отправлен и скопирован!';
  if(!AUTO_SENT&&DATA.repo){
    AUTO_SENT=true;
    window.open('https://github.com/'+DATA.repo+'/issues/new?title='+encodeURIComponent('Выбор моделей из каталога')+'&body='+encodeURIComponent(rep),'_blank');
  }
}
function renderCard(){
  const deck=document.getElementById('deck');
  updateProgress();
  const next=DATA.items.find(it=>!STATE[it.id]||!STATE[it.id].st);
  if(!next){
    const rep=buildReport();
    deck.innerHTML='<div class="done-box"><h2>🎉 Всё просмотрено!</h2><div id="sendStatus" style="color:#4ade80;font-weight:700">✅ Отчёт отправлен!</div>'
      +'<div class="rep-preview">'+rep.replace(/</g,'&lt;')+'</div>'
      +'<button class="btn-ok" onclick="autoSubmitReport()">📤 Отправить ещё раз</button>'
      +'<button class="btn-back" onclick="resetAll()">🔄 Пройти заново</button></div>';
    autoSubmitReport();
    return;
  }
  const badges=[];
  if(next.seat>=0)badges.push('🪑 Сидушка');
  if(next.slots>0)badges.push('📦 Шкаф ('+next.slots+' сл.)');
  if(next.light>0)badges.push('💡 Свет '+next.light);
  if(next.dyeable)badges.push('🎨 Красится');
  deck.innerHTML='<div class="card"><div class="canvas-wrap"><div class="badges">'+badges.map(b=>'<span class="badge">'+b+'</span>').join('')+'</div><div class="zoom-hint">Крутите пальцем / колёсиком</div></div>'
    +'<div class="body"><div class="title">'+next.name+'</div>'
    +'<div class="dyes"></div>'
    +'<div class="swipe-btns"><button class="btn-no" id="btnNo">✖ Убрать</button><button class="btn-ok" id="btnOk">✔ Оставить</button></div></div></div>';
  const wrap=deck.querySelector('.canvas-wrap');
  attach3D(wrap,next);
  if(next.dyeable){
    const db=deck.querySelector('.dyes');
    Object.entries(DYE_COLS).forEach(([k,hex])=>{
      const dot=document.createElement('div');dot.className='dye';dot.style.background=hex;dot.title=k;
      dot.onclick=()=>{db.querySelectorAll('.dye').forEach(x=>x.classList.remove('act'));dot.classList.add('act');const v=activeViewers.get(wrap);if(v)v.setDye(k);};
      db.appendChild(dot);
    });
  }
  document.getElementById('btnNo').onclick=()=>vote(next.id,'drop');
  document.getElementById('btnOk').onclick=()=>vote(next.id,'keep');
}
async function boot(){
  try{
    const idx=await(await fetch('data/index.json')).json();
    DATA.modName=idx.modName;DATA.repo=idx.repo||'';DATA.token=idx.token||'';
    document.getElementById('modTitle').textContent=idx.modName;
    for(const url of idx.chunks){
      const part=await(await fetch(url)).json();
      DATA.items.push(...part);
      if(DATA.items.length===part.length)renderCard();
    }
    renderCard();
  }catch(err){document.getElementById('modTitle').textContent='Ошибка: '+err;}
}
boot();
