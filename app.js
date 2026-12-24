const DYE_COLS={white:'#F9FFFE',light_gray:'#9D9D97',gray:'#474F52',black:'#28282E',brown:'#96623C',red:'#D9433B',orange:'#F98A28',yellow:'#FEE04D',lime:'#8CD428',green:'#6B9422',cyan:'#22B5B5',light_blue:'#4CC4EB',blue:'#4B56C9',purple:'#9D42D1',magenta:'#D95ECE',pink:'#F797B5'};
function recolorDataUrl(src,hex,mode){
  return new Promise(res=>{
    if(!hex||!src){res(src);return;}
    const img=new Image();
    img.onload=()=>{
      const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
      const id=ctx.getImageData(0,0,c.width,c.height),d=id.data;
      const tr=parseInt(hex.slice(1,3),16)/255,tg=parseInt(hex.slice(3,5),16)/255,tb=parseInt(hex.slice(5,7),16)/255;
      for(let i=0;i<d.length;i+=4){
        if(d[i+3]<10)continue;
        const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx>0?(mx-mn)/mx:0;
        const ok=mode==='ALL'||(mode==='WHITE_ONLY'?sat<0.18:sat>=0.18);
        if(ok){const lum=0.299*r+0.587*g+0.114*b,k=mode==='WHITE_ONLY'?lum:Math.min(1.25,lum*1.35);
          d[i]=Math.min(255,tr*k*255);d[i+1]=Math.min(255,tg*k*255);d[i+2]=Math.min(255,tb*k*255);}
      }
      ctx.putImageData(id,0,0);res(c.toDataURL());
    };
    img.src=src;
  });
}

