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

const WOOD_INFO={
  oak:{ru:'Дуб',hex:'#B8945F',h:0.095,s:0.48,v:1.00},
  spruce:{ru:'Ель',hex:'#7A5A34',h:0.088,s:0.56,v:0.72},
  birch:{ru:'Берёза',hex:'#D7CB8D',h:0.135,s:0.34,v:1.16},
  dark_oak:{ru:'Тёмный дуб',hex:'#492F17',h:0.075,s:0.65,v:0.48},
  acacia:{ru:'Акация',hex:'#BA683B',h:0.058,s:0.68,v:0.96},
  jungle:{ru:'Тропическое',hex:'#B88764',h:0.068,s:0.46,v:0.96},
  mangrove:{ru:'Мангровое',hex:'#773636',h:0.005,s:0.58,v:0.72},
  cherry:{ru:'Вишня',hex:'#E5B3AC',h:0.975,s:0.26,v:1.15},
  bamboo:{ru:'Бамбук',hex:'#D4BE54',h:0.138,s:0.60,v:1.10},
  crimson:{ru:'Багровое',hex:'#7B3956',h:0.920,s:0.54,v:0.72},
  warped:{ru:'Искажённое',hex:'#2B6863',h:0.485,s:0.58,v:0.68}
};
const DYE_RU={white:'Белый',light_gray:'Светло-серый',gray:'Серый',black:'Чёрный',brown:'Коричневый',red:'Красный',orange:'Оранжевый',yellow:'Жёлтый',lime:'Лаймовый',green:'Зелёный',cyan:'Бирюзовый',light_blue:'Голубой',blue:'Синий',purple:'Фиолетовый',magenta:'Пурпурный',pink:'Розовый'};
function recolorWoodUrl(src,woodKey){
  return new Promise(res=>{
    const w=WOOD_INFO[woodKey];if(!w||!src||woodKey==='oak'){res(src);return;}
    const img=new Image();
    img.onload=()=>{
      const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
      const id=ctx.getImageData(0,0,c.width,c.height),d=id.data;
      for(let i=0;i<d.length;i+=4){
        if(d[i+3]===0)continue;
        const[h,s,v]=rgbToHsb(d[i],d[i+1],d[i+2]);
        if(s>=0.14&&(h<=0.165||h>=0.94)&&v>=0.08&&v<=0.94){
          const nh=(w.h+(h-0.085)*0.25+1)%1;
          const ns=Math.max(0.10,Math.min(1,s*0.42+w.s*0.58));
          const nv=Math.max(0.06,Math.min(0.98,v*w.v));
          const[nr,ng,nb]=hsbToRgb(nh,ns,nv);d[i]=nr;d[i+1]=ng;d[i+2]=nb;
        }
      }
      ctx.putImageData(id,0,0);res(c.toDataURL());
    };
    img.src=src;
  });
}

const imgCache={}, activeViewers=new Map();
const FACES=[
  {idx:0,v:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],sh:1.0},
  {idx:1,v:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],sh:0.65},
  {idx:2,v:[[0,1,0],[1,1,0],[1,0,0],[0,0,0]],sh:0.85},
  {idx:3,v:[[1,1,1],[0,1,1],[0,0,1],[1,0,1]],sh:0.92},
  {idx:4,v:[[0,1,1],[0,1,0],[0,0,0],[0,0,1]],sh:0.78},
  {idx:5,v:[[1,1,0],[1,1,1],[1,0,1],[1,0,0]],sh:0.88}
];
async function getImgs(item,dyeKey,woodKey){
  const list=(item.texList&&item.texList.length)?item.texList:(item.tex?[item.tex]:[]);
  const out=[];
  for(let i=0;i<list.length;i++){
    const key=item.id+'_'+i+'_'+(woodKey||'oak')+'_'+(dyeKey||'base');
    if(imgCache[key]){out.push(imgCache[key]);continue;}
    let url=list[i];
    if(i===0){
      if(woodKey&&woodKey!=='oak')url=await recolorWoodUrl(url,woodKey);
      if(dyeKey&&dyeKey!=='white')url=((!woodKey||woodKey==='oak')&&item.customDyes&&item.customDyes[dyeKey])||await recolorDataUrl(url,dyeKey,item.dyeMode||'AUTO');
    }
    const im=new Image();await new Promise(r=>{im.onload=r;im.onerror=r;im.src=url;});
    imgCache[key]=im;out.push(im);
  }
  return out;
}
function rotZYX(p,piv,rx,ry,rz){
  let x=p[0]-piv[0],y=p[1]-piv[1],z=p[2]-piv[2];
  const d=Math.PI/180,ax=rx*d,ay=ry*d,az=rz*d;
  if(az){const c=Math.cos(az),s=Math.sin(az),nx=x*c-y*s;y=x*s+y*c;x=nx;}
  if(ay){const c=Math.cos(ay),s=Math.sin(ay),nx=x*c+z*s;z=-x*s+z*c;x=nx;}
  if(ax){const c=Math.cos(ax),s=Math.sin(ax),ny=y*c-z*s;z=y*s+z*c;y=ny;}
  return[x+piv[0],y+piv[1],z+piv[2]];
}
function buildBatches(cubes){
  let minX=99,minY=99,minZ=99,maxX=-99,maxY=-99,maxZ=-99;
  const byTex=new Map();
  (cubes||[]).forEach(c=>{
    const f=c.from,t=c.to,piv=c.piv||[8,8,8],rot=c.rot||[0,0,0],mask=c.mask||63;
    FACES.forEach(fc=>{
      if((mask&(1<<fc.idx))===0)return;
      const pts=fc.v.map(k=>rotZYX([k[0]?t[0]:f[0],k[1]?t[1]:f[1],k[2]?t[2]:f[2]],piv,rot[0],rot[1],rot[2]));
      pts.forEach(p=>{minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);minY=Math.min(minY,p[1]);maxY=Math.max(maxY,p[1]);minZ=Math.min(minZ,p[2]);maxZ=Math.max(maxZ,p[2]);});
      const uv=(c.uv&&c.uv.length>=24)?c.uv.slice(fc.idx*4,fc.idx*4+4):[0,0,16,16];
      const ur=(c.uvRot&&c.uvRot.length>fc.idx)?c.uvRot[fc.idx]:0;
      let tc=[[uv[0]/16,uv[1]/16],[uv[2]/16,uv[1]/16],[uv[2]/16,uv[3]/16],[uv[0]/16,uv[3]/16]];
      const steps=(((ur||0)%360)+360)%360/90;
      for(let s=0;s<steps;s++)tc=[tc[1],tc[2],tc[3],tc[0]];
      const tIdx=(c.ft&&c.ft.length>fc.idx&&c.ft[fc.idx]>=0)?c.ft[fc.idx]:0;
      if(!byTex.has(tIdx))byTex.set(tIdx,[]);
      const arr=byTex.get(tIdx);
      [0,1,2,0,2,3].forEach(i=>arr.push({p:pts[i],t:tc[i],sh:fc.sh}));
    });
  });
  const cx=minX<=maxX?(minX+maxX)/2:8,cy=minY<=maxY?(minY+maxY)/2:8,cz=minZ<=maxZ?(minZ+maxZ)/2:8;
  const span=minX<=maxX?Math.max(4,maxX-minX,maxY-minY,maxZ-minZ):16;
  const batches=[];
  byTex.forEach((raw,tIdx)=>{
    const buf=new Float32Array(raw.length*6);
    raw.forEach((v,i)=>{const o=i*6;buf[o]=v.p[0]-cx;buf[o+1]=v.p[1]-cy;buf[o+2]=v.p[2]-cz;buf[o+3]=v.t[0];buf[o+4]=v.t[1];buf[o+5]=v.sh;});
    batches.push({tIdx,buf,count:raw.length});
  });
  return{batches,span};
}
async function attach3D(wrap,item){
  activeViewers.forEach((v,k)=>{if(!k.isConnected){if(v.dispose)v.dispose();activeViewers.delete(k);}});
  wrap.querySelectorAll('canvas').forEach(c=>c.remove());
  const cvs=document.createElement('canvas');cvs.width=wrap.clientWidth||340;cvs.height=wrap.clientHeight||320;wrap.appendChild(cvs);
  const gl=cvs.getContext('webgl',{alpha:true,antialias:true});if(!gl)return;
  const vs='attribute vec3 aPos;attribute vec2 aUv;attribute float aSh;uniform vec2 uRot;uniform vec2 uScale;uniform float uSpan;varying vec2 vUv;varying float vSh;void main(){float cy=cos(uRot.x),sy=sin(uRot.x),cp=cos(uRot.y),sp=sin(uRot.y);vec3 r1=vec3(aPos.x*cy-aPos.z*sy,aPos.y,aPos.x*sy+aPos.z*cy);vec3 r2=vec3(r1.x,r1.y*cp-r1.z*sp,r1.y*sp+r1.z*cp);float d=uSpan*3.2;float w=max(0.1,1.0-r2.z/d);gl_Position=vec4(r2.x*uScale.x,r2.y*uScale.y,-r2.z/(uSpan*2.0),w);vUv=aUv;vSh=aSh;}';
  const fs='precision mediump float;uniform sampler2D uTex;uniform int uHas;uniform vec2 uAnim;varying vec2 vUv;varying float vSh;void main(){vec2 uv=vec2(vUv.x,(vUv.y+uAnim.x)/uAnim.y);vec4 c=uHas==1?texture2D(uTex,uv):vec4(0.6,0.7,0.8,1.0);if(c.a<0.1)discard;gl_FragColor=vec4(c.rgb*vSh,c.a);}';
  const sh=(tp,src)=>{const o=gl.createShader(tp);gl.shaderSource(o,src);gl.compileShader(o);return o;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  const geo=buildBatches(item.cubes);
  const gpuBatches=geo.batches.map(b=>{const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,b.buf,gl.STATIC_DRAW);return{tIdx:b.tIdx,vb,count:b.count};});
  const aPos=gl.getAttribLocation(pr,'aPos'),aUv=gl.getAttribLocation(pr,'aUv'),aSh=gl.getAttribLocation(pr,'aSh');
  gl.enableVertexAttribArray(aPos);gl.enableVertexAttribArray(aUv);gl.enableVertexAttribArray(aSh);
  const uRot=gl.getUniformLocation(pr,'uRot'),uScale=gl.getUniformLocation(pr,'uScale'),uSpan=gl.getUniformLocation(pr,'uSpan'),uHas=gl.getUniformLocation(pr,'uHas'),uAnim=gl.getUniformLocation(pr,'uAnim');
  let glTexs=[];
  const loadTexs=async(dk,wk)=>{
    glTexs.forEach(t=>gl.deleteTexture(t.tex));
    const imgs=await getImgs(item,dk,wk);
    glTexs=imgs.map(im=>{
      const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      let frames=1;
      if(im&&im.width){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(im.height>im.width&&im.height%im.width===0)frames=im.height/im.width;}
      return{tex:t,frames,has:!!(im&&im.width)};
    });
  };
  await loadTexs(wrap.dataset.dye||null,wrap.dataset.wood||null);
  let yaw=-0.65,pitch=0.42,zoom=1.0,drag=false,lx=0,ly=0,frameTick=0,animTimer=null;
  const dispose=()=>{if(animTimer)clearInterval(animTimer);glTexs.forEach(t=>gl.deleteTexture(t.tex));gpuBatches.forEach(b=>gl.deleteBuffer(b.vb));const ext=gl.getExtension('WEBGL_lose_context');if(ext)ext.loseContext();};
  const draw=()=>{
    if(!cvs.isConnected){dispose();return;}
    gl.viewport(0,0,cvs.width,cvs.height);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const asp=cvs.width/Math.max(1,cvs.height),s=(1.25*zoom)/geo.span;
    gl.uniform2f(uRot,yaw,pitch);gl.uniform2f(uScale,s/asp,s);gl.uniform1f(uSpan,geo.span);
    gpuBatches.forEach(b=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);
      gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aUv,2,gl.FLOAT,false,24,12);gl.vertexAttribPointer(aSh,1,gl.FLOAT,false,24,20);
      const tx=glTexs[b.tIdx]||glTexs[0];
      if(tx&&tx.has){gl.bindTexture(gl.TEXTURE_2D,tx.tex);gl.uniform1i(uHas,1);gl.uniform2f(uAnim,frameTick%tx.frames,tx.frames);}
      else{gl.uniform1i(uHas,0);gl.uniform2f(uAnim,0,1);}
      gl.drawArrays(gl.TRIANGLES,0,b.count);
    });
  };
  if(glTexs.some(t=>t.frames>1))animTimer=setInterval(()=>{frameTick++;draw();},140);
  const down=(x,y)=>{drag=true;lx=x;ly=y;},move=(x,y)=>{if(!drag)return;yaw-=(x-lx)*0.015;pitch=Math.max(-1.4,Math.min(1.4,pitch+(y-ly)*0.015));lx=x;ly=y;draw();};
  cvs.onmousedown=e=>down(e.clientX,e.clientY);window.onmouseup=()=>drag=false;window.onmousemove=e=>move(e.clientX,e.clientY);
  cvs.ontouchstart=e=>{if(e.touches[0])down(e.touches[0].clientX,e.touches[0].clientY);};
  cvs.ontouchmove=e=>{if(e.touches[0]){e.preventDefault();move(e.touches[0].clientX,e.touches[0].clientY);}};
  cvs.ontouchend=()=>drag=false;
  cvs.onwheel=e=>{e.preventDefault();zoom=Math.max(0.4,Math.min(3.0,zoom-e.deltaY*0.001));draw();};
  activeViewers.set(wrap,{dispose,setStyle:async(dk,wk)=>{wrap.dataset.dye=dk||'';wrap.dataset.wood=wk||'';await loadTexs(dk,wk);draw();}});
  draw();
}