const imgCache={}, activeViewers=new Map();
const FACES=[
  {idx:0,v:[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]},
  {idx:1,v:[[0,0,1],[1,0,1],[1,0,0],[0,0,0]]},
  {idx:2,v:[[1,1,0],[0,1,0],[0,0,0],[1,0,0]]},
  {idx:3,v:[[0,1,1],[1,1,1],[1,0,1],[0,0,1]]},
  {idx:4,v:[[0,1,0],[0,1,1],[0,0,1],[0,0,0]]},
  {idx:5,v:[[1,1,1],[1,1,0],[1,0,0],[1,0,1]]}
];
async function getImg(item,dyeKey){
  if(!item.tex)return null;
  const key=item.id+'_'+(dyeKey||'base');if(imgCache[key])return imgCache[key];
  const url=dyeKey?await recolorDataUrl(item.tex,DYE_COLS[dyeKey],item.dyeMode||'COLORED_ONLY'):item.tex;
  const im=new Image();await new Promise(r=>{im.onload=r;im.onerror=r;im.src=url;});
  imgCache[key]=im;return im;
}
function rotPt(p,piv,rx,ry,rz){
  let x=p[0]-piv[0],y=p[1]-piv[1],z=p[2]-piv[2];
  const d=Math.PI/180,ax=rx*d,ay=ry*d,az=rz*d;
  if(ax){const c=Math.cos(ax),s=Math.sin(ax),ny=y*c-z*s;z=y*s+z*c;y=ny;}
  if(ay){const c=Math.cos(ay),s=Math.sin(ay),nx=x*c+z*s;z=-x*s+z*c;x=nx;}
  if(az){const c=Math.cos(az),s=Math.sin(az),nx=x*c-y*s;y=x*s+y*c;x=nx;}
  return[x+piv[0],y+piv[1],z+piv[2]];
}
function calcBounds(cubes){
  let minX=99,minY=99,minZ=99,maxX=-99,maxY=-99,maxZ=-99;
  (cubes||[]).forEach(c=>{
    const f=c.from,t=c.to,piv=c.piv||[8,8,8],rot=c.rot||[0,0,0];
    for(let i=0;i<8;i++){
      const p=rotPt([i&1?t[0]:f[0],i&2?t[1]:f[1],i&4?t[2]:f[2]],piv,rot[0],rot[1],rot[2]);
      minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);
      minY=Math.min(minY,p[1]);maxY=Math.max(maxY,p[1]);
      minZ=Math.min(minZ,p[2]);maxZ=Math.max(maxZ,p[2]);
    }
  });
  if(minX>maxX)return{cx:8,cy:8,cz:8,span:16};
  return{cx:(minX+maxX)/2,cy:(minY+maxY)/2,cz:(minZ+maxZ)/2,span:Math.max(3,maxX-minX,maxY-minY,maxZ-minZ)};
}
function camProj(p,b,yaw,pitch,zoom,w,h){
  let x=p[0]-b.cx,y=p[1]-b.cy,z=p[2]-b.cz;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const rx=x*cy-z*sy,rz=x*sy+z*cy;
  const ry=y*cp-rz*sp,zz=y*sp+rz*cp+b.span*2.1;
  const scale=Math.min(w,h)*0.72*zoom;
  const f=scale/Math.max(2,zz);
  return[w/2+rx*f,h/2-ry*f,zz];
}
function drawTexQuad(ctx,im,pts,uv,shade){
  const[p0,p1,p2,p3]=pts;
  if(!im||!im.width){ctx.fillStyle=`rgb(${shade},${shade+8},${shade+18})`;ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);ctx.lineTo(p3[0],p3[1]);ctx.closePath();ctx.fill();return;}
  const sx=uv[0]*im.width/16,sy=uv[1]*im.height/16,sw=(uv[2]-uv[0])*im.width/16,sh=(uv[3]-uv[1])*im.height/16;
  if(Math.abs(sw)<0.1||Math.abs(sh)<0.1)return;
  const tris=[[p0,p1,p2,sx,sy,sx+sw,sy,sx+sw,sy+sh],[p0,p2,p3,sx,sy,sx+sw,sy+sh,sx,sy+sh]];
  tris.forEach(t=>{
    const[a,b,c,u0,v0,u1,v1,u2,v2]=t;ctx.save();ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();ctx.clip();
    const du1=u1-u0,dv1=v1-v0,du2=u2-u0,dv2=v2-v0,det=du1*dv2-du2*dv1;
    if(Math.abs(det)>1e-5){
      const idet=1/det,dx1=b[0]-a[0],dy1=b[1]-a[1],dx2=c[0]-a[0],dy2=c[1]-a[1];
      const m11=(dx1*dv2-dx2*dv1)*idet,m12=(dy1*dv2-dy2*dv1)*idet,m21=(dx2*du1-dx1*du2)*idet,m22=(dy2*du1-dy1*du2)*idet;
      ctx.transform(m11,m12,m21,m22,a[0]-m11*u0-m21*v0,a[1]-m12*u0-m22*v0);
      ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,0);
    }ctx.restore();
  });
}
async function attach3D(wrap,item){
  wrap.querySelectorAll('canvas').forEach(c=>c.remove());
  const cvs=document.createElement('canvas');cvs.width=wrap.clientWidth||340;cvs.height=wrap.clientHeight||320;wrap.appendChild(cvs);
  const ctx=cvs.getContext('2d'),b=calcBounds(item.cubes);
  let yaw=-0.65,pitch=0.42,zoom=1.35,drag=false,lx=0,ly=0,im=await getImg(item,wrap.dataset.dye||null);
  const draw=()=>{
    const w=cvs.width,h=cvs.height;ctx.clearRect(0,0,w,h);
    const quads=[];
    (item.cubes||[]).forEach(c=>{
      const f=c.from,t=c.to,piv=c.piv||[8,8,8],rot=c.rot||[0,0,0];
      FACES.forEach(fc=>{
        const pts=fc.v.map(k=>camProj(rotPt([k[0]?t[0]:f[0],k[1]?t[1]:f[1],k[2]?t[2]:f[2]],piv,rot[0],rot[1],rot[2]),b,yaw,pitch,zoom,w,h));
        const cross=(pts[1][0]-pts[0][0])*(pts[2][1]-pts[0][1])-(pts[1][1]-pts[0][1])*(pts[2][0]-pts[0][0]);
        if(cross<0)return;
        const zAvg=(pts[0][2]+pts[1][2]+pts[2][2]+pts[3][2])/4;
        const uv=(c.uv&&c.uv.length>=24)?c.uv.slice(fc.idx*4,fc.idx*4+4):[0,0,16,16];
        quads.push({z:zAvg,pts,uv,sh:130+fc.idx*12});
      });
    });
    quads.sort((a,b)=>b.z-a.z);quads.forEach(q=>drawTexQuad(ctx,im,q.pts,q.uv,q.sh));
  };
  const down=(x,y)=>{drag=true;lx=x;ly=y;},move=(x,y)=>{if(!drag)return;yaw-=(x-lx)*0.015;pitch=Math.max(-1.4,Math.min(1.4,pitch+(y-ly)*0.015));lx=x;ly=y;draw();};
  cvs.onmousedown=e=>down(e.clientX,e.clientY);window.onmouseup=()=>drag=false;window.onmousemove=e=>move(e.clientX,e.clientY);
  cvs.ontouchstart=e=>{if(e.touches[0])down(e.touches[0].clientX,e.touches[0].clientY);};
  cvs.ontouchmove=e=>{if(e.touches[0]){e.preventDefault();move(e.touches[0].clientX,e.touches[0].clientY);}};
  cvs.ontouchend=()=>drag=false;
  cvs.onwheel=e=>{e.preventDefault();zoom=Math.max(0.5,Math.min(3.5,zoom-e.deltaY*0.001));draw();};
  activeViewers.set(wrap,{setDye:async k=>{wrap.dataset.dye=k;im=await getImg(item,k);draw();}});
  draw();
}