let DATA={modName:'',repo:'Y99U/mod-catalog',k:'',items:[]};
let STATE=JSON.parse(localStorage.getItem('mod_cat_v1')||'{}');
let HISTORY=JSON.parse(localStorage.getItem('mod_cat_hist')||'[]');
let curDye='',curWood='';
function saveState(){
  localStorage.setItem('mod_cat_v1',JSON.stringify(STATE));
  localStorage.setItem('mod_cat_hist',JSON.stringify(HISTORY));
}
function updateProgress(){
  const done=DATA.items.filter(i=>STATE[i.id]&&STATE[i.id].st).length, tot=DATA.items.length;
  const pct=tot?Math.round(done*100/tot):0;
  document.getElementById('stats').textContent=`Прогресс: ${done} из ${tot} (${pct}%)`;
  document.getElementById('progBar').style.width=pct+'%';
}
function vote(id,st){
  if(window.triggerCatPurr)window.triggerCatPurr(st==='keep');
  STATE[id]={st,dye:curDye,wood:curWood};HISTORY=HISTORY.filter(x=>x!==id);HISTORY.push(id);saveState();renderCard();
}
function goBack(){
  let last=HISTORY.pop();
  if(!last){const voted=DATA.items.filter(i=>STATE[i.id]&&STATE[i.id].st);if(voted.length)last=voted[voted.length-1].id;}
  if(!last)return;
  delete STATE[last];saveState();renderCard();
}
function resetAll(){if(!confirm('Сбросить все ответы и начать заново?'))return;STATE={};HISTORY=[];saveState();renderCard();}
function buildReport(){
  const drop=[],keep=[];
  DATA.items.forEach(i=>{
    const s=STATE[i.id];if(!s||!s.st)return;
    const tags=[];
    if(s.wood&&WOOD_INFO[s.wood])tags.push('дерево: '+WOOD_INFO[s.wood].ru);
    if(s.dye&&DYE_RU[s.dye])tags.push('цвет: '+DYE_RU[s.dye]);
    const line='- '+i.name+' ('+i.id+')'+(tags.length?' ['+tags.join(', ')+']':'');
    if(s.st==='drop')drop.push(line);else if(s.st==='keep')keep.push(line);
  });
  return '# Выбор моделей ('+new Date().toLocaleString('ru-RU')+')\n\n### ❌ Убрать ('+drop.length+'):\n'+(drop.join('\n')||'нет')+'\n\n### ✅ Оставить ('+keep.length+'):\n'+(keep.join('\n')||'нет');
}
function utf8ToB64(str){return btoa(unescape(encodeURIComponent(str)));}
function decodeKey(s){
  if(!s)return '';
  try{const bin=atob(s.split('').reverse().join(''));let out='';for(let i=0;i<bin.length;i++)out+=String.fromCharCode(bin.charCodeAt(i)^0x5A);return out;}catch(e){return '';}
}
async function autoSubmitReport(){
  const rep=buildReport();
  try{await navigator.clipboard.writeText(rep);}catch(e){}
  const stEl=document.getElementById('sendStatus'),tok=decodeKey(DATA.k),slug=(DATA.repo||'Y99U/mod-catalog').replace(/^\/+|\/+$/g,'');
  if(slug&&tok){
    if(stEl)stEl.textContent='⏳ Сохраняю ответ в GitHub...';
    try{
      const fname='responses/otvet_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.md';
      const r=await fetch('https://api.github.com/repos/'+slug+'/contents/'+fname,{
        method:'PUT',headers:{'Authorization':'token '+tok,'Accept':'application/vnd.github+json','Content-Type':'application/json'},
        body:JSON.stringify({message:'Новый ответ из каталога',content:utf8ToB64(rep)})
      });
      if(r.ok){if(stEl)stEl.textContent='✅ Ответ сохранён в GitHub ('+fname+')!';return;}
    }catch(e){}
  }
  if(stEl)stEl.textContent='✅ Отчёт готов и скопирован в буфер!';
}
function finishNow(){
  const deck=document.getElementById('deck'), rep=buildReport();
  deck.innerHTML='<div class="done-box"><h2>🏁 Просмотр завершён!</h2><div id="sendStatus" style="color:#4ade80;font-weight:700">⏳ Сохраняю ответ...</div>'
    +'<div class="rep-preview">'+rep.replace(/</g,'&lt;')+'</div>'
    +'<button class="btn-ok" onclick="autoSubmitReport()">📤 Отправить ещё раз</button>'
    +'<button class="btn-back" onclick="renderCard()">↩ Вернуться к карточкам</button>'
    +'<button class="btn-back" onclick="resetAll()">🔄 Сбросить всё</button></div>';
  autoSubmitReport();
}
function renderCard(){
  const deck=document.getElementById('deck');updateProgress();
  const next=DATA.items.find(it=>!STATE[it.id]||!STATE[it.id].st);
  if(!next){finishNow();return;}
  curDye='';curWood='';
  const badges=[];
  if(next.seat>=0)badges.push('🪑 Сидушка');
  if(next.slots>0)badges.push('📦 Шкаф ('+next.slots+' сл.)');
  if(next.light>0)badges.push('💡 Свет '+next.light);
  if(next.woodable||next.dyeable)badges.push('✦ Shift+ПКМ стиль');
  deck.innerHTML='<div class="card"><div class="canvas-wrap"><div class="badges">'+badges.map(b=>'<span class="badge">'+b+'</span>').join('')+'</div><div class="zoom-hint">Крутите пальцем / колёсиком</div></div>'
    +'<div class="body"><div class="title">'+next.name+'</div>'
    +'<div id="woodLbl" class="sub" style="display:none"></div><div class="dyes" id="woodsBox" style="display:none"></div>'
    +'<div id="dyeLbl" class="sub" style="display:none"></div><div class="dyes" id="dyesBox" style="display:none"></div>'
    +'<div class="swipe-btns"><button class="btn-no" id="btnNo">✖ Убрать</button><button class="btn-ok" id="btnOk">✔ Оставить</button></div></div></div>';
  const wrap=deck.querySelector('.canvas-wrap');attach3D(wrap,next);
  const sync=()=>{const v=activeViewers.get(wrap);if(v)v.setStyle(curDye,curWood);};
  if(next.woodable){
    const wb=document.getElementById('woodsBox'),wl=document.getElementById('woodLbl');wb.style.display='flex';wl.style.display='block';wl.textContent='🪵 Порода: Дуб';
    Object.entries(WOOD_INFO).forEach(([k,info])=>{
      const dot=document.createElement('div');dot.className='dye'+(k==='oak'?' act':'');dot.style.background=info.hex;dot.title=info.ru;
      dot.onclick=()=>{wb.querySelectorAll('.dye').forEach(x=>x.classList.remove('act'));dot.classList.add('act');curWood=k;wl.textContent='🪵 Порода: '+info.ru;sync();};
      wb.appendChild(dot);
    });
  }
  if(next.dyeable){
    const db=document.getElementById('dyesBox'),dl=document.getElementById('dyeLbl');db.style.display='flex';dl.style.display='block';dl.textContent='🎨 Обивка: Белый';
    Object.entries(DYE_COLS).forEach(([k,hex])=>{
      const dot=document.createElement('div');dot.className='dye'+(k==='white'?' act':'');dot.style.background=hex;dot.title=DYE_RU[k]||k;
      dot.onclick=()=>{db.querySelectorAll('.dye').forEach(x=>x.classList.remove('act'));dot.classList.add('act');curDye=k;dl.textContent='🎨 Обивка: '+(DYE_RU[k]||k);sync();};
      db.appendChild(dot);
    });
  }
  document.getElementById('btnNo').onclick=()=>vote(next.id,'drop');
  document.getElementById('btnOk').onclick=()=>vote(next.id,'keep');
}
async function boot(){
  try{
    const idx=await(await fetch('data/index.json?v='+Date.now())).json();
    DATA.modName=idx.modName;DATA.repo=idx.repo||'Y99U/mod-catalog';DATA.k=idx.k||'';
    document.getElementById('modTitle').textContent=idx.modName;
    for(const url of idx.chunks){const part=await(await fetch(url+'?v='+Date.now())).json();DATA.items.push(...part);if(DATA.items.length===part.length)renderCard();}
    renderCard();
  }catch(err){document.getElementById('modTitle').textContent='Ошибка: '+err;}
}
boot();

(function(){
  const cvs=document.createElement('canvas');
  cvs.style.cssText='position:fixed;left:0;bottom:0;width:100%;height:110px;pointer-events:auto;z-index:50;cursor:pointer';
  document.body.appendChild(cvs);
  const ctx=cvs.getContext('2d');
  const resize=()=>{cvs.width=window.innerWidth;cvs.height=110;};
  window.addEventListener('resize',resize);resize();

  const SPR_WALK1=[
    "........OO...OO.",
    "........OPIO.OPI",
    "........OBBOOBBO",
    ".......OBBBBBBBB",
    "..OO...OBEBBBBEB",
    ".OBBO..OBBBPBBBB",
    ".OBBO.OOBBBBBBBB",
    "..OBBOOBBBBBBBBO",
    "...OBBBBBBBBBBO.",
    "...OBBBWWWWBBBO.",
    "...OBBBBBBBBBBO.",
    "....OBBO...OBBO.",
    "....OWWO...OWWO.",
    "....OOOO...OOOO."
  ];
  const SPR_WALK2=[
    "........OO...OO.",
    "........OPIO.OPI",
    "........OBBOOBBO",
    ".......OBBBBBBBB",
    ".OO....OBEBBBBEB",
    "OBBO...OBBBPBBBB",
    "OBBO..OOBBBBBBBB",
    ".OBBO.OBBBBBBBBO",
    "..OBBOOBBBBBBBBO",
    "...OBBBWWWWBBBO.",
    "...OBBBBBBBBBBO.",
    "...OBBO.....OBBO",
    "...OWWO.....OWWO",
    "...OOOO.....OOOO"
  ];
  const SPR_JUMP=[
    "........OO...OO.",
    "........OPIO.OPI",
    "........OBBOOBBO",
    ".......OBBBBBBBB",
    ".......OBEBBBBEB",
    "......OOBBBPBBBB",
    ".OO..OBBBBBBBBBO",
    "OBBOOBBBBBBBBBO.",
    ".OBBBBBBBBBBBOWO",
    "..OBBBWWWWBBBOOO",
    "...OBBBBBBBBBO..",
    "...OBBO..OBBO...",
    "...OWWO..OWWO...",
    "...OOOO..OOOO..."
  ];

  const cats=[
    {x:90,y:0,vy:0,dir:1,pal:{B:'#f97316',W:'#fed7aa',E:'#16a34a'},purr:0,timer:65,reach:false,fr:0},
    {x:240,y:0,vy:0,dir:-1,pal:{B:'#334155',W:'#f8fafc',E:'#38bdf8'},purr:0,timer:110,reach:false,fr:5}
  ];
  const hearts=[];
  function spawnHeart(x,y,txt){hearts.push({x,y,vy:-0.85-Math.random()*0.4,a:1,txt:txt||'♥'});}

  window.triggerCatPurr=(preferOk)=>{
    cats.forEach((c,i)=>{
      c.purr=115;
      const btn=document.getElementById(preferOk?'btnOk':'btnNo');
      if(btn){const r=btn.getBoundingClientRect();c.x=r.left+r.width*(0.28+i*0.44);c.vy=-7.6;c.reach=true;}
      spawnHeart(c.x,74,'♥');spawnHeart(c.x+10,64,'мур~');
    });
  };
  cvs.addEventListener('click',e=>{
    const mx=e.clientX;
    cats.forEach(c=>{if(Math.abs(mx-c.x)<48){c.purr=120;c.vy=-6.8;spawnHeart(c.x,72,'♥');spawnHeart(c.x-8,62,'мур-р~');}});
  });

  function drawCat(c,t){
    const sc=3,spr=c.y>3?SPR_JUMP:(Math.floor((t+c.fr)/8)%2===0?SPR_WALK1:SPR_WALK2);
    ctx.save();
    ctx.translate(Math.round(c.x),Math.round(104-c.y-spr.length*sc));
    ctx.scale(c.dir,1);
    for(let r=0;r<spr.length;r++){
      const row=spr[r];
      for(let col=0;col<row.length;col++){
        let ch=row[col];if(ch==='.')continue;
        if(ch==='E'&&c.purr>0)ch='O';
        ctx.fillStyle=ch==='O'?'#0f172a':ch==='B'?c.pal.B:ch==='W'?c.pal.W:ch==='P'?'#fb7185':ch==='I'?'#fda4af':c.pal.E;
        ctx.fillRect((col-8)*sc,r*sc,sc,sc);
      }
    }
    if(c.purr>0){ctx.fillStyle='#fb7185';ctx.fillRect(0,6*sc,sc,sc);ctx.fillRect(6*sc,6*sc,sc,sc);}
    ctx.restore();
  }

  let tick=0;
  function loop(){
    requestAnimationFrame(loop);tick++;
    ctx.clearRect(0,0,cvs.width,cvs.height);
    const btnOk=document.getElementById('btnOk'),btnNo=document.getElementById('btnNo');
    cats.forEach((c,idx)=>{
      if(c.purr>0){c.purr--;if(tick%18===0)spawnHeart(c.x+(Math.random()*22-11),70-c.y,tick%36===0?'мур~':'♥');}
      if(--c.timer<=0){
        c.timer=75+Math.floor(Math.random()*85);
        const targetBtn=(idx===0?btnOk:btnNo)||btnOk;
        if(targetBtn&&Math.random()<0.65){
          const r=targetBtn.getBoundingClientRect();
          const tx=r.left+r.width*(0.22+Math.random()*0.56);
          c.dir=tx>=c.x?1:-1;c.x+=(tx-c.x)*0.45;c.vy=-7.0;c.reach=true;
        }else{c.dir=Math.random()<0.5?-1:1;c.reach=false;}
      }
      if(c.y===0&&c.purr<=0){c.x+=c.dir*1.1;if(c.x<28){c.x=28;c.dir=1;}if(c.x>cvs.width-28){c.x=cvs.width-28;c.dir=-1;}}
      c.y+=c.vy;if(c.y>0)c.vy-=0.45;else{c.y=0;c.vy=0;c.reach=false;}
      drawCat(c,tick);
    });
    for(let i=hearts.length-1;i>=0;i--){
      const h=hearts[i];h.y+=h.vy;h.a-=0.017;
      if(h.a<=0){hearts.splice(i,1);continue;}
      ctx.globalAlpha=Math.max(0,h.a);ctx.fillStyle=h.txt==='♥'?'#fb7185':'#fde047';
      ctx.font='bold 13px monospace';ctx.fillText(h.txt,h.x,h.y);ctx.globalAlpha=1;
    }
  }
  loop();
})();