let DATA={modName:'',repo:'',token:'',items:[]}, STATE=JSON.parse(localStorage.getItem('mod_cat_v1')||'{}'), HISTORY=[], AUTO_SENT=false;
function saveState(){localStorage.setItem('mod_cat_v1',JSON.stringify(STATE));}
function getFiltered(){
  const ff=document.getElementById('folderFilter').value;
  return DATA.items.filter(it=>!ff||it.folder===ff);
}
function updateProgress(list){
  const done=list.filter(i=>STATE[i.id]&&STATE[i.id].st).length, tot=list.length;
  const pct=tot?Math.round(done*100/tot):0;
  document.getElementById('stats').textContent=`Прогресс: ${done} из ${tot} (${pct}%)`;
  document.getElementById('progBar').style.width=pct+'%';
}
function vote(id,st,note){
  STATE[id]={st,note:note||''};HISTORY.push(id);saveState();renderCard();
}
function goBack(){
  const last=HISTORY.pop();if(!last)return;
  delete STATE[last].st;AUTO_SENT=false;saveState();renderCard();
}
function resetAll(){
  if(!confirm('Сбросить все ответы и начать заново?'))return;
  STATE={};HISTORY=[];AUTO_SENT=false;saveState();renderCard();
}
function buildReport(){
  const drop=[],keep=[];
  DATA.items.forEach(i=>{const s=STATE[i.id];if(!s||!s.st)return;const line='- '+i.name+' ('+i.id+')'+(s.note?' — '+s.note:'');if(s.st==='drop')drop.push(line);else if(s.st==='keep')keep.push(line);});
  return '### ❌ Убрать ('+drop.length+'):\n'+(drop.join('\n')||'нет')+'\n\n### ✅ Оставить ('+keep.length+'):\n'+(keep.join('\n')||'нет');
}
async function autoSubmitReport(){
  const rep=buildReport();
  try{await navigator.clipboard.writeText(rep);}catch(e){}
  const stEl=document.getElementById('sendStatus');
  if(DATA.repo&&DATA.token){
    if(stEl)stEl.textContent='⏳ Автоматически отправляю ответ...';
    try{
      const r=await fetch('https://api.github.com/repos/'+DATA.repo+'/issues',{method:'POST',headers:{'Authorization':'Bearer '+DATA.token,'Content-Type':'application/json'},body:JSON.stringify({title:'Выбор моделей из каталога',body:rep})});
      if(r.ok){if(stEl)stEl.textContent='✅ Готово! Выбор автоматически отправлен автору мода!';return;}
    }catch(e){}
  }
  if(stEl)stEl.textContent='📋 Список автоматически скопирован! Нажмите кнопку ниже, чтобы отправить.';
  if(!AUTO_SENT&&DATA.repo){
    AUTO_SENT=true;
    window.open('https://github.com/'+DATA.repo+'/issues/new?title='+encodeURIComponent('Выбор моделей из каталога')+'&body='+encodeURIComponent(rep),'_blank');
  }
}
function renderCard(){
  const deck=document.getElementById('deck'), list=getFiltered();
  updateProgress(list);
  const next=list.find(it=>!STATE[it.id]||!STATE[it.id].st);
  if(!next){
    const rep=buildReport();
    deck.innerHTML='<div class="done-box"><h2>🎉 Все модели просмотрены!</h2><div id="sendStatus" style="color:#4ade80;font-weight:700"></div>'
      +'<div class="rep-preview">'+rep.replace(/</g,'&lt;')+'</div>'
      +'<button class="btn-ok" onclick="autoSubmitReport()">📤 Отправить / Скопировать ещё раз</button>'
      +'<button class="btn-back" onclick="resetAll()">🔄 Пройти заново</button></div>';
    autoSubmitReport();
    return;
  }
  const cur=STATE[next.id]||{}, badges=[];
  if(next.seat>=0)badges.push('🪑 Сидушка');
  if(next.slots>0)badges.push('📦 Шкаф ('+next.slots+' сл.)');
  if(next.light>0)badges.push('💡 Свет '+next.light);
  if(next.dyeable)badges.push('🎨 Красится');
  deck.innerHTML='<div class="card"><div class="canvas-wrap"><div class="badges">'+badges.map(b=>'<span class="badge">'+b+'</span>').join('')+'</div><div class="zoom-hint">Крутите пальцем / колёсиком</div></div>'
    +'<div class="body"><div><div class="title">'+next.name+'</div><div class="sub">'+next.section+' / '+(next.folder||'Без папки')+'</div></div>'
    +'<div class="dyes"></div>'
    +'<input class="note" id="noteIn" placeholder="Заметка (напр. перекрасить / сделать меньше)..." value="'+(cur.note||'').replace(/"/g,'&quot;')+'">'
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
  const noteIn=document.getElementById('noteIn');
  document.getElementById('btnNo').onclick=()=>vote(next.id,'drop',noteIn.value);
  document.getElementById('btnOk').onclick=()=>vote(next.id,'keep',noteIn.value);
}
async function boot(){
  try{
    const idx=await(await fetch('data/index.json')).json();
    DATA.modName=idx.modName;DATA.repo=idx.repo||'';DATA.token=idx.token||'';
    document.getElementById('modTitle').textContent=idx.modName;
    const sel=document.getElementById('folderFilter');sel.onchange=renderCard;
    for(const url of idx.chunks){
      const part=await(await fetch(url)).json();
      DATA.items.push(...part);
      const folders=[...new Set(DATA.items.map(i=>i.folder).filter(Boolean))].sort();
      const curVal=sel.value;sel.innerHTML='<option value="">Все папки ('+DATA.items.length+')</option>';
      folders.forEach(f=>{const o=document.createElement('option');o.value=f;o.textContent='📁 '+f;sel.appendChild(o);});
      sel.value=curVal;
      if(DATA.items.length===part.length)renderCard();
    }
    renderCard();
  }catch(err){document.getElementById('modTitle').textContent='Ошибка: '+err;}
}
boot();
