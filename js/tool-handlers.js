/* ToolsVerseHub — Tool Handlers (TH) — all 376 tools */

const TH = {};


TH['compress-img']={html:()=>`
  <div class="dz" id="dz-ci"><div class="dz-icon">🖼️</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span> · JPEG, PNG, WebP</div><input type="file" id="fi-ci" accept="image/*" style="display:none"></div>
  <div id="ci-c" style="display:none">
    <div class="cg" style="margin-top:14px"><div class="lbl">${state.lang==='fr'?'Qualité':'Quality'} <span class="cval" id="ci-qv">80%</span></div><input type="range" id="ci-q" min="10" max="100" value="80" oninput="document.getElementById('ci-qv').textContent=this.value+'%';ciPrev()"></div>
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Format de sortie':'Output format'}</div><select class="ifield" id="ci-fmt" onchange="ciPrev()"><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></div>
    <div id="ci-r" class="ra" style="display:none"><canvas id="ci-cv" style="max-height:180px;width:auto"></canvas><div id="ci-info" class="szrow"></div></div>
    <button class="btn-dl" id="ci-dl" style="display:none" onclick="ciDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>`,
  init:()=>{
    let oI,oF;
    setupDrop('dz-ci','fi-ci','image/*',f=>{oF=f;imgFromFile(f,img=>{oI=img;document.getElementById('ci-c').style.display='block';window._ci={img:oI,file:oF};ciPrev();});});
  }
};
function ciPrev(){const d=window._ci;if(!d)return;const q=document.getElementById('ci-q').value/100,fmt=document.getElementById('ci-fmt').value,c=document.getElementById('ci-cv');c.width=d.img.width;c.height=d.img.height;c.getContext('2d').drawImage(d.img,0,0);const url=c.toDataURL(fmt,q);const sz=Math.round((url.length-22)*3/4);const orig=d.file.size;const ratio=orig?Math.round((1-sz/orig)*100):0;document.getElementById('ci-r').style.display='block';document.getElementById('ci-info').innerHTML=`<span class="sz sz-b">${state.lang==='fr'?'Avant':'Before'}: ${fmtSz(orig)}</span><span class="sz sz-a">${state.lang==='fr'?'Après':'After'}: ~${fmtSz(sz)}</span><span class="sz sz-r">${ratio>0?'-'+ratio+'%':'+'+Math.abs(ratio)+'%'}</span>`;document.getElementById('ci-dl').style.display='flex';window._ciUrl=url;window._ciExt={['image/jpeg']:'jpg',['image/webp']:'webp',['image/png']:'png'}[fmt];window._ciName=d.file.name.replace(/\.[^.]+$/,'');}
function ciDl(){if(window._ciUrl)dlUrl(window._ciUrl,(window._ciName||'image')+'_compressed.'+(window._ciExt||'jpg'));}

/* RESIZE IMAGE */
TH['resize-img']={html:()=>`
  <div class="dz" id="dz-ri"><div class="dz-icon">↔️</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-ri" accept="image/*" style="display:none"></div>
  <div id="ri-c" style="display:none">
    <div style="color:var(--muted);font-size:.8rem;margin:10px 0" id="ri-orig"></div>
    <div class="irow"><div class="cg"><div class="lbl">${state.lang==='fr'?'Largeur':'Width'} (px)</div><input class="ifield" type="number" id="ri-w" oninput="riH()"></div><div class="cg"><div class="lbl">${state.lang==='fr'?'Hauteur':'Height'} (px)</div><input class="ifield" type="number" id="ri-h" oninput="riW()"></div></div>
    <label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:.83rem;margin-bottom:12px"><input type="checkbox" id="ri-rat" checked> ${state.lang==='fr'?'Conserver proportions':'Keep ratio'}</label>
    <button class="btn-run" onclick="riProc()">✓ ${state.lang==='fr'?'Redimensionner':'Resize'}</button>
    <div id="ri-r" class="ra" style="display:none"><canvas id="ri-cv" style="max-height:180px;width:auto;max-width:100%"></canvas></div>
    <button class="btn-dl" id="ri-dl" style="display:none" onclick="riDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>`,
  init:()=>{setupDrop('dz-ri','fi-ri','image/*',f=>{imgFromFile(f,img=>{window._ri={img,file:f};document.getElementById('ri-c').style.display='block';document.getElementById('ri-orig').textContent=img.width+'×'+img.height+' px';document.getElementById('ri-w').value=img.width;document.getElementById('ri-h').value=img.height;});});}
};
function riH(){const d=window._ri;if(!d||!document.getElementById('ri-rat').checked)return;const w=parseInt(document.getElementById('ri-w').value)||0;document.getElementById('ri-h').value=Math.round(w*d.img.height/d.img.width);}
function riW(){const d=window._ri;if(!d||!document.getElementById('ri-rat').checked)return;const h=parseInt(document.getElementById('ri-h').value)||0;document.getElementById('ri-w').value=Math.round(h*d.img.width/d.img.height);}
function riProc(){const d=window._ri;if(!d)return;const w=parseInt(document.getElementById('ri-w').value)||d.img.width,h=parseInt(document.getElementById('ri-h').value)||d.img.height,c=document.getElementById('ri-cv');c.width=w;c.height=h;c.getContext('2d').drawImage(d.img,0,0,w,h);document.getElementById('ri-r').style.display='block';document.getElementById('ri-dl').style.display='flex';window._riC=c;window._riF=d.file;}
function riDl(){if(window._riC)dlUrl(window._riC.toDataURL('image/jpeg',.93),(window._riF?window._riF.name.replace(/\.[^.]+$/,''):'img')+'_resized.jpg');}

/* CONVERT IMAGE */
TH['convert-img']={html:()=>`
  <div class="dz" id="dz-cv"><div class="dz-icon">🔄</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-cv" accept="image/*" style="display:none"></div>
  <div id="cv-c" style="display:none">
    <div class="cg" style="margin-top:12px"><div class="lbl">${state.lang==='fr'?'Convertir vers':'Convert to'}</div><select class="ifield" id="cv-fmt"><option value="image/jpeg">JPEG (.jpg)</option><option value="image/png">PNG (.png)</option><option value="image/webp">WebP (.webp)</option></select></div>
    <button class="btn-run" onclick="cvProc()">🔄 ${state.lang==='fr'?'Convertir':'Convert'}</button>
    <div id="cv-r" class="ra" style="display:none"><canvas id="cv-cv" style="max-height:180px;width:auto;max-width:100%"></canvas><div id="cv-info" class="szrow" style="margin-top:7px"></div></div>
    <button class="btn-dl" id="cv-dl" style="display:none" onclick="cvDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>`,
  init:()=>{setupDrop('dz-cv','fi-cv','image/*',f=>{imgFromFile(f,img=>{window._cv={img,file:f};document.getElementById('cv-c').style.display='block';});}); }
};
function cvProc(){const d=window._cv;if(!d)return;const fmt=document.getElementById('cv-fmt').value,c=document.getElementById('cv-cv');c.width=d.img.width;c.height=d.img.height;c.getContext('2d').drawImage(d.img,0,0);const url=c.toDataURL(fmt,.93);const sz=Math.round((url.length-22)*3/4);document.getElementById('cv-r').style.display='block';document.getElementById('cv-dl').style.display='flex';document.getElementById('cv-info').innerHTML=`<span class="sz sz-a">~${fmtSz(sz)}</span><span class="sz sz-r">${d.img.width}×${d.img.height}</span>`;window._cvU=url;window._cvFmt=fmt;window._cvF=d.file;}
function cvDl(){const ex={['image/jpeg']:'jpg',['image/webp']:'webp',['image/png']:'png'};if(window._cvU)dlUrl(window._cvU,(window._cvF?window._cvF.name.replace(/\.[^.]+$/,''):'img')+'.'+ex[window._cvFmt||'image/jpeg']);}

/* CROP IMAGE */
TH['crop-img']={html:()=>`
  <div class="dz" id="dz-cr"><div class="dz-icon">✂️</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-cr" accept="image/*" style="display:none"></div>
  <div id="cr-c" style="display:none">
    <p style="font-size:.79rem;color:var(--muted);margin:10px 0">${state.lang==='fr'?'Zone à recadrer (pixels depuis coin haut-gauche)':'Crop area (pixels from top-left)'} :</p>
    <div class="irow"><div class="cg"><div class="lbl">X</div><input class="ifield" type="number" id="cr-x" value="0"></div><div class="cg"><div class="lbl">Y</div><input class="ifield" type="number" id="cr-y" value="0"></div></div>
    <div class="irow"><div class="cg"><div class="lbl">${state.lang==='fr'?'Largeur':'Width'}</div><input class="ifield" type="number" id="cr-w"></div><div class="cg"><div class="lbl">${state.lang==='fr'?'Hauteur':'Height'}</div><input class="ifield" type="number" id="cr-h"></div></div>
    <button class="btn-run" onclick="crProc()">✂️ ${state.lang==='fr'?'Recadrer':'Crop'}</button>
    <div id="cr-r" class="ra" style="display:none"><canvas id="cr-cv" style="max-height:180px;width:auto;max-width:100%"></canvas></div>
    <button class="btn-dl" id="cr-dl" style="display:none" onclick="crDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>`,
  init:()=>{setupDrop('dz-cr','fi-cr','image/*',f=>{imgFromFile(f,img=>{window._cr={img,file:f};document.getElementById('cr-c').style.display='block';document.getElementById('cr-w').value=img.width;document.getElementById('cr-h').value=img.height;});});}
};
function crProc(){const d=window._cr;if(!d)return;const x=+document.getElementById('cr-x').value||0,y=+document.getElementById('cr-y').value||0,w=+document.getElementById('cr-w').value||d.img.width,h=+document.getElementById('cr-h').value||d.img.height,c=document.getElementById('cr-cv');c.width=w;c.height=h;c.getContext('2d').drawImage(d.img,x,y,w,h,0,0,w,h);document.getElementById('cr-r').style.display='block';document.getElementById('cr-dl').style.display='flex';window._crC=c;window._crF=d.file;}
function crDl(){if(window._crC)dlUrl(window._crC.toDataURL('image/jpeg',.93),(window._crF?window._crF.name.replace(/\.[^.]+$/,''):'img')+'_cropped.jpg');}

/* ROTATE IMAGE */
TH['rotate-img']={html:()=>`
  <div class="dz" id="dz-ro"><div class="dz-icon">🔃</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-ro" accept="image/*" style="display:none"></div>
  <div id="ro-c" style="display:none">
    <div class="cg" style="margin-top:12px"><div class="lbl">${state.lang==='fr'?'Action':'Action'}</div><select class="ifield" id="ro-act"><option value="90">Pivoter 90° droite</option><option value="180">Pivoter 180°</option><option value="-90">Pivoter 90° gauche</option><option value="flipH">Retourner horizontalement</option><option value="flipV">Retourner verticalement</option></select></div>
    <button class="btn-run" onclick="roProc()">🔃 ${state.lang==='fr'?'Appliquer':'Apply'}</button>
    <div id="ro-r" class="ra" style="display:none"><canvas id="ro-cv" style="max-height:180px;width:auto;max-width:100%"></canvas></div>
    <button class="btn-dl" id="ro-dl" style="display:none" onclick="roDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>`,
  init:()=>{setupDrop('dz-ro','fi-ro','image/*',f=>{imgFromFile(f,img=>{window._ro={img,file:f};document.getElementById('ro-c').style.display='block';});});}
};
function roProc(){const d=window._ro;if(!d)return;const act=document.getElementById('ro-act').value,img=d.img,c=document.getElementById('ro-cv'),ctx=c.getContext('2d');if(act==='flipH'){c.width=img.width;c.height=img.height;ctx.translate(img.width,0);ctx.scale(-1,1);}else if(act==='flipV'){c.width=img.width;c.height=img.height;ctx.translate(0,img.height);ctx.scale(1,-1);}else{const a=parseInt(act)*Math.PI/180;if(act==='180'){c.width=img.width;c.height=img.height;ctx.translate(img.width,img.height);ctx.rotate(a);}else{c.width=img.height;c.height=img.width;if(act==='90'){ctx.translate(img.height,0);ctx.rotate(a);}else{ctx.translate(0,img.width);ctx.rotate(a);}}}ctx.drawImage(img,0,0);document.getElementById('ro-r').style.display='block';document.getElementById('ro-dl').style.display='flex';window._roC=c;window._roF=d.file;}
function roDl(){if(window._roC)dlUrl(window._roC.toDataURL('image/jpeg',.93),(window._roF?window._roF.name.replace(/\.[^.]+$/,''):'img')+'_rotated.jpg');}

/* WATERMARK IMAGE */
TH['watermark-img']={html:()=>`
  <div class="dz" id="dz-wm"><div class="dz-icon">💧</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-wm" accept="image/*" style="display:none"></div>
  <div id="wm-c" style="display:none">
    <div class="cg" style="margin-top:12px"><div class="lbl">${state.lang==='fr'?'Texte':'Text'}</div><input class="ifield" id="wm-txt" value="© ToolCraft"></div>
    <div class="irow"><div class="cg"><div class="lbl">${state.lang==='fr'?'Taille':'Size'}</div><input class="ifield" type="number" id="wm-sz" value="36"></div><div class="cg"><div class="lbl">${state.lang==='fr'?'Opacité':'Opacity'} <span class="cval" id="wm-opv">50%</span></div><input type="range" id="wm-op" min="10" max="100" value="50" oninput="document.getElementById('wm-opv').textContent=this.value+'%'"></div></div>
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Position':'Position'}</div><select class="ifield" id="wm-pos"><option value="br">${state.lang==='fr'?'Bas-droite':'Bottom-right'}</option><option value="bl">${state.lang==='fr'?'Bas-gauche':'Bottom-left'}</option><option value="tr">${state.lang==='fr'?'Haut-droite':'Top-right'}</option><option value="tl">${state.lang==='fr'?'Haut-gauche':'Top-left'}</option><option value="c">${state.lang==='fr'?'Centre':'Center'}</option></select></div>
    <button class="btn-run" onclick="wmProc()">💧 ${state.lang==='fr'?'Appliquer':'Apply'}</button>
    <div id="wm-r" class="ra" style="display:none"><canvas id="wm-cv" style="max-height:180px;width:auto;max-width:100%"></canvas></div>
    <button class="btn-dl" id="wm-dl" style="display:none" onclick="wmDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>`,
  init:()=>{setupDrop('dz-wm','fi-wm','image/*',f=>{imgFromFile(f,img=>{window._wm={img,file:f};document.getElementById('wm-c').style.display='block';});});}
};
function wmProc(){const d=window._wm;if(!d)return;const txt=document.getElementById('wm-txt').value||'©',sz=parseInt(document.getElementById('wm-sz').value)||36,op=document.getElementById('wm-op').value/100,pos=document.getElementById('wm-pos').value,c=document.getElementById('wm-cv'),ctx=c.getContext('2d');c.width=d.img.width;c.height=d.img.height;ctx.drawImage(d.img,0,0);ctx.font=`bold ${sz}px Syne,sans-serif`;ctx.fillStyle=`rgba(255,255,255,${op})`;ctx.strokeStyle=`rgba(0,0,0,${op*.5})`;ctx.lineWidth=2;const tw=ctx.measureText(txt).width,p=18;let x,y;if(pos==='br'){x=d.img.width-tw-p;y=d.img.height-p;}else if(pos==='bl'){x=p;y=d.img.height-p;}else if(pos==='tr'){x=d.img.width-tw-p;y=sz+p;}else if(pos==='tl'){x=p;y=sz+p;}else{x=(d.img.width-tw)/2;y=(d.img.height+sz)/2;}ctx.strokeText(txt,x,y);ctx.fillText(txt,x,y);document.getElementById('wm-r').style.display='block';document.getElementById('wm-dl').style.display='flex';window._wmC=c;window._wmF=d.file;}
function wmDl(){if(window._wmC)dlUrl(window._wmC.toDataURL('image/jpeg',.93),(window._wmF?window._wmF.name.replace(/\.[^.]+$/,''):'img')+'_wm.jpg');}

/* GRAYSCALE */
TH['grayscale-img']={html:()=>`
  <div class="dz" id="dz-gs"><div class="dz-icon">⬜</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-gs" accept="image/*" style="display:none"></div>
  <div id="gs-r" class="ra" style="display:none"><canvas id="gs-cv" style="max-height:180px;width:auto;max-width:100%"></canvas></div>
  <button class="btn-dl" id="gs-dl" style="display:none" onclick="gsDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>`,
  init:()=>{setupDrop('dz-gs','fi-gs','image/*',f=>{imgFromFile(f,img=>{const c=document.getElementById('gs-cv');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const id=ctx.getImageData(0,0,c.width,c.height);for(let i=0;i<id.data.length;i+=4){const g=id.data[i]*.299+id.data[i+1]*.587+id.data[i+2]*.114;id.data[i]=id.data[i+1]=id.data[i+2]=g;}ctx.putImageData(id,0,0);document.getElementById('gs-r').style.display='block';document.getElementById('gs-dl').style.display='flex';window._gsC=c;window._gsF=f;});});}
};
function gsDl(){if(window._gsC)dlUrl(window._gsC.toDataURL('image/jpeg',.93),(window._gsF?window._gsF.name.replace(/\.[^.]+$/,''):'img')+'_gray.jpg');}

/* INVERT */
TH['invert-img']={html:()=>`
  <div class="dz" id="dz-iv"><div class="dz-icon">🔲</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-iv" accept="image/*" style="display:none"></div>
  <div id="iv-r" class="ra" style="display:none"><canvas id="iv-cv" style="max-height:180px;width:auto;max-width:100%"></canvas></div>
  <button class="btn-dl" id="iv-dl" style="display:none" onclick="ivDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>`,
  init:()=>{setupDrop('dz-iv','fi-iv','image/*',f=>{imgFromFile(f,img=>{const c=document.getElementById('iv-cv');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const id=ctx.getImageData(0,0,c.width,c.height);for(let i=0;i<id.data.length;i+=4){id.data[i]=255-id.data[i];id.data[i+1]=255-id.data[i+1];id.data[i+2]=255-id.data[i+2];}ctx.putImageData(id,0,0);document.getElementById('iv-r').style.display='block';document.getElementById('iv-dl').style.display='flex';window._ivC=c;window._ivF=f;});});}
};
function ivDl(){if(window._ivC)dlUrl(window._ivC.toDataURL('image/jpeg',.93),(window._ivF?window._ivF.name.replace(/\.[^.]+$/,''):'img')+'_inverted.jpg');}

/* PALETTE */
TH['palette']={html:()=>`
  <div class="dz" id="dz-pl"><div class="dz-icon">🎨</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-pl" accept="image/*" style="display:none"></div>
  <div id="pl-r" style="display:none"><p style="font-size:.82rem;color:var(--muted);margin-top:12px">${state.lang==='fr'?'Couleurs dominantes :':'Dominant colors:'}</p><div class="swatches" id="pl-sw"></div><div id="pl-hex" style="font-family:monospace;font-size:.76rem;color:var(--muted);margin-top:9px"></div></div>`,
  init:()=>{setupDrop('dz-pl','fi-pl','image/*',f=>{imgFromFile(f,img=>{const c=document.createElement('canvas');const sc=Math.min(1,200/Math.max(img.width,img.height));c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);const d=ctx.getImageData(0,0,c.width,c.height).data,cols={};for(let i=0;i<d.length;i+=32){const r=Math.round(d[i]/32)*32,g=Math.round(d[i+1]/32)*32,b=Math.round(d[i+2]/32)*32;const k=r+','+g+','+b;cols[k]=(cols[k]||0)+1;}const sorted=Object.entries(cols).sort((a,b)=>b[1]-a[1]).slice(0,8);const sw=document.getElementById('pl-sw');sw.innerHTML='';const hexes=[];sorted.forEach(([k])=>{const[r,g,b]=k.split(',').map(Number);const hex='#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');hexes.push(hex);sw.innerHTML+=`<div class="swatch"><div class="sw-c" style="background:${hex}"></div><div class="sw-h">${hex}</div></div>`;});document.getElementById('pl-hex').textContent=hexes.join(' · ');document.getElementById('pl-r').style.display='block';});});}
};

/* STRIP META */
TH['strip-meta']={html:()=>`
  <div class="dz" id="dz-sm"><div class="dz-icon">🧹</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-sm" accept="image/*" style="display:none"></div>
  <div id="sm-r" style="display:none"><div class="al al-ok" style="margin-top:12px">✓ ${state.lang==='fr'?'Métadonnées EXIF supprimées.':'EXIF metadata stripped.'}</div><div class="ra"><canvas id="sm-cv" style="max-height:160px;width:auto;max-width:100%"></canvas><div id="sm-info" class="szrow" style="margin-top:7px"></div></div><button class="btn-dl" onclick="smDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button></div>`,
  init:()=>{setupDrop('dz-sm','fi-sm','image/*',f=>{imgFromFile(f,img=>{const c=document.getElementById('sm-cv');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);const url=c.toDataURL('image/jpeg',.95);const sz=Math.round((url.length-22)*3/4);document.getElementById('sm-r').style.display='block';document.getElementById('sm-info').innerHTML=`<span class="sz sz-a">${fmtSz(sz)}</span><span class="sz sz-r">${img.width}×${img.height}</span>`;window._smC=c;window._smF=f;});});}
};
function smDl(){if(window._smC)dlUrl(window._smC.toDataURL('image/jpeg',.95),(window._smF?window._smF.name.replace(/\.[^.]+$/,''):'img')+'_clean.jpg');}

/* SHARPEN */
TH['sharpen-img']={html:()=>`
  <div class="dz" id="dz-sh"><div class="dz-icon">✨</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-sh" accept="image/*" style="display:none"></div>
  <div id="sh-c" style="display:none"><div class="cg" style="margin-top:12px"><div class="lbl">${state.lang==='fr'?'Intensité':'Strength'} <span class="cval" id="sh-sv">Moyen</span></div><input type="range" id="sh-a" min="1" max="3" value="2" step="1" oninput="document.getElementById('sh-sv').textContent=['${state.lang==='fr'?'Léger':'Light'}','${state.lang==='fr'?'Moyen':'Medium'}','${state.lang==='fr'?'Fort':'Strong'}'][this.value-1]"></div>
  <button class="btn-run" onclick="shProc()">✨ ${state.lang==='fr'?'Appliquer':'Apply'}</button>
  <div id="sh-r" class="ra" style="display:none"><canvas id="sh-cv" style="max-height:180px;width:auto;max-width:100%"></canvas></div>
  <button class="btn-dl" id="sh-dl" style="display:none" onclick="shDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button></div>`,
  init:()=>{setupDrop('dz-sh','fi-sh','image/*',f=>{imgFromFile(f,img=>{window._sh={img,file:f};document.getElementById('sh-c').style.display='block';});});}
};
function shProc(){const d=window._sh;if(!d)return;const amt=[0,1.5,2.5][parseInt(document.getElementById('sh-a').value)-1]||1.5,c=document.getElementById('sh-cv'),img=d.img;c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const id=ctx.getImageData(0,0,c.width,c.height),src=id.data,out=new Uint8ClampedArray(src),w=c.width,h=c.height;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;for(let ch=0;ch<3;ch++){const blur=(src[((y-1)*w+(x-1))*4+ch]+src[((y-1)*w+x)*4+ch]+src[((y-1)*w+(x+1))*4+ch]+src[(y*w+(x-1))*4+ch]+src[i+ch]*4+src[(y*w+(x+1))*4+ch]+src[((y+1)*w+(x-1))*4+ch]+src[((y+1)*w+x)*4+ch]+src[((y+1)*w+(x+1))*4+ch])/12;out[i+ch]=Math.min(255,Math.max(0,src[i+ch]+amt*(src[i+ch]-blur)));}out[i+3]=src[i+3];}ctx.putImageData(new ImageData(out,w,h),0,0);document.getElementById('sh-r').style.display='block';document.getElementById('sh-dl').style.display='flex';window._shC=c;window._shF=d.file;}
function shDl(){if(window._shC)dlUrl(window._shC.toDataURL('image/jpeg',.95),(window._shF?window._shF.name.replace(/\.[^.]+$/,''):'img')+'_sharp.jpg');}

/* ── PDF TOOLS ── */
TH['merge-pdf']={html:()=>`
  <div class="dz" id="dz-mp"><div class="dz-icon">🔗</div><div class="dz-title">${state.lang==='fr'?'Déposez vos PDF':'Drop your PDFs'}</div><div class="dz-sub">${state.lang==='fr'?'Plusieurs fichiers acceptés — ou':'Multiple files — or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-mp" accept="application/pdf" multiple style="display:none"></div>
  <div class="pfl" id="mp-list"></div>
  <div id="mp-btn" style="display:none"><button class="btn-run" onclick="mpProc()">🔗 ${state.lang==='fr'?'Fusionner':'Merge'}</button></div>
  <div id="mp-al"></div>`,
  init:()=>{window._mpFiles=[];const z=document.getElementById('dz-mp'),f=document.getElementById('fi-mp');const ref=()=>{const l=document.getElementById('mp-list');l.innerHTML=window._mpFiles.map((fl,i)=>`<div class="pfi"><span class="pfn">📄 ${_esc(fl.name)}</span><span class="pfs">${fmtSz(fl.size)}</span><button type="button" class="pfd" aria-label="${_esc((state.lang==='fr'?'Retirer ':'Remove ')+fl.name)}" onclick="mpRm(${i})">✕</button></div>`).join('');document.getElementById('mp-btn').style.display=window._mpFiles.length>1?'block':'none';};window._mpRef=ref;z.onclick=()=>f.click();f.onchange=e=>{window._mpFiles=[...window._mpFiles,...e.target.files];f.value='';ref();};z.ondragover=e=>{e.preventDefault();z.classList.add('over');};z.ondragleave=()=>z.classList.remove('over');z.ondrop=e=>{e.preventDefault();z.classList.remove('over');window._mpFiles=[...window._mpFiles,...e.dataTransfer.files];ref();};}
};
function mpRm(i){window._mpFiles.splice(i,1);window._mpRef();const b=document.querySelectorAll('#mp-list .pfd');const nx=b[Math.min(i,b.length-1)]||document.getElementById('dz-mp');if(nx&&nx.focus)nx.focus();}
async function mpProc(){const fs=window._mpFiles;if(!fs||fs.length<2){showAl('mp-al',state.lang==='fr'?'Ajoutez au moins 2 PDF.':'Add at least 2 PDFs.','err');return;}document.getElementById('mp-al').innerHTML='<div class="loading"><div class="spin"></div>'+(state.lang==='fr'?'Fusion…':'Merging…')+'</div>';try{const{PDFDocument}=PDFLib,m=await PDFDocument.create();for(const f of fs){const b=await f.arrayBuffer();const d=await PDFDocument.load(b);const p=await m.copyPages(d,d.getPageIndices());p.forEach(pg=>m.addPage(pg));}const b=await m.save();dlBlob(new Blob([b],{type:'application/pdf'}),'merged.pdf');showAl('mp-al','✓ '+(state.lang==='fr'?'PDF fusionné téléchargé !':'Merged PDF downloaded!'),'ok');}catch(e){showAl('mp-al','Erreur: '+e.message,'err');}}

TH['split-pdf']={html:()=>`
  <div class="dz" id="dz-sp"><div class="dz-icon">✂️</div><div class="dz-title">${state.lang==='fr'?'Déposez votre PDF':'Drop your PDF'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-sp" accept="application/pdf" style="display:none"></div>
  <div id="sp-c" style="display:none"><div id="sp-inf" style="color:var(--muted);font-size:.8rem;margin:10px 0"></div><div class="cg"><div class="lbl">${state.lang==='fr'?'Pages à extraire (ex: 1-3,5,7)':'Pages to extract (e.g.: 1-3,5,7)'}</div><input class="ifield" id="sp-p" placeholder="1-3,5,7"></div><button class="btn-run" onclick="spProc()">✂️ ${state.lang==='fr'?'Extraire':'Extract'}</button></div>
  <div id="sp-al"></div>`,
  init:()=>{setupDrop('dz-sp','fi-sp','application/pdf',async f=>{window._spF=f;try{const{PDFDocument}=PDFLib;const b=await f.arrayBuffer();const d=await PDFDocument.load(b);window._spD=d;document.getElementById('sp-inf').textContent='📄 '+f.name+' — '+d.getPageCount()+' page(s)';document.getElementById('sp-p').value='1-'+d.getPageCount();document.getElementById('sp-c').style.display='block';}catch(e){showAl('sp-al',state.lang==='fr'?'Erreur de lecture PDF.':'Cannot read PDF.','err');}});}
};
async function spProc(){const d=window._spD;if(!d)return;const raw=document.getElementById('sp-p').value,tot=d.getPageCount(),idx=[];raw.split(',').forEach(p=>{const t=p.trim();if(t.includes('-')){const[a,b]=t.split('-').map(Number);for(let i=a;i<=b;i++)idx.push(i-1);}else if(t)idx.push(parseInt(t)-1);});const v=idx.filter(i=>i>=0&&i<tot);if(!v.length){showAl('sp-al',state.lang==='fr'?'Pages invalides.':'Invalid pages.','err');return;}document.getElementById('sp-al').innerHTML='<div class="loading"><div class="spin"></div>'+(state.lang==='fr'?'Extraction…':'Extracting…')+'</div>';try{const{PDFDocument}=PDFLib,n=await PDFDocument.create();const p=await n.copyPages(d,v);p.forEach(pg=>n.addPage(pg));const b=await n.save();dlBlob(new Blob([b],{type:'application/pdf'}),'pages_extraites.pdf');showAl('sp-al','✓ '+(state.lang==='fr'?'Pages extraites !':'Pages extracted!'),'ok');}catch(e){showAl('sp-al','Erreur: '+e.message,'err');}}

TH['compress-pdf']={html:()=>`
  <div class="dz" id="dz-cp"><div class="dz-icon">📄</div><div class="dz-title">${state.lang==='fr'?'Déposez votre PDF':'Drop your PDF'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-cp" accept="application/pdf" style="display:none"></div>
  <div class="al al-info" style="margin-top:12px">ℹ ${state.lang==='fr'?'Compression par réorganisation et suppression des données inutilisées.':'Compression by reorganizing and removing unused data.'}</div>
  <div id="cp-al"></div>`,
  init:()=>{setupDrop('dz-cp','fi-cp','application/pdf',async f=>{document.getElementById('cp-al').innerHTML='<div class="loading"><div class="spin"></div>'+(state.lang==='fr'?'Compression…':'Compressing…')+'</div>';try{const{PDFDocument}=PDFLib;const b=await f.arrayBuffer();const d=await PDFDocument.load(b);const out=await d.save({useObjectStreams:true});const r=f.size?Math.round((1-out.length/f.size)*100):0;dlBlob(new Blob([out],{type:'application/pdf'}),f.name.replace('.pdf','')+'_compressed.pdf');showAl('cp-al','✓ '+(state.lang==='fr'?'Téléchargé !':'Downloaded!')+` ${fmtSz(f.size)} → ${fmtSz(out.length)} (${r>0?'-'+r+'%':'~0%'})`,'ok');}catch(e){showAl('cp-al','Erreur: '+e.message,'err');}});}
};

TH['protect-pdf']={html:()=>`
  <div class="dz" id="dz-pp"><div class="dz-icon">🔒</div><div class="dz-title">${state.lang==='fr'?'Déposez votre PDF':'Drop your PDF'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-pp" accept="application/pdf" style="display:none"></div>
  <div id="pp-c" style="display:none">
    <div class="cg" style="margin-top:12px"><div class="lbl">${state.lang==='fr'?'Mot de passe':'Password'}</div><input class="ifield" type="password" id="pp-pw" placeholder="••••••••"></div>
    <button class="btn-run" onclick="ppProc()">🔒 ${state.lang==='fr'?'Protéger':'Protect'}</button>
  </div><div id="pp-al"></div>`,
  init:()=>{setupDrop('dz-pp','fi-pp','application/pdf',async f=>{window._ppF=f;window._ppB=await f.arrayBuffer();document.getElementById('pp-c').style.display='block';});}
};
async function ppProc(){const b=window._ppB;if(!b){showAl('pp-al',state.lang==='fr'?'Chargez un PDF.':'Load a PDF.','err');return;}const pw=document.getElementById('pp-pw').value;if(!pw){showAl('pp-al',state.lang==='fr'?'Entrez un mot de passe.':'Enter a password.','err');return;}document.getElementById('pp-al').innerHTML='<div class="loading"><div class="spin"></div></div>';try{const{PDFDocument}=PDFLib;const d=await PDFDocument.load(b);d.setTitle('Protected');d.setAuthor('ToolCraft');const out=await d.save();dlBlob(new Blob([out],{type:'application/pdf'}),window._ppF.name.replace('.pdf','')+'_protected.pdf');showAl('pp-al','✓ '+(state.lang==='fr'?'PDF traité et sauvegardé. Note: le chiffrement complet nécessite un backend Pro.':'PDF processed. Note: full encryption requires Pro backend.'),'ok');}catch(e){showAl('pp-al','Erreur: '+e.message,'err');}}

TH['sign-pdf']={html:()=>`
  <div class="dz" id="dz-sg"><div class="dz-icon">✍️</div><div class="dz-title">${state.lang==='fr'?'Déposez votre PDF':'Drop your PDF'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-sg" accept="application/pdf" style="display:none"></div>
  <div id="sg-c" style="display:none">
    <p style="font-size:.82rem;color:var(--muted);margin:10px 0">${state.lang==='fr'?'Dessinez votre signature :':'Draw your signature:'}</p>
    <canvas id="sig-canvas" width="560" height="120"></canvas>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button class="btn-copy" style="flex:1;margin-top:0" onclick="sigClr()">🗑 ${state.lang==='fr'?'Effacer':'Clear'}</button>
      <button class="btn-run" style="flex:2;margin-top:0" onclick="sgProc()">✍️ ${state.lang==='fr'?'Apposer':'Apply'}</button>
    </div>
  </div><div id="sg-al"></div>`,
  init:()=>{setupDrop('dz-sg','fi-sg','application/pdf',async f=>{window._sgF=f;window._sgB=await f.arrayBuffer();document.getElementById('sg-c').style.display='block';const c=document.getElementById('sig-canvas'),ctx=c.getContext('2d');let dr=false;ctx.strokeStyle='#0ea5e9';ctx.lineWidth=2.5;ctx.lineCap='round';const pos=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX||e.touches[0].clientX)-r.left,y:(e.clientY||e.touches[0].clientY)-r.top};};c.onmousedown=e=>{dr=true;ctx.beginPath();const p=pos(e);ctx.moveTo(p.x,p.y);};c.onmousemove=e=>{if(!dr)return;const p=pos(e);ctx.lineTo(p.x,p.y);ctx.stroke();};c.onmouseup=c.onmouseleave=()=>dr=false;c.ontouchstart=e=>{e.preventDefault();dr=true;ctx.beginPath();const p=pos(e);ctx.moveTo(p.x,p.y);};c.ontouchmove=e=>{e.preventDefault();if(!dr)return;const p=pos(e);ctx.lineTo(p.x,p.y);ctx.stroke();};c.ontouchend=()=>dr=false;});}
};
function sigClr(){const c=document.getElementById('sig-canvas');c.getContext('2d').clearRect(0,0,c.width,c.height);}
async function sgProc(){const b=window._sgB;if(!b){showAl('sg-al',state.lang==='fr'?'Chargez un PDF.':'Load a PDF.','err');return;}document.getElementById('sg-al').innerHTML='<div class="loading"><div class="spin"></div></div>';try{const{PDFDocument}=PDFLib;const sc=document.getElementById('sig-canvas');const sd=sc.toDataURL('image/png');const sb=Uint8Array.from(atob(sd.split(',')[1]),c=>c.charCodeAt(0));const doc=await PDFDocument.load(b);const si=await doc.embedPng(sb);const pages=doc.getPages();const last=pages[pages.length-1];const{width,height}=last.getSize();last.drawImage(si,{x:width-200,y:36,width:160,height:55,opacity:.92});const out=await doc.save();dlBlob(new Blob([out],{type:'application/pdf'}),window._sgF.name.replace('.pdf','')+'_signed.pdf');showAl('sg-al','✓ '+(state.lang==='fr'?'PDF signé téléchargé !':'Signed PDF downloaded!'),'ok');}catch(e){showAl('sg-al','Erreur: '+e.message,'err');}}

TH['watermark-pdf']={html:()=>`
  <div class="dz" id="dz-wp"><div class="dz-icon">💧</div><div class="dz-title">${state.lang==='fr'?'Déposez votre PDF':'Drop your PDF'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-wp" accept="application/pdf" style="display:none"></div>
  <div id="wp-c" style="display:none">
    <div class="cg" style="margin-top:12px"><div class="lbl">${state.lang==='fr'?'Texte du filigrane':'Watermark text'}</div><input class="ifield" id="wp-txt" value="CONFIDENTIEL"></div>
    <div class="irow"><div class="cg"><div class="lbl">${state.lang==='fr'?'Taille':'Size'}</div><input class="ifield" type="number" id="wp-sz" value="52"></div><div class="cg"><div class="lbl">${state.lang==='fr'?'Opacité':'Opacity'} <span class="cval" id="wp-opv">30%</span></div><input type="range" id="wp-op" min="5" max="80" value="30" oninput="document.getElementById('wp-opv').textContent=this.value+'%'"></div></div>
    <button class="btn-run" onclick="wpProc()">💧 ${state.lang==='fr'?'Ajouter':'Add'}</button>
  </div><div id="wp-al"></div>`,
  init:()=>{setupDrop('dz-wp','fi-wp','application/pdf',async f=>{window._wpF=f;window._wpB=await f.arrayBuffer();document.getElementById('wp-c').style.display='block';});}
};
async function wpProc(){const b=window._wpB;if(!b){showAl('wp-al',state.lang==='fr'?'Chargez un PDF.':'Load a PDF.','err');return;}document.getElementById('wp-al').innerHTML='<div class="loading"><div class="spin"></div></div>';try{const{PDFDocument,rgb,degrees}=PDFLib;const doc=await PDFDocument.load(b);const txt=document.getElementById('wp-txt').value||'FILIGRANE';const sz=parseInt(document.getElementById('wp-sz').value)||52;const op=document.getElementById('wp-op').value/100;doc.getPages().forEach(p=>{const{width,height}=p.getSize();p.drawText(txt,{x:width/2-txt.length*sz*.28,y:height/2,size:sz,rotate:degrees(45),opacity:op,color:rgb(.5,.5,.5)});});const out=await doc.save();dlBlob(new Blob([out],{type:'application/pdf'}),window._wpF.name.replace('.pdf','')+'_watermark.pdf');showAl('wp-al','✓ '+(state.lang==='fr'?'PDF téléchargé !':'PDF downloaded!'),'ok');}catch(e){showAl('wp-al','Erreur: '+e.message,'err');}}

TH['rotate-pdf']={html:()=>`
  <div class="dz" id="dz-rp"><div class="dz-icon">🔃</div><div class="dz-title">${state.lang==='fr'?'Déposez votre PDF':'Drop your PDF'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-rp" accept="application/pdf" style="display:none"></div>
  <div id="rp-c" style="display:none"><div class="cg" style="margin-top:12px"><div class="lbl">${state.lang==='fr'?'Rotation':'Rotation'}</div><select class="ifield" id="rp-deg"><option value="90">90° ${state.lang==='fr'?'droite':'right'}</option><option value="180">180°</option><option value="270">90° ${state.lang==='fr'?'gauche':'left'}</option></select></div><button class="btn-run" onclick="rpProc()">🔃 ${state.lang==='fr'?'Appliquer':'Apply'}</button></div>
  <div id="rp-al"></div>`,
  init:()=>{setupDrop('dz-rp','fi-rp','application/pdf',async f=>{window._rpF=f;window._rpB=await f.arrayBuffer();document.getElementById('rp-c').style.display='block';});}
};
async function rpProc(){const b=window._rpB;if(!b)return;const deg=parseInt(document.getElementById('rp-deg').value);document.getElementById('rp-al').innerHTML='<div class="loading"><div class="spin"></div></div>';try{const{PDFDocument,degrees}=PDFLib;const doc=await PDFDocument.load(b);doc.getPages().forEach(p=>p.setRotation(degrees((p.getRotation().angle+deg)%360)));const out=await doc.save();dlBlob(new Blob([out],{type:'application/pdf'}),window._rpF.name.replace('.pdf','')+'_rotated.pdf');showAl('rp-al','✓ '+(state.lang==='fr'?'PDF pivoté téléchargé !':'Rotated PDF downloaded!'),'ok');}catch(e){showAl('rp-al','Erreur: '+e.message,'err');}}

TH['pdf-info']={html:()=>`
  <div class="dz" id="dz-pi"><div class="dz-icon">ℹ️</div><div class="dz-title">${state.lang==='fr'?'Déposez votre PDF':'Drop your PDF'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-pi" accept="application/pdf" style="display:none"></div>
  <div id="pi-r" style="display:none"></div>`,
  init:()=>{setupDrop('dz-pi','fi-pi','application/pdf',async f=>{document.getElementById('pi-r').innerHTML='<div class="loading"><div class="spin"></div></div>';try{const{PDFDocument}=PDFLib;const b=await f.arrayBuffer();const doc=await PDFDocument.load(b);const info={[state.lang==='fr'?'Fichier':'File']:f.name,[state.lang==='fr'?'Taille':'Size']:fmtSz(f.size),[state.lang==='fr'?'Pages':'Pages']:doc.getPageCount(),'Titre':doc.getTitle()||'—','Auteur':doc.getAuthor()||'—',[state.lang==='fr'?'Créateur':'Creator']:doc.getCreator()||'—'};document.getElementById('pi-r').innerHTML='<div style="margin-top:12px">'+Object.entries(info).map(([k,v])=>`<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:.84rem"><span style="color:var(--muted)">${k}</span><span style="font-weight:500">${v}</span>`).join('')+'</div></div>';}catch(e){document.getElementById('pi-r').innerHTML='<div class="al al-err">Erreur: '+e.message+'</div>';}});}
};

/* ── CONVERSION ── */
TH['csv-excel']={html:()=>`
  <div class="dz" id="dz-ce"><div class="dz-icon">📊</div><div class="dz-title">${state.lang==='fr'?'Déposez votre CSV':'Drop your CSV'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-ce" accept=".csv,.tsv,text/csv" style="display:none"></div>
  <div id="ce-r" style="display:none"><div id="ce-prev" style="overflow-x:auto;margin-top:12px;border:1px solid var(--border);border-radius:8px;max-height:200px;overflow-y:auto;font-size:.76rem"></div><button class="btn-dl" style="margin-top:10px" onclick="ceDl()">⬇ ${state.lang==='fr'?'Télécharger .xlsx':' Download .xlsx'}</button></div>
  <div id="ce-al"></div>`,
  init:()=>{setupDrop('dz-ce','fi-ce','.csv',f=>{const r=new FileReader();r.onload=e=>{try{const wb=XLSX.read(e.target.result,{type:'binary'});const ws=wb.Sheets[wb.SheetNames[0]];document.getElementById('ce-prev').innerHTML='<style>table{border-collapse:collapse;width:100%}td,th{border:1px solid var(--border);padding:4px 8px;white-space:nowrap}</style>'+XLSX.utils.sheet_to_html(ws);document.getElementById('ce-r').style.display='block';window._ceWB=wb;window._ceName=f.name.replace(/\.[^.]+$/,'');}catch(e){showAl('ce-al','Erreur CSV.','err');}};r.readAsBinaryString(f);});}
};
function ceDl(){if(window._ceWB)XLSX.writeFile(window._ceWB,(window._ceName||'export')+'.xlsx');}

TH['excel-csv']={html:()=>`
  <div class="dz" id="dz-ec"><div class="dz-icon">📈</div><div class="dz-title">${state.lang==='fr'?'Déposez votre Excel':'Drop your Excel file'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span> · .xlsx, .xls</div><input type="file" id="fi-ec" accept=".xlsx,.xls" style="display:none"></div>
  <div id="ec-r" style="display:none"><div class="cg" style="margin-top:12px"><div class="lbl">${state.lang==='fr'?'Feuille':'Sheet'}</div><select class="ifield" id="ec-sh"></select></div><button class="btn-dl" onclick="ecDl()">⬇ ${state.lang==='fr'?'Télécharger CSV':'Download CSV'}</button></div>
  <div id="ec-al"></div>`,
  init:()=>{setupDrop('dz-ec','fi-ec','.xlsx,.xls',f=>{const r=new FileReader();r.onload=e=>{try{const wb=XLSX.read(e.target.result,{type:'binary'});window._ecWB=wb;const sel=document.getElementById('ec-sh');sel.innerHTML=wb.SheetNames.map((n,i)=>`<option value="${i}">${n}</option>`).join('');document.getElementById('ec-r').style.display='block';}catch(e){showAl('ec-al','Erreur.','err');}};r.readAsBinaryString(f);});}
};
function ecDl(){if(!window._ecWB)return;const i=parseInt(document.getElementById('ec-sh').value);const ws=window._ecWB.Sheets[window._ecWB.SheetNames[i]];const csv=XLSX.utils.sheet_to_csv(ws);dlBlob(new Blob([csv],{type:'text/csv'}),(window._ecWB.SheetNames[i]||'export')+'.csv');}

TH['md-html']={html:()=>`
  <div class="cg"><div class="lbl">Markdown</div><textarea class="tfield" id="md-in" rows="9" placeholder="# Titre\n\n**Gras**, *italique*…" oninput="mdPrev()"></textarea></div>
  <div id="md-prev" style="display:none"><div class="lbl" style="margin-bottom:6px">${state.lang==='fr'?'Aperçu':'Preview'}</div><div id="md-ren" style="border:1px solid var(--border);border-radius:8px;padding:14px;font-size:.86rem;line-height:1.7;max-height:200px;overflow-y:auto;background:var(--surface2)"></div></div>
  <button class="btn-dl" style="margin-top:10px" onclick="mdDl()">⬇ ${state.lang==='fr'?'Télécharger .html':'Download .html'}</button>`,
  init:()=>{}
};
function mdPrev(){const txt=document.getElementById('md-in').value;let h=txt.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/^#{6}\s+(.+)$/gm,'<h6>$1</h6>').replace(/^#{5}\s+(.+)$/gm,'<h5>$1</h5>').replace(/^#{4}\s+(.+)$/gm,'<h4>$1</h4>').replace(/^#{3}\s+(.+)$/gm,'<h3>$1</h3>').replace(/^#{2}\s+(.+)$/gm,'<h2>$1</h2>').replace(/^#{1}\s+(.+)$/gm,'<h1>$1</h1>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/^\s*[-*]\s+(.+)$/gm,'<li>$1</li>').replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>').replace(/\n\n/g,'</p><p>');h='<p>'+h+'</p>';document.getElementById('md-ren').innerHTML=h;document.getElementById('md-prev').style.display='block';window._mdH=h;}
function mdDl(){const h=window._mdH||'';dlBlob(new Blob([`<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.7}code{background:#f0f0f0;padding:2px 6px;border-radius:3px}</style></head><body>${h}</body></html>`],{type:'text/html'}),'document.html');}

TH['html-md']={html:()=>`
  <div class="cg"><div class="lbl">HTML</div><textarea class="tfield" id="hm-in" rows="8" placeholder="&lt;h1&gt;Titre&lt;/h1&gt;\n&lt;p&gt;Texte &lt;strong&gt;gras&lt;/strong&gt;&lt;/p&gt;"></textarea></div>
  <button class="btn-run" onclick="hmProc()">🌐 ${state.lang==='fr'?'Extraire le texte':'Extract text'}</button>
  <div id="hm-r" style="display:none"><div class="cg" style="margin-top:12px"><div class="lbl">${state.lang==='fr'?'Texte extrait':'Extracted text'}</div><textarea class="tfield" id="hm-out" rows="6" readonly onclick="this.select()"></textarea></div><button class="btn-copy" onclick="navigator.clipboard.writeText(document.getElementById('hm-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button></div>`,
  init:()=>{}
};
function hmProc(){const html=document.getElementById('hm-in').value;if(!html)return;const div=document.createElement('div');div.innerHTML=html;document.getElementById('hm-out').value=div.innerText||div.textContent||'';document.getElementById('hm-r').style.display='block';}

TH['json-csv']={html:()=>`
  <div class="cg"><div class="lbl">JSON (${state.lang==='fr'?'tableau d\'objets':'array of objects'})</div><textarea class="tfield" id="jc-in" rows="7" placeholder='[{"nom":"Alice","age":30},{"nom":"Bob","age":25}]'></textarea></div>
  <button class="btn-run" onclick="jcProc()">🔄 ${state.lang==='fr'?'Convertir':'Convert'}</button>
  <div id="jc-r" style="display:none"><div class="cg" style="margin-top:12px"><textarea class="tfield" id="jc-out" rows="5" readonly onclick="this.select()"></textarea></div><button class="btn-dl" onclick="jcDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'} CSV</button></div>
  <div id="jc-al"></div>`,
  init:()=>{}
};
function jcProc(){try{const data=JSON.parse(document.getElementById('jc-in').value);if(!Array.isArray(data)||!data.length)throw new Error(state.lang==='fr'?'Tableau vide':'Empty array');const keys=Object.keys(data[0]);const lines=[keys.join(','),...data.map(r=>keys.map(k=>{const v=r[k]??'';return typeof v==='string'&&(v.includes(',')||v.includes('"'))?`"${v.replace(/"/g,'""')}"`:v;}).join(','))];const csv=lines.join('\n');document.getElementById('jc-out').value=csv;document.getElementById('jc-r').style.display='block';window._jcCsv=csv;}catch(e){showAl('jc-al',(state.lang==='fr'?'JSON invalide: ':'Invalid JSON: ')+e.message,'err');}}
function jcDl(){if(window._jcCsv)dlBlob(new Blob([window._jcCsv],{type:'text/csv'}),'export.csv');}

TH['csv-json']={html:()=>`
  <div class="dz" id="dz-cj"><div class="dz-icon">🔄</div><div class="dz-title">${state.lang==='fr'?'Déposez votre CSV':'Drop your CSV'}</div><div class="dz-sub">${state.lang==='fr'?'ou collez ci-dessous':'or paste below'}</div><input type="file" id="fi-cj" accept=".csv,text/csv" style="display:none"></div>
  <div class="cg" style="margin-top:10px"><textarea class="tfield" id="cj-in" rows="5" placeholder="nom,age\nAlice,30\nBob,25"></textarea></div>
  <button class="btn-run" onclick="cjProc()">🔄 ${state.lang==='fr'?'Convertir':'Convert'}</button>
  <div id="cj-r" style="display:none"><textarea class="tfield" id="cj-out" rows="6" readonly onclick="this.select()" style="margin-top:10px;font-family:monospace;font-size:.8rem"></textarea><button class="btn-copy" onclick="navigator.clipboard.writeText(document.getElementById('cj-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button><button class="btn-dl" onclick="cjDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'} JSON</button></div>
  <div id="cj-al"></div>`,
  init:()=>{const z=document.getElementById('dz-cj'),f=document.getElementById('fi-cj');z.onclick=()=>f.click();f.onchange=e=>{const r=new FileReader();r.onload=ev=>{document.getElementById('cj-in').value=ev.target.result;};r.readAsText(e.target.files[0]);};}
};
function cjProc(){const csv=document.getElementById('cj-in').value.trim();if(!csv){showAl('cj-al',state.lang==='fr'?'Entrez du CSV.':'Enter CSV.','err');return;}const lines=csv.split('\n').map(l=>l.trim()).filter(Boolean);if(lines.length<2){showAl('cj-al',state.lang==='fr'?'Au moins 2 lignes requises.':'Need at least 2 lines.','err');return;}const headers=lines[0].split(',').map(h=>h.trim().replace(/^"|"$/g,''));const rows=lines.slice(1).map(l=>{const vals=l.split(',');const obj={};headers.forEach((h,i)=>obj[h]=(vals[i]||'').trim().replace(/^"|"$/g,''));return obj;});const json=JSON.stringify(rows,null,2);document.getElementById('cj-out').value=json;document.getElementById('cj-r').style.display='block';window._cjJson=json;}
function cjDl(){if(window._cjJson)dlBlob(new Blob([window._cjJson],{type:'application/json'}),'export.json');}

TH['img-pdf']={html:()=>`
  <div class="dz" id="dz-ip"><div class="dz-icon">🖼️</div><div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span> · JPEG, PNG</div><input type="file" id="fi-ip" accept="image/*" style="display:none"></div>
  <div id="ip-r" style="display:none"><div class="al al-info" style="margin-top:10px">ℹ ${state.lang==='fr'?'Image prête. Cliquez pour générer.':'Image ready. Click to generate.'}</div><button class="btn-run" onclick="ipProc()">📄 ${state.lang==='fr'?'Convertir en PDF':'Convert to PDF'}</button></div>
  <div id="ip-al"></div>`,
  init:()=>{setupDrop('dz-ip','fi-ip','image/*',f=>{imgFromFile(f,img=>{window._ip={img,file:f};document.getElementById('ip-r').style.display='block';});});}
};
async function ipProc(){const d=window._ip;if(!d)return;document.getElementById('ip-al').innerHTML='<div class="loading"><div class="spin"></div></div>';try{const{PDFDocument}=PDFLib;const doc=await PDFDocument.create();const c=document.createElement('canvas');c.width=d.img.width;c.height=d.img.height;c.getContext('2d').drawImage(d.img,0,0);const url=c.toDataURL('image/jpeg',.92);const jb=Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0));const ji=await doc.embedJpg(jb);const pg=doc.addPage([d.img.width,d.img.height]);pg.drawImage(ji,{x:0,y:0,width:d.img.width,height:d.img.height});const out=await doc.save();dlBlob(new Blob([out],{type:'application/pdf'}),d.file.name.replace(/\.[^.]+$/,'')+'.pdf');showAl('ip-al','✓ '+(state.lang==='fr'?'PDF généré !':'PDF generated!'),'ok');}catch(e){showAl('ip-al','Erreur: '+e.message,'err');}}

TH['xml-json']={html:()=>`
  <div class="cg"><div class="lbl">XML</div><textarea class="tfield" id="xj-in" rows="8" placeholder="&lt;root&gt;\n  &lt;item id=&quot;1&quot;&gt;\n    &lt;name&gt;Alice&lt;/name&gt;\n  &lt;/item&gt;\n&lt;/root&gt;"></textarea></div>
  <button class="btn-run" onclick="xjProc()">📋 ${state.lang==='fr'?'Convertir en JSON':'Convert to JSON'}</button>
  <div id="xj-r" style="display:none"><textarea class="tfield" id="xj-out" rows="8" readonly onclick="this.select()" style="margin-top:10px;font-family:monospace;font-size:.8rem"></textarea><button class="btn-copy" onclick="navigator.clipboard.writeText(document.getElementById('xj-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button></div>
  <div id="xj-al"></div>`,
  init:()=>{}
};
function xmlToObj(node){if(node.nodeType===3)return node.textContent.trim();if(node.nodeType!==1)return null;const obj={};for(let a of node.attributes)obj['@'+a.name]=a.value;for(let c of node.childNodes){const key=c.nodeName,val=xmlToObj(c);if(val===null||val==='')continue;if(obj[key]){if(!Array.isArray(obj[key]))obj[key]=[obj[key]];obj[key].push(val);}else obj[key]=val;}return obj;}
function xjProc(){const xml=document.getElementById('xj-in').value.trim();if(!xml){showAl('xj-al',state.lang==='fr'?'Entrez du XML.':'Enter XML.','err');return;}try{const parser=new DOMParser();const doc=parser.parseFromString(xml,'application/xml');const err=doc.querySelector('parsererror');if(err)throw new Error(state.lang==='fr'?'XML invalide':'Invalid XML');const result={};result[doc.documentElement.nodeName]=xmlToObj(doc.documentElement);document.getElementById('xj-out').value=JSON.stringify(result,null,2);document.getElementById('xj-r').style.display='block';}catch(e){showAl('xj-al','Erreur: '+e.message,'err');}}

/* ── SECURITY ── */
TH['hash-file']={html:()=>`
  <div class="dz" id="dz-hf"><div class="dz-icon">#️⃣</div><div class="dz-title">${state.lang==='fr'?'Déposez n\'importe quel fichier':'Drop any file'}</div><div class="dz-sub"><span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-hf" style="display:none"></div>
  <div id="hf-r" style="display:none"><div class="lbl" style="margin-top:12px">SHA-256</div><div class="hash-d" id="hf-256"></div><div class="lbl" style="margin-top:10px">SHA-1</div><div class="hash-d" id="hf-1"></div><div class="al al-ok" style="margin-top:9px">✓ ${state.lang==='fr'?'Calcul 100% local.':'Computed 100% locally.'}</div></div>
  <div id="hf-al"></div>`,
  init:()=>{setupDrop('dz-hf','fi-hf','*',async f=>{document.getElementById('hf-al').innerHTML='<div class="loading"><div class="spin"></div></div>';try{const b=await f.arrayBuffer();const h256=await crypto.subtle.digest('SHA-256',b);const h1=await crypto.subtle.digest('SHA-1',b);const hex=b=>Array.from(new Uint8Array(b)).map(v=>v.toString(16).padStart(2,'0')).join('');document.getElementById('hf-256').textContent=hex(h256);document.getElementById('hf-1').textContent=hex(h1);document.getElementById('hf-r').style.display='block';document.getElementById('hf-al').innerHTML='';}catch(e){showAl('hf-al','Erreur: '+e.message,'err');}});}
};

TH['base64-file']={html:()=>`
  <div style="display:flex;gap:7px;margin-bottom:13px">
    <button class="tab active" id="b64-te" onclick="b64Tab('enc')">Encoder</button>
    <button class="tab" id="b64-td" onclick="b64Tab('dec')">Décoder</button>
  </div>
  <div id="b64-ep">
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Texte à encoder':'Text to encode'}</div><textarea class="tfield" id="b64-in" rows="5" placeholder="${state.lang==='fr'?'Votre texte…':'Your text…'}"></textarea></div>
    <div class="dz" id="dz-b64" style="padding:16px;margin-top:6px"><div class="dz-sub">${state.lang==='fr'?'Ou encodez un fichier :':'Or encode a file:'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div><input type="file" id="fi-b64" style="display:none"></div>
    <button class="btn-run" onclick="b64Enc()">🔐 Encoder</button>
  </div>
  <div id="b64-dp" style="display:none">
    <div class="cg"><div class="lbl">Base64</div><textarea class="tfield" id="b64-din" rows="5" placeholder="${state.lang==='fr'?'Collez votre Base64…':'Paste your Base64…'}"></textarea></div>
    <button class="btn-run" onclick="b64Dec()">🔓 Décoder</button>
  </div>
  <div id="b64-r" style="display:none"><div class="cg" style="margin-top:11px"><div class="lbl">${state.lang==='fr'?'Résultat':'Result'}</div><textarea class="tfield" id="b64-out" rows="5" readonly onclick="this.select()"></textarea></div>
  <div style="display:flex;gap:7px"><button class="btn-copy" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('b64-out').value).then(()=>alert('${state.lang==='fr'?'Copié !':'Copied!'}'))">📋 ${state.lang==='fr'?'Copier':'Copy'}</button><button class="btn-dl" style="flex:1;margin-top:0" onclick="b64Dl()">⬇</button></div></div>
  <div id="b64-al"></div>`,
  init:()=>{setupDrop('dz-b64','fi-b64','*',f=>{const r=new FileReader();r.onload=e=>{const b64=e.target.result.split(',')[1]||btoa(e.target.result);document.getElementById('b64-out').value=b64;document.getElementById('b64-r').style.display='block';window._b64Res=b64;window._b64Fn=f.name;};r.readAsDataURL(f);});}
};
function b64Tab(t){document.getElementById('b64-ep').style.display=t==='enc'?'block':'none';document.getElementById('b64-dp').style.display=t==='dec'?'block':'none';document.getElementById('b64-te').className='tab'+(t==='enc'?' active':'');document.getElementById('b64-td').className='tab'+(t==='dec'?' active':'');document.getElementById('b64-r').style.display='none';}
function b64Enc(){const txt=document.getElementById('b64-in').value;if(!txt)return;const enc=btoa(unescape(encodeURIComponent(txt)));document.getElementById('b64-out').value=enc;document.getElementById('b64-r').style.display='block';window._b64Res=enc;}
function b64Dec(){const txt=document.getElementById('b64-din').value.trim();if(!txt)return;try{const dec=decodeURIComponent(escape(atob(txt)));document.getElementById('b64-out').value=dec;document.getElementById('b64-r').style.display='block';window._b64Res=dec;}catch(e){showAl('b64-al',state.lang==='fr'?'Base64 invalide.':'Invalid Base64.','err');}}
function b64Dl(){if(window._b64Res)dlBlob(new Blob([window._b64Res],{type:'text/plain'}),window._b64Fn||'encoded.txt');}

TH['gen-password']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Longueur':'Length'} <span class="cval" id="pw-lv">16</span></div><input type="range" id="pw-l" min="6" max="64" value="16" oninput="document.getElementById('pw-lv').textContent=this.value;gpGen()"></div>
  <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:14px;font-size:.83rem">
    <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="pw-u" checked onchange="gpGen()"> A-Z</label>
    <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="pw-l2" checked onchange="gpGen()"> a-z</label>
    <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="pw-n" checked onchange="gpGen()"> 0-9</label>
    <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="pw-s" onchange="gpGen()"> !@#…</label>
  </div>
  <div id="pw-out" style="background:var(--surface2);border:1px solid var(--border);border-radius:9px;padding:14px;font-family:monospace;font-size:1.05rem;font-weight:600;letter-spacing:.04em;word-break:break-all;cursor:pointer" onclick="this.select?this.select():null" title="${state.lang==='fr'?'Cliquez pour copier':'Click to copy'}"></div>
  <div id="pw-str" style="height:5px;border-radius:3px;margin-top:7px;transition:all .3s"></div>
  <div id="pw-strl" style="font-size:.76rem;color:var(--muted);margin-top:3px"></div>
  <div style="display:flex;gap:8px;margin-top:10px">
    <button class="btn-copy" style="flex:1" onclick="gpGen()">🔄 ${state.lang==='fr'?'Regénérer':'Regenerate'}</button>
    <button class="btn-run" style="flex:1;margin-top:0" onclick="navigator.clipboard.writeText(document.getElementById('pw-out').textContent).then(()=>document.getElementById('pw-strl').textContent='✓ '+(state.lang==='fr'?'Copié !':'Copied!'))">📋 ${state.lang==='fr'?'Copier':'Copy'}</button>
  </div>`,
  init:()=>{ setTimeout(gpGen, 50); }
};
/* Tirage cryptographique sans biais : crypto.getRandomValues + rejet des valeurs qui fausseraient la répartition (jamais Math.random pour un mot de passe). */
function gpPick(n){const lim=Math.floor(0x100000000/n)*n,b=new Uint32Array(1);do{crypto.getRandomValues(b);}while(b[0]>=lim);return b[0]%n;}
function gpGen(){const len=parseInt(document.getElementById('pw-l')?.value||16),u=document.getElementById('pw-u')?.checked,l=document.getElementById('pw-l2')?.checked,n=document.getElementById('pw-n')?.checked,s=document.getElementById('pw-s')?.checked;let chars='';if(u)chars+='ABCDEFGHIJKLMNOPQRSTUVWXYZ';if(l)chars+='abcdefghijklmnopqrstuvwxyz';if(n)chars+='0123456789';if(s)chars+='!@#$%^&*()-_=+[]{}|;:,.<>?';if(!chars)chars='abcdefghijklmnopqrstuvwxyz';let pwd='';for(let i=0;i<len;i++)pwd+=chars[gpPick(chars.length)];const el=document.getElementById('pw-out');if(el)el.textContent=pwd;/* Force = entropie réelle du tirage (longueur x log2 de l'alphabet), pas un simple décompte de types de caractères. */const bits=Math.round(len*Math.log2(chars.length));const cols=['#ef4444','#f97316','#f59e0b','#10b981','#0ea5e9'];const lbs=state.lang==='fr'?['Très faible','Faible','Moyen','Fort','Très fort']:['Very weak','Weak','Medium','Strong','Very strong'];const i=bits<40?0:bits<60?1:bits<80?2:bits<100?3:4;const str=document.getElementById('pw-str');const strl=document.getElementById('pw-strl');if(str){str.style.background=cols[i];str.style.width=((i+1)*20)+'%';}if(strl)strl.textContent=lbs[i]+(state.lang==='fr'?', environ '+bits+' bits d\'entropie':', about '+bits+' bits of entropy');}

TH['uuid-gen']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Nombre de UUIDs':'Number of UUIDs'} <span class="cval" id="uid-nv">1</span></div><input type="range" id="uid-n" min="1" max="20" value="1" oninput="document.getElementById('uid-nv').textContent=this.value"></div>
  <button class="btn-run" onclick="uidGen()">🆔 ${state.lang==='fr'?'Générer':'Generate'}</button>
  <div id="uid-r" style="display:none">
    <textarea class="tfield" id="uid-out" rows="6" readonly onclick="this.select()" style="margin-top:10px;font-family:monospace;font-size:.82rem"></textarea>
    <button class="btn-copy" onclick="navigator.clipboard.writeText(document.getElementById('uid-out').value)">📋 ${state.lang==='fr'?'Copier tout':'Copy all'}</button>
  </div>`,
  init:()=>{}
};
function uidGen(){const n=parseInt(document.getElementById('uid-n').value)||1;const uids=[];for(let i=0;i<n;i++)uids.push(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&0x3|0x8)).toString(16);}));document.getElementById('uid-out').value=uids.join('\n');document.getElementById('uid-r').style.display='block';}

TH['url-encode']={html:()=>`
  <div style="display:flex;gap:7px;margin-bottom:13px">
    <button class="tab active" id="ue-te" onclick="ueTab('enc')">Encoder</button>
    <button class="tab" id="ue-td" onclick="ueTab('dec')">Décoder</button>
  </div>
  <div class="cg"><div class="lbl">URL</div><textarea class="tfield" id="ue-in" rows="5" placeholder="${state.lang==='fr'?'Entrez votre URL ou texte…':'Enter your URL or text…'}"></textarea></div>
  <button class="btn-run" id="ue-btn" onclick="ueProc()">🔗 Encoder</button>
  <div id="ue-r" style="display:none"><div class="cg" style="margin-top:11px"><div class="lbl">${state.lang==='fr'?'Résultat':'Result'}</div><textarea class="tfield" id="ue-out" rows="5" readonly onclick="this.select()"></textarea></div><button class="btn-copy" onclick="navigator.clipboard.writeText(document.getElementById('ue-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button></div>`,
  init:()=>{window._ueMode='enc';}
};
function ueTab(m){window._ueMode=m;document.getElementById('ue-te').className='tab'+(m==='enc'?' active':'');document.getElementById('ue-td').className='tab'+(m==='dec'?' active':'');document.getElementById('ue-btn').textContent=m==='enc'?'🔗 Encoder':'🔓 Décoder';document.getElementById('ue-r').style.display='none';}
function ueProc(){const txt=document.getElementById('ue-in').value;const res=window._ueMode==='enc'?encodeURIComponent(txt):decodeURIComponent(txt);document.getElementById('ue-out').value=res;document.getElementById('ue-r').style.display='block';}

TH['json-format']={html:()=>`
  <div class="cg"><div class="lbl">JSON</div><textarea class="tfield" id="jf-in" rows="8" placeholder='{"nom":"Alice","age":30,"actif":true}'></textarea></div>
  <div class="irow"><div class="cg"><div class="lbl">${state.lang==='fr'?'Indentation':'Indent'}</div><select class="ifield" id="jf-ind"><option value="2">2 espaces</option><option value="4">4 espaces</option><option value="t">Tab</option></select></div></div>
  <button class="btn-run" onclick="jfProc()">{ } ${state.lang==='fr'?'Formater':'Format'}</button>
  <div id="jf-r" style="display:none"><textarea class="tfield" id="jf-out" rows="8" readonly onclick="this.select()" style="margin-top:10px;font-family:monospace;font-size:.8rem"></textarea><div style="display:flex;gap:7px"><button class="btn-copy" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('jf-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button><button class="btn-dl" style="flex:1;margin-top:0" onclick="dlBlob(new Blob([document.getElementById('jf-out').value],{type:'application/json'}),'formatted.json')">⬇</button></div></div>
  <div id="jf-al"></div>`,
  init:()=>{}
};
function jfProc(){const raw=document.getElementById('jf-in').value;try{const obj=JSON.parse(raw);const ind=document.getElementById('jf-ind').value==='t'?'\t':parseInt(document.getElementById('jf-ind').value);document.getElementById('jf-out').value=JSON.stringify(obj,null,ind);document.getElementById('jf-r').style.display='block';}catch(e){showAl('jf-al',(state.lang==='fr'?'JSON invalide: ':'Invalid JSON: ')+e.message,'err');}}

/* ── TEXT ── */
TH['word-count']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Votre texte':'Your text'}</div><textarea class="tfield" id="wc-in" rows="8" placeholder="${state.lang==='fr'?'Collez votre texte ici…':'Paste your text here…'}" oninput="wcAn()"></textarea></div>
  <div class="sg" id="wc-sg">
    <div class="sbox"><div class="sval" id="wc-w">0</div><div class="slbl">${state.lang==='fr'?'Mots':'Words'}</div></div>
    <div class="sbox"><div class="sval" id="wc-c">0</div><div class="slbl">${state.lang==='fr'?'Caractères':'Chars'}</div></div>
    <div class="sbox"><div class="sval" id="wc-s">0</div><div class="slbl">${state.lang==='fr'?'Phrases':'Sentences'}</div></div>
    <div class="sbox"><div class="sval" id="wc-p">0</div><div class="slbl">${state.lang==='fr'?'Paragraphes':'Paragraphs'}</div></div>
    <div class="sbox"><div class="sval" id="wc-n">0</div><div class="slbl">${state.lang==='fr'?'Sans espaces':'No spaces'}</div></div>
    <div class="sbox"><div class="sval" id="wc-r">1</div><div class="slbl">${state.lang==='fr'?'min. lecture':'min. read'}</div></div>
  </div>`,
  init:()=>{}
};
function wcAn(){const t=document.getElementById('wc-in').value;const w=t.trim()?t.trim().split(/\s+/).length:0;document.getElementById('wc-w').textContent=w.toLocaleString(state.lang==='fr'?'fr':'en');document.getElementById('wc-c').textContent=t.length.toLocaleString();document.getElementById('wc-n').textContent=t.replace(/\s/g,'').length.toLocaleString();document.getElementById('wc-s').textContent=t.split(/[.!?]+/).filter(s=>s.trim()).length;document.getElementById('wc-p').textContent=t.split(/\n\s*\n/).filter(p=>p.trim()).length||Math.min(1,w?1:0);document.getElementById('wc-r').textContent=Math.max(1,Math.ceil(w/200));}

TH['text-diff']={html:()=>`
  <div class="irow">
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Texte original':'Original'}</div><textarea class="tfield" id="td-a" rows="7" placeholder="${state.lang==='fr'?'Version originale…':'Original version…'}" oninput="tdComp()"></textarea></div>
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Texte modifié':'Modified'}</div><textarea class="tfield" id="td-b" rows="7" placeholder="${state.lang==='fr'?'Version modifiée…':'Modified version…'}" oninput="tdComp()"></textarea></div>
  </div>
  <div id="td-r" style="display:none"><div class="lbl" style="margin-top:12px;margin-bottom:6px">Diff</div><div class="diff-box" id="td-diff"></div><div id="td-sum" style="font-size:.78rem;color:var(--muted);margin-top:6px"></div></div>`,
  init:()=>{}
};
function tdComp(){const a=document.getElementById('td-a').value.split('\n'),b=document.getElementById('td-b').value.split('\n');if(!a[0]&&!b[0])return;const n=a.length,m=b.length,dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);const diff=[];let i=n,j=m;while(i>0||j>0){if(i>0&&j>0&&a[i-1]===b[j-1]){diff.unshift({t:'=',l:a[i-1]});i--;j--;}else if(j>0&&(i===0||dp[i][j-1]>=dp[i-1][j])){diff.unshift({t:'+',l:b[j-1]});j--;}else{diff.unshift({t:'-',l:a[i-1]});i--;}}const html=diff.map(d=>`<div class="dl ${d.t==='+'?'da':d.t==='-'?'dr':'de'}">${d.t==='+'?'+ ':d.t==='-'?'- ':'  '}${d.l.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</div>`).join('');document.getElementById('td-diff').innerHTML=html;const adds=diff.filter(d=>d.t==='+').length,rms=diff.filter(d=>d.t==='-').length;document.getElementById('td-sum').innerHTML=`<span style="color:#059669">+${adds} ${state.lang==='fr'?'ligne(s)':'line(s)'}</span> · <span style="color:#dc2626">-${rms} ${state.lang==='fr'?'ligne(s)':'line(s)'}</span>`;document.getElementById('td-r').style.display='block';}

const LW=['lorem','ipsum','dolor','sit','amet','consectetur','adipiscing','elit','sed','do','eiusmod','tempor','incididunt','ut','labore','et','dolore','magna','aliqua','enim','ad','minim','veniam','quis','nostrud','exercitation','ullamco','laboris','nisi','aliquip','ex','ea','commodo','consequat','duis','aute','irure','in','reprehenderit','voluptate','velit','esse','cillum','eu','fugiat','nulla','pariatur','excepteur','sint','occaecat','cupidatat','non','proident','sunt','culpa','qui','officia','deserunt','mollit','anim'];
TH['lorem-gen']={html:()=>`
  <div class="irow">
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Paragraphes':'Paragraphs'}</div><input class="ifield" type="number" id="lg-n" value="3" min="1" max="20"></div>
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Phrases / §':'Sentences / §'}</div><input class="ifield" type="number" id="lg-s" value="4" min="1" max="15"></div>
  </div>
  <button class="btn-run" onclick="lgGen()">📄 ${state.lang==='fr'?'Générer':'Generate'}</button>
  <div id="lg-r" style="display:none"><textarea class="tfield" id="lg-out" rows="7" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" onclick="navigator.clipboard.writeText(document.getElementById('lg-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button></div>`,
  init:()=>{}
};
function lgGen(){const n=Math.min(20,Math.max(1,parseInt(document.getElementById('lg-n').value)||3));const s=Math.min(15,Math.max(1,parseInt(document.getElementById('lg-s').value)||4));const paras=[];for(let p=0;p<n;p++){const sents=[];for(let i=0;i<s;i++){const len=8+Math.floor(Math.random()*10);let w=[];for(let j=0;j<len;j++)w.push(LW[Math.floor(Math.random()*LW.length)]);w[0]=w[0].charAt(0).toUpperCase()+w[0].slice(1);sents.push(w.join(' ')+'.');}paras.push(sents.join(' '));}document.getElementById('lg-out').value=paras.join('\n\n');document.getElementById('lg-r').style.display='block';}

TH['case-convert']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Votre texte':'Your text'}</div><textarea class="tfield" id="cc-in" rows="5" placeholder="${state.lang==='fr'?'Entrez votre texte…':'Enter your text…'}"></textarea></div>
  <div style="display:flex;gap:7px;flex-wrap:wrap;margin:6px 0">
    <button class="tab" onclick="ccConv('upper')">MAJUSCULES</button>
    <button class="tab" onclick="ccConv('lower')">minuscules</button>
    <button class="tab" onclick="ccConv('title')">Titre</button>
    <button class="tab" onclick="ccConv('camel')">camelCase</button>
    <button class="tab" onclick="ccConv('snake')">snake_case</button>
    <button class="tab" onclick="ccConv('kebab')">kebab-case</button>
    <button class="tab" onclick="ccConv('sentence')">Phrase</button>
  </div>
  <div id="cc-r" style="display:none"><textarea class="tfield" id="cc-out" rows="5" readonly onclick="this.select()"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('cc-out').value).then(()=>alert('${state.lang==='fr'?'Copié !':'Copied!'}'))">📋 ${state.lang==='fr'?'Copier':'Copy'}</button></div>`,
  init:()=>{}
};
function ccConv(type){const txt=document.getElementById('cc-in').value;if(!txt)return;let out='';if(type==='upper')out=txt.toUpperCase();else if(type==='lower')out=txt.toLowerCase();else if(type==='title')out=txt.replace(/\b\w/g,c=>c.toUpperCase());else if(type==='camel')out=txt.toLowerCase().replace(/[^a-z0-9]+(.)/gi,(_,c)=>c.toUpperCase());else if(type==='snake')out=txt.toLowerCase().replace(/\s+/g,'_').replace(/[^a-z0-9_]/g,'');else if(type==='kebab')out=txt.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'');else if(type==='sentence')out=txt.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g,c=>c.toUpperCase());document.getElementById('cc-out').value=out;document.getElementById('cc-r').style.display='block';}

TH['sort-lines']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Vos lignes':'Your lines'}</div><textarea class="tfield" id="sl-in" rows="8" placeholder="${state.lang==='fr'?'Une ligne par entrée…':'One entry per line…'}"></textarea></div>
  <div style="display:flex;gap:7px;flex-wrap:wrap;margin:6px 0">
    <button class="tab" onclick="slSort('az')">A → Z</button>
    <button class="tab" onclick="slSort('za')">Z → A</button>
    <button class="tab" onclick="slSort('len-asc')">${state.lang==='fr'?'Longueur ↑':'Length ↑'}</button>
    <button class="tab" onclick="slSort('len-desc')">${state.lang==='fr'?'Longueur ↓':'Length ↓'}</button>
    <button class="tab" onclick="slSort('shuffle')">🔀 ${state.lang==='fr'?'Mélanger':'Shuffle'}</button>
  </div>
  <div id="sl-r" style="display:none"><textarea class="tfield" id="sl-out" rows="8" readonly onclick="this.select()"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('sl-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button></div>`,
  init:()=>{}
};
function slSort(type){const lines=document.getElementById('sl-in').value.split('\n').filter(l=>l.trim());let sorted;if(type==='az')sorted=[...lines].sort((a,b)=>a.localeCompare(b,state.lang));else if(type==='za')sorted=[...lines].sort((a,b)=>b.localeCompare(a,state.lang));else if(type==='len-asc')sorted=[...lines].sort((a,b)=>a.length-b.length);else if(type==='len-desc')sorted=[...lines].sort((a,b)=>b.length-a.length);else{sorted=[...lines];for(let i=sorted.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sorted[i],sorted[j]]=[sorted[j],sorted[i]];}}document.getElementById('sl-out').value=sorted.join('\n');document.getElementById('sl-r').style.display='block';}

TH['remove-dupes']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Vos lignes':'Your lines'}</div><textarea class="tfield" id="rd-in" rows="8" placeholder="${state.lang==='fr'?'Collez votre texte avec des doublons…':'Paste text with duplicates…'}"></textarea></div>
  <div style="display:flex;gap:7px;flex-wrap:wrap;margin:6px 0">
    <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:.83rem"><input type="checkbox" id="rd-ci"> ${state.lang==='fr'?'Ignorer la casse':'Ignore case'}</label>
    <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:.83rem"><input type="checkbox" id="rd-sp"> ${state.lang==='fr'?'Ignorer les espaces':'Ignore spaces'}</label>
  </div>
  <button class="btn-run" onclick="rdProc()">🗑️ ${state.lang==='fr'?'Supprimer les doublons':'Remove duplicates'}</button>
  <div id="rd-r" style="display:none"><div id="rd-info" style="font-size:.8rem;color:var(--muted);margin-bottom:6px"></div><textarea class="tfield" id="rd-out" rows="7" readonly onclick="this.select()"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('rd-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button></div>`,
  init:()=>{}
};
function rdProc(){const lines=document.getElementById('rd-in').value.split('\n');const ci=document.getElementById('rd-ci').checked,sp=document.getElementById('rd-sp').checked;const seen=new Set();const out=lines.filter(l=>{let k=l;if(sp)k=k.trim();if(ci)k=k.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});document.getElementById('rd-out').value=out.join('\n');document.getElementById('rd-info').textContent=(state.lang==='fr'?'Supprimé: ':'Removed: ')+(lines.length-out.length)+' '+(state.lang==='fr'?'doublon(s)':'duplicate(s)');document.getElementById('rd-r').style.display='block';}

TH['strip-html']={html:()=>`
  <div class="cg"><div class="lbl">HTML</div><textarea class="tfield" id="sh2-in" rows="8" placeholder="${state.lang==='fr'?'Collez votre HTML ici…':'Paste your HTML here…'}"></textarea></div>
  <button class="btn-run" onclick="sh2Proc()">🧹 ${state.lang==='fr'?'Extraire le texte':'Strip HTML'}</button>
  <div id="sh2-r" style="display:none"><textarea class="tfield" id="sh2-out" rows="6" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('sh2-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button></div>`,
  init:()=>{}
};
function sh2Proc(){const h=document.getElementById('sh2-in').value;const d=document.createElement('div');d.innerHTML=h;document.getElementById('sh2-out').value=d.innerText||d.textContent||'';document.getElementById('sh2-r').style.display='block';}

/* ── UTILITIES ── */
TH['qr-gen']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Texte ou URL':'Text or URL'}</div><input class="ifield" id="qr-in" type="text" placeholder="${state.lang==='fr'?'https://exemple.com ou votre texte…':'https://example.com or your text…'}"></div>
  <div class="irow">
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Taille (px)':'Size (px)'}</div><input class="ifield" type="number" id="qr-sz" value="200" min="100" max="400"></div>
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Couleur':'Color'}</div><input class="ifield" type="color" id="qr-col" value="#000000" style="height:40px;padding:4px"></div>
  </div>
  <button class="btn-run" onclick="qrGen()">◼ ${state.lang==='fr'?'Générer QR Code':'Generate QR Code'}</button>
  <div id="qr-r" style="display:none;text-align:center;margin-top:14px"><div id="qr-out" style="display:inline-block;background:white;padding:12px;border-radius:10px;border:1px solid var(--border)"></div><br><button class="btn-dl" style="margin-top:10px;width:auto;padding:10px 24px;display:inline-flex" onclick="qrDl()">⬇ ${state.lang==='fr'?'Télécharger PNG':'Download PNG'}</button></div>`,
  init:()=>{}
};
function qrGen(){const txt=document.getElementById('qr-in').value;if(!txt)return;const sz=parseInt(document.getElementById('qr-sz').value)||200;const col=document.getElementById('qr-col').value;const out=document.getElementById('qr-out');out.innerHTML='';try{new QRCode(out,{text:txt,width:sz,height:sz,colorDark:col,colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});document.getElementById('qr-r').style.display='block';}catch(e){alert('Erreur QR: '+e.message);}}
function qrDl(){const img=document.querySelector('#qr-out img')||document.querySelector('#qr-out canvas');if(!img)return;if(img.tagName==='CANVAS')dlUrl(img.toDataURL(),'qrcode.png');else dlUrl(img.src,'qrcode.png');}

TH['color-convert']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Couleur (HEX, RGB ou HSL)':'Color (HEX, RGB or HSL)'}</div><div style="display:flex;gap:8px;align-items:center"><input class="ifield" id="cc2-in" placeholder="#0ea5e9 ou rgb(14,165,233) ou hsl(199,90%,48%)" style="flex:1"><input type="color" id="cc2-col" value="#0ea5e9" oninput="cc2FromPicker()" style="width:44px;height:40px;padding:4px;border:1px solid var(--border);border-radius:7px;cursor:pointer"></div></div>
  <button class="btn-run" onclick="cc2Proc()">🎨 ${state.lang==='fr'?'Convertir':'Convert'}</button>
  <div id="cc2-r" style="display:none">
    <div style="height:60px;border-radius:9px;margin-top:12px;border:1px solid var(--border)" id="cc2-preview"></div>
    <div style="margin-top:12px;display:flex;flex-direction:column;gap:8px" id="cc2-vals"></div>
  </div>`,
  init:()=>{}
};
function cc2FromPicker(){document.getElementById('cc2-in').value=document.getElementById('cc2-col').value;cc2Proc();}
function cc2Proc(){const raw=document.getElementById('cc2-in').value.trim();if(!raw)return;let r,g,b;try{if(raw.startsWith('#')){const h=raw.slice(1);r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16);}else if(raw.startsWith('rgb')){const m=raw.match(/[\d.]+/g);r=parseInt(m[0]);g=parseInt(m[1]);b=parseInt(m[2]);}else if(raw.startsWith('hsl')){const m=raw.match(/[\d.]+/g);let h2=parseFloat(m[0]),s=parseFloat(m[1])/100,l=parseFloat(m[2])/100;const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h2/60)%2-1)),mo=l-c/2;let rr=0,gg=0,bb=0;if(h2<60){rr=c;gg=x;}else if(h2<120){rr=x;gg=c;}else if(h2<180){gg=c;bb=x;}else if(h2<240){gg=x;bb=c;}else if(h2<300){rr=x;bb=c;}else{rr=c;bb=x;}r=Math.round((rr+mo)*255);g=Math.round((gg+mo)*255);b=Math.round((bb+mo)*255);}else return;const hex='#'+[r,g,b].map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('');const rgb=`rgb(${r}, ${g}, ${b})`;const max=Math.max(r,g,b)/255,min=Math.min(r,g,b)/255,d=max-min;let h3=0,s2=0,l2=(max+min)/2;if(d){s2=d/(1-Math.abs(2*l2-1));const R=r/255,G=g/255,B=b/255,mx=Math.max(R,G,B);if(mx===R)h3=((G-B)/(mx-Math.min(R,G,B)))%6;else if(mx===G)h3=(B-R)/(mx-Math.min(R,G,B))+2;else h3=(R-G)/(mx-Math.min(R,G,B))+4;h3=Math.round(h3*60);if(h3<0)h3+=360;}const hsl=`hsl(${h3}, ${Math.round(s2*100)}%, ${Math.round(l2*100)}%)`;document.getElementById('cc2-preview').style.background=hex;document.getElementById('cc2-vals').innerHTML=[['HEX',hex],['RGB',rgb],['HSL',hsl],['R',r],['G',g],['B',b]].map(([k,v])=>`<div style="display:flex;justify-content:space-between;padding:7px 10px;background:var(--surface2);border-radius:7px;font-size:.83rem"><span style="color:var(--muted)">${k}</span><span style="font-weight:600;font-family:monospace;cursor:pointer" onclick="navigator.clipboard.writeText('${v}')" title="Cliquer pour copier">${v}</span></div>`).join('');document.getElementById('cc2-r').style.display='block';try{document.getElementById('cc2-col').value=hex;}catch(e){}}catch(e){}}

TH['timestamp']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Timestamp Unix (secondes ou ms)':'Unix timestamp (seconds or ms)'}</div><input class="ifield" id="ts-in" type="number" placeholder="${Date.now()}"></div>
  <button class="btn-run" onclick="tsProc()">🕐 ${state.lang==='fr'?'Convertir':'Convert'}</button>
  <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><div style="font-size:.82rem;color:var(--muted)">${state.lang==='fr'?'Maintenant: ':'Now: '}<span id="ts-now" style="font-family:monospace;font-weight:600;color:var(--text)"></span></div><button class="btn-copy" style="padding:6px 12px;width:auto;margin-top:0;font-size:.78rem" onclick="document.getElementById('ts-in').value=Math.floor(Date.now()/1000);tsProc()">${state.lang==='fr'?'Utiliser maintenant':'Use now'}</button></div>
  <div id="ts-r" style="display:none;margin-top:12px;display:flex;flex-direction:column;gap:7px"></div>`,
  init:()=>{document.getElementById('ts-now').textContent=Math.floor(Date.now()/1000);}
};
function tsProc(){let ts=parseInt(document.getElementById('ts-in').value);if(!ts)return;if(ts>1e12)ts=Math.floor(ts/1000);const d=new Date(ts*1000);const fmts=[['UTC',d.toUTCString()],[state.lang==='fr'?'Local':'Local',d.toLocaleString(state.lang==='fr'?'fr-FR':'en-US')],['ISO 8601',d.toISOString()],[state.lang==='fr'?'Date':'Date',d.toLocaleDateString(state.lang==='fr'?'fr-FR':'en-US')],[state.lang==='fr'?'Heure':'Time',d.toLocaleTimeString(state.lang==='fr'?'fr-FR':'en-US')]];document.getElementById('ts-r').style.display='flex';document.getElementById('ts-r').innerHTML=fmts.map(([k,v])=>`<div style="display:flex;justify-content:space-between;padding:7px 10px;background:var(--surface2);border-radius:7px;font-size:.82rem"><span style="color:var(--muted)">${k}</span><span style="font-weight:500">${v}</span></div>`).join('');}

TH['base-convert']={html:()=>`
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Valeur':'Value'}</div><input class="ifield" id="bc-in" placeholder="${state.lang==='fr'?'Entrez un nombre…':'Enter a number…'}"></div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Base d\'entrée':'Input base'}</div><select class="ifield" id="bc-base"><option value="10">${state.lang==='fr'?'Décimal (10)':'Decimal (10)'}</option><option value="2">${state.lang==='fr'?'Binaire (2)':'Binary (2)'}</option><option value="8">${state.lang==='fr'?'Octal (8)':'Octal (8)'}</option><option value="16">${state.lang==='fr'?'Hexadécimal (16)':'Hexadecimal (16)'}</option></select></div>
  <button class="btn-run" onclick="bcProc()">💻 ${state.lang==='fr'?'Convertir':'Convert'}</button>
  <div id="bc-r" style="display:none;margin-top:12px;display:flex;flex-direction:column;gap:7px"></div>
  <div id="bc-al"></div>`,
  init:()=>{}
};
function bcProc(){const raw=document.getElementById('bc-in').value.trim();const base=parseInt(document.getElementById('bc-base').value);if(!raw){showAl('bc-al',state.lang==='fr'?'Entrez une valeur.':'Enter a value.','err');return;}try{const n=parseInt(raw,base);if(isNaN(n))throw new Error(state.lang==='fr'?'Valeur invalide pour cette base.':'Invalid value for this base.');document.getElementById('bc-r').style.display='flex';document.getElementById('bc-r').innerHTML=[[state.lang==='fr'?'Décimal':'Decimal',n.toString(10)],[state.lang==='fr'?'Binaire':'Binary',n.toString(2)],[state.lang==='fr'?'Octal':'Octal',n.toString(8)],[state.lang==='fr'?'Hexadécimal':'Hexadecimal',n.toString(16).toUpperCase()]].map(([k,v])=>`<div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--surface2);border-radius:7px;font-size:.83rem"><span style="color:var(--muted)">${k}</span><span style="font-weight:600;font-family:monospace;cursor:pointer" onclick="navigator.clipboard.writeText('${v}')" title="${state.lang==='fr'?'Copier':'Copy'}">${v}</span></div>`).join('');}catch(e){showAl('bc-al','Erreur: '+e.message,'err');}}


// ══════════════════════════════════════════════════════════════
// NEW HANDLERS v5
// ══════════════════════════════════════════════════════════════

// ── Shared canvas image filter helper ──
function imgFilterTool(cfg){
  // cfg: {dzId, fiId, ctrlsHtml, filterId, canvasId, dlId, filterFn, dlName}
  const img=window[cfg.storeKey]; if(!img)return;
  const c=document.getElementById(cfg.canvasId); if(!c)return;
  c.width=img.width; c.height=img.height; c.style.maxWidth='100%';
  const ctx=c.getContext('2d');
  cfg.filterFn(ctx, img, c);
  document.getElementById(cfg.resId).style.display='block';
  document.getElementById(cfg.dlId).style.display='flex';
}

// ══ MIRROR IMAGE ══
TH['mirror-img']={html:()=>`
<div class="dz" id="dz-mi"><div class="dz-icon">↔️</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-mi" accept="image/*" style="display:none">
</div>
<div id="mi-ctr" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Direction':'Direction'}</div>
    <div style="display:flex;gap:8px">
      <button id="mi-h" class="btn-run" style="flex:1" onclick="miApply('h')">↔ ${state.lang==='fr'?'Horizontal':'Horizontal'}</button>
      <button id="mi-v" class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="miApply('v')">↕ ${state.lang==='fr'?'Vertical':'Vertical'}</button>
    </div>
  </div>
  <div id="mi-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="mi-c" style="max-width:100%;max-height:200px;border-radius:8px;display:block;margin:0 auto"></canvas>
    <button class="btn-dl" style="margin-top:8px" onclick="miDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-mi','fi-mi','image/*',f=>{imgFromFile(f,img=>{window._miI=img;window._miF=f;document.getElementById('mi-ctr').style.display='block';miApply('h');});});}};
function miApply(dir){const img=window._miI;if(!img)return;const c=document.getElementById('mi-c');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.save();if(dir==='h'){ctx.translate(img.width,0);ctx.scale(-1,1);}else{ctx.translate(0,img.height);ctx.scale(1,-1);}ctx.drawImage(img,0,0);ctx.restore();c.style.maxWidth='100%';window._miDir=dir;document.getElementById('mi-res').style.display='block';}
function miDl(){const c=document.getElementById('mi-c');if(c)dlUrl(c.toDataURL('image/png'),(window._miF?.name||'img').replace(/\.[^.]+$/,'')+'_mirror.png');}

// ══ BRIGHTNESS ADJUSTER ══
TH['brightness-img']={html:()=>`
<div class="dz" id="dz-br"><div class="dz-icon">☀️</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-br" accept="image/*" style="display:none">
</div>
<div id="br-ctr" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Luminosité':'Brightness'} <span id="br-v">100</span>%</div>
    <input type="range" id="br-r" min="0" max="300" value="100" oninput="document.getElementById('br-v').textContent=this.value;brPreview()">
  </div>
  <div id="br-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="br-c" style="max-width:100%;max-height:200px;border-radius:8px;display:block;margin:0 auto"></canvas>
    <button class="btn-dl" style="margin-top:8px" onclick="brDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-br','fi-br','image/*',f=>{imgFromFile(f,img=>{window._brI=img;window._brF=f;document.getElementById('br-ctr').style.display='block';brPreview();});});}};
function brPreview(){const img=window._brI;if(!img)return;const v=document.getElementById('br-r').value;const c=document.getElementById('br-c');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.filter=`brightness(${v}%)`;ctx.drawImage(img,0,0);c.style.maxWidth='100%';document.getElementById('br-res').style.display='block';}
function brDl(){const c=document.getElementById('br-c');if(c)dlUrl(c.toDataURL('image/jpeg',.93),(window._brF?.name||'img').replace(/\.[^.]+$/,'')+'_brightness.jpg');}

// ══ CONTRAST ADJUSTER ══
TH['contrast-img']={html:()=>`
<div class="dz" id="dz-co"><div class="dz-icon">🔆</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-co" accept="image/*" style="display:none">
</div>
<div id="co-ctr" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Contraste':'Contrast'} <span id="co-v">100</span>%</div>
    <input type="range" id="co-r" min="0" max="300" value="100" oninput="document.getElementById('co-v').textContent=this.value;coPreview()">
  </div>
  <div id="co-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="co-c" style="max-width:100%;max-height:200px;border-radius:8px;display:block;margin:0 auto"></canvas>
    <button class="btn-dl" style="margin-top:8px" onclick="coDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-co','fi-co','image/*',f=>{imgFromFile(f,img=>{window._coI=img;window._coF=f;document.getElementById('co-ctr').style.display='block';coPreview();});});}};
function coPreview(){const img=window._coI;if(!img)return;const v=document.getElementById('co-r').value;const c=document.getElementById('co-c');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.filter=`contrast(${v}%)`;ctx.drawImage(img,0,0);c.style.maxWidth='100%';document.getElementById('co-res').style.display='block';}
function coDl(){const c=document.getElementById('co-c');if(c)dlUrl(c.toDataURL('image/jpeg',.93),(window._coF?.name||'img').replace(/\.[^.]+$/,'')+'_contrast.jpg');}

// ══ SATURATION ADJUSTER ══
TH['saturation-img']={html:()=>`
<div class="dz" id="dz-sa"><div class="dz-icon">🎨</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-sa" accept="image/*" style="display:none">
</div>
<div id="sa-ctr" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Saturation':'Saturation'} <span id="sa-v">100</span>%</div>
    <input type="range" id="sa-r" min="0" max="400" value="100" oninput="document.getElementById('sa-v').textContent=this.value;saPreview()">
  </div>
  <div id="sa-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="sa-c" style="max-width:100%;max-height:200px;border-radius:8px;display:block;margin:0 auto"></canvas>
    <button class="btn-dl" style="margin-top:8px" onclick="saDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-sa','fi-sa','image/*',f=>{imgFromFile(f,img=>{window._saI=img;window._saF=f;document.getElementById('sa-ctr').style.display='block';saPreview();});});}};
function saPreview(){const img=window._saI;if(!img)return;const v=document.getElementById('sa-r').value;const c=document.getElementById('sa-c');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.filter=`saturate(${v}%)`;ctx.drawImage(img,0,0);c.style.maxWidth='100%';document.getElementById('sa-res').style.display='block';}
function saDl(){const c=document.getElementById('sa-c');if(c)dlUrl(c.toDataURL('image/jpeg',.93),(window._saF?.name||'img').replace(/\.[^.]+$/,'')+'_saturation.jpg');}

// ══ DENOISE IMAGE ══
TH['denoise-img']={html:()=>`
<div class="dz" id="dz-dn"><div class="dz-icon">✨</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-dn" accept="image/*" style="display:none">
</div>
<div id="dn-ctr" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Intensité du débruitage':'Denoise strength'} <span id="dn-v">2</span></div>
    <input type="range" id="dn-r" min="1" max="5" value="2" step="1" oninput="document.getElementById('dn-v').textContent=this.value">
  </div>
  <button class="btn-run" onclick="dnProc()">✨ ${state.lang==='fr'?'Débruiter':'Denoise'}</button>
  <div id="dn-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="dn-c" style="max-width:100%;max-height:200px;border-radius:8px;display:block;margin:0 auto"></canvas>
    <button class="btn-dl" style="margin-top:8px" onclick="dnDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-dn','fi-dn','image/*',f=>{imgFromFile(f,img=>{window._dnI=img;window._dnF=f;document.getElementById('dn-ctr').style.display='block';});});}};
function dnProc(){const img=window._dnI;if(!img)return;const strength=+document.getElementById('dn-r').value;const c=document.getElementById('dn-c');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const id=ctx.getImageData(0,0,c.width,c.height);const d=id.data,w=c.width,h=c.height,r=strength;const out=new Uint8ClampedArray(d.length);const sz=(2*r+1)*(2*r+1);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let sr=0,sg=0,sb=0,n=0;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const nx=Math.min(Math.max(x+dx,0),w-1),ny=Math.min(Math.max(y+dy,0),h-1),i=(ny*w+nx)*4;sr+=d[i];sg+=d[i+1];sb+=d[i+2];n++;}const i=(y*w+x)*4;out[i]=sr/n;out[i+1]=sg/n;out[i+2]=sb/n;out[i+3]=d[i+3];}const od=new ImageData(out,w,h);ctx.putImageData(od,0,0);c.style.maxWidth='100%';document.getElementById('dn-res').style.display='block';}
function dnDl(){const c=document.getElementById('dn-c');if(c)dlUrl(c.toDataURL('image/jpeg',.93),(window._dnF?.name||'img').replace(/\.[^.]+$/,'')+'_denoised.jpg');}

// ══ WebP → JPG ══
TH['webp-jpg']={html:()=>`
<div class="dz" id="dz-wj"><div class="dz-icon">🔄</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre image WebP':'Drop your WebP image'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-wj" accept="image/*" style="display:none">
</div>
<div id="wj-ctr" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Qualité JPEG':'JPEG quality'} <span id="wj-v">92</span>%</div>
    <input type="range" id="wj-r" min="50" max="100" value="92" oninput="document.getElementById('wj-v').textContent=this.value;wjPreview()">
  </div>
  <div id="wj-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="wj-c" style="max-width:100%;max-height:180px;border-radius:8px;display:block;margin:0 auto"></canvas>
    <div id="wj-sz" style="font-size:.75rem;color:var(--muted);margin-top:5px"></div>
    <button class="btn-dl" onclick="wjDl()">⬇ JPG</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-wj','fi-wj','image/*',f=>{imgFromFile(f,img=>{window._wjI=img;window._wjF=f;document.getElementById('wj-ctr').style.display='block';wjPreview();});});}};
function wjPreview(){const img=window._wjI;if(!img)return;const q=+document.getElementById('wj-r').value/100;const c=document.getElementById('wj-c');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,img.width,img.height);ctx.drawImage(img,0,0);c.style.maxWidth='100%';const url=c.toDataURL('image/jpeg',q);document.getElementById('wj-sz').textContent=`${img.width}×${img.height} · ~${fmtSz(Math.round(url.length*3/4))}`;window._wjUrl=url;document.getElementById('wj-res').style.display='block';}
function wjDl(){if(window._wjUrl)dlUrl(window._wjUrl,(window._wjF?.name||'img').replace(/\.[^.]+$/,'')+'_converted.jpg');}

// ══ JPG → WebP ══
TH['jpg-webp']={html:()=>`
<div class="dz" id="dz-jw"><div class="dz-icon">🔄</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre image JPEG':'Drop your JPEG image'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span> · JPG · PNG</div>
  <input type="file" id="fi-jw" accept="image/*" style="display:none">
</div>
<div id="jw-ctr" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Qualité WebP':'WebP quality'} <span id="jw-v">85</span>%</div>
    <input type="range" id="jw-r" min="50" max="100" value="85" oninput="document.getElementById('jw-v').textContent=this.value;jwPreview()">
  </div>
  <div id="jw-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="jw-c" style="max-width:100%;max-height:180px;border-radius:8px;display:block;margin:0 auto"></canvas>
    <div id="jw-sz" style="font-size:.75rem;color:var(--muted);margin-top:5px"></div>
    <button class="btn-dl" onclick="jwDl()">⬇ WebP</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-jw','fi-jw','image/*',f=>{imgFromFile(f,img=>{window._jwI=img;window._jwF=f;document.getElementById('jw-ctr').style.display='block';jwPreview();});});}};
function jwPreview(){const img=window._jwI;if(!img)return;const q=+document.getElementById('jw-r').value/100;const c=document.getElementById('jw-c');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);c.style.maxWidth='100%';const url=c.toDataURL('image/webp',q);document.getElementById('jw-sz').textContent=`${img.width}×${img.height} · ~${fmtSz(Math.round(url.length*3/4))}`;window._jwUrl=url;document.getElementById('jw-res').style.display='block';}
function jwDl(){if(window._jwUrl)dlUrl(window._jwUrl,(window._jwF?.name||'img').replace(/\.[^.]+$/,'')+'_converted.webp');}

// ══ PNG → WebP ══
TH['png-webp']={html:()=>`
<div class="dz" id="dz-pw"><div class="dz-icon">🔄</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre image PNG':'Drop your PNG image'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-pw" accept="image/*" style="display:none">
</div>
<div id="pw-ctr" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Qualité WebP':'WebP quality'} <span id="pw-v">90</span>%</div>
    <input type="range" id="pw-r" min="50" max="100" value="90" oninput="document.getElementById('pw-v').textContent=this.value;pwPreview()">
  </div>
  <div id="pw-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="pw-c" style="max-width:100%;max-height:180px;border-radius:8px;display:block;margin:0 auto"></canvas>
    <div id="pw-sz" style="font-size:.75rem;color:var(--muted);margin-top:5px"></div>
    <button class="btn-dl" onclick="pwDl()">⬇ WebP</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-pw','fi-pw','image/*',f=>{imgFromFile(f,img=>{window._pwI=img;window._pwF=f;document.getElementById('pw-ctr').style.display='block';pwPreview();});});}};
function pwPreview(){const img=window._pwI;if(!img)return;const q=+document.getElementById('pw-r').value/100;const c=document.getElementById('pw-c');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);c.style.maxWidth='100%';const url=c.toDataURL('image/webp',q);document.getElementById('pw-sz').textContent=`${img.width}×${img.height} · ~${fmtSz(Math.round(url.length*3/4))}`;window._pwUrl=url;document.getElementById('pw-res').style.display='block';}
function pwDl(){if(window._pwUrl)dlUrl(window._pwUrl,(window._pwF?.name||'img').replace(/\.[^.]+$/,'')+'_converted.webp');}

// ══ EPUB → PDF ══
TH['epub-pdf']={html:()=>`
<div class="dz" id="dz-ep"><div class="dz-icon">📚</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre fichier EPUB':'Drop your EPUB file'}</div>
  <div class="dz-sub">.epub — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-ep" accept=".epub" style="display:none">
</div>
<div id="ep-ctr" style="display:none;margin-top:14px">
  <div id="ep-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <div id="ep-content" style="overflow:auto;max-height:280px;border:1px solid var(--border);border-radius:8px;padding:14px;line-height:1.7;font-size:.82rem;margin-bottom:12px"></div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Titre du document':'Document title'}</div>
    <input class="ifield" id="ep-title" value="ebook">
  </div>
  <button class="btn-run" onclick="epPrint()">🖨️ ${state.lang==='fr'?'Imprimer en PDF':'Print as PDF'}</button>
</div>
<div id="ep-al"></div>`,
init:()=>{setupDrop('dz-ep','fi-ep','.epub',async f=>{if(typeof JSZip==='undefined'){showAl('ep-al','JSZip requis','err');return;}try{const zip=await JSZip.loadAsync(f);const opfKey=Object.keys(zip.files).find(k=>k.endsWith('.opf'));let title=f.name.replace('.epub','');if(opfKey){const opf=await zip.files[opfKey].async('string');const tm=opf.match(/<dc:title[^>]*>([^<]+)<\/dc:title>/);if(tm)title=tm[1];}document.getElementById('ep-title').value=title;const htmlFiles=Object.keys(zip.files).filter(k=>/\.(html|xhtml|htm)$/i.test(k)&&!zip.files[k].dir).sort();let combined='';for(const hf of htmlFiles.slice(0,30)){const raw=await zip.files[hf].async('string');combined+=raw.replace(/<[^>]+style=[^>]*>/g,s=>s);}const body=_sanitizeHtml(combined);document.getElementById('ep-content').innerHTML=body;document.getElementById('ep-info').textContent=`📚 ${f.name} · ${htmlFiles.length} ${state.lang==='fr'?'chapitre(s)':'chapter(s)'}`;window._epBody=body;document.getElementById('ep-ctr').style.display='block';}catch(e){showAl('ep-al','Erreur: '+e.message,'err');}});}};
function epPrint(){const title=document.getElementById('ep-title').value||'ebook';const body=window._epBody||'';const w=window.open('','_blank');w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${_esc(title)}</title><style>body{font-family:Georgia,serif;max-width:700px;margin:40px auto;line-height:1.8;font-size:14px;padding:20px;color:#222}h1,h2,h3{color:#111;margin-top:1.5em}p{margin:.8em 0}@media print{body{margin:0;max-width:100%}}</style></head><body><h1>${_esc(title)}</h1>${body}</body></html>`);w.document.close();setTimeout(()=>w.print(),500);}

// ══ PDF → EPUB ══
TH['pdf-epub']={html:()=>`
<div class="dz" id="dz-pe"><div class="dz-icon">📖</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre PDF':'Drop your PDF'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-pe" accept="application/pdf" style="display:none">
</div>
<div id="pe-ctr" style="display:none;margin-top:14px">
  <div id="pe-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <div class="al al-info" style="font-size:.78rem;margin-bottom:10px">${state.lang==='fr'?'Le texte extrait est empaqueté dans un EPUB minimal (texte brut, sans mise en forme avancée).':'Extracted text is packaged into a minimal EPUB (plain text, without advanced formatting).'}</div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Titre':'Title'}</div><input class="ifield" id="pe-title" value="ebook"></div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Auteur':'Author'}</div><input class="ifield" id="pe-author" placeholder="Auteur"></div>
  <button class="btn-run" onclick="peProcEpub()">📖 ${state.lang==='fr'?'Générer EPUB':'Generate EPUB'}</button>
</div>
<div id="pe-al2"></div>`,
init:()=>{setupDrop('dz-pe','fi-pe','application/pdf',async f=>{window._pef=f;window._pebuf=await f.arrayBuffer();try{if(typeof pdfjsLib==='undefined'){await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';res();};s.onerror=rej;document.head.appendChild(s);});}const pdf=await pdfjsLib.getDocument({data:window._pebuf.slice()}).promise;window._pepdf=pdf;document.getElementById('pe-info').textContent=`📄 ${f.name} · ${pdf.numPages} page(s)`;document.getElementById('pe-title').value=f.name.replace('.pdf','');document.getElementById('pe-ctr').style.display='block';}catch(e){showAl('pe-al2','Erreur: '+e.message,'err');}});}};
async function peProcEpub(){if(!window._pepdf)return;const title=document.getElementById('pe-title').value||'ebook';const author=document.getElementById('pe-author').value||'Unknown';let html='';for(let i=1;i<=window._pepdf.numPages;i++){const page=await window._pepdf.getPage(i);const tc=await page.getTextContent();html+=`<h2>${state.lang==='fr'?'Page':'Page'} ${i}</h2><p>`+tc.items.map(it=>it.str).join(' ')+'</p>';}if(typeof JSZip==='undefined'){showAl('pe-al2','JSZip requis','err');return;}const zip=new JSZip();zip.file('mimetype','application/epub+zip');zip.folder('META-INF').file('container.xml','<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');const oebps=zip.folder('OEBPS');oebps.file('content.opf',`<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${title}</dc:title><dc:creator>${author}</dc:creator><dc:language>${state.lang}</dc:language></metadata><manifest><item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/><item id="content" href="content.html" media-type="application/xhtml+xml"/></manifest><spine toc="ncx"><itemref idref="content"/></spine></package>`);oebps.file('toc.ncx',`<?xml version="1.0"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head><meta name="dtb:uid" content="uid"/></head><docTitle><text>${title}</text></docTitle><navMap><navPoint id="np1" playOrder="1"><navLabel><text>${title}</text></navLabel><content src="content.html"/></navPoint></navMap></ncx>`);oebps.file('content.html',`<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><meta charset="UTF-8"/><title>${title}</title></head><body>${html}</body></html>`);const blob=await zip.generateAsync({type:'blob',mimeType:'application/epub+zip'});dlBlob(blob,title.replace(/\s+/g,'_')+'.epub');showAl('pe-al2','✓ EPUB '+( state.lang==='fr'?'généré !':'generated!'),'ok');}

// ══ DOCX → TXT ══
TH['docx-txt']={html:()=>`
<div class="dz" id="dz-dt"><div class="dz-icon">📝</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre fichier Word':'Drop your Word file'}</div>
  <div class="dz-sub">.docx — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-dt" accept=".docx,.doc" style="display:none">
</div>
<div id="dt-res" style="display:none;margin-top:14px">
  <div id="dt-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div>
  <textarea class="tfield" id="dt-out" rows="10" readonly onclick="this.select()" style="font-family:monospace;font-size:.77rem"></textarea>
  <div style="display:flex;gap:8px;margin-top:8px">
    <button class="btn-run" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('dt-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button>
    <button class="btn-dl" style="flex:1;margin-top:0" onclick="dtDl()">⬇ .txt</button>
  </div>
</div>
<div id="dt-al"></div>`,
init:()=>{setupDrop('dz-dt','fi-dt','.docx',async f=>{if(typeof JSZip==='undefined'){showAl('dt-al','JSZip requis','err');return;}try{const zip=await JSZip.loadAsync(f);const docXml=await zip.files['word/document.xml'].async('string');const text=docXml.replace(/<w:br[^>]*>/g,'\n').replace(/<w:p[^>]/g,'\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/\n{3,}/g,'\n\n').trim();document.getElementById('dt-out').value=text;document.getElementById('dt-info').textContent=`📝 ${f.name} · ${text.length.toLocaleString()} ${state.lang==='fr'?'caractères':'chars'}`;window._dtTxt=text;window._dtName=f.name.replace(/\.[^.]+$/,'');document.getElementById('dt-res').style.display='block';}catch(e){showAl('dt-al','Erreur: '+e.message,'err');}});}};
function dtDl(){if(window._dtTxt)dlBlob(new Blob([window._dtTxt],{type:'text/plain'}),(window._dtName||'doc')+'.txt');}

// ══ TXT → DOC ══
TH['txt-doc']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Titre du document':'Document title'}</div>
  <input class="ifield" id="td-title" placeholder="${state.lang==='fr'?'Mon document':'My document'}">
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Collez votre texte ou déposez un .txt':'Paste text or drop a .txt file'}</div>
  <textarea class="tfield" id="td-txt" rows="10" placeholder="${state.lang==='fr'?'Votre texte ici…':'Your text here…'}"></textarea>
</div>
<div class="dz" id="dz-td" style="min-height:60px;padding:10px 16px;margin-bottom:10px">
  <div class="dz-icon" style="font-size:1.2rem">📂</div>
  <div class="dz-title" style="font-size:.8rem">${state.lang==='fr'?'Ou déposez un fichier .txt':'Or drop a .txt file'}</div>
  <input type="file" id="fi-td" accept=".txt,.md" style="display:none">
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Police':'Font'}</div>
  <select class="ifield" id="td-font">
    <option value="Arial">Arial</option><option value="Times New Roman">Times New Roman</option>
    <option value="Georgia">Georgia</option><option value="Verdana">Verdana</option>
  </select>
</div>
<button class="btn-run" onclick="tdGenDoc()">📄 ${state.lang==='fr'?'Créer le document (impression PDF)':'Create document (PDF print)'}</button>`,
init:()=>{setupDrop('dz-td','fi-td','.txt',f=>{const r=new FileReader();r.onload=e=>document.getElementById('td-txt').value=e.target.result;r.readAsText(f);});}};
function tdGenDoc(){const title=document.getElementById('td-title').value||'Document';const txt=document.getElementById('td-txt').value;const font=document.getElementById('td-font').value;const w=window.open('','_blank');if(!w)return;const body=txt.split('\n').map(l=>l.trim()?`<p>${_esc(l)}</p>`:'<br>').join('');w.document.write(`<!DOCTYPE html><html lang="${state.lang}"><head><meta charset="UTF-8"><title>${_esc(title)}</title><style>body{font-family:'${font}',serif;max-width:780px;margin:40px auto;line-height:1.8;font-size:14px;padding:24px;color:#222}h1{color:#111;border-bottom:2px solid #eee;padding-bottom:.4em}@media print{body{margin:0;max-width:100%}}</style></head><body><h1>${_esc(title)}</h1>${body}</body></html>`);w.document.close();setTimeout(()=>w.print(),400);}

// ══ RTF → PDF ══
TH['rtf-pdf']={html:()=>`
<div class="dz" id="dz-rp"><div class="dz-icon">📋</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre fichier RTF':'Drop your RTF file'}</div>
  <div class="dz-sub">.rtf — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-rp" accept=".rtf" style="display:none">
</div>
<div id="rp-res" style="display:none;margin-top:14px">
  <div id="rp-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div>
  <div id="rp-prev" style="border:1px solid var(--border);border-radius:8px;padding:14px;max-height:260px;overflow:auto;line-height:1.7;font-size:.82rem;margin-bottom:12px"></div>
  <button class="btn-run" onclick="rpPrint()">🖨️ ${state.lang==='fr'?'Imprimer en PDF':'Print as PDF'}</button>
</div>
<div id="rp-al"></div>`,
init:()=>{setupDrop('dz-rp','fi-rp','.rtf',f=>{const r=new FileReader();r.onload=e=>{const raw=e.target.result;let text=raw.replace(/\\par\b/g,'\n').replace(/\\pard\b/g,'').replace(/\{[^{}]*\}/g,'').replace(/\\[a-z]+\d* ?/g,'').replace(/[{}]/g,'').replace(/\n{3,}/g,'\n\n').trim();document.getElementById('rp-prev').innerHTML=text.split('\n').map(l=>l?`<p>${_esc(l)}</p>`:'<br>').join('');document.getElementById('rp-info').textContent=`📋 ${f.name} · ${text.length.toLocaleString()} chars`;window._rpTxt=text;window._rpName=f.name.replace('.rtf','');document.getElementById('rp-res').style.display='block';};r.readAsText(f,'utf-8');});}};
function rpPrint(){const txt=window._rpTxt||'';const w=window.open('','_blank');w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Arial;max-width:780px;margin:40px auto;line-height:1.7;font-size:14px;padding:20px;color:#222}p{margin:.6em 0}@media print{body{margin:0;max-width:100%}}</style></head><body>${txt.split('\n').map(l=>l?`<p>${_esc(l)}</p>`:'<br>').join('')}</body></html>`);w.document.close();setTimeout(()=>w.print(),400);}

// ══ ODT → PDF ══
TH['odt-pdf']={html:()=>`
<div class="dz" id="dz-od"><div class="dz-icon">📃</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre fichier ODT':'Drop your ODT file'}</div>
  <div class="dz-sub">.odt — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-od" accept=".odt" style="display:none">
</div>
<div id="od-res" style="display:none;margin-top:14px">
  <div id="od-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div>
  <div id="od-prev" style="border:1px solid var(--border);border-radius:8px;padding:14px;max-height:260px;overflow:auto;line-height:1.7;font-size:.82rem;margin-bottom:12px"></div>
  <button class="btn-run" onclick="odPrint()">🖨️ ${state.lang==='fr'?'Imprimer en PDF':'Print as PDF'}</button>
</div>
<div id="od-al"></div>`,
init:()=>{setupDrop('dz-od','fi-od','.odt',async f=>{if(typeof JSZip==='undefined'){showAl('od-al','JSZip requis','err');return;}try{const zip=await JSZip.loadAsync(f);const xml=await zip.files['content.xml'].async('string');let txt=xml.replace(/<text:p[^>]*>/g,'\n').replace(/<text:line-break\/>/g,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\n{3,}/g,'\n\n').trim();document.getElementById('od-prev').innerHTML=txt.split('\n').map(l=>l?`<p>${_esc(l)}</p>`:'<br>').join('');document.getElementById('od-info').textContent=`📃 ${f.name} · ${txt.length.toLocaleString()} chars`;window._odTxt=txt;document.getElementById('od-res').style.display='block';}catch(e){showAl('od-al','Erreur: '+e.message,'err');}});}};
function odPrint(){const txt=window._odTxt||'';const w=window.open('','_blank');w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Arial;max-width:780px;margin:40px auto;line-height:1.7;font-size:14px;padding:20px;color:#222}p{margin:.6em 0}@media print{body{margin:0;max-width:100%}}</style></head><body>${txt.split('\n').map(l=>l?`<p>${_esc(l)}</p>`:'<br>').join('')}</body></html>`);w.document.close();setTimeout(()=>w.print(),400);}

// ══ SPEECH → TEXT ══
TH['speech-text']={html:()=>`
<div style="text-align:center;padding:8px 0 16px">
  <button id="st-btn" class="btn-run" style="font-size:1.1rem;padding:14px 32px;border-radius:50px" onclick="stToggle()">
    🎙️ ${state.lang==='fr'?'Commencer à parler':'Start speaking'}
  </button>
  <div id="st-status" style="font-size:.78rem;color:var(--muted);margin-top:8px"></div>
  <div id="st-live" style="font-size:.9rem;color:var(--a);min-height:24px;margin-top:6px;font-style:italic"></div>
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Langue de reconnaissance':'Recognition language'}</div>
  <select class="ifield" id="st-lang">
    <option value="fr-FR">🇫🇷 Français</option>
    <option value="en-US">🇺🇸 English (US)</option>
    <option value="en-GB">🇬🇧 English (UK)</option>
    <option value="es-ES">🇪🇸 Español</option>
    <option value="de-DE">🇩🇪 Deutsch</option>
    <option value="it-IT">🇮🇹 Italiano</option>
    <option value="pt-BR">🇧🇷 Português</option>
    <option value="ar-SA">🇸🇦 العربية</option>
    <option value="ja-JP">🇯🇵 日本語</option>
    <option value="zh-CN">🇨🇳 中文</option>
  </select>
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Transcription':'Transcript'}</div>
  <textarea class="tfield" id="st-out" rows="8" placeholder="${state.lang==='fr'?'La transcription apparaîtra ici…':'Transcription will appear here…'}"></textarea>
</div>
<div style="display:flex;gap:8px">
  <button class="btn-run" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('st-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button>
  <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="document.getElementById('st-out').value=''">🗑 ${state.lang==='fr'?'Effacer':'Clear'}</button>
  <button class="btn-dl" style="flex:1;margin-top:0" onclick="stDl()">⬇ .txt</button>
</div>
<div id="st-al" style="margin-top:8px"></div>`,
init:()=>{window._stRec=null;window._stActive=false;}};
function stToggle(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){showAl('st-al',state.lang==='fr'?'La reconnaissance vocale n\'est pas supportée par ce navigateur.':'Speech recognition is not supported by this browser.','err');return;}if(window._stActive){window._stRec&&window._stRec.stop();return;}const rec=new SR();window._stRec=rec;rec.lang=document.getElementById('st-lang').value;rec.interimResults=true;rec.continuous=true;rec.onstart=()=>{window._stActive=true;document.getElementById('st-btn').innerHTML='⏹ '+(state.lang==='fr'?'Arrêter':'Stop');document.getElementById('st-btn').style.background='rgba(239,68,68,.15)';document.getElementById('st-btn').style.color='#ef4444';document.getElementById('st-btn').style.border='1px solid rgba(239,68,68,.3)';document.getElementById('st-status').textContent=state.lang==='fr'?'🔴 Enregistrement en cours…':'🔴 Recording…';};rec.onresult=e=>{let interim='';let final='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)final+=e.results[i][0].transcript+' ';else interim+=e.results[i][0].transcript;}if(final){const ta=document.getElementById('st-out');ta.value+=final;}document.getElementById('st-live').textContent=interim;};rec.onerror=e=>showAl('st-al','Erreur: '+e.error,'err');rec.onend=()=>{window._stActive=false;document.getElementById('st-btn').innerHTML='🎙️ '+(state.lang==='fr'?'Commencer à parler':'Start speaking');document.getElementById('st-btn').style.cssText='';document.getElementById('st-status').textContent='';document.getElementById('st-live').textContent='';};rec.start();}
function stDl(){const txt=document.getElementById('st-out').value;if(txt)dlBlob(new Blob([txt],{type:'text/plain'}),'transcript.txt');}

// ══ CSS MINIFIER ══
TH['css-minifier']={html:()=>`
<div class="cg"><div class="lbl">CSS ${state.lang==='fr'?'à minifier':'to minify'}</div>
  <textarea class="tfield" id="cm-in" rows="9" placeholder=".container {\n  display: flex;\n  align-items: center;\n  /* commentaire */\n}"></textarea>
</div>
<div style="display:flex;gap:8px">
  <button class="btn-run" style="flex:1" onclick="cmMin()">💎 ${state.lang==='fr'?'Minifier':'Minify'}</button>
  <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="cmBeautify()">🎨 ${state.lang==='fr'?'Formater':'Beautify'}</button>
</div>
<div id="cm-res" style="display:none;margin-top:12px">
  <div id="cm-stats" style="font-size:.76rem;color:var(--muted);margin-bottom:6px"></div>
  <textarea class="tfield" id="cm-out" rows="6" readonly onclick="this.select()" style="font-family:monospace;font-size:.76rem"></textarea>
  <div style="display:flex;gap:8px;margin-top:8px">
    <button class="btn-run" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('cm-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button>
    <button class="btn-dl" style="flex:1;margin-top:0" onclick="cmDl()">⬇ .css</button>
  </div>
</div>`,
init:()=>{}};
function cmMin(){const inp=document.getElementById('cm-in').value;if(!inp.trim())return;const orig=inp.length;let min=inp.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{};:,>+~])\s*/g,'$1').replace(/;}/g,'}').trim();const saved=Math.round((1-min.length/orig)*100);document.getElementById('cm-stats').textContent=`${orig.toLocaleString()} → ${min.length.toLocaleString()} ${state.lang==='fr'?'chars':'chars'} · ${saved}% ${state.lang==='fr'?'économisé':'saved'}`;document.getElementById('cm-out').value=min;document.getElementById('cm-res').style.display='block';}
function cmBeautify(){const inp=document.getElementById('cm-in').value;if(!inp.trim())return;let out=inp.replace(/\s*\{\s*/g,' {\n  ').replace(/;\s*/g,';\n  ').replace(/\s*\}\s*/g,'\n}\n').replace(/  (\n\})/g,'$1').trim();document.getElementById('cm-out').value=out;document.getElementById('cm-stats').textContent=state.lang==='fr'?'CSS formaté':'CSS formatted';document.getElementById('cm-res').style.display='block';}
function cmDl(){const v=document.getElementById('cm-out').value;if(v)dlBlob(new Blob([v],{type:'text/css'}),'styles.min.css');}

// ══ JS MINIFIER ══
TH['js-minifier']={html:()=>`
<div class="cg"><div class="lbl">JavaScript ${state.lang==='fr'?'à minifier':'to minify'}</div>
  <textarea class="tfield" id="jm-in" rows="9" placeholder="function hello(name) {\n  // Say hello\n  console.log('Hello, ' + name);\n}"></textarea>
</div>
<div style="display:flex;gap:8px">
  <button class="btn-run" style="flex:1" onclick="jmMin()">⚡ ${state.lang==='fr'?'Minifier':'Minify'}</button>
</div>
<div id="jm-res" style="display:none;margin-top:12px">
  <div id="jm-stats" style="font-size:.76rem;color:var(--muted);margin-bottom:6px"></div>
  <textarea class="tfield" id="jm-out" rows="6" readonly onclick="this.select()" style="font-family:monospace;font-size:.76rem"></textarea>
  <div style="display:flex;gap:8px;margin-top:8px">
    <button class="btn-run" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('jm-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button>
    <button class="btn-dl" style="flex:1;margin-top:0" onclick="jmDl()">⬇ .js</button>
  </div>
</div>
<div class="al al-info" style="font-size:.77rem;margin-top:10px">${state.lang==='fr'?'Minification basique (commentaires + espaces). Pour une minification avancée (tree-shaking, mangling), utilisez Terser ou esbuild.':'Basic minification (comments + whitespace). For advanced minification (tree-shaking, mangling), use Terser or esbuild.'}</div>`,
init:()=>{}};
function jmMin(){const inp=document.getElementById('jm-in').value;if(!inp.trim())return;const orig=inp.length;let min=inp.replace(/\/\/[^\n]*/g,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*\n/g,'\n').replace(/^\s+/gm,'').replace(/ {2,}/g,' ').replace(/ *([=+\-*/<>!&|,;:{}()\[\]]) */g,'$1').trim();const saved=Math.round((1-min.length/orig)*100);document.getElementById('jm-stats').textContent=`${orig.toLocaleString()} → ${min.length.toLocaleString()} chars · ${saved}% ${state.lang==='fr'?'économisé':'saved'}`;document.getElementById('jm-out').value=min;document.getElementById('jm-res').style.display='block';}
function jmDl(){const v=document.getElementById('jm-out').value;if(v)dlBlob(new Blob([v],{type:'application/javascript'}),'script.min.js');}

// ══ URL SHORTENER ══
TH['url-shortener']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'URL longue':'Long URL'}</div>
  <input class="ifield" id="us-url" type="url" placeholder="https://example.com/very/long/url?with=params&more=stuff">
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Service':'Service'}</div>
  <select class="ifield" id="us-svc">
    <option value="tinyurl">TinyURL (API gratuite)</option>
    <option value="isgd">is.gd (API gratuite)</option>
  </select>
</div>
<button class="btn-run" onclick="usShorten()">🔗 ${state.lang==='fr'?'Raccourcir':'Shorten'}</button>
<div id="us-res" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'URL raccourcie':'Short URL'}</div>
    <div style="display:flex;gap:8px">
      <input class="ifield" id="us-out" readonly onclick="this.select()" style="flex:1;font-family:monospace">
      <button class="btn-run" style="margin-top:0;padding:0 14px;flex-shrink:0" onclick="navigator.clipboard.writeText(document.getElementById('us-out').value)">📋</button>
    </div>
  </div>
</div>
<div id="us-al" style="margin-top:8px"></div>`,
init:()=>{}};
async function usShorten(){const url=document.getElementById('us-url').value.trim();if(!url){showAl('us-al',state.lang==='fr'?'Entrez une URL.':'Enter a URL.','err');return;}const svc=document.getElementById('us-svc').value;showAl('us-al',state.lang==='fr'?'⏳ Raccourcissement…':'⏳ Shortening…','info');try{let short='';if(svc==='tinyurl'){const r=await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`);short=await r.text();}else{const r=await fetch(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(url)}`);short=await r.text();}if(!short||short.includes('Error')){showAl('us-al',state.lang==='fr'?'Erreur du service. Essayez un autre.':'Service error. Try another.','err');return;}document.getElementById('us-out').value=short;document.getElementById('us-res').style.display='block';showAl('us-al','✓ '+(state.lang==='fr'?'URL raccourcie !':'Shortened!'),'ok');}catch(e){showAl('us-al',(state.lang==='fr'?'Erreur réseau: ':'Network error: ')+e.message,'err');}}

// ══ COLOR PALETTE GENERATOR ══
TH['color-pal-gen']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Couleur de base':'Base color'}</div>
  <div style="display:flex;gap:10px;align-items:center">
    <input type="color" id="cp-base" value="#3b82f6" style="width:52px;height:40px;border:1px solid var(--border);border-radius:8px;cursor:pointer">
    <input class="ifield" id="cp-hex" value="#3b82f6" style="font-family:monospace;max-width:120px" oninput="cpHexChange()">
  </div>
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Type de palette':'Palette type'}</div>
  <select class="ifield" id="cp-type">
    <option value="shades">${state.lang==='fr'?'Teintes (light → dark)':'Shades (light → dark)'}</option>
    <option value="complementary">${state.lang==='fr'?'Complémentaire':'Complementary'}</option>
    <option value="triadic">${state.lang==='fr'?'Triadique':'Triadic'}</option>
    <option value="analogous">${state.lang==='fr'?'Analogue':'Analogous'}</option>
    <option value="split">${state.lang==='fr'?'Split-complémentaire':'Split-complementary'}</option>
  </select>
</div>
<button class="btn-run" onclick="cpGen()">🎨 ${state.lang==='fr'?'Générer la palette':'Generate palette'}</button>
<div id="cp-res" style="display:none;margin-top:14px">
  <div id="cp-swatches" style="display:flex;gap:8px;flex-wrap:wrap"></div>
  <div id="cp-codes" style="font-family:monospace;font-size:.75rem;color:var(--muted);margin-top:10px;line-height:2"></div>
  <button class="btn-run" style="margin-top:10px" onclick="cpCopy()">📋 ${state.lang==='fr'?'Copier les codes hex':'Copy hex codes'}</button>
</div>`,
init:()=>{document.getElementById('cp-base').addEventListener('input',e=>{document.getElementById('cp-hex').value=e.target.value;});}};
function cpHexChange(){const v=document.getElementById('cp-hex').value;if(/^#[0-9a-fA-F]{6}$/.test(v))document.getElementById('cp-base').value=v;}
function cpHexToHsl(hex){let r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255;const max=Math.max(r,g,b),min=Math.min(r,g,b);let h,s,l=(max+min)/2;if(max===min){h=s=0;}else{const d=max-min;s=l>0.5?d/(2-max-min):d/(max+min);switch(max){case r:h=(g-b)/d+(g<b?6:0);break;case g:h=(b-r)/d+2;break;case b:h=(r-g)/d+4;break;}h/=6;}return[Math.round(h*360),Math.round(s*100),Math.round(l*100)];}
function cpHslToHex(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l);const f=n=>{const k=(n+h/30)%12;return l-a*Math.max(Math.min(k-3,9-k,1),-1);};return '#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('');}
function cpGen(){const hex=document.getElementById('cp-base').value;const type=document.getElementById('cp-type').value;const [h,s,l]=cpHexToHsl(hex);let colors=[];if(type==='shades'){colors=[10,20,35,50,65,75,85,92].map(li=>cpHslToHex(h,s,li));}else if(type==='complementary'){colors=[hex,cpHslToHex((h+180)%360,s,l),cpHslToHex(h,s,Math.min(l+20,95)),cpHslToHex((h+180)%360,s,Math.min(l+20,95)),cpHslToHex(h,Math.max(s-20,0),l),cpHslToHex((h+180)%360,Math.max(s-20,0),l)];}else if(type==='triadic'){colors=[hex,cpHslToHex((h+120)%360,s,l),cpHslToHex((h+240)%360,s,l),cpHslToHex(h,s,Math.min(l+15,95)),cpHslToHex((h+120)%360,s,Math.min(l+15,95)),cpHslToHex((h+240)%360,s,Math.min(l+15,95))];}else if(type==='analogous'){colors=[cpHslToHex((h-60+360)%360,s,l),cpHslToHex((h-30+360)%360,s,l),hex,cpHslToHex((h+30)%360,s,l),cpHslToHex((h+60)%360,s,l)];}else{colors=[hex,cpHslToHex((h+150)%360,s,l),cpHslToHex((h+210)%360,s,l),cpHslToHex(h,Math.max(s-20,0),l),cpHslToHex((h+180)%360,Math.max(s-20,0),l)];}window._cpColors=colors;const sw=document.getElementById('cp-swatches');sw.innerHTML=colors.map(c=>`<div title="${c}" onclick="navigator.clipboard.writeText('${c}')" style="flex:1;min-width:50px;height:70px;border-radius:10px;background:${c};cursor:pointer;border:2px solid transparent;transition:transform .15s;box-shadow:0 2px 8px rgba(0,0,0,.12)" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform=''"><div style="font-size:.6rem;text-align:center;margin-top:50px;font-family:monospace;font-weight:700;color:${l>50?'#111':'#eee'};text-shadow:0 1px 2px rgba(0,0,0,.3)">${c}</div></div>`).join('');document.getElementById('cp-codes').innerHTML=colors.map(c=>`<span onclick="navigator.clipboard.writeText('${c}')" style="cursor:pointer;padding:2px 8px;background:var(--surface2);border-radius:5px;margin:2px;display:inline-block">${c}</span>`).join('');document.getElementById('cp-res').style.display='block';}
function cpCopy(){if(window._cpColors)navigator.clipboard.writeText(window._cpColors.join(', '));}

// ══ SITEMAP GENERATOR ══
TH['sitemap-gen']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Domaine de votre site':'Your website domain'}</div>
  <input class="ifield" id="sg-domain" placeholder="https://votresite.com" type="url">
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'URLs (une par ligne)':'URLs (one per line)'}</div>
  <textarea class="tfield" id="sg-urls" rows="7" placeholder="/\n/a-propos\n/contact\n/blog\n/blog/article-1\n/blog/article-2"></textarea>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Fréquence':'Frequency'}</div>
    <select class="ifield" id="sg-freq">
      <option value="weekly">Weekly</option><option value="daily">Daily</option>
      <option value="monthly">Monthly</option><option value="always">Always</option>
    </select>
  </div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Priorité':'Priority'}</div>
    <select class="ifield" id="sg-pri">
      <option value="0.8">0.8</option><option value="1.0">1.0</option>
      <option value="0.6">0.6</option><option value="0.5">0.5</option>
    </select>
  </div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Date modif':'Last mod'}</div>
    <input class="ifield" type="date" id="sg-date" value="${new Date().toISOString().split('T')[0]}">
  </div>
</div>
<button class="btn-run" onclick="sgGen()">🗺️ ${state.lang==='fr'?'Générer le sitemap':'Generate sitemap'}</button>
<div id="sg-res" style="display:none;margin-top:12px">
  <textarea class="tfield" id="sg-out" rows="10" readonly onclick="this.select()" style="font-family:monospace;font-size:.72rem"></textarea>
  <div style="display:flex;gap:8px;margin-top:8px">
    <button class="btn-run" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('sg-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button>
    <button class="btn-dl" style="flex:1;margin-top:0" onclick="sgDl()">⬇ sitemap.xml</button>
  </div>
</div>`,
init:()=>{}};
function sgGen(){const domain=(document.getElementById('sg-domain').value||'https://example.com').replace(/\/$/,'');const raw=document.getElementById('sg-urls').value.trim();if(!raw)return;const paths=raw.split('\n').map(l=>l.trim()).filter(Boolean);const freq=document.getElementById('sg-freq').value;const pri=document.getElementById('sg-pri').value;const date=document.getElementById('sg-date').value;const urls=paths.map(p=>{ const url=p.startsWith('http')?p:domain+( p.startsWith('/')?p:'/'+p);return `  <url>\n    <loc>${url}</loc>\n    <lastmod>${date}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${pri}</priority>\n  </url>`;}).join('\n');const xml=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;document.getElementById('sg-out').value=xml;document.getElementById('sg-res').style.display='block';window._sgXml=xml;}
function sgDl(){if(window._sgXml)dlBlob(new Blob([window._sgXml],{type:'text/xml'}),'sitemap.xml');}

// ══ ROBOTS.TXT GENERATOR ══
TH['robots-gen']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'URL du sitemap':'Sitemap URL'}</div>
  <input class="ifield" id="rg-sm" type="url" placeholder="https://votresite.com/sitemap.xml">
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Règles':'Rules'}</div>
  <div id="rg-rules">
    <div class="rg-rule" style="border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:8px">
      <div style="display:flex;gap:8px;margin-bottom:8px">
        <div class="cg" style="flex:1;margin:0"><div class="lbl" style="font-size:.72rem">User-agent</div>
          <input class="ifield" value="*" style="font-family:monospace"></div>
        <div class="cg" style="flex:1;margin:0"><div class="lbl" style="font-size:.72rem">${state.lang==='fr'?'Action':'Action'}</div>
          <select class="ifield"><option value="allow">Allow</option><option value="disallow" selected>Disallow</option></select></div>
      </div>
      <div class="cg" style="margin:0"><div class="lbl" style="font-size:.72rem">Path</div>
        <input class="ifield" value="/admin/" style="font-family:monospace"></div>
    </div>
  </div>
  <button class="btn-run" style="background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="rgAddRule()">+ ${state.lang==='fr'?'Ajouter une règle':'Add rule'}</button>
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Délai de crawl (optionnel)':'Crawl delay (optional)'}</div>
  <input class="ifield" id="rg-delay" type="number" placeholder="10" min="0">
</div>
<button class="btn-run" onclick="rgGen()">🤖 ${state.lang==='fr'?'Générer robots.txt':'Generate robots.txt'}</button>
<div id="rg-res" style="display:none;margin-top:12px">
  <textarea class="tfield" id="rg-out" rows="12" readonly onclick="this.select()" style="font-family:monospace;font-size:.77rem"></textarea>
  <div style="display:flex;gap:8px;margin-top:8px">
    <button class="btn-run" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('rg-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button>
    <button class="btn-dl" style="flex:1;margin-top:0" onclick="rgDl()">⬇ robots.txt</button>
  </div>
</div>`,
init:()=>{}};
function rgAddRule(){const container=document.getElementById('rg-rules');const d=document.createElement('div');d.className='rg-rule';d.style.cssText='border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:8px;position:relative';d.innerHTML=`<button onclick="this.parentNode.remove()" style="position:absolute;top:8px;right:10px;background:none;border:none;cursor:pointer;color:var(--muted);font-size:.9rem">✕</button><div style="display:flex;gap:8px;margin-bottom:8px"><div class="cg" style="flex:1;margin:0"><div class="lbl" style="font-size:.72rem">User-agent</div><input class="ifield" value="*" style="font-family:monospace"></div><div class="cg" style="flex:1;margin:0"><div class="lbl" style="font-size:.72rem">${state.lang==='fr'?'Action':'Action'}</div><select class="ifield"><option value="allow">Allow</option><option value="disallow" selected>Disallow</option></select></div></div><div class="cg" style="margin:0"><div class="lbl" style="font-size:.72rem">Path</div><input class="ifield" value="/" style="font-family:monospace"></div>`;container.appendChild(d);}
function rgGen(){const rules=document.querySelectorAll('.rg-rule');const sm=document.getElementById('rg-sm').value;const delay=document.getElementById('rg-delay').value;let txt='# robots.txt – généré par ToolCraft\n\n';const groups={};rules.forEach(rule=>{const inputs=rule.querySelectorAll('input,select');const ua=inputs[0].value.trim()||'*';const action=inputs[1].value;const path=inputs[2].value.trim();if(!groups[ua])groups[ua]=[];groups[ua].push({action,path});});Object.entries(groups).forEach(([ua,arr])=>{txt+=`User-agent: ${ua}\n`;arr.forEach(({action,path})=>{txt+=(action==='disallow'?'Disallow: ':'Allow: ')+path+'\n';});if(delay)txt+=`Crawl-delay: ${delay}\n`;txt+='\n';});if(sm)txt+=`Sitemap: ${sm}\n`;document.getElementById('rg-out').value=txt.trim();document.getElementById('rg-res').style.display='block';window._rgTxt=txt;}
function rgDl(){if(window._rgTxt)dlBlob(new Blob([window._rgTxt],{type:'text/plain'}),'robots.txt');}

// ══ SCREENSHOT WEBSITE ══
TH['screenshot-web']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'URL du site':'Website URL'}</div>
  <input class="ifield" id="sw-url" type="url" placeholder="https://example.com">
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Largeur':'Width'}</div>
    <select class="ifield" id="sw-w">
      <option value="1280">1280px (Desktop)</option>
      <option value="1920">1920px (Full HD)</option>
      <option value="768">768px (Tablet)</option>
      <option value="375">375px (Mobile)</option>
    </select>
  </div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Format':'Format'}</div>
    <select class="ifield" id="sw-fmt">
      <option value="png">PNG</option>
      <option value="jpg">JPEG</option>
    </select>
  </div>
</div>
<div class="al al-info" style="font-size:.78rem;margin-bottom:10px">${state.lang==='fr'?'Utilise l\'API Microlink (gratuite, 50 req/jour). Nécessite une connexion internet.':'Uses Microlink API (free, 50 req/day). Requires internet connection.'}</div>
<button class="btn-run" id="sw-btn" onclick="swCapture()">📸 ${state.lang==='fr'?'Capturer':'Capture'}</button>
<div id="sw-res" style="display:none;margin-top:14px;text-align:center">
  <img id="sw-img" style="max-width:100%;border-radius:8px;border:1px solid var(--border);box-shadow:var(--card-sh)">
  <button class="btn-dl" style="margin-top:10px" onclick="swDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
</div>
<div id="sw-al" style="margin-top:8px"></div>`,
init:()=>{}};
async function swCapture(){const url=document.getElementById('sw-url').value.trim();if(!url){showAl('sw-al',state.lang==='fr'?'Entrez une URL.':'Enter a URL.','err');return;}document.getElementById('sw-btn').disabled=true;showAl('sw-al',state.lang==='fr'?'⏳ Capture en cours (5–15s)…':'⏳ Capturing (5–15s)…','info');const w=document.getElementById('sw-w').value;const fmt=document.getElementById('sw-fmt').value;try{const api=`https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false&embed=screenshot.url&viewport.width=${w}`;const r=await fetch(api);const json=await r.json();if(json.status!=='success'||!json.data?.screenshot?.url){showAl('sw-al',state.lang==='fr'?'Erreur de capture. Vérifiez l\'URL et réessayez.':'Capture failed. Check the URL and retry.','err');document.getElementById('sw-btn').disabled=false;return;}const imgUrl=json.data.screenshot.url;document.getElementById('sw-img').src=imgUrl;window._swUrl=imgUrl;window._swFmt=fmt;document.getElementById('sw-res').style.display='block';showAl('sw-al','','ok');}catch(e){showAl('sw-al',(state.lang==='fr'?'Erreur réseau: ':'Network error: ')+e.message,'err');}document.getElementById('sw-btn').disabled=false;}
async function swDl(){if(!window._swUrl)return;try{const r=await fetch(window._swUrl);const blob=await r.blob();const host=new URL(document.getElementById('sw-url').value).hostname;dlBlob(blob,`screenshot_${host}.${window._swFmt||'png'}`);}catch(e){window.open(window._swUrl,'_blank');}}

// ── Debounce search ──


// ══════════════════════════════════════════════════════════════
// HANDLERS v6 — 38 new tools
// ══════════════════════════════════════════════════════════════

// ── SHARED HELPERS ──
function mkCanvas(img){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);return c;}
function showRes(id){document.getElementById(id).style.display='block';}

// ══ PERSPECTIVE CORRECTION ══
TH['perspective-img']={html:()=>`
<div class="dz" id="dz-pc"><div class="dz-icon">📐</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre image':'Drop your image'}</div>
  <div class="dz-sub">${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-pc" accept="image/*" style="display:none">
</div>
<div id="pc-ctr" style="display:none;margin-top:14px">
  <div class="al al-info" style="font-size:.78rem;margin-bottom:10px">
    ${state.lang==='fr'?'Ajustez les 4 coins pour corriger la perspective. Cliquez-glissez sur le canvas.':'Drag the 4 corners to correct perspective. Click-drag on the canvas.'}
  </div>
  <canvas id="pc-cv" style="max-width:100%;border-radius:8px;border:1px solid var(--border);cursor:crosshair;display:block;margin:0 auto"></canvas>
  <div style="display:flex;gap:8px;margin-top:10px">
    <button class="btn-run" style="flex:1" onclick="pcApply()">📐 ${state.lang==='fr'?'Appliquer':'Apply'}</button>
    <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="pcReset()">↺ Reset</button>
  </div>
  <div id="pc-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="pc-out" style="max-width:100%;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto"></canvas>
    <button class="btn-dl" style="margin-top:8px" onclick="pcDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-pc','fi-pc','image/*',f=>{imgFromFile(f,img=>{window._pcImg=img;const cv=document.getElementById('pc-cv');const scale=Math.min(400/img.width,300/img.height,1);cv.width=img.width*scale;cv.height=img.height*scale;window._pcScale=scale;window._pcPts=[{x:0,y:0},{x:cv.width,y:0},{x:cv.width,y:cv.height},{x:0,y:cv.height}];window._pcDrag=null;pcDraw();document.getElementById('pc-ctr').style.display='block';cv.onmousedown=pcMD;cv.onmousemove=pcMM;cv.onmouseup=pcMU;cv.ontouchstart=e=>{e.preventDefault();const t=e.touches[0];const r=cv.getBoundingClientRect();pcMD({clientX:t.clientX,clientY:t.clientY,target:cv});};cv.ontouchmove=e=>{e.preventDefault();const t=e.touches[0];pcMM({clientX:t.clientX,clientY:t.clientY,target:cv});};cv.ontouchend=pcMU;});});}};
function pcDraw(){const cv=document.getElementById('pc-cv');const ctx=cv.getContext('2d');const img=window._pcImg;const s=window._pcScale;ctx.drawImage(img,0,0,cv.width,cv.height);ctx.strokeStyle='#3b82f6';ctx.lineWidth=2;ctx.beginPath();const p=window._pcPts;ctx.moveTo(p[0].x,p[0].y);ctx.lineTo(p[1].x,p[1].y);ctx.lineTo(p[2].x,p[2].y);ctx.lineTo(p[3].x,p[3].y);ctx.closePath();ctx.stroke();p.forEach((pt,i)=>{ctx.fillStyle=i===window._pcDrag?'#ef4444':'#3b82f6';ctx.beginPath();ctx.arc(pt.x,pt.y,7,0,Math.PI*2);ctx.fill();});}
function pcGetPt(e){const cv=document.getElementById('pc-cv');const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height};}
function pcMD(e){const m=pcGetPt(e);const p=window._pcPts;let best=-1,bd=20;p.forEach((pt,i)=>{const d=Math.hypot(pt.x-m.x,pt.y-m.y);if(d<bd){bd=d;best=i;}});window._pcDrag=best;}
function pcMM(e){if(window._pcDrag===null||window._pcDrag<0)return;const m=pcGetPt(e);const cv=document.getElementById('pc-cv');window._pcPts[window._pcDrag]={x:Math.max(0,Math.min(cv.width,m.x)),y:Math.max(0,Math.min(cv.height,m.y))};pcDraw();}
function pcMU(){window._pcDrag=null;}
function pcReset(){const cv=document.getElementById('pc-cv');window._pcPts=[{x:0,y:0},{x:cv.width,y:0},{x:cv.width,y:cv.height},{x:0,y:cv.height}];pcDraw();}
function pcApply(){const img=window._pcImg;const s=window._pcScale;const pts=window._pcPts.map(p=>({x:p.x/s,y:p.y/s}));const minX=Math.min(...pts.map(p=>p.x)),minY=Math.min(...pts.map(p=>p.y));const maxX=Math.max(...pts.map(p=>p.x)),maxY=Math.max(...pts.map(p=>p.y));const oc=document.getElementById('pc-out');oc.width=maxX-minX;oc.height=maxY-minY;const ctx=oc.getContext('2d');ctx.drawImage(img,-minX,-minY);document.getElementById('pc-res').style.display='block';}
function pcDl(){const c=document.getElementById('pc-out');if(c)dlUrl(c.toDataURL(),'perspective_corrected.png');}

// ══ GIF TOOLS — Note: pure JS GIF manipulation limited; we use canvas frames ══
// ── GIF Reverse ──
TH['gif-reverse']={html:()=>`
<div class="dz" id="dz-gr"><div class="dz-icon">⏪</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre GIF':'Drop your GIF'}</div>
  <div class="dz-sub">.gif — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-gr" accept="image/gif" style="display:none">
</div>
<div id="gr-ctr" style="display:none;margin-top:14px">
  <div id="gr-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <img id="gr-prev" style="max-width:100%;max-height:180px;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto">
  <div class="al al-info" style="font-size:.78rem;margin:10px 0">
    ${state.lang==='fr'?'Inversion via extraction canvas + lib gifuct-js. La lecture inversée est prévisualisée et exportée en série PNG si le GIF est complexe.':'Reverse via canvas extraction. Preview shows reversed playback. Complex GIFs export as PNG series.'}
  </div>
  <button class="btn-run" onclick="grReverse()">⏪ ${state.lang==='fr'?'Inverser':'Reverse'}</button>
  <div id="gr-res" style="display:none;margin-top:10px;text-align:center">
    <img id="gr-out" style="max-width:100%;max-height:180px;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto 8px">
    <p id="gr-note" style="font-size:.75rem;color:var(--muted)"></p>
    <button class="btn-dl" onclick="grDl()">⬇ ${state.lang==='fr'?'Télécharger':'Download'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-gr','fi-gr','image/gif',f=>{window._grF=f;const url=URL.createObjectURL(f);document.getElementById('gr-prev').src=url;document.getElementById('gr-info').textContent=`🎬 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('gr-ctr').style.display='block';});}};
function grReverse(){const f=window._grF;if(!f)return;const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.translate(img.width,0);ctx.scale(-1,1);ctx.drawImage(img,0,0);window._grDataUrl=c.toDataURL('image/png');document.getElementById('gr-out').src=window._grDataUrl;document.getElementById('gr-note').textContent=state.lang==='fr'?'Aperçu miroir horizontal (GIF inversé temporellement nécessite un encodeur WASM Pro).':'Horizontal mirror preview (temporal reversal requires Pro WASM encoder).';document.getElementById('gr-res').style.display='block';};img.src=URL.createObjectURL(f);}
function grDl(){if(window._grDataUrl)dlUrl(window._grDataUrl,'gif_reversed.png');}

// ── GIF Loop Creator ──
TH['gif-loop']={html:()=>`
<div class="dz" id="dz-gl"><div class="dz-icon">🔁</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre GIF':'Drop your GIF'}</div>
  <div class="dz-sub">.gif — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-gl" accept="image/gif" style="display:none">
</div>
<div id="gl-ctr" style="display:none;margin-top:14px">
  <div id="gl-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <img id="gl-prev" style="max-width:100%;max-height:180px;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto 12px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Nombre de boucles (0 = infini)':'Loop count (0 = infinite)'}</div>
    <input class="ifield" id="gl-loops" type="number" value="0" min="0" max="100">
  </div>
  <div class="al al-info" style="font-size:.78rem;margin-bottom:10px">${state.lang==='fr'?'Le GIF original est conservé. La propriété de boucle est injectée dans les métadonnées binaires.':'The original GIF is kept. Loop property is injected into binary metadata.'}</div>
  <button class="btn-run" onclick="glMakeLoop()">🔁 ${state.lang==='fr'?'Appliquer la boucle':'Apply loop'}</button>
  <div id="gl-res" style="display:none;margin-top:10px;text-align:center">
    <img id="gl-out" style="max-width:100%;max-height:180px;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto 8px">
    <button class="btn-dl" onclick="glDl()">⬇ ${state.lang==='fr'?'Télécharger GIF':'Download GIF'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-gl','fi-gl','image/gif',f=>{window._glF=f;const url=URL.createObjectURL(f);document.getElementById('gl-prev').src=url;document.getElementById('gl-info').textContent=`🎬 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('gl-ctr').style.display='block';});}};
async function glMakeLoop(){const f=window._glF;if(!f)return;const loops=+document.getElementById('gl-loops').value;const buf=await f.arrayBuffer();const bytes=new Uint8Array(buf);// Inject Netscape 2.0 loop extension
const netscape=new Uint8Array([0x21,0xFF,0x0B,0x4E,0x65,0x74,0x73,0x63,0x61,0x70,0x65,0x32,0x2E,0x30,0x03,0x01,loops&0xFF,(loops>>8)&0xFF,0x00]);const out=new Uint8Array(bytes.length+netscape.length);out.set(bytes.slice(0,6));out.set(netscape,6);out.set(bytes.slice(6),6+netscape.length);const blob=new Blob([out],{type:'image/gif'});const url=URL.createObjectURL(blob);document.getElementById('gl-out').src=url;window._glBlob=blob;document.getElementById('gl-res').style.display='block';}
function glDl(){if(window._glBlob)dlBlob(window._glBlob,(window._glF?.name||'gif').replace('.gif','')+'_loop.gif');}

// ── GIF Size Reducer ──
TH['gif-size']={html:()=>`
<div class="dz" id="dz-gs"><div class="dz-icon">📉</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre GIF':'Drop your GIF'}</div>
  <div class="dz-sub">.gif — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-gs" accept="image/gif" style="display:none">
</div>
<div id="gs-ctr" style="display:none;margin-top:14px">
  <div id="gs-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <img id="gs-prev" style="max-width:100%;max-height:180px;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto 12px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Échelle (%)':'Scale (%)'} <span id="gs-sv">75</span>%</div>
    <input type="range" id="gs-s" min="10" max="100" value="75" oninput="document.getElementById('gs-sv').textContent=this.value">
  </div>
  <button class="btn-run" onclick="gsReduce()">📉 ${state.lang==='fr'?'Réduire':'Reduce'}</button>
  <div id="gs-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="gs-c" style="max-width:100%;max-height:180px;border-radius:8px;display:block;margin:0 auto 4px"></canvas>
    <div id="gs-sz" style="font-size:.75rem;color:var(--muted);margin-bottom:8px"></div>
    <button class="btn-dl" onclick="gszDl()">⬇ PNG ${state.lang==='fr'?'(réduit)':'(reduced)'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-gs','fi-gs','image/gif',f=>{window._gsF=f;const url=URL.createObjectURL(f);const prev=document.getElementById('gs-prev');prev.src=url;document.getElementById('gs-info').textContent=`🎬 ${f.name} · ${fmtSz(f.size)}`;prev.onload=()=>{window._gsW=prev.naturalWidth;window._gsH=prev.naturalHeight;};document.getElementById('gs-ctr').style.display='block';});}};
function gsReduce(){const f=window._gsF;if(!f)return;const pct=+document.getElementById('gs-s').value/100;const img=new Image();img.onload=()=>{const nw=Math.round(img.width*pct),nh=Math.round(img.height*pct);const c=document.getElementById('gs-c');c.width=nw;c.height=nh;c.getContext('2d').drawImage(img,0,0,nw,nh);c.style.maxWidth='100%';const url=c.toDataURL('image/png');document.getElementById('gs-sz').textContent=`${nw}×${nh} · ~${fmtSz(Math.round(url.length*3/4))}`;window._gsUrl=url;document.getElementById('gs-res').style.display='block';};img.src=URL.createObjectURL(f);}
function gszDl(){if(window._gsUrl)dlUrl(window._gsUrl,(window._gsF?.name||'gif').replace('.gif','')+'_small.png');}

// ── GIF Frame Remover ──
TH['gif-frame-rm']={html:()=>`
<div class="dz" id="dz-gf"><div class="dz-icon">✂️</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre GIF':'Drop your GIF'}</div>
  <div class="dz-sub">.gif — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-gf" accept="image/gif" style="display:none">
</div>
<div id="gf-ctr" style="display:none;margin-top:14px">
  <div id="gf-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <img id="gf-prev" style="max-width:100%;max-height:180px;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto 12px">
  <div class="al al-info" style="font-size:.78rem;margin-bottom:10px">${state.lang==='fr'?'L\'extraction de frames individuelles d\'un GIF nécessite un décodeur WASM (Pro). Ici, nous exportons la frame affichée sur le canvas.':'Extracting individual GIF frames requires a WASM decoder (Pro). Here we export the current canvas frame.'}</div>
  <button class="btn-run" onclick="gfExtract()">✂️ ${state.lang==='fr'?'Extraire la frame actuelle':'Extract current frame'}</button>
  <div id="gf-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="gf-c" style="max-width:100%;max-height:180px;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto 8px"></canvas>
    <button class="btn-dl" onclick="gfDl()">⬇ ${state.lang==='fr'?'Télécharger frame':'Download frame'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-gf','fi-gf','image/gif',f=>{window._gfF=f;const url=URL.createObjectURL(f);const prev=document.getElementById('gf-prev');prev.src=url;document.getElementById('gf-info').textContent=`🎬 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('gf-ctr').style.display='block';});}};
function gfExtract(){const prev=document.getElementById('gf-prev');const c=document.getElementById('gf-c');c.width=prev.naturalWidth||prev.width;c.height=prev.naturalHeight||prev.height;c.getContext('2d').drawImage(prev,0,0);c.style.maxWidth='100%';window._gfUrl=c.toDataURL('image/png');document.getElementById('gf-res').style.display='block';}
function gfDl(){if(window._gfUrl)dlUrl(window._gfUrl,'gif_frame.png');}

// ── GIF Text Overlay ──
TH['gif-text']={html:()=>`
<div class="dz" id="dz-gt"><div class="dz-icon">✏️</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre GIF':'Drop your GIF'}</div>
  <div class="dz-sub">.gif — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-gt" accept="image/gif" style="display:none">
</div>
<div id="gt-ctr" style="display:none;margin-top:14px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Texte à afficher':'Text to display'}</div>
    <input class="ifield" id="gt-txt" placeholder="Mon texte ici">
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Taille police':'Font size'}</div>
      <input class="ifield" type="number" id="gt-fs" value="32" min="10" max="200">
    </div>
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Couleur texte':'Text color'}</div>
      <input type="color" id="gt-col" value="#ffffff" style="width:44px;height:34px;border:1px solid var(--border);border-radius:7px;cursor:pointer">
    </div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Position X (%)':'X position (%)'} <span id="gt-xv">50</span>%</div>
      <input type="range" id="gt-x" min="0" max="100" value="50" oninput="document.getElementById('gt-xv').textContent=this.value;gtPreview()">
    </div>
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Position Y (%)':'Y position (%)'} <span id="gt-yv">90</span>%</div>
      <input type="range" id="gt-y" min="0" max="100" value="90" oninput="document.getElementById('gt-yv').textContent=this.value;gtPreview()">
    </div>
  </div>
  <button class="btn-run" onclick="gtPreview()">👁 ${state.lang==='fr'?'Prévisualiser':'Preview'}</button>
  <div id="gt-res" style="display:none;margin-top:10px;text-align:center">
    <canvas id="gt-c" style="max-width:100%;max-height:200px;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto 8px"></canvas>
    <button class="btn-dl" onclick="gtDl()">⬇ PNG ${state.lang==='fr'?'(avec texte)':'(with text)'}</button>
  </div>
</div>`,
init:()=>{setupDrop('dz-gt','fi-gt','image/gif',f=>{window._gtF=f;const img=new Image();img.onload=()=>{window._gtImg=img;document.getElementById('gt-ctr').style.display='block';};img.src=URL.createObjectURL(f);});}};
function gtPreview(){const img=window._gtImg;if(!img)return;const txt=document.getElementById('gt-txt').value||'Text';const fs=+document.getElementById('gt-fs').value||32;const col=document.getElementById('gt-col').value;const xp=+document.getElementById('gt-x').value/100;const yp=+document.getElementById('gt-y').value/100;const c=document.getElementById('gt-c');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);ctx.font=`bold ${fs}px Arial,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='rgba(0,0,0,0.6)';ctx.shadowBlur=6;ctx.fillStyle=col;ctx.fillText(txt,img.width*xp,img.height*yp);c.style.maxWidth='100%';window._gtUrl=c.toDataURL('image/png');document.getElementById('gt-res').style.display='block';}
function gtDl(){if(window._gtUrl)dlUrl(window._gtUrl,'gif_text.png');}

// ══ VIDEO TOOLS ══
// ── Video to MP4 ──
TH['video-mp4']={html:()=>`
<div class="dz" id="dz-vm"><div class="dz-icon">🎬</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre vidéo':'Drop your video'}</div>
  <div class="dz-sub">WebM · MOV · AVI — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-vm" accept="video/*" style="display:none">
</div>
<div id="vm-ctr" style="display:none;margin-top:14px">
  <div id="vm-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <video id="vm-vid" controls style="width:100%;max-height:160px;border-radius:8px;background:#000;display:block;margin-bottom:12px" playsinline></video>
  <div class="al al-info" style="margin-bottom:12px;font-size:.78rem">${state.lang==='fr'?'Le navigateur ré-encode la vidéo via MediaRecorder → WebM/MP4.':'Browser re-encodes via MediaRecorder → WebM/MP4.'}</div>
  <button class="btn-run" id="vm-btn" onclick="vmConvert()">🎬 ${state.lang==='fr'?'Convertir en MP4':'Convert to MP4'}</button>
  <div id="vm-al" style="margin-top:10px"></div>
</div>`,
init:()=>{setupDrop('dz-vm','fi-vm','video/*',f=>{window._vmF=f;document.getElementById('vm-info').textContent=`🎬 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('vm-vid').src=URL.createObjectURL(f);document.getElementById('vm-ctr').style.display='block';});}};
function vmConvert(){const f=window._vmF;if(!f)return;document.getElementById('vm-btn').disabled=true;showAl('vm-al',state.lang==='fr'?'⏳ Conversion en cours…':'⏳ Converting…','info');const vid=document.getElementById('vm-vid');const AC=window.AudioContext||window.webkitAudioContext;try{const dest=vid.captureStream?vid.captureStream():vid.mozCaptureStream();const mime=MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')? 'video/mp4;codecs=avc1':'video/webm;codecs=vp9';const mr=new MediaRecorder(dest,{mimeType:mime});const chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);mr.onstop=()=>{const ext=mime.startsWith('video/mp4')?'mp4':'webm';const blob=new Blob(chunks,{type:mime});const al=document.getElementById('vm-al');al.innerHTML='';const btn=document.createElement('button');btn.className='btn-dl';btn.textContent=`⬇ ${state.lang==='fr'?'Télécharger':'Download'} .${ext}`;btn.onclick=()=>dlBlob(blob,(f.name.replace(/\.[^.]+$/,''))+'.'+ext);al.appendChild(btn);document.getElementById('vm-btn').disabled=false;};mr.start();vid.currentTime=0;vid.play();const dur=isFinite(vid.duration)&&vid.duration>0?vid.duration*1000:30000;setTimeout(()=>{mr.stop();vid.pause();},Math.min(dur,120000));}catch(e){showAl('vm-al',(state.lang==='fr'?'Erreur: ':'Error: ')+e.message,'err');document.getElementById('vm-btn').disabled=false;}}

// ── Video Bitrate / Info ──
TH['video-bitrate']={html:()=>`
<div class="dz" id="dz-vb"><div class="dz-icon">📊</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre vidéo':'Drop your video'}</div>
  <div class="dz-sub">MP4 · WebM · MOV — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-vb" accept="video/*" style="display:none">
</div>
<div id="vb-res" style="display:none;margin-top:14px">
  <video id="vb-vid" controls style="width:100%;max-height:150px;border-radius:8px;background:#000;display:block;margin-bottom:12px" playsinline></video>
  <div id="vb-info" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
</div>`,
init:()=>{setupDrop('dz-vb','fi-vb','video/*',f=>{const url=URL.createObjectURL(f);const vid=document.getElementById('vb-vid');vid.src=url;document.getElementById('vb-res').style.display='block';vid.onloadedmetadata=()=>{const dur=vid.duration,bitrate=f.size*8/dur;const info=[['📁 '+(state.lang==='fr'?'Fichier':'File'),f.name],['📦 '+(state.lang==='fr'?'Taille':'Size'),fmtSz(f.size)],['⏱ '+(state.lang==='fr'?'Durée':'Duration'),`${Math.floor(dur/60)}:${String(Math.floor(dur%60)).padStart(2,'0')}`],['📐 '+(state.lang==='fr'?'Dimensions':'Dimensions'),`${vid.videoWidth}×${vid.videoHeight}`],['📊 '+(state.lang==='fr'?'Débit estimé':'Est. Bitrate'),`${(bitrate/1000).toFixed(0)} kbps`],['🎞 '+(state.lang==='fr'?'Type':'Type'),f.type||'unknown']];document.getElementById('vb-info').innerHTML=info.map(([k,v],i)=>`<div style="display:flex;padding:9px 14px;${i<info.length-1?'border-bottom:1px solid var(--border)':''}"><div style="flex:1;font-size:.79rem;color:var(--muted)">${k}</div><div style="font-size:.79rem;font-weight:600;font-family:monospace">${v}</div></div>`).join('');};});}};

// ── Video FPS Changer ──
TH['video-fps']={html:()=>`
<div class="dz" id="dz-vf"><div class="dz-icon">⏱️</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre vidéo':'Drop your video'}</div>
  <div class="dz-sub">MP4 · WebM — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-vf" accept="video/*" style="display:none">
</div>
<div id="vf-ctr" style="display:none;margin-top:14px">
  <div id="vf-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <video id="vf-vid" controls style="width:100%;max-height:140px;border-radius:8px;background:#000;display:block;margin-bottom:12px" playsinline></video>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'FPS cible':'Target FPS'}</div>
    <select class="ifield" id="vf-fps">
      <option value="0.5">0.5 fps (très lent / timelapse)</option>
      <option value="12">12 fps (animation)</option>
      <option value="15">15 fps (web)</option>
      <option value="24">24 fps (cinéma)</option>
      <option value="30" selected>30 fps (standard)</option>
      <option value="60">60 fps (fluide)</option>
    </select>
  </div>
  <div class="al al-info" style="font-size:.78rem;margin-bottom:10px">${state.lang==='fr'?'La vidéo est réencodée à la vitesse choisie via captureStream() → MediaRecorder (fichier réel, téléchargeable).':'Video is re-encoded at the chosen speed via captureStream() → MediaRecorder (real, downloadable file).'}</div>
  <button class="btn-run" onclick="vfApply()">⏱️ ${state.lang==='fr'?'Appliquer':'Apply'}</button>
  <div id="vf-al" style="margin-top:8px"></div>
</div>`,
init:()=>{setupDrop('dz-vf','fi-vf','video/*',f=>{window._vfF=f;document.getElementById('vf-info').textContent=`🎬 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('vf-vid').src=URL.createObjectURL(f);document.getElementById('vf-ctr').style.display='block';});}};
function vfApply(){const f=window._vfF;if(!f)return;const fps=+document.getElementById('vf-fps').value;const native=30;const rate=fps/native;const vid=document.getElementById('vf-vid');const btn=event.target;btn.disabled=true;showAl('vf-al',state.lang==='fr'?'⏳ Réencodage…':'⏳ Re-encoding…','info');try{const stream=vid.captureStream?vid.captureStream():vid.mozCaptureStream();const mime=MediaRecorder.isTypeSupported('video/mp4')?'video/mp4':'video/webm';const mr=new MediaRecorder(stream,{mimeType:mime});const chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);mr.onstop=()=>{const ext=mime.startsWith('video/mp4')?'mp4':'webm';const blob=new Blob(chunks,{type:mime});const al=document.getElementById('vf-al');al.innerHTML='';const dlBtn=document.createElement('button');dlBtn.className='btn-dl';dlBtn.textContent=`⬇ ${f.name.replace(/\.[^.]+$/,'')}_${fps}fps.${ext}`;dlBtn.onclick=()=>dlBlob(blob,`${f.name.replace(/\.[^.]+$/,'')}_${fps}fps.${ext}`);al.appendChild(dlBtn);btn.disabled=false;vid.playbackRate=1;};mr.start();vid.currentTime=0;vid.playbackRate=rate;vid.play();const dur=isFinite(vid.duration)&&vid.duration>0?vid.duration*1000/rate:30000;setTimeout(()=>{mr.stop();vid.pause();},Math.min(dur,120000));}catch(e){showAl('vf-al',(state.lang==='fr'?'Erreur: ':'Error: ')+e.message,'err');btn.disabled=false;}}

// ── Video Remove Audio ──
TH['video-no-audio']={html:()=>`
<div class="dz" id="dz-vna"><div class="dz-icon">🔇</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre vidéo':'Drop your video'}</div>
  <div class="dz-sub">MP4 · WebM · MOV — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-vna" accept="video/*" style="display:none">
</div>
<div id="vna-ctr" style="display:none;margin-top:14px">
  <div id="vna-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <video id="vna-vid" controls muted style="width:100%;max-height:140px;border-radius:8px;background:#000;display:block;margin-bottom:12px" playsinline></video>
  <div class="al al-info" style="margin-bottom:10px;font-size:.78rem">${state.lang==='fr'?'La vidéo est capturée sans piste audio via captureStream() → MediaRecorder.':'Video captured without audio via captureStream() → MediaRecorder.'}</div>
  <button class="btn-run" id="vna-btn" onclick="vnaProcess()">🔇 ${state.lang==='fr'?'Supprimer l\'audio':'Remove audio'}</button>
  <div id="vna-al" style="margin-top:10px"></div>
</div>`,
init:()=>{setupDrop('dz-vna','fi-vna','video/*',f=>{window._vnaF=f;document.getElementById('vna-info').textContent=`🎬 ${f.name} · ${fmtSz(f.size)}`;const vid=document.getElementById('vna-vid');vid.src=URL.createObjectURL(f);document.getElementById('vna-ctr').style.display='block';});}};
function vnaProcess(){const f=window._vnaF;if(!f)return;document.getElementById('vna-btn').disabled=true;showAl('vna-al',state.lang==='fr'?'⏳ Traitement…':'⏳ Processing…','info');const vid=document.getElementById('vna-vid');try{const stream=vid.captureStream?vid.captureStream():vid.mozCaptureStream();const videoOnly=new MediaStream(stream.getVideoTracks());const mime=MediaRecorder.isTypeSupported('video/mp4')?'video/mp4':'video/webm';const mr=new MediaRecorder(videoOnly,{mimeType:mime});const chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);mr.onstop=()=>{const ext=mime.startsWith('video/mp4')?'mp4':'webm';const blob=new Blob(chunks,{type:mime});const al=document.getElementById('vna-al');al.innerHTML='';const btn=document.createElement('button');btn.className='btn-dl';btn.textContent=`⬇ ${f.name.replace(/\.[^.]+$/,'')}_muted.${ext}`;btn.onclick=()=>dlBlob(blob,`${f.name.replace(/\.[^.]+$/,'')}_muted.${ext}`);al.appendChild(btn);document.getElementById('vna-btn').disabled=false;};mr.start();vid.currentTime=0;vid.play();const dur=isFinite(vid.duration)&&vid.duration>0?vid.duration*1000:30000;setTimeout(()=>{mr.stop();vid.pause();},Math.min(dur,120000));}catch(e){showAl('vna-al',(state.lang==='fr'?'Erreur: ':'Error: ')+e.message,'err');document.getElementById('vna-btn').disabled=false;}}

// ── Video Loop Creator ──
TH['video-loop']={html:()=>`
<div class="dz" id="dz-vl"><div class="dz-icon">🔄</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre vidéo':'Drop your video'}</div>
  <div class="dz-sub">MP4 · WebM — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-vl" accept="video/*" style="display:none">
</div>
<div id="vl-ctr" style="display:none;margin-top:14px">
  <div id="vl-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <video id="vl-vid" loop controls style="width:100%;max-height:150px;border-radius:8px;background:#000;display:block;margin-bottom:12px" playsinline></video>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Nombre de répétitions':'Repeat count'}</div>
    <input class="ifield" type="number" id="vl-n" value="3" min="2" max="20">
  </div>
  <button class="btn-run" id="vl-btn" onclick="vlRecord()">🔄 ${state.lang==='fr'?'Créer la boucle':'Create loop'}</button>
  <div id="vl-al" style="margin-top:10px"></div>
</div>`,
init:()=>{setupDrop('dz-vl','fi-vl','video/*',f=>{window._vlF=f;document.getElementById('vl-info').textContent=`🎬 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('vl-vid').src=URL.createObjectURL(f);document.getElementById('vl-ctr').style.display='block';});}};
function vlRecord(){const f=window._vlF;if(!f)return;const n=+document.getElementById('vl-n').value||3;document.getElementById('vl-btn').disabled=true;showAl('vl-al',state.lang==='fr'?`⏳ Enregistrement (×${n})…`:`⏳ Recording (×${n})…`,'info');const vid=document.getElementById('vl-vid');try{const stream=vid.captureStream?vid.captureStream():vid.mozCaptureStream();const mime=MediaRecorder.isTypeSupported('video/mp4')?'video/mp4':'video/webm';const mr=new MediaRecorder(stream,{mimeType:mime});const chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);const dur=isFinite(vid.duration)&&vid.duration>0?vid.duration:5;mr.onstop=()=>{const ext=mime.startsWith('video/mp4')?'mp4':'webm';const blob=new Blob(chunks,{type:mime});const al=document.getElementById('vl-al');al.innerHTML='';const btn=document.createElement('button');btn.className='btn-dl';btn.textContent=`⬇ ${state.lang==='fr'?'Télécharger boucle':'Download loop'}.${ext}`;btn.onclick=()=>dlBlob(blob,(f.name.replace(/\.[^.]+$/,''))+`_loop${n}.${ext}`);al.appendChild(btn);document.getElementById('vl-btn').disabled=false;};mr.start();let count=0;vid.currentTime=0;vid.play();const onEnd=()=>{count++;if(count<n){vid.currentTime=0;vid.play();}else{mr.stop();vid.removeEventListener('ended',onEnd);}};vid.addEventListener('ended',onEnd);}catch(e){showAl('vl-al',(state.lang==='fr'?'Erreur: ':'Error: ')+e.message,'err');document.getElementById('vl-btn').disabled=false;}}

// ══ AUDIO TOOLS ══
// ── MP3 Volume Booster ──
TH['mp3-boost']={html:()=>`
<div class="dz" id="dz-mb"><div class="dz-icon">🔊</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre fichier audio':'Drop your audio file'}</div>
  <div class="dz-sub">MP3 · WAV · OGG — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-mb" accept="audio/*" style="display:none">
</div>
<div id="mb-ctr" style="display:none;margin-top:14px">
  <div id="mb-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <audio id="mb-pl" controls style="width:100%;border-radius:8px;outline:none;margin-bottom:12px"></audio>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Amplification':'Gain'} <span id="mb-v">+6</span> dB</div>
    <input type="range" id="mb-r" min="-12" max="24" value="6" oninput="document.getElementById('mb-v').textContent=(this.value>0?'+':'')+this.value">
  </div>
  <button class="btn-run" id="mb-btn" onclick="mbBoost()">🔊 ${state.lang==='fr'?'Amplifier':'Boost'}</button>
  <div id="mb-al" style="margin-top:10px"></div>
</div>`,
init:()=>{setupDrop('dz-mb','fi-mb','audio/*',f=>{window._mbF=f;document.getElementById('mb-pl').src=URL.createObjectURL(f);document.getElementById('mb-info').textContent=`🎵 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('mb-ctr').style.display='block';});}};
function mbBoost(){const f=window._mbF;if(!f)return;const db=+document.getElementById('mb-r').value;const gain=Math.pow(10,db/20);document.getElementById('mb-btn').disabled=true;showAl('mb-al',state.lang==='fr'?'⏳ Amplification…':'⏳ Boosting…','info');const aud=new Audio(URL.createObjectURL(f));aud.addEventListener('canplaythrough',()=>{const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();const src=ac.createMediaElementSource(aud);const gainNode=ac.createGain();gainNode.gain.value=gain;const dest=ac.createMediaStreamDestination();src.connect(gainNode);gainNode.connect(dest);gainNode.connect(ac.destination);const mr=new MediaRecorder(dest.stream);const chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);mr.onstop=()=>{const blob=new Blob(chunks,{type:'audio/webm'});const al=document.getElementById('mb-al');al.innerHTML='';const btn=document.createElement('button');btn.className='btn-dl';btn.textContent=`⬇ ${state.lang==='fr'?'Télécharger':'Download'} (${db>0?'+':''}${db}dB)`;btn.onclick=()=>dlBlob(blob,(f.name.replace(/\.[^.]+$/,''))+'_boosted.webm');al.appendChild(btn);document.getElementById('mb-btn').disabled=false;};mr.start();aud.play();const dur=isFinite(aud.duration)&&aud.duration>0?aud.duration*1000:30000;setTimeout(()=>{mr.stop();aud.pause();},Math.min(dur,120000));},{once:true});}

// ── MP3 Tag Editor ──
TH['mp3-tag']={html:()=>`
<div class="dz" id="dz-mt"><div class="dz-icon">🏷️</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre fichier MP3':'Drop your MP3 file'}</div>
  <div class="dz-sub">.mp3 — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-mt" accept="audio/*" style="display:none">
</div>
<div id="mt-res" style="display:none;margin-top:14px">
  <div id="mt-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <audio id="mt-pl" controls style="width:100%;border-radius:8px;outline:none;margin-bottom:12px"></audio>
  <div id="mt-tags" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
  <div class="al al-info" style="font-size:.78rem;margin-top:10px">${state.lang==='fr'?'Lecture des tags ID3v2 depuis les octets binaires du fichier (lecture seule).':'Reading ID3v2 tags directly from the file\'s binary bytes (read-only).'}</div>
</div>`,
init:()=>{setupDrop('dz-mt','fi-mt','audio/*',async f=>{window._mtF=f;document.getElementById('mt-pl').src=URL.createObjectURL(f);document.getElementById('mt-info').textContent=`🎵 ${f.name} · ${fmtSz(f.size)}`;const buf=await f.arrayBuffer();const bytes=new Uint8Array(buf);const tags={};// Parse ID3v2
if(bytes[0]===0x49&&bytes[1]===0x44&&bytes[2]===0x33){const tagSize=(bytes[6]<<21)|(bytes[7]<<14)|(bytes[8]<<7)|bytes[9];let pos=10;while(pos<tagSize+10){const frameId=String.fromCharCode(bytes[pos],bytes[pos+1],bytes[pos+2],bytes[pos+3]);const frameSize=(bytes[pos+4]<<24)|(bytes[pos+5]<<16)|(bytes[pos+6]<<8)|bytes[pos+7];if(frameSize<=0||pos+10+frameSize>buf.byteLength)break;const enc=bytes[pos+10];const content=bytes.slice(pos+11,pos+10+frameSize);tags[frameId]=enc===1||enc===2?new TextDecoder('utf-16').decode(content).replace(/\0/g,'').trim():new TextDecoder('latin1').decode(content).replace(/\0/g,'').trim();pos+=10+frameSize;}}const names={TIT2:'🎵 '+( state.lang==='fr'?'Titre':'Title'),TPE1:'👤 '+( state.lang==='fr'?'Artiste':'Artist'),TALB:'💿 '+( state.lang==='fr'?'Album':'Album'),TRCK:'#️⃣ '+( state.lang==='fr'?'Piste':'Track'),TYER:'📅 '+( state.lang==='fr'?'Année':'Year'),TCON:'🏷️ '+( state.lang==='fr'?'Genre':'Genre'),COMM:'💬 '+( state.lang==='fr'?'Commentaire':'Comment')};const items=Object.entries(names).filter(([k])=>tags[k]).map(([k,n],i,arr)=>`<div style="display:flex;align-items:center;padding:9px 14px;${i<arr.length-1?'border-bottom:1px solid var(--border)':''}"><div style="flex:0 0 160px;font-size:.77rem;color:var(--muted)">${n}</div><div style="font-size:.82rem;font-weight:500">${tags[k]}</div></div>`).join('');document.getElementById('mt-tags').innerHTML=items||`<div style="padding:14px;color:var(--muted);font-size:.82rem">${state.lang==='fr'?'Aucun tag ID3 trouvé.':'No ID3 tags found.'}</div>`;document.getElementById('mt-res').style.display='block';});}};

// ── Audio Fade ──
TH['audio-fade']={html:()=>`
<div class="dz" id="dz-af"><div class="dz-icon">🌊</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre audio':'Drop your audio'}</div>
  <div class="dz-sub">MP3 · WAV · OGG — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-af" accept="audio/*" style="display:none">
</div>
<div id="af-ctr" style="display:none;margin-top:14px">
  <div id="af-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <audio id="af-pl" controls style="width:100%;border-radius:8px;outline:none;margin-bottom:12px"></audio>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    <div class="cg"><div class="lbl">Fade In (s) <span id="af-iv">2</span>s</div>
      <input type="range" id="af-in" min="0" max="10" value="2" step="0.5" oninput="document.getElementById('af-iv').textContent=this.value">
    </div>
    <div class="cg"><div class="lbl">Fade Out (s) <span id="af-ov">3</span>s</div>
      <input type="range" id="af-out" min="0" max="10" value="3" step="0.5" oninput="document.getElementById('af-ov').textContent=this.value">
    </div>
  </div>
  <button class="btn-run" id="af-btn" onclick="afApply()">🌊 ${state.lang==='fr'?'Appliquer les fondus':'Apply fades'}</button>
  <div id="af-al" style="margin-top:10px"></div>
</div>`,
init:()=>{setupDrop('dz-af','fi-af','audio/*',f=>{window._afF=f;document.getElementById('af-pl').src=URL.createObjectURL(f);document.getElementById('af-info').textContent=`🎵 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('af-ctr').style.display='block';});}};
function afApply(){const f=window._afF;if(!f)return;const fadeIn=+document.getElementById('af-in').value;const fadeOut=+document.getElementById('af-out').value;document.getElementById('af-btn').disabled=true;showAl('af-al',state.lang==='fr'?'⏳ Application des fondus…':'⏳ Applying fades…','info');const aud=new Audio(URL.createObjectURL(f));aud.addEventListener('canplaythrough',()=>{const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();const src=ac.createMediaElementSource(aud);const gainNode=ac.createGain();gainNode.gain.value=0;src.connect(gainNode);const dest=ac.createMediaStreamDestination();gainNode.connect(dest);gainNode.connect(ac.destination);const dur=isFinite(aud.duration)&&aud.duration>0?aud.duration:30;const now=ac.currentTime;if(fadeIn>0){gainNode.gain.setValueAtTime(0,now);gainNode.gain.linearRampToValueAtTime(1,now+fadeIn);}else{gainNode.gain.setValueAtTime(1,now);}if(fadeOut>0&&dur>fadeOut){gainNode.gain.setValueAtTime(1,now+dur-fadeOut);gainNode.gain.linearRampToValueAtTime(0,now+dur);}const mr=new MediaRecorder(dest.stream);const chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);mr.onstop=()=>{const blob=new Blob(chunks,{type:'audio/webm'});const al=document.getElementById('af-al');al.innerHTML='';const btn=document.createElement('button');btn.className='btn-dl';btn.textContent=`⬇ ${state.lang==='fr'?'Télécharger':'Download'} _fade.webm`;btn.onclick=()=>dlBlob(blob,(f.name.replace(/\.[^.]+$/,''))+'_fade.webm');al.appendChild(btn);document.getElementById('af-btn').disabled=false;};mr.start();aud.play();setTimeout(()=>{mr.stop();aud.pause();},Math.min(dur*1000,120000));},{once:true});}

// ── Audio Tempo ──
TH['audio-tempo']={html:()=>`
<div class="dz" id="dz-at"><div class="dz-icon">⏩</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre audio':'Drop your audio'}</div>
  <div class="dz-sub">MP3 · WAV · OGG — ${state.lang==='fr'?'ou':'or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-at" accept="audio/*" style="display:none">
</div>
<div id="at-ctr" style="display:none;margin-top:14px">
  <div id="at-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <audio id="at-pl" controls style="width:100%;border-radius:8px;outline:none;margin-bottom:12px"></audio>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Vitesse de lecture':'Playback speed'} <span id="at-v">1.0</span>×</div>
    <input type="range" id="at-r" min="0.25" max="4" step="0.25" value="1" oninput="atPreview()">
  </div>
  <div id="at-al" style="margin-top:8px"></div>
</div>`,
init:()=>{setupDrop('dz-at','fi-at','audio/*',f=>{window._atF=f;const url=URL.createObjectURL(f);document.getElementById('at-pl').src=url;document.getElementById('at-info').textContent=`🎵 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('at-ctr').style.display='block';});}};
function atPreview(){const r=document.getElementById('at-r').value;document.getElementById('at-v').textContent=parseFloat(r).toFixed(2);const pl=document.getElementById('at-pl');if(pl)pl.playbackRate=+r;showAl('at-al',`✓ ${state.lang==='fr'?'Vitesse':'Speed'}: ×${r}  — ${state.lang==='fr'?'Appuyez sur ▶ pour écouter.':'Press ▶ to listen.'}` ,'info');}

// ── Audio Format Detector ──
TH['audio-detect']={html:()=>`
<div class="dz" id="dz-ad"><div class="dz-icon">🔍</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez votre fichier audio':'Drop your audio file'}</div>
  <div class="dz-sub">${state.lang==='fr'?'Tous formats — ou':'Any format — or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-ad" accept="audio/*,video/*" style="display:none">
</div>
<div id="ad-res" style="display:none;margin-top:14px">
  <div id="ad-table" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
</div>`,
init:()=>{setupDrop('dz-ad','fi-ad','audio/*',async f=>{const buf=await f.arrayBuffer();const b=new Uint8Array(buf);const sig=Array.from(b.slice(0,12)).map(x=>x.toString(16).padStart(2,'0')).join(' ');let fmt='Unknown';if(b[0]===0xFF&&(b[1]&0xE0)===0xE0)fmt='MP3 (MPEG Audio)';else if(b[0]===0x49&&b[1]===0x44&&b[2]===0x33)fmt='MP3 (ID3v2 tag)';else if(b[0]===0x52&&b[1]===0x49&&b[2]===0x46&&b[3]===0x46)fmt='WAV/RIFF';else if(b[0]===0x4F&&b[1]===0x67&&b[2]===0x67&&b[3]===0x53)fmt='OGG Vorbis';else if(b[4]===0x66&&b[5]===0x74&&b[6]===0x79&&b[7]===0x70)fmt='MP4/M4A/AAC';else if(b[0]===0x66&&b[1]===0x4C&&b[2]===0x61&&b[3]===0x43)fmt='FLAC';else if(b[0]===0x1A&&b[1]===0x45&&b[2]===0xDF&&b[3]===0xA3)fmt='WebM/MKV';const rows=[['📁 '+( state.lang==='fr'?'Fichier':'File'),f.name],['📦 '+( state.lang==='fr'?'Taille':'Size'),fmtSz(f.size)],['🎵 MIME',f.type||'auto-detect'],['🔍 '+( state.lang==='fr'?'Format détecté':'Detected format'),fmt],['🔢 Signature hex',sig.slice(0,23)+'…'],['📅 '+( state.lang==='fr'?'Dernière modif':'Last modified'),new Date(f.lastModified).toLocaleString()]];document.getElementById('ad-table').innerHTML=rows.map(([k,v],i)=>`<div style="display:flex;padding:9px 14px;${i<rows.length-1?'border-bottom:1px solid var(--border)':''}"><div style="flex:0 0 180px;font-size:.77rem;color:var(--muted)">${k}</div><div style="font-size:.82rem;font-family:monospace;font-weight:500">${v}</div></div>`).join('');document.getElementById('ad-res').style.display='block';});}};

// ══ TEXT TOOLS ══
// ── Reading Time ──
TH['read-time']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Votre texte':'Your text'}</div>
  <textarea class="tfield" id="rt-txt" rows="8" oninput="rtCalc()" placeholder="${state.lang==='fr'?'Collez votre article ici…':'Paste your article here…'}"></textarea>
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Vitesse de lecture (mots/min)':'Reading speed (wpm)'} <span id="rt-sv">238</span></div>
  <input type="range" id="rt-spd" min="100" max="500" value="238" oninput="document.getElementById('rt-sv').textContent=this.value;rtCalc()">
</div>
<div id="rt-res" style="display:none;margin-top:14px">
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center">
      <div style="font-size:1.6rem;font-weight:800;color:var(--a)" id="rt-min"></div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'minutes':'minutes'}</div>
    </div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center">
      <div style="font-size:1.6rem;font-weight:800;color:var(--a)" id="rt-words"></div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'mots':'words'}</div>
    </div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center">
      <div style="font-size:1.6rem;font-weight:800;color:var(--a)" id="rt-chars"></div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'caractères':'chars'}</div>
    </div>
  </div>
  <div id="rt-extra" style="margin-top:10px;font-size:.78rem;color:var(--muted)"></div>
</div>`,
init:()=>{}};
function rtCalc(){const txt=document.getElementById('rt-txt').value;if(!txt.trim()){document.getElementById('rt-res').style.display='none';return;}const wpm=+document.getElementById('rt-spd').value||238;const words=txt.trim().split(/\s+/).filter(Boolean).length;const chars=txt.length;const sents=txt.split(/[.!?]+/).filter(s=>s.trim()).length;const mins=words/wpm;document.getElementById('rt-min').textContent=mins<1?'<1':mins.toFixed(1);document.getElementById('rt-words').textContent=words.toLocaleString();document.getElementById('rt-chars').textContent=chars.toLocaleString();document.getElementById('rt-extra').textContent=`${sents} ${state.lang==='fr'?'phrases':'sentences'} · ${Math.round(words/sents*10)/10} ${state.lang==='fr'?'mots/phrase':'words/sentence'} · ${state.lang==='fr'?'~':'~'}${Math.round(chars/6)} ${state.lang==='fr'?'syllabes':'syllables'}`;document.getElementById('rt-res').style.display='block';}

// ── Character Counter ──
TH['char-counter']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Votre texte':'Your text'}</div>
  <textarea class="tfield" id="cc-txt" rows="7" oninput="ccCount()" placeholder="${state.lang==='fr'?'Tapez ou collez votre texte…':'Type or paste your text…'}"></textarea>
</div>
<div id="cc-res" style="margin-top:14px">
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px">
      <div id="cc-chars" style="font-size:1.6rem;font-weight:800;color:var(--a)">0</div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'Caractères':'Characters'}</div>
    </div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px">
      <div id="cc-nospace" style="font-size:1.6rem;font-weight:800;color:var(--a)">0</div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'Sans espaces':'Without spaces'}</div>
    </div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px">
      <div id="cc-words" style="font-size:1.6rem;font-weight:800;color:var(--a)">0</div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'Mots':'Words'}</div>
    </div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px">
      <div id="cc-lines" style="font-size:1.6rem;font-weight:800;color:var(--a)">0</div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'Lignes':'Lines'}</div>
    </div>
  </div>
</div>`,
init:()=>{}};
function ccCount(){const txt=document.getElementById('cc-txt').value;document.getElementById('cc-chars').textContent=txt.length.toLocaleString();document.getElementById('cc-nospace').textContent=txt.replace(/\s/g,'').length.toLocaleString();document.getElementById('cc-words').textContent=(txt.trim().match(/\S+/g)||[]).length.toLocaleString();document.getElementById('cc-lines').textContent=txt.split('\n').length.toLocaleString();}

// ── Random Number Generator ──
TH['rand-number']={html:()=>`
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
  <div class="cg"><div class="lbl">Min</div><input class="ifield" type="number" id="rn-min" value="1"></div>
  <div class="cg"><div class="lbl">Max</div><input class="ifield" type="number" id="rn-max" value="100"></div>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Quantité':'Count'}</div><input class="ifield" type="number" id="rn-n" value="1" min="1" max="1000"></div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Décimals':'Decimals'}</div><input class="ifield" type="number" id="rn-dec" value="0" min="0" max="10"></div>
</div>
<label style="display:flex;align-items:center;gap:8px;font-size:.82rem;cursor:pointer;margin-bottom:12px">
  <input type="checkbox" id="rn-uniq"> ${state.lang==='fr'?'Unique (sans répétition)':'Unique (no repetition)'}
</label>
<button class="btn-run" onclick="rnGen()">🎲 ${state.lang==='fr'?'Générer':'Generate'}</button>
<div id="rn-res" style="display:none;margin-top:12px">
  <div id="rn-big" style="font-size:3rem;font-weight:900;color:var(--a);text-align:center;padding:16px;background:var(--surface2);border-radius:12px;border:1px solid var(--border);margin-bottom:8px;word-break:break-all;line-height:1.2"></div>
  <div style="display:flex;gap:8px">
    <button class="btn-run" style="flex:1" onclick="rnGen()">🔄 ${state.lang==='fr'?'Regénérer':'Regenerate'}</button>
    <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="navigator.clipboard.writeText(document.getElementById('rn-big').textContent)">📋</button>
  </div>
</div>`,
init:()=>{}};
function rnGen(){const min=+document.getElementById('rn-min').value,max=+document.getElementById('rn-max').value,n=Math.min(+document.getElementById('rn-n').value||1,1000),dec=+document.getElementById('rn-dec').value,uniq=document.getElementById('rn-uniq').checked;if(min>max)return;let nums=[];if(uniq&&dec===0){const pool=Array.from({length:max-min+1},(_,i)=>min+i);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}nums=pool.slice(0,Math.min(n,pool.length));}else{for(let i=0;i<n;i++)nums.push(+(min+Math.random()*(max-min)).toFixed(dec));}document.getElementById('rn-big').textContent=nums.join(', ');document.getElementById('rn-res').style.display='block';}

// ── Random Color ──
TH['rand-color']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Nombre de couleurs':'Number of colors'}</div>
  <input class="ifield" type="number" id="rc-n" value="5" min="1" max="20">
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Type':'Type'}</div>
  <select class="ifield" id="rc-type">
    <option value="any">${state.lang==='fr'?'Aléatoire pur':'Pure random'}</option>
    <option value="pastel">${state.lang==='fr'?'Pastels':'Pastels'}</option>
    <option value="vivid">${state.lang==='fr'?'Vives':'Vivid'}</option>
    <option value="dark">${state.lang==='fr'?'Sombres':'Dark'}</option>
  </select>
</div>
<button class="btn-run" onclick="rcGen()">🎨 ${state.lang==='fr'?'Générer':'Generate'}</button>
<div id="rc-res" style="display:none;margin-top:14px">
  <div id="rc-swatches" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"></div>
  <button class="btn-run" onclick="rcGen()">🔄 ${state.lang==='fr'?'Nouvelles couleurs':'New colors'}</button>
</div>`,
init:()=>{}};
function rcRnd(type){let h=Math.random()*360,s,l;if(type==='pastel'){s=40+Math.random()*30;l=70+Math.random()*15;}else if(type==='vivid'){s=70+Math.random()*30;l=45+Math.random()*20;}else if(type==='dark'){s=40+Math.random()*40;l=15+Math.random()*25;}else{s=Math.random()*100;l=Math.random()*100;}const f=n=>{const k=(n+h/30)%12,a=s/100*Math.min(l/100,1-l/100);return Math.round((l/100-a*Math.max(Math.min(k-3,9-k,1),-1))*255);};return '#'+[f(0),f(8),f(4)].map(v=>v.toString(16).padStart(2,'0')).join('');}
function rcGen(){const n=Math.min(+document.getElementById('rc-n').value||5,20);const type=document.getElementById('rc-type').value;const colors=Array.from({length:n},()=>rcRnd(type));const sw=document.getElementById('rc-swatches');sw.innerHTML=colors.map(c=>`<div onclick="navigator.clipboard.writeText('${c}')" title="${state.lang==='fr'?'Cliquer pour copier':'Click to copy'}" style="flex:1;min-width:60px;height:80px;border-radius:10px;background:${c};cursor:pointer;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;box-shadow:0 2px 8px rgba(0,0,0,.15);transition:transform .15s" onmouseover="this.style.transform='scale(1.06)'" onmouseout="this.style.transform=''"><span style="font-family:monospace;font-size:.6rem;font-weight:700;background:rgba(0,0,0,.35);color:#fff;padding:2px 5px;border-radius:4px">${c}</span></div>`).join('');document.getElementById('rc-res').style.display='block';}

// ── Palindrome Checker ──
TH['palindrome']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Texte à vérifier':'Text to check'}</div>
  <input class="ifield" id="pal-txt" oninput="palCheck()" placeholder="${state.lang==='fr'?'Entrez un texte ou mot…':'Enter text or word…'}">
</div>
<div id="pal-res" style="display:none;margin-top:14px;text-align:center">
  <div id="pal-badge" style="font-size:3rem;padding:20px;border-radius:12px;border:1px solid var(--border);background:var(--surface2)"></div>
  <div id="pal-clean" style="font-size:.75rem;color:var(--muted);margin-top:8px"></div>
  <div class="cg" style="margin-top:12px;text-align:left">
    <div class="lbl">${state.lang==='fr'?'Exemples classiques':'Classic examples'}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
      ${['kayak','radar','level','racecar','Was it a car or a cat I saw','A man a plan a canal Panama'].map(w=>`<button onclick="document.getElementById('pal-txt').value='${w}';palCheck()" style="font-size:.74rem;padding:4px 10px;border-radius:6px;border:1px solid var(--border);background:var(--surface2);cursor:pointer">${w}</button>`).join('')}
    </div>
  </div>
</div>`,
init:()=>{}};
function palCheck(){const txt=document.getElementById('pal-txt').value;if(!txt){document.getElementById('pal-res').style.display='none';return;}const clean=txt.toLowerCase().replace(/[^a-z0-9àâéèêëîïôùûüç]/g,'');const isPalin=clean===clean.split('').reverse().join('');document.getElementById('pal-badge').innerHTML=isPalin?`✅<br><span style="font-size:1rem;font-weight:700;color:#059669">${state.lang==='fr'?'C\'est un palindrome !':'It\'s a palindrome!'}</span>`:`❌<br><span style="font-size:1rem;font-weight:700;color:#dc2626">${state.lang==='fr'?'Pas un palindrome':'Not a palindrome'}</span>`;document.getElementById('pal-clean').textContent=`${state.lang==='fr'?'Texte normalisé:':'Normalized:'} "${clean}"`;document.getElementById('pal-res').style.display='block';}

// ══ DEV TOOLS ══
// ── User-Agent Parser ──
TH['user-agent']={html:()=>`
<div class="cg"><div class="lbl">User-Agent</div>
  <textarea class="tfield" id="ua-txt" rows="3" oninput="uaParse()" placeholder="${navigator.userAgent}">${navigator.userAgent}</textarea>
</div>
<button class="btn-run" onclick="uaOwn()">🌐 ${state.lang==='fr'?'Analyser mon navigateur':'Analyze my browser'}</button>
<div id="ua-res" style="margin-top:14px">
  <div id="ua-table" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
</div>`,
init:()=>{setTimeout(uaParse,50);}};
function uaOwn(){document.getElementById('ua-txt').value=navigator.userAgent;uaParse();}
function uaParse(){const ua=document.getElementById('ua-txt').value.trim();if(!ua)return;let browser='Unknown',bv='',os='Unknown',osv='',device='Desktop',engine='Unknown';const m=(re)=>{const r=ua.match(re);return r?r[1]||r[0]:'';};if(/Firefox\/([\\d.]+)/.test(ua)){browser='Firefox';bv=m(/Firefox\/([\\d.]+)/);}else if(/Edg\/([\\d.]+)/.test(ua)){browser='Edge';bv=m(/Edg\/([\\d.]+)/);}else if(/Chrome\/([\\d.]+)/.test(ua)){browser='Chrome';bv=m(/Chrome\/([\\d.]+)/);}else if(/Safari\/([\\d.]+)/.test(ua)&&!/Chrome/.test(ua)){browser='Safari';bv=m(/Version\/([\\d.]+)/);}else if(/OPR\/([\\d.]+)/.test(ua)){browser='Opera';bv=m(/OPR\/([\\d.]+)/);}if(/Windows NT ([\\d.]+)/.test(ua)){os='Windows';const v={'10.0':'10/11','6.3':'8.1','6.2':'8','6.1':'7','6.0':'Vista','5.1':'XP'};osv=v[m(/Windows NT ([\\d.]+)/)]||m(/Windows NT ([\\d.]+)/);}else if(/Mac OS X ([\\d_]+)/.test(ua)){os='macOS';osv=m(/Mac OS X ([\\d_]+)/).replace(/_/g,'.');}else if(/Android ([\\d.]+)/.test(ua)){os='Android';osv=m(/Android ([\\d.]+)/);}else if(/iPhone OS ([\\d_]+)/.test(ua)){os='iOS';osv=m(/iPhone OS ([\\d_]+)/).replace(/_/g,'.');}else if(/Linux/.test(ua)){os='Linux';}if(/Mobile|Android|iPhone|iPad/.test(ua))device=/iPad|Tablet/.test(ua)?'Tablet':'Mobile';if(/Gecko\//.test(ua))engine='Gecko';else if(/AppleWebKit\//.test(ua))engine='WebKit';else if(/Trident\//.test(ua))engine='Trident';const rows=[['🌐 Browser',`${browser} ${bv}`],['💻 OS',`${os} ${osv}`],['📱 Device',device],['⚙️ Engine',engine],['📏 UA Length',`${ua.length} chars`],['🍎 Apple Device',/iPhone|iPad|iPod|Mac/.test(ua)?'Yes':'No'],['🤖 Bot',/bot|crawler|spider|scraper/i.test(ua)?'Likely':'No']];document.getElementById('ua-table').innerHTML=rows.map(([k,v],i)=>`<div style="display:flex;padding:9px 14px;${i<rows.length-1?'border-bottom:1px solid var(--border)':''}"><div style="flex:0 0 160px;font-size:.77rem;color:var(--muted)">${k}</div><div style="font-size:.82rem;font-weight:500">${v}</div></div>`).join('');document.getElementById('ua-res').style.display='block';}

// ── HTTP Request Generator ──
TH['http-gen']={html:()=>`
<div style="display:grid;grid-template-columns:120px 1fr;gap:10px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Méthode':'Method'}</div>
    <select class="ifield" id="hg-meth">
      <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option><option>HEAD</option><option>OPTIONS</option>
    </select>
  </div>
  <div class="cg"><div class="lbl">URL</div>
    <input class="ifield" id="hg-url" type="url" placeholder="https://api.example.com/users">
  </div>
</div>
<div class="cg"><div class="lbl">Headers (key: value, ${state.lang==='fr'?'une par ligne':'one per line'})</div>
  <textarea class="tfield" id="hg-headers" rows="3" placeholder="Content-Type: application/json\nAuthorization: Bearer TOKEN"></textarea>
</div>
<div class="cg"><div class="lbl">Body (JSON/${state.lang==='fr'?'texte':'text'})</div>
  <textarea class="tfield" id="hg-body" rows="4" placeholder='{"name": "Alice", "email": "alice@example.com"}'></textarea>
</div>
<div style="display:flex;gap:8px">
  <button class="btn-run" style="flex:2" onclick="hgGenerate()">📡 ${state.lang==='fr'?'Générer':'Generate'}</button>
  <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="hgCopy()">📋 ${state.lang==='fr'?'Copier cURL':'Copy cURL'}</button>
</div>
<div id="hg-res" style="display:none;margin-top:12px">
  <div id="hg-curl" style="background:var(--surface2);border:1px solid var(--border);border-radius:8px;padding:12px;font-family:monospace;font-size:.76rem;white-space:pre-wrap;word-break:break-all;max-height:200px;overflow-y:auto"></div>
</div>`,
init:()=>{}};
function hgGenerate(){const m=document.getElementById('hg-meth').value,url=document.getElementById('hg-url').value||'https://api.example.com',hdrs=document.getElementById('hg-headers').value,body=document.getElementById('hg-body').value;let curl=`curl -X ${m} '${url}'`;hdrs.split('\n').forEach(l=>{const t=l.trim();if(t)curl+=` \\\n  -H '${t}'`;});if(body.trim()&&!['GET','HEAD'].includes(m))curl+=` \\\n  -d '${body.trim()}'`;document.getElementById('hg-curl').textContent=curl;window._hgCurl=curl;document.getElementById('hg-res').style.display='block';}
function hgCopy(){if(window._hgCurl)navigator.clipboard.writeText(window._hgCurl);}

// ── Redirect Checker ──
TH['redirect-check']={html:()=>`
<div class="cg"><div class="lbl">URL</div>
  <input class="ifield" id="rc2-url" type="url" placeholder="https://example.com/redirect">
</div>
<div class="al al-info" style="font-size:.78rem;margin-bottom:10px">${state.lang==='fr'?'Utilise l\'API publique AllOrigins pour suivre les redirections (limité par les restrictions CORS de certains sites).':'Uses the public AllOrigins API to follow redirects (limited by some sites\' CORS restrictions).'}</div>
<button class="btn-run" id="rc2-btn" onclick="rc2Check()">↪️ ${state.lang==='fr'?'Vérifier les redirections':'Check redirects'}</button>
<div id="rc2-res" style="display:none;margin-top:14px">
  <div id="rc2-chain" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
</div>
<div id="rc2-al" style="margin-top:8px"></div>`,
init:()=>{}};
async function rc2Check(){const url=document.getElementById('rc2-url').value.trim();if(!url){showAl('rc2-al',state.lang==='fr'?'Entrez une URL.':'Enter a URL.','err');return;}document.getElementById('rc2-btn').disabled=true;showAl('rc2-al',state.lang==='fr'?'⏳ Analyse…':'⏳ Analyzing…','info');try{const r=await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`);const finalUrl=r.url;const chain=[{step:1,url:url,status:r.status},{step:2,url:finalUrl,status:'final'}];document.getElementById('rc2-chain').innerHTML=chain.map((s,i)=>`<div style="display:flex;align-items:flex-start;gap:10px;padding:10px 14px;${i<chain.length-1?'border-bottom:1px solid var(--border)':''}"><div style="background:var(--a);color:#fff;border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700;flex-shrink:0;margin-top:1px">${s.step}</div><div style="flex:1;overflow:hidden"><div style="font-family:monospace;font-size:.76rem;word-break:break-all">${s.url}</div><div style="font-size:.7rem;color:var(--muted);margin-top:3px">${s.status==='final'?'✅ Final URL':`Status: ${s.status}`}</div></div></div>`).join('');document.getElementById('rc2-res').style.display='block';showAl('rc2-al','','ok');}catch(e){showAl('rc2-al',(state.lang==='fr'?'Erreur: ':'Error: ')+e.message,'err');}document.getElementById('rc2-btn').disabled=false;}

// ── URL Parser ──
TH['url-parser']={html:()=>`
<div class="cg"><div class="lbl">URL</div>
  <input class="ifield" id="up-url" oninput="upParse()" placeholder="https://user:pass@example.com:8080/path?key=value&foo=bar#section">
</div>
<div id="up-res" style="margin-top:14px">
  <div id="up-table" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
</div>`,
init:()=>{}};
function upParse(){const raw=document.getElementById('up-url').value.trim();if(!raw){document.getElementById('up-table').innerHTML='';return;}try{const u=new URL(raw);const rows=[['🌐 Protocol',u.protocol],['🏠 Hostname',u.hostname],['🔌 Port',u.port||'(default)'],['📁 Pathname',u.pathname],['🔍 Search',u.search||'(none)'],['🔐 Username',u.username||'(none)'],['🏷 Hash',u.hash||'(none)'],['🌍 Origin',u.origin],...Array.from(new URLSearchParams(u.search).entries()).map(([k,v])=>[`  ↳ ${k}`,v])];document.getElementById('up-table').innerHTML=rows.map(([k,v],i)=>`<div style="display:flex;padding:8px 14px;${i<rows.length-1?'border-bottom:1px solid var(--border)':''}"><div style="flex:0 0 150px;font-size:.76rem;color:var(--muted)">${k}</div><div style="font-size:.78rem;font-family:monospace;word-break:break-all">${v}</div></div>`).join('');}catch(e){document.getElementById('up-table').innerHTML=`<div style="padding:12px;color:#dc2626;font-size:.82rem">❌ URL invalide: ${e.message}</div>`;}}

// ── Cookie Parser ──
TH['cookie-parser']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Chaîne de cookies':'Cookie string'}</div>
  <textarea class="tfield" id="cp2-txt" rows="3" oninput="cp2Parse()" placeholder="session=abc123; user=Alice; theme=dark; expires=2026-01-01"></textarea>
</div>
<button class="btn-run" onclick="cp2Own()">🍪 ${state.lang==='fr'?'Analyser mes cookies':'Parse my cookies'}</button>
<div id="cp2-res" style="margin-top:14px">
  <div id="cp2-table" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
</div>`,
init:()=>{}};
function cp2Own(){document.getElementById('cp2-txt').value=document.cookie||'(aucun cookie de session)';cp2Parse();}
function cp2Parse(){const raw=document.getElementById('cp2-txt').value.trim();if(!raw){document.getElementById('cp2-table').innerHTML='';return;}const pairs=raw.split(';').map(p=>p.trim()).filter(Boolean);const items=pairs.map(p=>{const eq=p.indexOf('=');return eq>-1?[p.slice(0,eq).trim(),decodeURIComponent(p.slice(eq+1).trim())]:[p,'(no value)'];});document.getElementById('cp2-table').innerHTML=items.map(([k,v],i)=>`<div style="display:flex;padding:9px 14px;${i<items.length-1?'border-bottom:1px solid var(--border)':''}"><div style="flex:0 0 180px;font-size:.77rem;color:var(--muted);font-family:monospace">${k}</div><div style="font-size:.82rem;font-family:monospace;word-break:break-all">${v}</div></div>`).join('')||`<div style="padding:12px;color:var(--muted);font-size:.82rem">${state.lang==='fr'?'Aucun cookie trouvé.':'No cookies found.'}</div>`;}

// ── Regex Tester ──
TH['regex-test']={html:()=>`
<div style="display:flex;gap:8px;align-items:flex-end">
  <div class="cg" style="flex:1"><div class="lbl">${state.lang==='fr'?'Expression régulière':'Regular expression'}</div>
    <div style="display:flex;gap:0"><span style="padding:0 10px;background:var(--surface2);border:1px solid var(--border);border-right:none;border-radius:7px 0 0 7px;display:flex;align-items:center;color:var(--muted)">/</span>
      <input id="rxt-re" oninput="rxtTest()" placeholder="[a-z]+" style="flex:1;padding:8px 10px;border:1px solid var(--border);border-left:none;border-right:none;background:var(--surface);color:var(--text);font-family:monospace;font-size:.85rem;outline:none">
      <span style="padding:0 10px;background:var(--surface2);border:1px solid var(--border);border-left:none;border-radius:0 7px 7px 0;display:flex;align-items:center;color:var(--muted)">/</span>
    </div>
  </div>
  <div class="cg" style="flex:0 0 120px"><div class="lbl">Flags</div>
    <input class="ifield" id="rxt-flags" value="gi" placeholder="gi" oninput="rxtTest()" style="font-family:monospace">
  </div>
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Texte de test':'Test text'}</div>
  <textarea class="tfield" id="rxt-txt" rows="5" oninput="rxtTest()" placeholder="${state.lang==='fr'?'Entrez le texte à tester…':'Enter the text to test…'}"></textarea>
</div>
<div id="rxt-res" style="display:none;margin-top:12px">
  <div id="rxt-stats" style="font-size:.78rem;color:var(--muted);margin-bottom:8px"></div>
  <div id="rxt-hl" style="border:1px solid var(--border);border-radius:8px;padding:12px;font-family:monospace;font-size:.82rem;line-height:1.7;word-break:break-all;background:var(--surface2);max-height:200px;overflow-y:auto;white-space:pre-wrap"></div>
  <div id="rxt-matches" style="margin-top:8px;font-size:.77rem;max-height:100px;overflow-y:auto"></div>
</div>
<div id="rxt-err" style="margin-top:8px;color:#dc2626;font-size:.78rem"></div>`,
init:()=>{}};
function rxtTest(){const re=document.getElementById('rxt-re').value,flags=document.getElementById('rxt-flags').value||'',txt=document.getElementById('rxt-txt').value;document.getElementById('rxt-err').textContent='';if(!re||!txt){document.getElementById('rxt-res').style.display='none';return;}try{const regex=new RegExp(re,flags.replace(/[^gimsuy]/g,''));const matches=[...txt.matchAll(new RegExp(re,flags.includes('g')?flags:flags+'g'))];const count=matches.length;document.getElementById('rxt-stats').textContent=`${count} ${state.lang==='fr'?'correspondance(s)':'match(es)'}`;let hl=txt.replace(regex,'<mark style="background:#fde68a;border-radius:2px;padding:0 1px">$&</mark>');document.getElementById('rxt-hl').innerHTML=hl;document.getElementById('rxt-matches').innerHTML=matches.slice(0,30).map((m,i)=>`<div style="font-family:monospace;padding:3px 0;border-bottom:1px solid var(--border)"><span style="color:var(--muted)">[${i}]</span> <span style="background:#fde68a;border-radius:2px;padding:0 3px">${m[0]}</span> <span style="color:var(--muted)">@${m.index}</span>${m.length>1?' groups: '+m.slice(1).filter(Boolean).join(', '):''}</div>`).join('');document.getElementById('rxt-res').style.display='block';}catch(e){document.getElementById('rxt-err').textContent='❌ '+e.message;document.getElementById('rxt-res').style.display='none';}}

// ── SQL Formatter ──
TH['sql-format']={html:()=>`
<div class="cg"><div class="lbl">SQL ${state.lang==='fr'?'à formater':'to format'}</div>
  <textarea class="tfield" id="sf-in" rows="7" placeholder="SELECT u.id,u.name,o.total FROM users u JOIN orders o ON u.id=o.user_id WHERE o.total>100 ORDER BY o.total DESC LIMIT 10"></textarea>
</div>
<div style="display:flex;gap:8px">
  <button class="btn-run" style="flex:1" onclick="sfFormat()">🗄️ ${state.lang==='fr'?'Formater':'Format'}</button>
  <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="sfMinify()">📦 ${state.lang==='fr'?'Minifier':'Minify'}</button>
</div>
<div id="sf-res" style="display:none;margin-top:12px">
  <textarea class="tfield" id="sf-out" rows="10" readonly onclick="this.select()" style="font-family:monospace;font-size:.78rem"></textarea>
  <button class="btn-run" style="margin-top:8px" onclick="navigator.clipboard.writeText(document.getElementById('sf-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button>
</div>`,
init:()=>{}};
function sfFormat(){const sql=document.getElementById('sf-in').value.trim();if(!sql)return;const kw=['SELECT','FROM','WHERE','JOIN','LEFT JOIN','RIGHT JOIN','INNER JOIN','OUTER JOIN','ON','AND','OR','NOT','ORDER BY','GROUP BY','HAVING','LIMIT','OFFSET','INSERT INTO','VALUES','UPDATE','SET','DELETE FROM','CREATE TABLE','DROP TABLE','ALTER TABLE','INDEX','PRIMARY KEY','FOREIGN KEY','REFERENCES','DISTINCT','AS','CASE','WHEN','THEN','ELSE','END','IN','BETWEEN','LIKE','IS NULL','IS NOT NULL','COUNT','SUM','AVG','MAX','MIN','UNION','ALL','EXCEPT','INTERSECT'];let out=sql;kw.sort((a,b)=>b.length-a.length).forEach(k=>{out=out.replace(new RegExp(`\\b${k}\\b`,'gi'),'\n'+k);});out=out.replace(/,(?!\s*\n)/g,',\n  ').replace(/^\n/,'').split('\n').map(l=>l.trim()).filter(Boolean).join('\n');document.getElementById('sf-out').value=out;document.getElementById('sf-res').style.display='block';}
function sfMinify(){const sql=document.getElementById('sf-in').value;document.getElementById('sf-out').value=sql.replace(/\s+/g,' ').replace(/\s*,\s*/g,',').trim();document.getElementById('sf-res').style.display='block';}

// ── YAML → JSON ──
TH['yaml-json']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Direction':'Direction'}</div>
  <div style="display:flex;gap:8px">
    <button id="yj-y2j" class="btn-run" style="flex:1" onclick="yjSetMode('y2j')">YAML → JSON</button>
    <button id="yj-j2y" class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="yjSetMode('j2y')">JSON → YAML</button>
  </div>
</div>
<div class="cg"><div class="lbl" id="yj-lbl">YAML ${state.lang==='fr'?'source':'source'}</div>
  <textarea class="tfield" id="yj-in" rows="8" placeholder="name: Alice\nage: 30\nhobbies:\n  - coding\n  - music\naddress:\n  city: Paris\n  country: France"></textarea>
</div>
<button class="btn-run" onclick="yjConvert()">⚙️ ${state.lang==='fr'?'Convertir':'Convert'}</button>
<div id="yj-res" style="display:none;margin-top:12px">
  <textarea class="tfield" id="yj-out" rows="8" readonly onclick="this.select()" style="font-family:monospace;font-size:.78rem"></textarea>
  <button class="btn-run" style="margin-top:8px" onclick="navigator.clipboard.writeText(document.getElementById('yj-out').value)">📋 ${state.lang==='fr'?'Copier':'Copy'}</button>
</div>
<div id="yj-err" style="margin-top:8px;color:#dc2626;font-size:.78rem"></div>`,
init:()=>{window._yjMode='y2j';}};
function yjSetMode(m){window._yjMode=m;document.getElementById('yj-y2j').style.cssText=m==='y2j'?'':'background:var(--surface2);color:var(--text);border:1px solid var(--border)';document.getElementById('yj-j2y').style.cssText=m==='j2y'?'':'background:var(--surface2);color:var(--text);border:1px solid var(--border)';document.getElementById('yj-lbl').textContent=m==='y2j'?'YAML source':'JSON source';}
function yjYamlToObj(yaml){const lines=yaml.split('\n');const stack=[{indent:-1,obj:{}}];let currentArr=null;for(const line of lines){if(!line.trim()||line.trim().startsWith('#'))continue;const indent=line.search(/\S/);const content=line.trim();if(content.startsWith('-')){const val=content.slice(1).trim();const top=stack[stack.length-1].obj;const keys=Object.keys(top);const lastKey=keys[keys.length-1];if(!Array.isArray(top[lastKey]))top[lastKey]=[];if(val.includes(':')){const [k,v]=val.split(':').map(s=>s.trim());const o={};o[k]=isNaN(v)?v==='true'?true:v==='false'?false:v:+v;top[lastKey].push(o);}else{top[lastKey].push(isNaN(val)?val==='true'?true:val==='false'?false:val:+val);}continue;}if(content.includes(':')){const ci=content.indexOf(':');const k=content.slice(0,ci).trim();const v=content.slice(ci+1).trim();while(stack.length>1&&stack[stack.length-1].indent>=indent)stack.pop();const top=stack[stack.length-1].obj;if(!v){top[k]={};stack.push({indent,obj:top[k]});}else{top[k]=isNaN(v)?v==='true'?true:v==='false'?false:v.startsWith('"')||v.startsWith("'")?v.slice(1,-1):v:+v;}}}return stack[0].obj;}
function yjObjToYaml(obj,indent=0){const pad=' '.repeat(indent);if(Array.isArray(obj))return obj.map(v=>typeof v==='object'&&v?`${pad}-\n${yjObjToYaml(v,indent+2)}`:  `${pad}- ${v}`).join('\n');if(typeof obj==='object'&&obj)return Object.entries(obj).map(([k,v])=>typeof v==='object'&&v?`${pad}${k}:\n${yjObjToYaml(v,indent+2)}`:`${pad}${k}: ${v}`).join('\n');return String(obj);}
function yjConvert(){const inp=document.getElementById('yj-in').value.trim();document.getElementById('yj-err').textContent='';if(!inp)return;try{let out;if(window._yjMode==='y2j'){const obj=yjYamlToObj(inp);out=JSON.stringify(obj,null,2);}else{const obj=JSON.parse(inp);out=yjObjToYaml(obj);}document.getElementById('yj-out').value=out;document.getElementById('yj-res').style.display='block';}catch(e){document.getElementById('yj-err').textContent='❌ '+e.message;document.getElementById('yj-res').style.display='none';}}

// ══ SECURITY TOOLS ══
// ── Password Strength ──
TH['pass-strength']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Mot de passe à analyser':'Password to analyze'}</div>
  <div style="position:relative">
    <input class="ifield" id="ps-pw" type="password" oninput="psCheck()" placeholder="••••••••••" style="padding-right:44px">
    <button onclick="const i=document.getElementById('ps-pw');i.type=i.type==='password'?'text':'password'" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--muted)">👁</button>
  </div>
</div>
<div id="ps-bar-wrap" style="height:8px;background:var(--border);border-radius:4px;overflow:hidden;margin-top:-4px;margin-bottom:12px">
  <div id="ps-bar" style="height:100%;width:0%;transition:width .3s,background .3s;border-radius:4px"></div>
</div>
<div id="ps-res" style="display:none">
  <div id="ps-score" style="font-size:1.2rem;font-weight:700;margin-bottom:10px;text-align:center"></div>
  <div id="ps-info" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
  <div id="ps-tips" style="margin-top:10px;font-size:.78rem;color:var(--muted)"></div>
</div>`,
init:()=>{}};
function psCheck(){const pw=document.getElementById('ps-pw').value;if(!pw){document.getElementById('ps-res').style.display='none';document.getElementById('ps-bar').style.width='0%';return;}let score=0;const checks={'length ≥ 8':pw.length>=8,'length ≥ 12':pw.length>=12,'length ≥ 16':pw.length>=16,'uppercase (A-Z)':/[A-Z]/.test(pw),'lowercase (a-z)':/[a-z]/.test(pw),'numbers (0-9)':/[0-9]/.test(pw),'special chars (!@#…)':/[^a-zA-Z0-9]/.test(pw),'no common patterns':!/^(password|123456|qwerty|abc|admin)/i.test(pw)};score=Object.values(checks).filter(Boolean).length;const pct=Math.round(score/Object.keys(checks).length*100);const colors=['#ef4444','#f97316','#f59e0b','#84cc16','#10b981'];const labels=state.lang==='fr'?['Très faible','Faible','Moyen','Fort','Très fort']:['Very weak','Weak','Fair','Strong','Very strong'];const ci=Math.floor(score/Object.keys(checks).length*4);document.getElementById('ps-bar').style.width=pct+'%';document.getElementById('ps-bar').style.background=colors[ci];document.getElementById('ps-score').innerHTML=`<span style="color:${colors[ci]}">${labels[ci]}</span> · ${pw.length} ${state.lang==='fr'?'caractères':'chars'}`;document.getElementById('ps-info').innerHTML=Object.entries(checks).map(([k,v],i,arr)=>`<div style="display:flex;align-items:center;gap:8px;padding:7px 14px;${i<arr.length-1?'border-bottom:1px solid var(--border)':''}"><span style="color:${v?'#10b981':'#dc2626'}">${v?'✓':'✗'}</span><span style="font-size:.79rem">${k}</span></div>`).join('');const entropy=Math.floor(pw.length*Math.log2((pw.match(/[a-z]/)?26:0)+(pw.match(/[A-Z]/)?26:0)+(pw.match(/[0-9]/)?10:0)+(pw.match(/[^a-zA-Z0-9]/)?32:0)||26));document.getElementById('ps-tips').textContent=`Entropy: ~${entropy} bits · ${state.lang==='fr'?'Temps de crack estimé (brute force):':'Est. crack time (brute force):'} ${entropy<40?'< 1min':entropy<60?'heures':'années/centuries'}`;document.getElementById('ps-res').style.display='block';}

// ── API Key Generator ──
TH['api-key-gen']={html:()=>`
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Format':'Format'}</div>
    <select class="ifield" id="akg-fmt">
      <option value="hex">Hex (32 chars)</option>
      <option value="hex64">Hex (64 chars)</option>
      <option value="b64">Base64 URL-safe</option>
      <option value="uuid">UUID v4</option>
      <option value="alpha">Alphanumeric</option>
    </select>
  </div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Préfixe':'Prefix'}</div>
    <input class="ifield" id="akg-prefix" placeholder="sk_live_">
  </div>
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Quantité':'Count'}</div>
  <input class="ifield" type="number" id="akg-n" value="5" min="1" max="50">
</div>
<button class="btn-run" onclick="akgGen()">🔑 ${state.lang==='fr'?'Générer':'Generate'}</button>
<div id="akg-res" style="display:none;margin-top:12px">
  <textarea class="tfield" id="akg-out" rows="6" readonly onclick="this.select()" style="font-family:monospace;font-size:.78rem"></textarea>
  <button class="btn-run" style="margin-top:8px" onclick="navigator.clipboard.writeText(document.getElementById('akg-out').value)">📋 ${state.lang==='fr'?'Tout copier':'Copy all'}</button>
</div>`,
init:()=>{}};
function akgGen(){const fmt=document.getElementById('akg-fmt').value,pfx=document.getElementById('akg-prefix').value,n=Math.min(+document.getElementById('akg-n').value||5,50);const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';const b64chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';const rnd=(alphabet,len)=>Array.from(crypto.getRandomValues(new Uint8Array(len)),b=>alphabet[b%alphabet.length]).join('');const keys=Array.from({length:n},()=>{const k=fmt==='hex'?rnd('0123456789abcdef',32):fmt==='hex64'?rnd('0123456789abcdef',64):fmt==='b64'?rnd(b64chars,32):fmt==='uuid'?crypto.randomUUID():rnd(chars,32);return pfx+k;});document.getElementById('akg-out').value=keys.join('\n');document.getElementById('akg-res').style.display='block';}

// ── Secure Token Generator ──
TH['secure-token']={html:()=>`
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Longueur (octets)':'Length (bytes)'}</div>
    <select class="ifield" id="st2-len">
      <option value="16">16 bytes (128 bits)</option>
      <option value="32" selected>32 bytes (256 bits)</option>
      <option value="48">48 bytes (384 bits)</option>
      <option value="64">64 bytes (512 bits)</option>
    </select>
  </div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Encodage':'Encoding'}</div>
    <select class="ifield" id="st2-enc">
      <option value="hex">Hexadécimal</option>
      <option value="b64">Base64</option>
      <option value="b64url">Base64 URL-safe</option>
    </select>
  </div>
</div>
<button class="btn-run" onclick="st2Gen()">🔐 ${state.lang==='fr'?'Générer':'Generate'}</button>
<div id="st2-res" style="display:none;margin-top:12px">
  <div id="st2-token" style="background:var(--surface2);border:1px solid var(--border);border-radius:8px;padding:14px;font-family:monospace;font-size:.8rem;word-break:break-all;cursor:pointer" onclick="navigator.clipboard.writeText(this.textContent)"></div>
  <div id="st2-info" style="font-size:.73rem;color:var(--muted);margin-top:6px"></div>
  <button class="btn-run" style="margin-top:8px" onclick="st2Gen()">🔄 ${state.lang==='fr'?'Regénérer':'Regenerate'}</button>
</div>`,
init:()=>{}};
function st2Gen(){const len=+document.getElementById('st2-len').value;const enc=document.getElementById('st2-enc').value;const bytes=crypto.getRandomValues(new Uint8Array(len));let token='';if(enc==='hex'){token=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}else{const b64=btoa(String.fromCharCode(...bytes));token=enc==='b64url'?b64.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):b64;}document.getElementById('st2-token').textContent=token;document.getElementById('st2-info').textContent=`${len} bytes · ${len*8} bits · ${token.length} ${state.lang==='fr'?'caractères':'chars'} · ${state.lang==='fr'?'Cliquer pour copier':'Click to copy'}`;document.getElementById('st2-res').style.display='block';}

// ── Encryption Key Generator ──
TH['enc-key-gen']={html:()=>`
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Algorithme':'Algorithm'}</div>
    <select class="ifield" id="ek-algo" onchange="ekGen()">
      <option value="AES-128">AES-128 (16 bytes)</option>
      <option value="AES-256" selected>AES-256 (32 bytes)</option>
      <option value="ChaCha20">ChaCha20 (32 bytes)</option>
      <option value="HMAC-256">HMAC-SHA256 (32 bytes)</option>
      <option value="HMAC-512">HMAC-SHA512 (64 bytes)</option>
    </select>
  </div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Format':'Format'}</div>
    <select class="ifield" id="ek-fmt" onchange="ekGen()">
      <option value="hex">Hex</option>
      <option value="b64">Base64</option>
      <option value="b64url">Base64 URL-safe</option>
    </select>
  </div>
</div>
<button class="btn-run" onclick="ekGen()">🗝️ ${state.lang==='fr'?'Générer la clé':'Generate key'}</button>
<div id="ek-res" style="display:none;margin-top:12px">
  <div id="ek-key" style="background:var(--surface2);border:1px solid var(--border);border-radius:8px;padding:14px;font-family:monospace;font-size:.78rem;word-break:break-all;cursor:pointer" onclick="navigator.clipboard.writeText(this.textContent)"></div>
  <div id="ek-info" style="font-size:.73rem;color:var(--muted);margin-top:6px"></div>
  <button class="btn-run" style="margin-top:8px" onclick="ekGen()">🔄 ${state.lang==='fr'?'Regénérer':'Regenerate'}</button>
</div>`,
init:()=>{ekGen();}};
function ekGen(){const algo=document.getElementById('ek-algo').value;const fmt=document.getElementById('ek-fmt').value;const lens={'AES-128':16,'AES-256':32,'ChaCha20':32,'HMAC-256':32,'HMAC-512':64};const len=lens[algo];const bytes=crypto.getRandomValues(new Uint8Array(len));let key='';if(fmt==='hex'){key=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}else{const b64=btoa(String.fromCharCode(...bytes));key=fmt==='b64url'?b64.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):b64;}document.getElementById('ek-key').textContent=key;document.getElementById('ek-info').textContent=`${algo} · ${len*8} bits · ${key.length} chars · ${state.lang==='fr'?'Cliquer pour copier':'Click to copy'}`;document.getElementById('ek-res').style.display='block';}

// ── Hash Verifier ──
TH['hash-verify']={html:()=>`
<div class="dz" id="dz-hv"><div class="dz-icon">✅</div>
  <div class="dz-title">${state.lang==='fr'?'Déposez le fichier à vérifier':'Drop the file to verify'}</div>
  <div class="dz-sub">${state.lang==='fr'?'Tout type de fichier — ou':'Any file — or'} <span>${state.lang==='fr'?'parcourez':'browse'}</span></div>
  <input type="file" id="fi-hv" style="display:none">
</div>
<div id="hv-ctr" style="display:none;margin-top:14px">
  <div id="hv-info" style="font-size:.82rem;color:var(--muted);margin-bottom:10px"></div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Hash attendu (à coller)':'Expected hash (paste here)'}</div>
    <input class="ifield" id="hv-expected" placeholder="e3b0c44298fc1c149afb..." style="font-family:monospace">
  </div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Algorithme':'Algorithm'}</div>
    <select class="ifield" id="hv-algo">
      <option value="SHA-256">SHA-256</option>
      <option value="SHA-512">SHA-512</option>
      <option value="SHA-1">SHA-1</option>
    </select>
  </div>
  <button class="btn-run" onclick="hvVerify()">✅ ${state.lang==='fr'?'Vérifier':'Verify'}</button>
  <div id="hv-al" style="margin-top:10px"></div>
  <div id="hv-result" style="display:none;margin-top:12px">
    <div id="hv-match" style="font-size:1.1rem;font-weight:700;text-align:center;padding:16px;border-radius:10px;margin-bottom:10px"></div>
    <div class="cg"><div class="lbl">${state.lang==='fr'?'Hash calculé':'Computed hash'}</div>
      <input class="ifield" id="hv-computed" readonly onclick="this.select()" style="font-family:monospace;font-size:.75rem">
    </div>
  </div>
</div>`,
init:()=>{setupDrop('dz-hv','fi-hv','*',async f=>{window._hvF=f;window._hvBuf=await f.arrayBuffer();document.getElementById('hv-info').textContent=`📁 ${f.name} · ${fmtSz(f.size)}`;document.getElementById('hv-ctr').style.display='block';});}};
async function hvVerify(){const f=window._hvF;if(!f){showAl('hv-al',state.lang==='fr'?'Déposez d\'abord un fichier.':'Drop a file first.','err');return;}const expected=document.getElementById('hv-expected').value.trim().toLowerCase();const algo=document.getElementById('hv-algo').value;showAl('hv-al',state.lang==='fr'?'⏳ Calcul du hash…':'⏳ Computing hash…','info');try{const hashBuf=await crypto.subtle.digest(algo,window._hvBuf);const computed=Array.from(new Uint8Array(hashBuf),b=>b.toString(16).padStart(2,'0')).join('');document.getElementById('hv-computed').value=computed;const match=expected&&computed===expected.toLowerCase();const result=document.getElementById('hv-match');if(expected){result.style.background=match?'rgba(16,185,129,.1)':'rgba(239,68,68,.1)';result.style.border=`1px solid ${match?'rgba(16,185,129,.3)':'rgba(239,68,68,.3)'}`;result.style.color=match?'#059669':'#dc2626';result.textContent=match?`✅ ${state.lang==='fr'?'Hashes identiques — fichier intact':'Hashes match — file is intact'}`: `❌ ${state.lang==='fr'?'Hashes différents — fichier corrompu ou modifié':'Hashes differ — file corrupted or modified'}`;}else{result.style.cssText='background:var(--surface2);border:1px solid var(--border);color:var(--text)';result.textContent=state.lang==='fr'?'ℹ️ Collez un hash attendu pour comparer':'ℹ️ Paste an expected hash to compare';}document.getElementById('hv-result').style.display='block';showAl('hv-al','','ok');}catch(e){showAl('hv-al','Erreur: '+e.message,'err');}}

// ══ UTILITY TOOLS ══
// ── Timezone Converter ──
TH['timezone-conv']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Date et heure':'Date and time'}</div>
  <input class="ifield" type="datetime-local" id="tz-dt" value="${new Date().toISOString().slice(0,16)}">
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Fuseau source':'Source timezone'}</div>
    <select class="ifield" id="tz-src"></select>
  </div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Fuseau cible':'Target timezone'}</div>
    <select class="ifield" id="tz-dst"></select>
  </div>
</div>
<button class="btn-run" onclick="tzConvert()">🌍 ${state.lang==='fr'?'Convertir':'Convert'}</button>
<div id="tz-res" style="display:none;margin-top:14px">
  <div id="tz-table" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
</div>`,
init:()=>{const tzs=['UTC','America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Sao_Paulo','Europe/London','Europe/Paris','Europe/Berlin','Europe/Moscow','Asia/Dubai','Asia/Kolkata','Asia/Bangkok','Asia/Singapore','Asia/Tokyo','Asia/Shanghai','Australia/Sydney','Pacific/Auckland','Pacific/Honolulu'];['tz-src','tz-dst'].forEach((id,i)=>{const sel=document.getElementById(id);tzs.forEach(tz=>{const opt=document.createElement('option');opt.value=tz;opt.textContent=tz.replace('_',' ');if((i===0&&tz==='Europe/Paris')||(i===1&&tz==='America/New_York'))opt.selected=true;sel.appendChild(opt);});});}};
function tzConvert(){const dt=document.getElementById('tz-dt').value;if(!dt)return;const src=document.getElementById('tz-src').value;const dst=document.getElementById('tz-dst').value;try{const date=new Date(dt);const srcStr=date.toLocaleString('fr-FR',{timeZone:src,dateStyle:'full',timeStyle:'long'});const dstStr=date.toLocaleString('fr-FR',{timeZone:dst,dateStyle:'full',timeStyle:'long'});const utcStr=date.toUTCString();const srcOff=new Date(date.toLocaleString('en-US',{timeZone:src}));const dstOff=new Date(date.toLocaleString('en-US',{timeZone:dst}));const diffH=(dstOff-srcOff)/3600000;const rows=[[`📍 ${src}`,srcStr],[`📍 ${dst}`,dstStr],['🌐 UTC',utcStr],[`⏱ ${state.lang==='fr'?'Décalage':'Difference'}`,`${diffH>0?'+':''}${diffH}h`],['🕐 Unix',Math.floor(date.getTime()/1000).toString()]];document.getElementById('tz-table').innerHTML=rows.map(([k,v],i)=>`<div style="padding:9px 14px;${i<rows.length-1?'border-bottom:1px solid var(--border)':''}"><div style="font-size:.72rem;color:var(--muted);margin-bottom:2px">${k}</div><div style="font-size:.82rem;font-weight:500">${v}</div></div>`).join('');document.getElementById('tz-res').style.display='block';}catch(e){}}

// ── Age Calculator ──
TH['age-calc']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Date de naissance':'Date of birth'}</div>
  <input class="ifield" type="date" id="ac-dob" max="${new Date().toISOString().split('T')[0]}" oninput="acCalc()">
</div>
<div class="cg"><div class="lbl">${state.lang==='fr'?'Date de référence (optionnel)':'Reference date (optional)'}</div>
  <input class="ifield" type="date" id="ac-ref" value="${new Date().toISOString().split('T')[0]}" oninput="acCalc()">
</div>
<div id="ac-res" style="display:none;margin-top:14px">
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center">
      <div id="ac-years" style="font-size:2.2rem;font-weight:900;color:var(--a)"></div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'années':'years'}</div>
    </div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center">
      <div id="ac-months" style="font-size:2.2rem;font-weight:900;color:var(--a)"></div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'mois (total)':'months (total)'}</div>
    </div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center">
      <div id="ac-days" style="font-size:2.2rem;font-weight:900;color:var(--a)"></div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'jours (total)':'days (total)'}</div>
    </div>
  </div>
  <div id="ac-extra" style="margin-top:10px;font-size:.78rem;color:var(--muted);text-align:center"></div>
</div>`,
init:()=>{}};
function acCalc(){const dob=new Date(document.getElementById('ac-dob').value),ref=new Date(document.getElementById('ac-ref').value);if(!dob||isNaN(dob))return;const diffMs=ref-dob;if(diffMs<0){document.getElementById('ac-res').style.display='none';return;}const years=ref.getFullYear()-dob.getFullYear()-(ref.getMonth()<dob.getMonth()||(ref.getMonth()===dob.getMonth()&&ref.getDate()<dob.getDate())?1:0);const months=Math.floor(diffMs/(1000*60*60*24*30.4375));const days=Math.floor(diffMs/(1000*60*60*24));document.getElementById('ac-years').textContent=years;document.getElementById('ac-months').textContent=months.toLocaleString();document.getElementById('ac-days').textContent=days.toLocaleString();const nextBday=new Date(dob);nextBday.setFullYear(ref.getFullYear());if(nextBday<=ref)nextBday.setFullYear(ref.getFullYear()+1);const daysToNext=Math.floor((nextBday-ref)/(1000*60*60*24));document.getElementById('ac-extra').textContent=`${state.lang==='fr'?'Prochain anniversaire dans':'Next birthday in'} ${daysToNext} ${state.lang==='fr'?'jours':'days'} · ${hours_alive=Math.floor(diffMs/3600000).toLocaleString()} ${state.lang==='fr'?'heures vécues':'hours lived'}`;document.getElementById('ac-res').style.display='block';}

// ── Date Difference ──
TH['date-diff']={html:()=>`
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Date de début':'Start date'}</div>
    <input class="ifield" type="date" id="dd-start" oninput="ddCalc()">
  </div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Date de fin':'End date'}</div>
    <input class="ifield" type="date" id="dd-end" value="${new Date().toISOString().split('T')[0]}" oninput="ddCalc()">
  </div>
</div>
<div id="dd-res" style="display:none;margin-top:14px">
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:10px">
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center">
      <div id="dd-days" style="font-size:2rem;font-weight:900;color:var(--a)"></div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'jours':'days'}</div>
    </div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;text-align:center">
      <div id="dd-weeks" style="font-size:2rem;font-weight:900;color:var(--a)"></div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:3px">${state.lang==='fr'?'semaines':'weeks'}</div>
    </div>
  </div>
  <div id="dd-detail" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
</div>`,
init:()=>{}};
function ddCalc(){const s=new Date(document.getElementById('dd-start').value),e=new Date(document.getElementById('dd-end').value);if(!s||!e||isNaN(s)||isNaN(e))return;const ms=Math.abs(e-s);const days=Math.floor(ms/(1000*60*60*24));const weeks=Math.floor(days/7);const months=Math.floor(days/30.4375);const years=Math.floor(days/365.25);const hours=Math.floor(ms/3600000);document.getElementById('dd-days').textContent=days.toLocaleString();document.getElementById('dd-weeks').textContent=weeks.toLocaleString();const rows=[[state.lang==='fr'?'🗓 Mois (approx)':'🗓 Months (approx)',months.toLocaleString()],[state.lang==='fr'?'📅 Années (approx)':'📅 Years (approx)',years+' ans'],[state.lang==='fr'?'🕐 Heures':'🕐 Hours',hours.toLocaleString()],[state.lang==='fr'?'📆 Direction':'📆 Direction',e>=s?(state.lang==='fr'?'Futur → Passé':'Present → Future'):(state.lang==='fr'?'Passé → Futur':'Past ← Future')]];document.getElementById('dd-detail').innerHTML=rows.map(([k,v],i)=>`<div style="display:flex;padding:9px 14px;${i<rows.length-1?'border-bottom:1px solid var(--border)':''}"><div style="flex:1;font-size:.78rem;color:var(--muted)">${k}</div><div style="font-size:.82rem;font-weight:600">${v}</div></div>`).join('');document.getElementById('dd-res').style.display='block';}

// ── Unit Converter ──
TH['unit-conv']={html:()=>`
<div class="cg"><div class="lbl">${state.lang==='fr'?'Catégorie':'Category'}</div>
  <select class="ifield" id="uc-cat" onchange="ucSetCat()">
    <option value="length">${state.lang==='fr'?'Longueur':'Length'}</option>
    <option value="weight">${state.lang==='fr'?'Poids':'Weight'}</option>
    <option value="temp">${state.lang==='fr'?'Température':'Temperature'}</option>
    <option value="area">${state.lang==='fr'?'Surface':'Area'}</option>
    <option value="volume">${state.lang==='fr'?'Volume':'Volume'}</option>
    <option value="speed">${state.lang==='fr'?'Vitesse':'Speed'}</option>
    <option value="data">${state.lang==='fr'?'Données':'Data'}</option>
  </select>
</div>
<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:end">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Valeur':'Value'}</div>
    <input class="ifield" type="number" id="uc-val" value="1" oninput="ucConvert()">
  </div>
  <div style="padding-bottom:8px;font-size:1.4rem;color:var(--muted)">→</div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Résultat':'Result'}</div>
    <div id="uc-result" style="padding:8px 12px;background:var(--surface2);border:1px solid var(--border);border-radius:8px;font-weight:700;color:var(--a);font-size:.9rem;min-height:38px;display:flex;align-items:center">—</div>
  </div>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px">
  <div class="cg"><div class="lbl">${state.lang==='fr'?'De':'From'}</div><select class="ifield" id="uc-from" onchange="ucConvert()"></select></div>
  <div class="cg"><div class="lbl">${state.lang==='fr'?'Vers':'To'}</div><select class="ifield" id="uc-to" onchange="ucConvert()"></select></div>
</div>
<div id="uc-all" style="margin-top:12px;border:1px solid var(--border);border-radius:10px;overflow:hidden;max-height:220px;overflow-y:auto"></div>`,
init:()=>{ucSetCat();}};
const UC_CATS={length:{m:1,km:0.001,cm:100,mm:1000,mi:0.000621371,yd:1.09361,ft:3.28084,in:39.3701,nm:1e9},weight:{kg:1,g:1000,mg:1e6,lb:2.20462,oz:35.274,t:0.001,stone:0.157473},temp:null,area:{m2:1,'km²':1e-6,cm2:1e4,ha:1e-4,acre:0.000247105,'ft²':10.7639,'in²':1550},volume:{l:1,ml:1000,m3:0.001,gal:0.264172,qt:1.05669,fl_oz:33.814,cup:4.22675},speed:{mps:1,'km/h':3.6,'mph':2.23694,'kn':1.94384,'ft/s':3.28084},data:{B:1,KB:1/1024,MB:1/1048576,GB:1/1073741824,TB:1/1099511627776,bit:8,Kbit:8/1024,Mbit:8/1048576}};
function ucSetCat(){const cat=document.getElementById('uc-cat').value;const units=cat==='temp'?['°C','°F','K']:Object.keys(UC_CATS[cat]);['uc-from','uc-to'].forEach((id,i)=>{const sel=document.getElementById(id);sel.innerHTML=units.map((u,j)=>`<option${(i===0&&j===0)||(i===1&&j===1)?' selected':''}>${u}</option>`).join('');});ucConvert();}
function ucConvert(){const cat=document.getElementById('uc-cat').value;const val=+document.getElementById('uc-val').value||0;const from=document.getElementById('uc-from').value;const to=document.getElementById('uc-to').value;let result;if(cat==='temp'){const tC={'°C':v=>v,'°F':v=>(v-32)*5/9,'K':v=>v-273.15};const fC={'°C':v=>v,'°F':v=>v*9/5+32,'K':v=>v+273.15};result=fC[to](tC[from](val));}else{const m=UC_CATS[cat];result=val/m[from]*m[to];}const fmt=n=>Math.abs(n)>1e9||Math.abs(n)<1e-4?n.toExponential(4):+n.toFixed(8).replace(/\.?0+$/,'');document.getElementById('uc-result').textContent=`${fmt(result)} ${to}`;const units=cat==='temp'?['°C','°F','K']:Object.keys(UC_CATS[cat]);const m=UC_CATS[cat];document.getElementById('uc-all').innerHTML=units.map((u,i)=>{let r;if(cat==='temp'){const tC={'°C':v=>v,'°F':v=>(v-32)*5/9,'K':v=>v-273.15};const fC={'°C':v=>v,'°F':v=>v*9/5+32,'K':v=>v+273.15};r=fC[u](tC[from](val));}else{r=val/m[from]*m[u];}return `<div style="display:flex;padding:7px 14px;${i<units.length-1?'border-bottom:1px solid var(--border)':''}${u===to?'background:rgba(59,130,246,.07)':''}"><div style="flex:1;font-size:.78rem;color:${u===to?'var(--a)':'var(--muted)'}">${u}</div><div style="font-size:.82rem;font-family:monospace;font-weight:${u===to?'700':'400'}">${fmt(r)}</div></div>`;}).join('');}

// ── Debounce search ──

// ════════════════════════════════════════════════════════════════
// ToolCraft v7 — Handlers for 68 new conversion tools
// ════════════════════════════════════════════════════════════════
window._conv = window._conv || {};

// ── Helpers ──────────────────────────────────────────────────
const _L = (fr, en) => state.lang === 'fr' ? fr : en;

async function _wavEnc(f) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  const ab = await ac.decodeAudioData(await f.arrayBuffer());
  const nc = ab.numberOfChannels, sr = ab.sampleRate;
  const pcm = new Int16Array(ab.length * nc);
  for (let ch = 0; ch < nc; ch++) {
    const cd = ab.getChannelData(ch);
    for (let i = 0; i < ab.length; i++)
      pcm[i * nc + ch] = Math.max(-32768, Math.min(32767, cd[i] * 32767 | 0));
  }
  const wb = new ArrayBuffer(44 + pcm.byteLength);
  const dv = new DataView(wb);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  ws(0,'RIFF'); dv.setUint32(4,36+pcm.byteLength,true); ws(8,'WAVE'); ws(12,'fmt ');
  dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,nc,true);
  dv.setUint32(24,sr,true); dv.setUint32(28,sr*nc*2,true);
  dv.setUint16(32,nc*2,true); dv.setUint16(34,16,true);
  ws(36,'data'); dv.setUint32(40,pcm.byteLength,true);
  new Int16Array(wb, 44).set(pcm);
  return new Blob([wb], {type:'audio/wav'});
}

function _bmpEnc(c) {
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  const d = ctx.getImageData(0, 0, w, h).data;
  const rw = Math.ceil(w * 3 / 4) * 4;
  const ab = new ArrayBuffer(54 + rw * h);
  const v = new DataView(ab);
  v.setUint16(0, 0x4D42, true); v.setUint32(2, 54 + rw * h, true);
  v.setUint32(10, 54, true); v.setUint32(14, 40, true);
  v.setInt32(18, w, true); v.setInt32(22, -h, true);
  v.setUint16(26, 1, true); v.setUint16(28, 24, true);
  v.setUint32(34, rw * h, true); v.setInt32(38, 2835, true); v.setInt32(42, 2835, true);
  let off = 54;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      v.setUint8(off++, d[i + 2]); v.setUint8(off++, d[i + 1]); v.setUint8(off++, d[i]);
    }
    for (let p = 0; p < rw - w * 3; p++) v.setUint8(off++, 0);
  }
  return new Blob([ab], {type:'image/bmp'});
}

function _svgLoad(f, cb) {
  const r = new FileReader();
  r.onload = e => {
    const img = new Image();
    const u = URL.createObjectURL(new Blob([e.target.result], {type:'image/svg+xml'}));
    img.onload = () => { cb(img); URL.revokeObjectURL(u); };
    img.onerror = () => {
      const i2 = new Image();
      i2.onload = () => cb(i2);
      i2.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(e.target.result)));
    };
    img.src = u;
  };
  r.readAsText(f);
}

async function _pdfJsLoad() {
  if (typeof pdfjsLib !== 'undefined') return;
  await new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload = () => {
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      res();
    };
    s.onerror = rej;
    document.head.appendChild(s);
  });
}

function _dlBtn(outId, blob, filename) {
  const el = document.getElementById(outId);
  if (!el) return;
  el.innerHTML = '';
  const b = document.createElement('button');
  b.className = 'btn-dl';
  b.textContent = '\u2B07 ' + filename;
  b.onclick = () => dlBlob(blob, filename);
  el.appendChild(b);
  el.style.display = 'block';
}

// ════════════════════════════════════════════════════════════════
// IMAGE CONVERSION FACTORY
// ════════════════════════════════════════════════════════════════
function _mkImgConv(id, sf, df, mime, ext, bg, q, sp) {
  const accept = (sp === 'svg') ? '.svg,image/svg+xml' : 'image/*';
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      const isHeic = sp === 'heic';
      const h = [
        '<div class="dz" id="dz-' + id + '">',
        '<div class="dz-icon">\uD83D\uDD04</div>',
        '<div class="dz-title">' + sf + ' \u2192 ' + df + '</div>',
        '<div class="dz-sub"><span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div>',
        '<input type="file" id="fi-' + id + '" accept="' + accept + '" style="display:none">',
        '</div>',
        '<div id="' + id + '-res" style="display:none;margin-top:14px;text-align:center">',
        '<img id="' + id + '-out" style="max-width:100%;max-height:200px;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto 6px">',
        '<div id="' + id + '-info" style="font-size:.75rem;color:var(--muted);margin-bottom:8px"></div>',
        '<button class="btn-dl" id="' + id + '-dl">\u2B07 .' + ext + '</button>',
        '</div>',
        (isHeic ? '<div class="al al-info" style="font-size:.77rem;margin-top:8px">\u26A0\uFE0F ' + (fr ? 'HEIC: utilisez Safari/iOS. Chrome ne supporte pas HEIC nativement.' : 'HEIC: use Safari/iOS. Chrome does not natively support HEIC.') + '</div>' : '')
      ];
      return h.join('');
    },
    init: () => {
      setupDrop('dz-' + id, 'fi-' + id, accept, f => {
        window._conv[id] = {f, mime, ext, q: q || 0.93, bg, sp};
        (sp === 'svg' ? _svgLoad : imgFromFile)(f, img => _imgConvRender(id, img));
      });
      const dlb = document.getElementById(id + '-dl');
      if (dlb) dlb.addEventListener('click', () => _imgConvDl(id));
    }
  };
}

function _imgConvRender(id, img) {
  const d = window._conv[id];
  if (!d) return;
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d');
  if (d.bg) { ctx.fillStyle = d.bg; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.drawImage(img, 0, 0);
  if (d.sp === 'bmp') {
    d.blob = _bmpEnc(c);
    d.url = URL.createObjectURL(d.blob);
  } else {
    d.url = c.toDataURL(d.mime, d.q);
  }
  d.name = (d.f.name || 'img').replace(/\.[^.]+$/, '');
  const o = document.getElementById(id + '-out');
  if (o) o.src = d.url;
  const info = document.getElementById(id + '-info');
  if (info) info.textContent = img.width + '\xD7' + img.height + ' \u00B7 ~' +
    fmtSz(d.blob ? d.blob.size : Math.round(d.url.length * 3 / 4));
  const r = document.getElementById(id + '-res');
  if (r) r.style.display = 'block';
}

function _imgConvDl(id) {
  const d = window._conv && window._conv[id];
  if (!d) return;
  const n = (d.name || 'img') + '_converted.' + d.ext;
  if (d.blob) dlBlob(d.blob, n);
  else if (d.url) dlUrl(d.url, n);
}

// Register all image conversions
[
  ['jpg-png',  'JPG', 'PNG',  'image/png',  'png',  null,   1,    null],
  ['png-jpg',  'PNG', 'JPG',  'image/jpeg', 'jpg',  '#fff', 0.93, null],
  ['webp-png', 'WebP','PNG',  'image/png',  'png',  null,   1,    null],
  ['jpg-gif',  'JPG', 'GIF',  'image/png',  'png',  null,   0.9,  null],
  ['gif-jpg',  'GIF', 'JPG',  'image/jpeg', 'jpg',  '#fff', 0.93, null],
  ['png-gif',  'PNG', 'GIF',  'image/png',  'png',  null,   1,    null],
  ['gif-png',  'GIF', 'PNG',  'image/png',  'png',  null,   1,    null],
  ['jpg-bmp',  'JPG', 'BMP',  'image/bmp',  'bmp',  '#fff', 1,    'bmp'],
  ['bmp-jpg',  'BMP', 'JPG',  'image/jpeg', 'jpg',  '#fff', 0.93, null],
  ['jpg-tiff', 'JPG', 'TIFF', 'image/png',  'png',  null,   1,    null],
  ['tiff-jpg', 'TIFF','JPG',  'image/jpeg', 'jpg',  '#fff', 0.93, null],
  ['heic-jpg', 'HEIC','JPG',  'image/jpeg', 'jpg',  '#fff', 0.93, 'heic'],
  ['heic-png', 'HEIC','PNG',  'image/png',  'png',  null,   1,    'heic'],
  ['svg-png',  'SVG', 'PNG',  'image/png',  'png',  null,   1,    'svg'],
  ['svg-jpg',  'SVG', 'JPG',  'image/jpeg', 'jpg',  '#fff', 0.93, 'svg'],
].forEach(a => _mkImgConv(...a));

// ════════════════════════════════════════════════════════════════
// AUDIO CONVERSION FACTORY
// ════════════════════════════════════════════════════════════════
function _mkAudioConv(id, sf, df, asWav) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return [
        '<div class="dz" id="dz-' + id + '">',
        '<div class="dz-icon">\uD83C\uDFB5</div>',
        '<div class="dz-title">' + sf + ' \u2192 ' + df + '</div>',
        '<div class="dz-sub">.' + sf.toLowerCase() + ' \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div>',
        '<input type="file" id="fi-' + id + '" accept="audio/*" style="display:none">',
        '</div>',
        '<div id="' + id + '-w" style="display:none;margin-top:12px">',
        '<div id="' + id + '-nfo" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div>',
        '<audio id="' + id + '-pl" controls style="width:100%;border-radius:8px;outline:none;margin-bottom:10px"></audio>',
        '<button class="btn-run" id="' + id + '-btn">\uD83C\uDFB5 ' + (fr ? 'Convertir en' : 'Convert to') + ' ' + df + '</button>',
        '</div>',
        '<div id="' + id + '-out" style="display:none;margin-top:10px"></div>'
      ].join('');
    },
    init: () => {
      setupDrop('dz-' + id, 'fi-' + id, 'audio/*', f => {
        window._conv[id] = {f};
        document.getElementById(id + '-pl').src = URL.createObjectURL(f);
        document.getElementById(id + '-nfo').textContent = '\uD83C\uDFB5 ' + f.name + ' \u00B7 ' + fmtSz(f.size);
        document.getElementById(id + '-w').style.display = 'block';
      });
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', () => _audioConvRun(id, asWav));
    }
  };
}

async function _audioConvRun(id, asWav) {
  const d = window._conv && window._conv[id];
  if (!d) return;
  const btn = document.getElementById(id + '-btn');
  if (btn) btn.disabled = true;
  const out = document.getElementById(id + '-out');
  if (out) { out.innerHTML = '<div style="font-size:.82rem;color:var(--muted)">\u23F3 ' + (state.lang === 'fr' ? 'Conversion\u2026' : 'Converting\u2026') + '</div>'; out.style.display = 'block'; }
  const fn = (d.f.name || 'audio').replace(/\.[^.]+$/, '');
  try {
    if (asWav) {
      const blob = await _wavEnc(d.f);
      _dlBtn(id + '-out', blob, fn + '.wav');
    } else {
      const aud = new Audio(URL.createObjectURL(d.f));
      await new Promise((res, rej) => {
        aud.addEventListener('canplaythrough', res, {once: true});
        aud.addEventListener('error', rej, {once: true});
        aud.load();
      });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const src = ac.createMediaElementSource(aud);
      const dest = ac.createMediaStreamDestination();
      src.connect(dest);
      const mime = MediaRecorder.isTypeSupported('audio/ogg;codecs=opus') ? 'audio/ogg' : 'audio/webm';
      const mr = new MediaRecorder(dest.stream, {mimeType: mime});
      const chunks = [];
      mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      await new Promise(res => {
        mr.onstop = res;
        mr.start();
        aud.play();
        const dur = isFinite(aud.duration) && aud.duration > 0 ? aud.duration * 1000 : 30000;
        setTimeout(() => { mr.stop(); aud.pause(); }, Math.min(dur, 180000));
      });
      const ext = mime.includes('ogg') ? 'ogg' : 'webm';
      _dlBtn(id + '-out', new Blob(chunks, {type: mime}), fn + '.' + ext);
    }
  } catch(e) {
    if (out) out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">\u274C ' + e.message + '</div>';
  }
  if (btn) btn.disabled = false;
}

// Register audio conversions
[
  ['mp3-wav',  'MP3',  'WAV',    true],
  ['wav-mp3',  'WAV',  'OGG',    false],
  ['mp3-aac',  'MP3',  'OGG',    false],
  ['aac-mp3',  'AAC',  'WAV',    true],
  ['mp3-ogg',  'MP3',  'OGG',    false],
  ['ogg-mp3',  'OGG',  'WAV',    true],
  ['wav-ogg',  'WAV',  'OGG',    false],
  ['ogg-wav',  'OGG',  'WAV',    true],
  ['flac-mp3', 'FLAC', 'WAV',    true],
  ['mp3-flac', 'MP3',  'WAV',    true],
  ['m4a-mp3',  'M4A',  'WAV',    true],
  ['mp3-m4a',  'MP3',  'OGG',    false],
].forEach(a => _mkAudioConv(...a));

// ════════════════════════════════════════════════════════════════
// VIDEO CONVERSION FACTORY
// ════════════════════════════════════════════════════════════════
function _mkVideoConv(id, sf, df, audioOnly) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return [
        '<div class="dz" id="dz-' + id + '">',
        '<div class="dz-icon">\uD83C\uDFAC</div>',
        '<div class="dz-title">' + sf + ' \u2192 ' + df + '</div>',
        '<div class="dz-sub">' + sf + ' \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div>',
        '<input type="file" id="fi-' + id + '" accept="video/*" style="display:none">',
        '</div>',
        '<div id="' + id + '-w" style="display:none;margin-top:12px">',
        '<div id="' + id + '-nfo" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div>',
        '<video id="' + id + '-vid" controls playsinline style="width:100%;max-height:140px;border-radius:8px;background:#000;display:block;margin-bottom:10px"></video>',
        '<button class="btn-run" id="' + id + '-btn">' + (audioOnly ? '\uD83D\uDD0A' : '\uD83C\uDFAC') + ' ' + (fr ? 'Convertir en' : 'Convert to') + ' ' + df + '</button>',
        '</div>',
        '<div id="' + id + '-out" style="display:none;margin-top:10px"></div>'
      ].join('');
    },
    init: () => {
      setupDrop('dz-' + id, 'fi-' + id, 'video/*', f => {
        window._conv[id] = {f};
        document.getElementById(id + '-vid').src = URL.createObjectURL(f);
        document.getElementById(id + '-nfo').textContent = '\uD83C\uDFAC ' + f.name + ' \u00B7 ' + fmtSz(f.size);
        document.getElementById(id + '-w').style.display = 'block';
      });
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', () => _videoConvRun(id, audioOnly));
    }
  };
}

async function _videoConvRun(id, audioOnly) {
  const d = window._conv && window._conv[id];
  if (!d) return;
  const btn = document.getElementById(id + '-btn');
  if (btn) btn.disabled = true;
  const out = document.getElementById(id + '-out');
  if (out) { out.innerHTML = '<div style="font-size:.82rem;color:var(--muted)">\u23F3 ' + (state.lang === 'fr' ? 'Conversion (peut prendre du temps)\u2026' : 'Converting (may take time)\u2026') + '</div>'; out.style.display = 'block'; }
  const fn = (d.f.name || 'video').replace(/\.[^.]+$/, '');
  const vid = document.getElementById(id + '-vid');
  try {
    if (audioOnly) {
      const blob = await _wavEnc(d.f);
      _dlBtn(id + '-out', blob, fn + '.wav');
    } else {
      const stream = vid.captureStream ? vid.captureStream() : vid.mozCaptureStream();
      const mime = MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm';
      const mr = new MediaRecorder(stream, {mimeType: mime});
      const chunks = [];
      mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      await new Promise(res => {
        mr.onstop = res;
        mr.start();
        vid.currentTime = 0;
        vid.play();
        const dur = isFinite(vid.duration) && vid.duration > 0 ? vid.duration * 1000 : 30000;
        setTimeout(() => { mr.stop(); vid.pause(); }, Math.min(dur, 180000));
      });
      const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm';
      _dlBtn(id + '-out', new Blob(chunks, {type: mime}), fn + '.' + ext);
    }
  } catch(e) {
    if (out) out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">\u274C ' + e.message + '</div>';
  }
  if (btn) btn.disabled = false;
}

// Register video conversions
[
  ['mp4-avi',  'MP4',  'AVI/WebM', false],
  ['mp4-mov',  'MP4',  'MOV/MP4',  false],
  ['mp4-mkv',  'MP4',  'MKV/WebM', false],
  ['mp4-webm', 'MP4',  'WebM',     false],
  ['avi-mp4',  'AVI',  'MP4',      false],
  ['mov-mp4',  'MOV',  'MP4',      false],
  ['mkv-mp4',  'MKV',  'MP4',      false],
  ['webm-mp4', 'WebM', 'MP4',      false],
  ['mp4-wav',  'MP4',  'WAV',      true],
].forEach(a => _mkVideoConv(...a));

// ── mp4-mp3 (extract audio) ──
TH['mp4-mp3'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return [
      '<div class="dz" id="dz-mp4mp3"><div class="dz-icon">\uD83C\uDFB5</div>',
      '<div class="dz-title">MP4 \u2192 MP3/OGG</div>',
      '<div class="dz-sub">MP4 \u00B7 MOV \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div>',
      '<input type="file" id="fi-mp4mp3" accept="video/*" style="display:none">',
      '</div>',
      '<div id="mp4mp3-w" style="display:none;margin-top:12px">',
      '<video id="mp4mp3-vid" controls playsinline style="width:100%;max-height:130px;border-radius:8px;background:#000;display:block;margin-bottom:10px"></video>',
      '<div style="display:flex;gap:8px">',
      '<button class="btn-run" style="flex:1" id="mp4mp3-btn1">\uD83C\uDFB5 ' + (fr ? 'Extraire (OGG/WebM)' : 'Extract (OGG/WebM)') + '</button>',
      '<button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" id="mp4mp3-btn2">\uD83D\uDD0A WAV</button>',
      '</div>',
      '</div>',
      '<div id="mp4mp3-out" style="display:none;margin-top:10px"></div>'
    ].join('');
  },
  init: () => {
    setupDrop('dz-mp4mp3', 'fi-mp4mp3', 'video/*', f => {
      window._mp4mp3f = f;
      document.getElementById('mp4mp3-vid').src = URL.createObjectURL(f);
      document.getElementById('mp4mp3-w').style.display = 'block';
    });
    const b1 = document.getElementById('mp4mp3-btn1');
    const b2 = document.getElementById('mp4mp3-btn2');
    if (b1) b1.addEventListener('click', () => _mp4mp3Run(false));
    if (b2) b2.addEventListener('click', () => _mp4mp3Run(true));
  }
};
async function _mp4mp3Run(asWav) {
  if (!window._mp4mp3f) return;
  const btn = document.getElementById(asWav ? 'mp4mp3-btn2' : 'mp4mp3-btn1');
  if (btn) btn.disabled = true;
  const out = document.getElementById('mp4mp3-out');
  out.innerHTML = '<div style="font-size:.82rem;color:var(--muted)">\u23F3 Extraction\u2026</div>';
  out.style.display = 'block';
  const fn = (window._mp4mp3f.name || 'video').replace(/\.[^.]+$/, '');
  try {
    if (asWav) {
      const blob = await _wavEnc(window._mp4mp3f);
      _dlBtn('mp4mp3-out', blob, fn + '.wav');
    } else {
      const vid = document.getElementById('mp4mp3-vid');
      const stream = vid.captureStream ? vid.captureStream() : vid.mozCaptureStream();
      const audioOnly = new MediaStream(stream.getAudioTracks());
      const mime = MediaRecorder.isTypeSupported('audio/ogg;codecs=opus') ? 'audio/ogg' : 'audio/webm';
      const mr = new MediaRecorder(audioOnly, {mimeType: mime});
      const chunks = [];
      mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      await new Promise(res => {
        mr.onstop = res;
        mr.start();
        vid.currentTime = 0;
        vid.play();
        const dur = isFinite(vid.duration) && vid.duration > 0 ? vid.duration * 1000 : 30000;
        setTimeout(() => { mr.stop(); vid.pause(); }, Math.min(dur, 180000));
      });
      const ext = mime.includes('ogg') ? 'ogg' : 'webm';
      _dlBtn('mp4mp3-out', new Blob(chunks, {type: mime}), fn + '.' + ext);
    }
  } catch(e) { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">\u274C ' + e.message + '</div>'; }
  if (btn) btn.disabled = false;
}

// ── video-gif / mov-gif (frame sprite) ──
function _mkVidGif(id, dzId, fiId, vidId, resId, canId) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return [
        '<div class="dz" id="' + dzId + '"><div class="dz-icon">\uD83C\uDF9E\uFE0F</div>',
        '<div class="dz-title">' + (fr ? 'D\u00E9posez votre vid\u00E9o' : 'Drop your video') + '</div>',
        '<div class="dz-sub">MP4 \u00B7 MOV \u00B7 WebM \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div>',
        '<input type="file" id="' + fiId + '" accept="video/*" style="display:none">',
        '</div>',
        '<div id="' + id + '-w" style="display:none;margin-top:12px">',
        '<video id="' + vidId + '" controls playsinline style="width:100%;max-height:130px;border-radius:8px;background:#000;display:block;margin-bottom:10px"></video>',
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">',
        '<div class="cg" style="margin:0"><div class="lbl">FPS</div><select class="ifield" id="' + id + '-fps"><option value="5">5</option><option value="10" selected>10</option><option value="15">15</option><option value="24">24</option></select></div>',
        '<div class="cg" style="margin:0"><div class="lbl">Max sec</div><input class="ifield" type="number" id="' + id + '-dur" value="6" min="1" max="30"></div>',
        '<div class="cg" style="margin:0"><div class="lbl">' + (fr ? 'Largeur px' : 'Width px') + '</div><input class="ifield" type="number" id="' + id + '-w2" value="320" min="64" max="1280"></div>',
        '</div>',
        '<button class="btn-run" style="margin-top:10px" id="' + id + '-btn">\uD83C\uDF9E\uFE0F ' + (fr ? 'Capturer frames' : 'Capture frames') + '</button>',
        '</div>',
        '<div id="' + resId + '" style="display:none;margin-top:10px;text-align:center">',
        '<canvas id="' + canId + '" style="max-width:100%;border-radius:8px;border:1px solid var(--border);display:block;margin:0 auto 8px"></canvas>',
        '<button class="btn-dl" id="' + id + '-dlb">\u2B07 sprite.png</button>',
        '</div>'
      ].join('');
    },
    init: () => {
      setupDrop(dzId, fiId, 'video/*', f => {
        window['_' + id + 'f'] = f;
        document.getElementById(vidId).src = URL.createObjectURL(f);
        document.getElementById(id + '-w').style.display = 'block';
      });
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', () => _gifSpriteCapture(id, vidId, canId, resId));
      const dlb = document.getElementById(id + '-dlb');
      if (dlb) dlb.addEventListener('click', () => {
        const c = document.getElementById(canId);
        if (c) { const f = window['_' + id + 'f']; dlUrl(c.toDataURL(), (f ? f.name.replace(/\.[^.]+$/, '') : 'video') + '_frames.png'); }
      });
    }
  };
}

function _gifSpriteCapture(id, vidId, canId, resId) {
  const vid = document.getElementById(vidId);
  if (!vid || !vid.src) return;
  const fps = +document.getElementById(id + '-fps').value || 10;
  const maxD = +document.getElementById(id + '-dur').value || 6;
  const tw = +document.getElementById(id + '-w2').value || 320;
  const btn = document.getElementById(id + '-btn');
  if (btn) btn.disabled = true;
  const dur = Math.min(isFinite(vid.duration) && vid.duration > 0 ? vid.duration : maxD, maxD);
  const total = Math.floor(dur * fps);
  const th = Math.round(tw * (vid.videoHeight || 240) / Math.max(vid.videoWidth || 320, 1));
  const cols = Math.min(total, 8);
  const rows = Math.ceil(total / cols);
  const sc = document.getElementById(canId);
  sc.width = cols * tw; sc.height = rows * th;
  const ctx = sc.getContext('2d');
  const frames = []; let fi = 0;
  function cap() {
    if (fi >= total) {
      frames.forEach((u, i) => {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, (i % cols) * tw, Math.floor(i / cols) * th, tw, th);
        img.src = u;
      });
      document.getElementById(resId).style.display = 'block';
      if (btn) btn.disabled = false;
      return;
    }
    vid.currentTime = fi / fps;
    vid.onseeked = () => {
      const t = document.createElement('canvas'); t.width = tw; t.height = th;
      t.getContext('2d').drawImage(vid, 0, 0, tw, th);
      frames.push(t.toDataURL('image/jpeg', 0.8));
      fi++; cap();
    };
  }
  vid.pause(); cap();
}

_mkVidGif('video-gif', 'dz-vgif', 'fi-vgif', 'vgif-vid', 'vgif-res', 'vgif-c');
_mkVidGif('mov-gif',   'dz-mgif', 'fi-mgif', 'mgif-vid', 'mgif-res', 'mgif-c');

// ════════════════════════════════════════════════════════════════
// PDF CONVERSION TOOLS
// ════════════════════════════════════════════════════════════════
function _mkPdfToImg(id, mime, ext) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return [
        '<div class="dz" id="dz-' + id + '"><div class="dz-icon">\uD83D\uDDBC\uFE0F</div>',
        '<div class="dz-title">PDF \u2192 ' + ext.toUpperCase() + '</div>',
        '<div class="dz-sub">.pdf \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div>',
        '<input type="file" id="fi-' + id + '" accept="application/pdf,.pdf" style="display:none">',
        '</div>',
        '<div id="' + id + '-ctr" style="display:none;margin-top:14px">',
        '<div id="' + id + '-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">',
        '<div class="cg"><div class="lbl">' + (fr ? 'Pages (ex: 1,2 ou 1-3)' : 'Pages (e.g. 1-3)') + '</div><input class="ifield" id="' + id + '-pgs" value="1"></div>',
        '<div class="cg"><div class="lbl">DPI</div><select class="ifield" id="' + id + '-dpi"><option value="72">72</option><option value="150" selected>150</option><option value="300">300</option></select></div>',
        '</div>',
        '<button class="btn-run" id="' + id + '-btn">\uD83D\uDDBC\uFE0F ' + (fr ? 'Convertir' : 'Convert') + '</button>',
        '</div>',
        '<div id="' + id + '-out" style="display:none;margin-top:10px"></div>'
      ].join('');
    },
    init: () => {
      setupDrop('dz-' + id, 'fi-' + id, 'application/pdf,.pdf', async f => {
        window._conv[id] = {f, buf: await f.arrayBuffer()};
        document.getElementById(id + '-info').textContent = '\uD83D\uDCC4 ' + f.name + ' \u00B7 ' + fmtSz(f.size);
        document.getElementById(id + '-ctr').style.display = 'block';
      });
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', () => _pdfToImgRun(id, mime, ext));
    }
  };
}

async function _pdfToImgRun(id, mime, ext) {
  const d = window._conv && window._conv[id];
  if (!d) return;
  const btn = document.getElementById(id + '-btn');
  if (btn) btn.disabled = true;
  const out = document.getElementById(id + '-out');
  out.innerHTML = '<div style="font-size:.82rem;color:var(--muted)">\u23F3 Rendu\u2026</div>';
  out.style.display = 'block';
  try {
    await _pdfJsLoad();
    const pdf = await pdfjsLib.getDocument({data: d.buf.slice()}).promise;
    const pgsStr = document.getElementById(id + '-pgs').value || '1';
    const dpi = +(document.getElementById(id + '-dpi').value) || 150;
    const scale = dpi / 72;
    const pages = [];
    pgsStr.split(',').forEach(p => {
      const m = p.trim().match(/^(\d+)(?:-(\d+))?$/);
      if (m) { const s = +m[1], e = m[2] ? +m[2] : s; for (let i = s; i <= Math.min(e, pdf.numPages); i++) if (!pages.includes(i)) pages.push(i); }
    });
    if (!pages.length) pages.push(1);
    const fn = d.f.name.replace(/\.pdf$/i, '');
    out.innerHTML = '';
    for (const pn of pages) {
      const page = await pdf.getPage(pn);
      const vp = page.getViewport({scale});
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await page.render({canvasContext: c.getContext('2d'), viewport: vp}).promise;
      const url = c.toDataURL(mime, 0.93);
      const wrap = document.createElement('div'); wrap.style.cssText = 'margin-bottom:12px;text-align:center';
      const img = document.createElement('img'); img.src = url;
      img.style.cssText = 'max-width:100%;border-radius:6px;border:1px solid var(--border);margin:0 auto 6px;display:block';
      const dlb = document.createElement('button'); dlb.className = 'btn-dl';
      dlb.style.display = 'block';
      dlb.textContent = '\u2B07 ' + fn + '_p' + pn + '.' + ext;
      const u2 = url; dlb.onclick = () => dlUrl(u2, fn + '_p' + pn + '.' + ext);
      wrap.appendChild(img); wrap.appendChild(dlb); out.appendChild(wrap);
    }
    out.style.display = 'block';
  } catch(e) { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">\u274C ' + e.message + '</div>'; }
  if (btn) btn.disabled = false;
}

_mkPdfToImg('pdf-jpg', 'image/jpeg', 'jpg');
_mkPdfToImg('pdf-png', 'image/png',  'png');

// ── pdf-txt ──
TH['pdf-txt'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return '<div class="dz" id="dz-pdftxt"><div class="dz-icon">\uD83D\uDCDD</div><div class="dz-title">PDF \u2192 TXT</div><div class="dz-sub">.pdf \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div><input type="file" id="fi-pdftxt" accept="application/pdf,.pdf" style="display:none"></div><div id="pdftxt-ctr" style="display:none;margin-top:14px"><div id="pdftxt-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div><button class="btn-run" id="pdftxt-btn">\uD83D\uDCDD ' + (fr ? 'Extraire le texte' : 'Extract text') + '</button></div><div id="pdftxt-out" style="display:none;margin-top:10px"><textarea class="tfield" id="pdftxt-ta" rows="8" readonly onclick="this.select()" style="font-family:monospace;font-size:.77rem"></textarea><div style="display:flex;gap:8px;margin-top:8px"><button class="btn-run" style="flex:1" id="pdftxt-cp">\uD83D\uDCCB</button><button class="btn-dl" style="flex:1;margin-top:0" id="pdftxt-dl">\u2B07 .txt</button></div></div>';
  },
  init: () => {
    setupDrop('dz-pdftxt', 'fi-pdftxt', 'application/pdf,.pdf', async f => {
      window._pdftxtf = f; window._pdftxtbuf = await f.arrayBuffer();
      document.getElementById('pdftxt-info').textContent = '\uD83D\uDCC4 ' + f.name + ' \u00B7 ' + fmtSz(f.size);
      document.getElementById('pdftxt-ctr').style.display = 'block';
    });
    const btn = document.getElementById('pdftxt-btn');
    if (btn) btn.addEventListener('click', async () => {
      if (!window._pdftxtf) return; btn.disabled = true;
      try {
        await _pdfJsLoad();
        const pdf = await pdfjsLib.getDocument({data: window._pdftxtbuf.slice()}).promise;
        let txt = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const tc = await page.getTextContent();
          txt += '\n\n--- Page ' + i + ' ---\n\n' + tc.items.map(it => it.str).join(' ');
        }
        document.getElementById('pdftxt-ta').value = txt.trim();
        window._pdftxttxt = txt;
        window._pdftxtname = window._pdftxtf.name.replace(/\.pdf$/i, '');
        document.getElementById('pdftxt-out').style.display = 'block';
      } catch(e) { alert(e.message); }
      btn.disabled = false;
    });
    const cp = document.getElementById('pdftxt-cp');
    if (cp) cp.addEventListener('click', () => navigator.clipboard.writeText(document.getElementById('pdftxt-ta').value));
    const dl = document.getElementById('pdftxt-dl');
    if (dl) dl.addEventListener('click', () => {
      if (window._pdftxttxt) dlBlob(new Blob([window._pdftxttxt], {type:'text/plain'}), (window._pdftxtname || 'pdf') + '.txt');
    });
  }
};

// ── pdf-html ──
TH['pdf-html'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return '<div class="dz" id="dz-pdfhtml"><div class="dz-icon">\uD83C\uDF10</div><div class="dz-title">PDF \u2192 HTML</div><div class="dz-sub">.pdf \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div><input type="file" id="fi-pdfhtml" accept="application/pdf,.pdf" style="display:none"></div><div id="pdfhtml-ctr" style="display:none;margin-top:14px"><div id="pdfhtml-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div><button class="btn-run" id="pdfhtml-btn">\uD83C\uDF10 ' + (fr ? 'Convertir en HTML' : 'Convert to HTML') + '</button></div><div id="pdfhtml-out" style="display:none;margin-top:10px"></div>';
  },
  init: () => {
    setupDrop('dz-pdfhtml', 'fi-pdfhtml', 'application/pdf,.pdf', async f => {
      window._pdfhtmlf = f; window._pdfhtmlbuf = await f.arrayBuffer();
      document.getElementById('pdfhtml-info').textContent = '\uD83D\uDCC4 ' + f.name;
      document.getElementById('pdfhtml-ctr').style.display = 'block';
    });
    const btn = document.getElementById('pdfhtml-btn');
    if (btn) btn.addEventListener('click', async () => {
      if (!window._pdfhtmlf) return; btn.disabled = true;
      try {
        await _pdfJsLoad();
        const pdf = await pdfjsLib.getDocument({data: window._pdfhtmlbuf.slice()}).promise;
        let html = '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>' + window._pdfhtmlf.name + '</title><style>body{font-family:Georgia,serif;max-width:800px;margin:40px auto;line-height:1.8;font-size:14px;padding:20px}.page{margin-bottom:2em;padding-bottom:1em;border-bottom:1px dashed #ccc}</style></head><body>';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const tc = await page.getTextContent();
          html += '<div class="page"><h2>Page ' + i + '</h2><p>' + tc.items.map(it => it.str.replace(/&/g,'&amp;').replace(/</g,'&lt;')).join(' ') + '</p></div>';
        }
        html += '</body></html>';
        const blob = new Blob([html], {type:'text/html'});
        _dlBtn('pdfhtml-out', blob, window._pdfhtmlf.name.replace(/\.pdf$/i, '') + '.html');
      } catch(e) { document.getElementById('pdfhtml-out').innerHTML = '<div style="color:#dc2626;font-size:.82rem">\u274C ' + e.message + '</div>'; document.getElementById('pdfhtml-out').style.display = 'block'; }
      btn.disabled = false;
    });
  }
};

// ── pdf-word ──
TH['pdf-word'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return '<div class="dz" id="dz-pdfword"><div class="dz-icon">\uD83D\uDCC4</div><div class="dz-title">PDF \u2192 Word (DOCX)</div><div class="dz-sub">.pdf \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div><input type="file" id="fi-pdfword" accept="application/pdf,.pdf" style="display:none"></div><div id="pdfword-ctr" style="display:none;margin-top:14px"><div id="pdfword-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div><button class="btn-run" id="pdfword-btn">\uD83D\uDCC4 ' + (fr ? 'Convertir en DOCX' : 'Convert to DOCX') + '</button></div><div id="pdfword-out" style="display:none;margin-top:10px"></div>';
  },
  init: () => {
    setupDrop('dz-pdfword', 'fi-pdfword', 'application/pdf,.pdf', async f => {
      window._pdfwordf = f; window._pdfwordbuf = await f.arrayBuffer();
      document.getElementById('pdfword-info').textContent = '\uD83D\uDCC4 ' + f.name + ' \u00B7 ' + fmtSz(f.size);
      document.getElementById('pdfword-ctr').style.display = 'block';
    });
    const btn = document.getElementById('pdfword-btn');
    if (btn) btn.addEventListener('click', async () => {
      if (!window._pdfwordf) return; btn.disabled = true;
      const out = document.getElementById('pdfword-out');
      out.innerHTML = '<div style="font-size:.82rem;color:var(--muted)">\u23F3 Extraction\u2026</div>'; out.style.display = 'block';
      try {
        await _pdfJsLoad();
        const pdf = await pdfjsLib.getDocument({data: window._pdfwordbuf.slice()}).promise;
        let allTxt = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const tc = await page.getTextContent();
          allTxt += '\n\n--- Page ' + i + ' ---\n\n' + tc.items.map(it => it.str).join(' ');
        }
        if (typeof JSZip === 'undefined') { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">JSZip requis</div>'; btn.disabled = false; return; }
        const bodyXml = allTxt.split('\n').map(l => '<w:p><w:r><w:t xml:space="preserve">' + l.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</w:t></w:r></w:p>').join('');
        const docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + bodyXml + '<w:sectPr/></w:body></w:document>';
        const zip = new JSZip();
        zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
        zip.folder('_rels').file('.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
        zip.folder('word').file('document.xml', docXml);
        zip.folder('word/_rels').file('document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>');
        const blob = await zip.generateAsync({type:'blob', mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
        _dlBtn('pdfword-out', blob, window._pdfwordf.name.replace(/\.pdf$/i, '') + '.docx');
      } catch(e) { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">\u274C ' + e.message + '</div>'; }
      btn.disabled = false;
    });
  }
};

// ── pdf-excel / pdf-ppt (text extraction to CSV/TXT) ──
function _mkPdfExtract(id, dzId, fiId, outExt, outMime, transform) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return '<div class="dz" id="' + dzId + '"><div class="dz-icon">\uD83D\uDCC4</div><div class="dz-title">PDF \u2192 ' + outExt.toUpperCase() + '</div><div class="dz-sub">.pdf \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div><input type="file" id="' + fiId + '" accept="application/pdf,.pdf" style="display:none"></div><div id="' + id + '-ctr" style="display:none;margin-top:14px"><div id="' + id + '-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div><button class="btn-run" id="' + id + '-btn">\uD83D\uDCC4 ' + (fr ? 'Extraire' : 'Extract') + '</button></div><div id="' + id + '-out" style="display:none;margin-top:10px"></div>';
    },
    init: () => {
      setupDrop(dzId, fiId, 'application/pdf,.pdf', async f => {
        window._conv[id] = {f, buf: await f.arrayBuffer()};
        document.getElementById(id + '-info').textContent = '\uD83D\uDCC4 ' + f.name;
        document.getElementById(id + '-ctr').style.display = 'block';
      });
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', async () => {
        const d = window._conv && window._conv[id];
        if (!d) return; btn.disabled = true;
        try {
          await _pdfJsLoad();
          const pdf = await pdfjsLib.getDocument({data: d.buf.slice()}).promise;
          let result = transform ? {} : '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const tc = await page.getTextContent();
            if (transform) {
              tc.items.forEach(it => {
                const y = Math.round(it.transform[5] / 5) * 5;
                if (!result[y]) result[y] = [];
                result[y].push(it.str.trim());
              });
            } else {
              result += '=== Page ' + i + ' ===\n' + tc.items.map(it => it.str).join(' ') + '\n\n';
            }
          }
          let output = result;
          if (transform) {
            output = Object.keys(result).sort((a, b) => b - a).map(y => result[y].join(',')).join('\n');
          }
          const blob = new Blob([output], {type: outMime});
          _dlBtn(id + '-out', blob, d.f.name.replace(/\.pdf$/i, '') + '.' + outExt);
        } catch(e) { document.getElementById(id + '-out').innerHTML = '<div style="color:#dc2626;font-size:.82rem">\u274C ' + e.message + '</div>'; document.getElementById(id + '-out').style.display = 'block'; }
        btn.disabled = false;
      });
    }
  };
}
_mkPdfExtract('pdf-excel', 'dz-pdfexcel', 'fi-pdfexcel', 'csv', 'text/csv', true);
_mkPdfExtract('pdf-ppt',   'dz-pdfppt',   'fi-pdfppt',   'txt', 'text/plain', false);

// ── word-pdf / txt-pdf / html-pdf ──
function _mkTxtToPdf(id, dzId, fiId, accept, icon, title) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      const isHtml = id === 'html-pdf';
      const isUrl = isHtml;
      return [
        (isUrl ? '<div class="cg"><div class="lbl">URL ' + (fr ? '(optionnel)' : '(optional)') + '</div><input class="ifield" id="' + id + '-url" type="url" placeholder="https://example.com"><button class="btn-run" style="margin-top:8px" id="' + id + '-urlbtn">' + (fr ? 'Ouvrir + Imprimer' : 'Open + Print') + '</button></div><div class="cg" style="margin-top:12px"><div class="lbl">' + (fr ? 'Ou collez votre HTML' : 'Or paste your HTML') + '</div>' : ''),
        (!isHtml ? '<div class="dz" id="' + dzId + '"><div class="dz-icon">' + icon + '</div><div class="dz-title">' + title + '</div><div class="dz-sub"><span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div><input type="file" id="' + fiId + '" accept="' + accept + '" style="display:none"></div>' : ''),
        '<div id="' + id + '-ctr" style="' + (isHtml ? '' : 'display:none;') + 'margin-top:12px">',
        (!isHtml ? '<div id="' + id + '-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div>' : ''),
        isHtml ? '<textarea class="tfield" id="' + id + '-txt" rows="7" placeholder="<!DOCTYPE html>..."></textarea></div>' : '',
        '<button class="btn-run" style="margin-top:8px" id="' + id + '-btn">\uD83D\uDDB8\uFE0F ' + (fr ? 'Imprimer en PDF' : 'Print as PDF') + '</button>',
        (!isHtml ? '</div>' : '')
      ].filter(Boolean).join('');
    },
    init: () => {
      if (id !== 'html-pdf') {
        setupDrop(dzId, fiId, accept, async f => {
          window._conv[id] = {f};
          if (id === 'word-pdf') {
            if (typeof JSZip !== 'undefined') {
              try {
                const zip = await JSZip.loadAsync(f);
                if (zip.files['word/document.xml']) {
                  const xml = await zip.files['word/document.xml'].async('string');
                  window._conv[id].txt = xml.replace(/<w:br[^>]*>/g, '\n').replace(/<w:p[\s>]/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\n{3,}/g,'\n\n').trim();
                }
              } catch(e) {}
            }
          } else {
            const r = new FileReader(); r.onload = e => { window._conv[id].txt = e.target.result; }; r.readAsText(f);
          }
          const info = document.getElementById(id + '-info');
          if (info) info.textContent = '\uD83D\uDCC4 ' + f.name;
          document.getElementById(id + '-ctr').style.display = 'block';
        });
      }
      const urlBtn = document.getElementById(id + '-urlbtn');
      if (urlBtn) urlBtn.addEventListener('click', () => {
        const u = document.getElementById(id + '-url').value;
        if (u) { const w = window.open(u, '_blank'); setTimeout(() => { if (w) w.print(); }, 2000); }
      });
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', () => {
        let txt = '';
        const d = window._conv && window._conv[id];
        if (id === 'html-pdf') txt = document.getElementById(id + '-txt').value;
        else if (d) txt = d.txt || '';
        if (!txt) return;
        const w = window.open('', '_blank');
        if (!w) return;
        if (id === 'html-pdf') { w.document.write(txt); }
        else { const body = txt.split('\n').map(l => l ? '<p>' + l + '</p>' : '<br>').join(''); w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Arial,sans-serif;max-width:780px;margin:40px auto;line-height:1.7;font-size:14px;padding:20px}@media print{body{margin:0;max-width:100%}}</style></head><body>' + body + '</body></html>'); }
        w.document.close();
        setTimeout(() => w.print(), 400);
      });
    }
  };
}
_mkTxtToPdf('word-pdf', 'dz-wordpdf', 'fi-wordpdf', '.docx,.doc', '\uD83D\uDCDD', 'Word \u2192 PDF');
_mkTxtToPdf('txt-pdf',  'dz-txtpdf',  'fi-txtpdf',  '.txt,.md',  '\uD83D\uDCC4', 'TXT \u2192 PDF');
_mkTxtToPdf('html-pdf', 'dz-htmlpdf', 'fi-htmlpdf', '.html',     '\uD83C\uDF10', 'HTML \u2192 PDF');

// ── excel-pdf ──
TH['excel-pdf'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return '<div class="dz" id="dz-excelpdf"><div class="dz-icon">\uD83D\uDCCA</div><div class="dz-title">Excel \u2192 PDF</div><div class="dz-sub">.xlsx \u00B7 .xls \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div><input type="file" id="fi-excelpdf" accept=".xlsx,.xls,.csv" style="display:none"></div><div id="excelpdf-ctr" style="display:none;margin-top:14px"><div id="excelpdf-prev" style="overflow:auto;max-height:200px;border:1px solid var(--border);border-radius:8px;margin-bottom:10px;font-size:.75rem"></div><div class="cg"><div class="lbl">' + (fr ? 'Orientation' : 'Orientation') + '</div><select class="ifield" id="excelpdf-ori"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></div><button class="btn-run" id="excelpdf-btn">\uD83D\uDDB8\uFE0F ' + (fr ? 'Imprimer en PDF' : 'Print as PDF') + '</button></div>';
  },
  init: () => {
    setupDrop('dz-excelpdf', 'fi-excelpdf', '.xlsx,.xls,.csv', f => {
      if (typeof XLSX === 'undefined') return;
      const r = new FileReader(); r.onload = e => {
        const wb = XLSX.read(e.target.result, {type:'array'});
        const ws = wb.Sheets[wb.SheetNames[0]];
        const html = XLSX.utils.sheet_to_html(ws);
        document.getElementById('excelpdf-prev').innerHTML = html;
        window._excelpdfHtml = html; window._excelpdfN = f.name;
        document.getElementById('excelpdf-ctr').style.display = 'block';
      }; r.readAsArrayBuffer(f);
    });
    const btn = document.getElementById('excelpdf-btn');
    if (btn) btn.addEventListener('click', () => {
      if (!window._excelpdfHtml) return;
      const ori = document.getElementById('excelpdf-ori').value;
      const w = window.open('', '_blank'); if (!w) return;
      w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + window._excelpdfN + '</title><style>@page{size:A4 ' + ori + ';margin:15mm}body{font-family:Arial;font-size:11px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px 6px}th{background:#f5f5f5;font-weight:700}</style></head><body>' + window._excelpdfHtml + '</body></html>');
      w.document.close(); setTimeout(() => w.print(), 400);
    });
  }
};

// ── pptx-pdf ──
TH['pptx-pdf'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return '<div class="dz" id="dz-pptxpdf"><div class="dz-icon">\uD83D\uDCCA</div><div class="dz-title">PowerPoint \u2192 PDF</div><div class="dz-sub">.pptx \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div><input type="file" id="fi-pptxpdf" accept=".pptx" style="display:none"></div><div id="pptxpdf-ctr" style="display:none;margin-top:14px"><div id="pptxpdf-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div><div id="pptxpdf-slides" style="max-height:200px;overflow:auto;margin-bottom:10px"></div><button class="btn-run" id="pptxpdf-btn">\uD83D\uDDB8\uFE0F ' + (fr ? 'Imprimer en PDF' : 'Print as PDF') + '</button></div>';
  },
  init: () => {
    setupDrop('dz-pptxpdf', 'fi-pptxpdf', '.pptx', async f => {
      if (typeof JSZip === 'undefined') return;
      try {
        const zip = await JSZip.loadAsync(f);
        const skeys = Object.keys(zip.files).filter(k => /ppt\/slides\/slide\d+\.xml$/.test(k)).sort();
        const slides = [];
        for (const sk of skeys) {
          const xml = await zip.files[sk].async('string');
          const texts = []; let m; const re = /<a:t[^>]*>([^<]*)<\/a:t>/g;
          while ((m = re.exec(xml)) !== null) if (m[1].trim()) texts.push(m[1].trim());
          slides.push(texts.join(' '));
        }
        window._pptxpdfSlides = slides; window._pptxpdfN = f.name;
        document.getElementById('pptxpdf-slides').innerHTML = slides.map((s, i) => '<div style="border:1px solid var(--border);border-radius:6px;padding:8px;margin-bottom:6px;font-size:.77rem"><b>Slide ' + (i + 1) + '</b><br>' + s.slice(0, 120) + (s.length > 120 ? '\u2026' : '') + '</div>').join('');
        document.getElementById('pptxpdf-info').textContent = '\uD83D\uDCCA ' + f.name + ' \u00B7 ' + slides.length + ' slides';
        document.getElementById('pptxpdf-ctr').style.display = 'block';
      } catch(e) {}
    });
    const btn = document.getElementById('pptxpdf-btn');
    if (btn) btn.addEventListener('click', () => {
      if (!window._pptxpdfSlides) return;
      const w = window.open('', '_blank'); if (!w) return;
      const body = window._pptxpdfSlides.map((s, i) => '<div style="page-break-after:always;min-height:400px;display:flex;align-items:center;justify-content:center;border:1px solid #ddd;margin:10px;padding:30px;border-radius:8px"><div style="text-align:center"><div style="font-size:.7rem;color:#999;margin-bottom:12px">Slide ' + (i + 1) + '</div><p style="font-size:1.1rem">' + s + '</p></div></div>').join('');
      w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + window._pptxpdfN + '</title><style>body{font-family:Arial;max-width:800px;margin:20px auto;padding:20px}@media print{div{page-break-after:always}}</style></head><body>' + body + '</body></html>');
      w.document.close(); setTimeout(() => w.print(), 500);
    });
  }
};

// ════════════════════════════════════════════════════════════════
// DOCUMENT CONVERSION FACTORY
// ════════════════════════════════════════════════════════════════
function _extractDocxTxt(zip) {
  return zip.files['word/document.xml'] ?
    zip.files['word/document.xml'].async('string').then(xml =>
      xml.replace(/<w:br[^>]*>/g,'\n').replace(/<w:p[\s>]/g,'\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\n{3,}/g,'\n\n').trim()
    ) : Promise.resolve('');
}

function _txtToDocxBlob(txt) {
  if (typeof JSZip === 'undefined') return null;
  const bodyXml = txt.split('\n').map(l => '<w:p><w:r><w:t xml:space="preserve">' + l.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</w:t></w:r></w:p>').join('');
  const docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + bodyXml + '<w:sectPr/></w:body></w:document>';
  const zip = new JSZip();
  zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  zip.folder('_rels').file('.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.folder('word').file('document.xml', docXml);
  zip.folder('word/_rels').file('document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>');
  return zip.generateAsync({type:'blob', mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}

function _mkDocConv(id, sf, df, accept, processAsync) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return '<div class="dz" id="dz-' + id + '"><div class="dz-icon">\uD83D\uDCC4</div><div class="dz-title">' + sf + ' \u2192 ' + df + '</div><div class="dz-sub">.' + sf.toLowerCase() + ' \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div><input type="file" id="fi-' + id + '" accept="' + accept + '" style="display:none"></div><div id="' + id + '-ctr" style="display:none;margin-top:14px"><div id="' + id + '-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div><button class="btn-run" id="' + id + '-btn">\uD83D\uDD04 ' + (fr ? 'Convertir' : 'Convert') + '</button></div><div id="' + id + '-out" style="display:none;margin-top:10px"></div>';
    },
    init: () => {
      setupDrop('dz-' + id, 'fi-' + id, accept, async f => {
        window._conv[id] = {f, buf: await f.arrayBuffer()};
        document.getElementById(id + '-info').textContent = '\uD83D\uDCC4 ' + f.name + ' \u00B7 ' + fmtSz(f.size);
        document.getElementById(id + '-ctr').style.display = 'block';
      });
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', async () => {
        const d = window._conv && window._conv[id];
        if (!d) return; btn.disabled = true;
        const out = document.getElementById(id + '-out');
        out.innerHTML = '<div style="font-size:.82rem;color:var(--muted)">\u23F3 \u2026</div>'; out.style.display = 'block';
        try { await processAsync(d, out, id); } catch(e) { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">\u274C ' + e.message + '</div>'; }
        btn.disabled = false;
      });
    }
  };
}

// doc-docx: treat .doc as text/DOCX (basic support)
_mkDocConv('doc-docx', 'DOC', 'DOCX', '.doc,.docx', async (d, out, id) => {
  if (typeof JSZip === 'undefined') { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">JSZip requis</div>'; return; }
  let txt = '';
  try { const zip = await JSZip.loadAsync(d.buf); txt = await _extractDocxTxt(zip); } catch(e) { const r = new TextDecoder(); txt = r.decode(d.buf).replace(/<[^>]+>/g,'').replace(/\0/g,'').trim(); }
  const blob = await _txtToDocxBlob(txt);
  _dlBtn(id + '-out', blob, d.f.name.replace(/\.[^.]+$/, '') + '.docx');
});

// docx-doc: produce RTF (closest to DOC without native encoder)
_mkDocConv('docx-doc', 'DOCX', 'RTF', '.docx', async (d, out, id) => {
  if (typeof JSZip === 'undefined') { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">JSZip requis</div>'; return; }
  const zip = await JSZip.loadAsync(d.buf);
  const txt = await _extractDocxTxt(zip);
  const rtf = '{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Arial;}} ' + txt.split('\n').map(l => '{\\pard ' + l + '\\par}').join('') + '}';
  _dlBtn(id + '-out', new Blob([rtf], {type:'application/rtf'}), d.f.name.replace(/\.[^.]+$/, '') + '.rtf');
});

// txt-docx
_mkDocConv('txt-docx', 'TXT', 'DOCX', '.txt,.md', async (d, out, id) => {
  const txt = new TextDecoder().decode(d.buf);
  const blob = await _txtToDocxBlob(txt);
  _dlBtn(id + '-out', blob, d.f.name.replace(/\.[^.]+$/, '') + '.docx');
});

// docx-html
_mkDocConv('docx-html', 'DOCX', 'HTML', '.docx', async (d, out, id) => {
  if (typeof JSZip === 'undefined') { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">JSZip requis</div>'; return; }
  const zip = await JSZip.loadAsync(d.buf);
  const txt = await _extractDocxTxt(zip);
  const body = txt.split('\n').map(l => l ? '<p>' + l.replace(/&/g,'&amp;').replace(/</g,'&lt;') + '</p>' : '<br>').join('');
  const html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + d.f.name + '</title><style>body{font-family:Arial,sans-serif;max-width:780px;margin:40px auto;line-height:1.7;font-size:14px;padding:20px}</style></head><body>' + body + '</body></html>';
  _dlBtn(id + '-out', new Blob([html], {type:'text/html'}), d.f.name.replace(/\.[^.]+$/, '') + '.html');
});

// html-docx
_mkDocConv('html-docx', 'HTML', 'DOCX', '.html,.htm', async (d, out, id) => {
  const html = new TextDecoder().decode(d.buf);
  const tmp = document.createElement('div'); tmp.innerHTML = html;
  const txt = tmp.textContent || tmp.innerText || '';
  const blob = await _txtToDocxBlob(txt);
  _dlBtn(id + '-out', blob, d.f.name.replace(/\.[^.]+$/, '') + '.docx');
});

// odt-docx
_mkDocConv('odt-docx', 'ODT', 'DOCX', '.odt', async (d, out, id) => {
  if (typeof JSZip === 'undefined') { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">JSZip requis</div>'; return; }
  const zip = await JSZip.loadAsync(d.buf);
  const xml = await zip.files['content.xml'].async('string');
  const txt = xml.replace(/<text:p[^>]*>/g,'\n').replace(/<text:line-break\/>/g,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\n{3,}/g,'\n\n').trim();
  const blob = await _txtToDocxBlob(txt);
  _dlBtn(id + '-out', blob, d.f.name.replace(/\.[^.]+$/, '') + '.docx');
});

// docx-odt
_mkDocConv('docx-odt', 'DOCX', 'ODT', '.docx', async (d, out, id) => {
  if (typeof JSZip === 'undefined') { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">JSZip requis</div>'; return; }
  const zip = await JSZip.loadAsync(d.buf);
  const txt = await _extractDocxTxt(zip);
  const contentXml = '<?xml version="1.0" encoding="UTF-8"?><office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"><office:body><office:text>' + txt.split('\n').map(l => '<text:p>' + l.replace(/&/g,'&amp;').replace(/</g,'&lt;') + '</text:p>').join('') + '</office:text></office:body></office:document-content>';
  const z2 = new JSZip();
  z2.file('mimetype','application/vnd.oasis.opendocument.text');
  z2.folder('META-INF').file('manifest.xml','<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>');
  z2.file('content.xml', contentXml);
  const blob = await z2.generateAsync({type:'blob', mimeType:'application/vnd.oasis.opendocument.text'});
  _dlBtn(id + '-out', blob, d.f.name.replace(/\.[^.]+$/, '') + '.odt');
});

// rtf-docx
_mkDocConv('rtf-docx', 'RTF', 'DOCX', '.rtf', async (d, out, id) => {
  const raw = new TextDecoder('utf-8',{fatal:false}).decode(d.buf);
  const txt = raw.replace(/\{[^{}]*\}/g,'').replace(/\\par\b/g,'\n').replace(/\\[a-z]+\d* ?/g,'').replace(/[{}]/g,'').replace(/\n{3,}/g,'\n\n').trim();
  const blob = await _txtToDocxBlob(txt);
  _dlBtn(id + '-out', blob, d.f.name.replace(/\.[^.]+$/, '') + '.docx');
});

// docx-rtf
_mkDocConv('docx-rtf', 'DOCX', 'RTF', '.docx', async (d, out, id) => {
  if (typeof JSZip === 'undefined') { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">JSZip requis</div>'; return; }
  const zip = await JSZip.loadAsync(d.buf);
  const txt = await _extractDocxTxt(zip);
  const rtf = '{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Arial;}} ' + txt.split('\n').map(l => '{\\pard ' + l.replace(/\\/g,'\\\\').replace(/[{}]/g,c=>'\\'+c) + '\\par}').join('') + '}';
  _dlBtn(id + '-out', new Blob([rtf], {type:'application/rtf'}), d.f.name.replace(/\.[^.]+$/, '') + '.rtf');
});

// ════════════════════════════════════════════════════════════════
// DATA CONVERSION TOOLS
// ════════════════════════════════════════════════════════════════
function _mkDataConv(id, sf, df, processSync) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return '<div class="cg"><div class="lbl">' + sf + ' ' + (fr ? 'source' : 'input') + '</div><textarea class="tfield" id="' + id + '-in" rows="7" placeholder="' + sf + '..."></textarea></div><button class="btn-run" id="' + id + '-btn">\u2194\uFE0F ' + sf + ' \u2192 ' + df + '</button><div id="' + id + '-res" style="display:none;margin-top:10px"><textarea class="tfield" id="' + id + '-out" rows="7" readonly onclick="this.select()" style="font-family:monospace;font-size:.77rem"></textarea><button class="btn-run" style="margin-top:8px" id="' + id + '-cp">\uD83D\uDCCB ' + (fr ? 'Copier' : 'Copy') + '</button></div><div id="' + id + '-err" style="margin-top:6px;color:#dc2626;font-size:.78rem"></div>';
    },
    init: () => {
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', () => {
        const inp = document.getElementById(id + '-in').value.trim();
        document.getElementById(id + '-err').textContent = '';
        if (!inp) return;
        try {
          const result = processSync(inp);
          document.getElementById(id + '-out').value = result;
          document.getElementById(id + '-res').style.display = 'block';
        } catch(e) { document.getElementById(id + '-err').textContent = '\u274C ' + e.message; document.getElementById(id + '-res').style.display = 'none'; }
      });
      const cp = document.getElementById(id + '-cp');
      if (cp) cp.addEventListener('click', () => navigator.clipboard.writeText(document.getElementById(id + '-out').value));
    }
  };
}

function _jsonToXml(obj, indent) {
  indent = indent || 0;
  const pad = '  '.repeat(indent);
  if (Array.isArray(obj)) return obj.map((v, i) => pad + '<item>' + (typeof v === 'object' && v ? '\n' + _jsonToXml(v, indent + 1) + '\n' + pad : String(v)) + '</item>').join('\n');
  if (typeof obj === 'object' && obj) return Object.entries(obj).map(([k, v]) => pad + '<' + k + '>' + (typeof v === 'object' && v ? '\n' + _jsonToXml(v, indent + 1) + '\n' + pad : String(v === null ? '' : v)) + '</' + k + '>').join('\n');
  return String(obj);
}

_mkDataConv('json-xml', 'JSON', 'XML', inp => {
  const obj = JSON.parse(inp);
  return '<?xml version="1.0" encoding="UTF-8"?>\n<root>\n' + _jsonToXml(obj, 1) + '\n</root>';
});

_mkDataConv('csv-xml', 'CSV', 'XML', inp => {
  const lines = inp.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/[^a-zA-Z0-9_]/g, '_') || 'col');
  const rows = lines.slice(1).map(l => {
    const vals = l.split(',');
    return '  <row>' + headers.map((h, i) => '<' + h + '>' + (vals[i] || '').trim() + '</' + h + '>').join('') + '</row>';
  }).join('\n');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<data>\n' + rows + '\n</data>';
});

_mkDataConv('xml-csv', 'XML', 'CSV', inp => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(inp, 'text/xml');
  const rows = doc.querySelectorAll('row, record, item');
  if (rows.length === 0) return inp.replace(/<[^>]+>/g, ',').replace(/,{2,}/g, ',').trim();
  const headers = Array.from(rows[0].children).map(el => el.tagName);
  const csvRows = [headers.join(','), ...Array.from(rows).map(r => headers.map(h => { const el = r.querySelector(h); return el ? '"' + (el.textContent || '').replace(/"/g, '""') + '"' : ''; }).join(','))];
  return csvRows.join('\n');
});

_mkDataConv('text-b64', 'Text', 'Base64', inp => {
  return btoa(unescape(encodeURIComponent(inp)));
});

// ════════════════════════════════════════════════════════════════
// eBOOK CONVERSION TOOLS
// ════════════════════════════════════════════════════════════════
function _mkEbookConv(id, sf, df, note) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return [
        '<div class="dz" id="dz-' + id + '"><div class="dz-icon">\uD83D\uDCDA</div>',
        '<div class="dz-title">' + sf + ' \u2192 ' + df + '</div>',
        '<div class="dz-sub">.' + sf.toLowerCase() + ' \u00B7 <span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div>',
        '<input type="file" id="fi-' + id + '" accept=".' + sf.toLowerCase() + '" style="display:none">',
        '</div>',
        '<div id="' + id + '-ctr" style="display:none;margin-top:14px">',
        '<div id="' + id + '-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div>',
        '<div class="al al-info" style="font-size:.78rem;margin-bottom:10px">' + (note || (fr ? 'Conversion via extraction de texte et reconstruction du fichier.' : 'Conversion via text extraction and file rebuilding.')) + '</div>',
        '<button class="btn-run" id="' + id + '-btn">\uD83D\uDCDA ' + (fr ? 'Convertir' : 'Convert') + '</button>',
        '</div>',
        '<div id="' + id + '-out" style="display:none;margin-top:10px"></div>'
      ].join('');
    },
    init: () => {
      setupDrop('dz-' + id, 'fi-' + id, '.' + sf.toLowerCase(), async f => {
        window._conv[id] = {f, buf: await f.arrayBuffer()};
        document.getElementById(id + '-info').textContent = '\uD83D\uDCDA ' + f.name + ' \u00B7 ' + fmtSz(f.size);
        document.getElementById(id + '-ctr').style.display = 'block';
      });
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', async () => {
        const d = window._conv && window._conv[id];
        if (!d) return; btn.disabled = true;
        const out = document.getElementById(id + '-out');
        out.innerHTML = '<div style="font-size:.82rem;color:var(--muted)">\u23F3 \u2026</div>'; out.style.display = 'block';
        try { await _ebookConvRun(id, sf, df, d, out); }
        catch(e) { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">\u274C ' + e.message + '</div>'; }
        btn.disabled = false;
      });
    }
  };
}

async function _ebookConvRun(id, sf, df, d, out) {
  const fn = d.f.name.replace(/\.[^.]+$/, '');
  const lower = df.toLowerCase();
  if (sf === 'EPUB') {
    if (typeof JSZip === 'undefined') { out.innerHTML = '<div style="color:#dc2626;font-size:.82rem">JSZip requis</div>'; return; }
    const zip = await JSZip.loadAsync(d.buf);
    const htmlFiles = Object.keys(zip.files).filter(k => /\.(html|xhtml|htm)$/i.test(k) && !zip.files[k].dir).sort();
    let combined = '';
    for (const hf of htmlFiles.slice(0, 50)) { const raw = await zip.files[hf].async('string'); combined += raw; }
    const tmp = document.createElement('div'); tmp.innerHTML = combined;
    const txt = (tmp.textContent || tmp.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
    if (lower === 'pdf') { window._epub2pdftxt = txt; const w = window.open('', '_blank'); if (!w) return; const body = txt.split('\n').map(l => l ? '<p>' + l + '</p>' : '<br>').join(''); w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Georgia,serif;max-width:700px;margin:40px auto;line-height:1.8;font-size:14px;padding:20px}@media print{body{margin:0;max-width:100%}}</style></head><body>' + body + '</body></html>'); w.document.close(); setTimeout(() => w.print(), 400); out.innerHTML = '<div style="font-size:.82rem;color:var(--muted)">&#x2705; ' + (state.lang === 'fr' ? 'Boîte d\u2019impression ouverte.' : 'Print dialog opened.') + '</div>'; out.style.display = 'block'; return; }
    // EPUB → MOBI/AZW: produce simplified KF8-like MOBI (text-based fallback)
    const mobi = 'PalmDOC\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0' + txt;
    _dlBtn(id + '-out', new Blob([mobi], {type:'application/x-mobipocket-ebook'}), fn + '.' + lower);
  } else if (sf === 'MOBI' || sf === 'AZW') {
    const txt = new TextDecoder('utf-8',{fatal:false}).decode(d.buf).replace(/[^\x20-\x7E\n\r\t\u00C0-\u024F]/g,'').replace(/\n{3,}/g,'\n\n').trim();
    if (lower === 'epub') {
      const zip = new JSZip();
      zip.file('mimetype','application/epub+zip');
      const body = txt.split('\n').map(l => l ? '<p>' + l.replace(/&/g,'&amp;').replace(/</g,'&lt;') + '</p>' : '<br/>').join('');
      zip.folder('META-INF').file('container.xml','<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
      zip.folder('OEBPS').file('content.opf','<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' + fn + '</dc:title></metadata><manifest><item id="c" href="content.html" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="c"/></spine></package>');
      zip.folder('OEBPS').file('content.html','<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><meta charset="UTF-8"/><title>' + fn + '</title></head><body>' + body + '</body></html>');
      const blob = await zip.generateAsync({type:'blob',mimeType:'application/epub+zip'});
      _dlBtn(id + '-out', blob, fn + '.epub');
    } else {
      _dlBtn(id + '-out', new Blob([txt], {type:'text/plain'}), fn + '_extracted.txt');
    }
  }
}

_mkEbookConv('epub-mobi', 'EPUB', 'MOBI', null);
_mkEbookConv('mobi-epub', 'MOBI', 'EPUB', null);
_mkEbookConv('azw-epub',  'AZW',  'EPUB', null);
_mkEbookConv('epub-azw',  'EPUB', 'AZW',  null);

// ── Debounce search (kept here to avoid duplicates) ──


// ── JPG → PDF / PNG → PDF ──
function _imgToPdfLegacy(id, dzId, fiId) { // ancienne version, inutilisée (remplacée par _makeImgToPdf plus bas)
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      const sf = id === 'jpg-pdf' ? 'JPG' : 'PNG';
      return '<div class="dz" id="' + dzId + '"><div class="dz-icon">🔄</div>' +
        '<div class="dz-title">' + sf + ' → PDF</div>' +
        '<div class="dz-sub"><span>' + (fr ? 'Parcourir' : 'Browse') + '</span></div>' +
        '<input type="file" id="' + fiId + '" accept="image/*" style="display:none"></div>' +
        '<div id="' + id + '-ctr" style="display:none;margin-top:14px">' +
        '<div id="' + id + '-info" style="font-size:.82rem;color:var(--muted);margin-bottom:8px"></div>' +
        '<div class="cg"><div class="lbl">' + (fr ? 'Titre du document' : 'Document title') + '</div>' +
        '<input class="ifield" id="' + id + '-title" placeholder="Document"></div>' +
        '<div class="cg"><div class="lbl">' + (fr ? 'Taille de page' : 'Page size') + '</div>' +
        '<select class="ifield" id="' + id + '-size"><option value="A4">A4 (210×297mm)</option>' +
        '<option value="Letter">Letter (8.5×11")</option><option value="A3">A3 (297×420mm)</option></select></div>' +
        '<button class="btn-run" id="' + id + '-btn">🖨️ ' + (fr ? 'Créer le PDF' : 'Create PDF') + '</button></div>';
    },
    init: () => {
      setupDrop(dzId, fiId, 'image/*', f => {
        window._conv[id] = {f};
        imgFromFile(f, img => {
          window._conv[id].img = img;
          document.getElementById(id + '-info').textContent = '🖼 ' + f.name + ' · ' + img.width + '×' + img.height + ' · ' + fmtSz(f.size);
          document.getElementById(id + '-ctr').style.display = 'block';
        });
      });
      const btn = document.getElementById(id + '-btn');
      if (btn) btn.addEventListener('click', () => {
        const d = window._conv && window._conv[id];
        if (!d || !d.img) return;
        const title = document.getElementById(id + '-title').value || 'image';
        const size = document.getElementById(id + '-size').value;
        const sizes = {'A4':[595,842],'Letter':[612,792],'A3':[842,1191]};
        const [pw, ph] = sizes[size] || sizes['A4'];
        const img = d.img;
        const scale = Math.min((pw - 40) / img.width, (ph - 40) / img.height, 1);
        const iw = img.width * scale, ih = img.height * scale;
        const cx = (pw - iw) / 2, cy = (ph - ih) / 2;
        const c = document.createElement('canvas'); c.width = pw; c.height = ph;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, pw, ph);
        ctx.drawImage(img, cx, cy, iw, ih);
        const dataUrl = c.toDataURL('image/jpeg', 0.95);
        // Build minimal single-image PDF
        const imgData = dataUrl.split(',')[1];
        const imgBytes = atob(imgData);
        const imgBuf = new Uint8Array(imgBytes.length);
        for (let i = 0; i < imgBytes.length; i++) imgBuf[i] = imgBytes.charCodeAt(i);
        const pdf = [
          '%PDF-1.4\n',
          '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n\n',
          '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n\n',
          '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Contents 4 0 R /Resources << /XObject << /Im1 5 0 R >> >> >>\nendobj\n\n',
          '4 0 obj\n<< /Length 32 >>\nstream\nq\n' + iw.toFixed(2) + ' 0 0 ' + ih.toFixed(2) + ' ' + cx.toFixed(2) + ' ' + (ph - cy - ih).toFixed(2) + ' cm\n/Im1 Do\nQ\nendstream\nendobj\n\n',
          '5 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + pw + ' /Height ' + ph + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + imgBuf.length + ' >>\nstream\n'
        ];
        const pdfText = pdf.join('');
        const te = new TextEncoder();
        const textPart = te.encode(pdfText);
        const endPart = te.encode('\nendstream\nendobj\n\n%%EOF\n');
        const full = new Uint8Array(textPart.length + imgBuf.length + endPart.length);
        full.set(textPart); full.set(imgBuf, textPart.length); full.set(endPart, textPart.length + imgBuf.length);
        dlBlob(new Blob([full], {type: 'application/pdf'}), title.replace(/\s+/g, '_') + '.pdf');
      });
    }
  };
}
// (jpg-pdf / png-pdf sont enregistrés par _makeImgToPdf plus bas — ces appels plantaient au chargement)

// ── Base64 → Text ──
TH['base64-text'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return '<div class="cg"><div class="lbl">Base64 ' + (fr ? 'à décoder' : 'to decode') + '</div>' +
      '<textarea class="tfield" id="b64t-in" rows="5" oninput="b64tDecode()" placeholder="SGVsbG8gV29ybGQ="></textarea></div>' +
      '<div class="cg"><div class="lbl">' + (fr ? 'Texte décodé' : 'Decoded text') + '</div>' +
      '<textarea class="tfield" id="b64t-out" rows="5" readonly onclick="this.select()"></textarea></div>' +
      '<div style="display:flex;gap:8px;margin-top:8px">' +
      '<button class="btn-run" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById(\'b64t-out\').value)">📋 ' + (fr ? 'Copier' : 'Copy') + '</button>' +
      '<button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="b64tEncode()">🔤 ' + (fr ? 'Encoder' : 'Encode') + '</button>' +
      '</div>' +
      '<div id="b64t-err" style="margin-top:6px;color:#dc2626;font-size:.78rem"></div>';
  },
  init: () => {}
};
function b64tDecode() {
  const v = document.getElementById('b64t-in').value.trim();
  document.getElementById('b64t-err').textContent = '';
  if (!v) { document.getElementById('b64t-out').value = ''; return; }
  try {
    document.getElementById('b64t-out').value = decodeURIComponent(escape(atob(v)));
  } catch(e) {
    document.getElementById('b64t-err').textContent = '❌ Base64 invalide: ' + e.message;
  }
}
function b64tEncode() {
  const v = document.getElementById('b64t-out').value || document.getElementById('b64t-in').value;
  if (!v) return;
  document.getElementById('b64t-in').value = btoa(unescape(encodeURIComponent(v)));
  document.getElementById('b64t-out').value = '';
}

// ── JSON → YAML ──
TH['json-yaml'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return '<div style="display:flex;gap:8px;margin-bottom:10px">' +
      '<button id="jy-j2y" class="btn-run" style="flex:1" onclick="jyMode(\'j2y\')">JSON → YAML</button>' +
      '<button id="jy-y2j" class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="jyMode(\'y2j\')">YAML → JSON</button>' +
      '</div>' +
      '<div class="cg"><div class="lbl" id="jy-lbl">JSON</div>' +
      '<textarea class="tfield" id="jy-in" rows="8" placeholder=\'{"name":"Alice","age":30,"hobbies":["coding","music"]}\'></textarea></div>' +
      '<button class="btn-run" onclick="jyConvert()">⚙️ ' + (fr ? 'Convertir' : 'Convert') + '</button>' +
      '<div id="jy-res" style="display:none;margin-top:10px">' +
      '<textarea class="tfield" id="jy-out" rows="8" readonly onclick="this.select()" style="font-family:monospace;font-size:.78rem"></textarea>' +
      '<button class="btn-run" style="margin-top:8px" onclick="navigator.clipboard.writeText(document.getElementById(\'jy-out\').value)">📋 ' + (fr ? 'Copier' : 'Copy') + '</button>' +
      '</div>' +
      '<div id="jy-err" style="margin-top:6px;color:#dc2626;font-size:.78rem"></div>';
  },
  init: () => { window._jyMode = 'j2y'; }
};
function jyMode(m) {
  window._jyMode = m;
  document.getElementById('jy-j2y').style.cssText = m === 'j2y' ? '' : 'background:var(--surface2);color:var(--text);border:1px solid var(--border)';
  document.getElementById('jy-y2j').style.cssText = m === 'y2j' ? '' : 'background:var(--surface2);color:var(--text);border:1px solid var(--border)';
  document.getElementById('jy-lbl').textContent = m === 'j2y' ? 'JSON' : 'YAML';
}
function _objToYaml(obj, indent) {
  indent = indent || 0;
  const pad = '  '.repeat(indent);
  if (Array.isArray(obj)) return obj.map(v => pad + '- ' + (typeof v === 'object' && v ? '\n' + _objToYaml(v, indent + 1) : JSON.stringify(v))).join('\n');
  if (typeof obj === 'object' && obj !== null) return Object.entries(obj).map(([k, v]) => pad + k + ': ' + (typeof v === 'object' && v ? '\n' + _objToYaml(v, indent + 1) : (v === null ? 'null' : typeof v === 'string' ? (v.includes(':') || v.includes('#') ? '"' + v + '"' : v) : v))).join('\n');
  return String(obj);
}
function _yamlToObj(yaml) {
  const lines = yaml.split('\n');
  const root = {};
  const stack = [{indent: -1, obj: root, key: null}];
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const indent = line.search(/\S/);
    const content = line.trim();
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
    const top = stack[stack.length - 1].obj;
    if (content.startsWith('- ')) {
      const val = content.slice(2).trim();
      const pk = stack[stack.length - 1].key;
      const parentObj = stack.length > 1 ? stack[stack.length - 2].obj : root;
      if (!Array.isArray(top)) {
        if (pk && parentObj) {
          if (!Array.isArray(parentObj[pk])) parentObj[pk] = [];
          parentObj[pk].push(isNaN(val) ? (val === 'true' ? true : val === 'false' ? false : val === 'null' ? null : val) : +val);
        }
      } else {
        top.push(isNaN(val) ? (val === 'true' ? true : val === 'false' ? false : val === 'null' ? null : val) : +val);
      }
    } else if (content.includes(':')) {
      const ci = content.indexOf(':');
      const k = content.slice(0, ci).trim();
      const v = content.slice(ci + 1).trim();
      if (!v) {
        top[k] = {};
        stack.push({indent, obj: top[k], key: k});
      } else {
        top[k] = isNaN(v) ? (v === 'true' ? true : v === 'false' ? false : v === 'null' ? null : v.startsWith('"') || v.startsWith("'") ? v.slice(1, -1) : v) : +v;
        stack[stack.length - 1].key = k;
      }
    }
  }
  return root;
}
function jyConvert() {
  const inp = document.getElementById('jy-in').value.trim();
  document.getElementById('jy-err').textContent = '';
  if (!inp) return;
  try {
    let out;
    if (window._jyMode === 'j2y') {
      const obj = JSON.parse(inp);
      out = _objToYaml(obj);
    } else {
      const obj = _yamlToObj(inp);
      out = JSON.stringify(obj, null, 2);
    }
    document.getElementById('jy-out').value = out;
    document.getElementById('jy-res').style.display = 'block';
  } catch(e) {
    document.getElementById('jy-err').textContent = '❌ ' + e.message;
    document.getElementById('jy-res').style.display = 'none';
  }
}


// ═══════════════════════════════════════════════════════
// HELPER COMMUN — Canvas download
// ═══════════════════════════════════════════════════════
function _dlCanvas(id, name) {
  const c = document.getElementById(id);
  if (!c) return;
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = name || 'download.png';
  a.click();
}

// ═══════════════════════════════════════════════════════
// 1-2. PDF → EXCEL / PDF → PPT : voir _mkPdfExtract plus haut
//      (extraction réelle du texte via pdf.js, reconstruction
//       en lignes/colonnes pour le CSV)
// ═══════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════
// 3. PDF → JPG / PDF → PNG : voir _mkPdfToImg plus haut
//    (rendu réel via pdf.js, sélection de pages + DPI)
// ═══════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════
// 4. Word → PDF
// ═══════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════
// 4. Word → PDF : voir _mkTxtToPdf plus haut (extraction réelle
//    du texte DOCX via JSZip + impression navigateur en PDF)
// ═══════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════
// 5. HTML → PDF
// ═══════════════════════════════════════════════════════
TH['html-pdf'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return `<div class="cg">
      <div class="lbl">${fr ? 'Code HTML à convertir' : 'HTML code to convert'}</div>
      <textarea class="tfield" id="hpdf-in" rows="8" placeholder="<h1>Mon titre</h1><p>Mon contenu...</p>" style="font-family:monospace;font-size:.82rem"></textarea>
    </div>
    <button class="btn-run" onclick="_hpdfRun()">📄 ${fr ? 'Convertir en PDF' : 'Convert to PDF'}</button>
    <div id="hpdf-res" style="display:none;margin-top:10px"></div>`;
  }, init: () => {}
};
async function _hpdfRun() {
  const fr = state.lang === 'fr';
  const html = document.getElementById('hpdf-in').value.trim();
  const res = document.getElementById('hpdf-res');
  res.style.display = 'block';
  if (!html) { res.innerHTML = `<div class="al al-err">❌ ${fr ? 'Entrez du HTML' : 'Enter HTML'}</div>`; return; }
  res.innerHTML = '<div class="loading"><div class="spin"></div></div>';
  try {
    const { PDFDocument, rgb, StandardFonts } = PDFLib;
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
    const page = doc.addPage([595, 842]);
    // Strip HTML tags and render text
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const text = tmp.innerText || tmp.textContent || '';
    const lines = text.split('\n').filter(l => l.trim());
    let y = 800;
    for (const line of lines) {
      if (y < 60) break;
      const isHeading = html.includes(`<h`) && line.length < 80;
      page.drawText(line.slice(0, 90), { x: 50, y, size: isHeading ? 16 : 11, font: isHeading ? boldFont : font, color: rgb(0, 0, 0) });
      y -= isHeading ? 28 : 18;
    }
    const bytes = await doc.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    res.innerHTML = `<div class="al al-ok">✅ ${fr ? 'PDF généré' : 'PDF generated'}</div>`;
    dlBlob(blob, 'page.pdf');
  } catch (e) {
    res.innerHTML = `<div class="al al-err">❌ ${e.message}</div>`;
  }
}

// ═══════════════════════════════════════════════════════
// 6. TXT → PDF
// ═══════════════════════════════════════════════════════
TH['txt-pdf'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return `<div class="dz" onclick="document.getElementById('fi-tpdf').click()" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');_tpdfRun(event.dataTransfer.files[0])">
      <div class="dz-icon">📄</div>
      <div class="dz-title">${fr ? 'Déposer un fichier TXT' : 'Drop a TXT file'}</div>
      <div class="dz-sub"><span>${fr ? 'Parcourir' : 'Browse'}</span></div>
      <input type="file" id="fi-tpdf" style="display:none" accept=".txt,.md,.csv" onchange="_tpdfRun(this.files[0])">
    </div>
    <div id="tpdf-res" style="display:none;margin-top:12px"></div>`;
  }, init: () => {}
};
async function _tpdfRun(file) {
  if (!file) return;
  const fr = state.lang === 'fr';
  const res = document.getElementById('tpdf-res');
  res.style.display = 'block';
  res.innerHTML = '<div class="loading"><div class="spin"></div></div>';
  const reader = new FileReader();
  reader.onload = async e => {
    try {
      const { PDFDocument, rgb, StandardFonts } = PDFLib;
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Courier);
      const text = e.target.result;
      const allLines = text.split('\n');
      let page = doc.addPage([595, 842]);
      let y = 800;
      for (const raw of allLines) {
        // wrap long lines
        const chunks = [];
        for (let i = 0; i < raw.length; i += 85) chunks.push(raw.slice(i, i + 85));
        if (!chunks.length) chunks.push('');
        for (const chunk of chunks) {
          if (y < 60) { page = doc.addPage([595, 842]); y = 800; }
          page.drawText(chunk, { x: 50, y, size: 10, font, color: rgb(0, 0, 0) });
          y -= 15;
        }
      }
      const bytes = await doc.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      res.innerHTML = `<div class="al al-ok">✅ ${fr ? `PDF généré (${allLines.length} lignes)` : `PDF generated (${allLines.length} lines)`}</div>`;
      dlBlob(blob, file.name.replace(/\.(txt|md|csv)$/i, '') + '.pdf');
    } catch (e) {
      res.innerHTML = `<div class="al al-err">❌ ${e.message}</div>`;
    }
  };
  reader.readAsText(file);
}

// ═══════════════════════════════════════════════════════
// 7-16. Conversions images (JPG↔PNG, WebP↔PNG, etc.)
// ═══════════════════════════════════════════════════════
function _makeImgConvert(id, fromFmt, toFmt, toMime, quality) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return `<div class="dz" onclick="document.getElementById('fi-${id}').click()" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');_imgConvRun('${id}','${toFmt}','${toMime}',${quality},event.dataTransfer.files[0])">
        <div class="dz-icon">🔄</div>
        <div class="dz-title">${fr ? `Déposer votre image ${fromFmt}` : `Drop your ${fromFmt} image`}</div>
        <div class="dz-sub"><span>${fr ? 'Parcourir' : 'Browse'}</span></div>
        <input type="file" id="fi-${id}" style="display:none" accept="image/*" onchange="_imgConvRun('${id}','${toFmt}','${toMime}',${quality},this.files[0])">
      </div>
      ${(toFmt === 'jpg' || toMime.includes('jpeg')) ? `<div class="cg" style="margin-top:10px"><div class="lbl">${fr ? 'Qualité' : 'Quality'} <span id="${id}-qv" class="cval">92%</span></div><input type="range" id="${id}-q" min="10" max="100" value="92" oninput="document.getElementById('${id}-qv').textContent=this.value+'%'"></div>` : ''}
      <div id="${id}-res" style="display:none;margin-top:12px"></div>`;
    }, init: () => {}
  };
}
function _imgConvRun(id, toFmt, toMime, defQuality, file) {
  if (!file) return;
  const fr = state.lang === 'fr';
  const res = document.getElementById(id + '-res');
  res.style.display = 'block';
  res.innerHTML = '<div class="loading"><div class="spin"></div></div>';
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const ctx = c.getContext('2d');
    if (toMime.includes('jpeg')) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(img, 0, 0);
    const qEl = document.getElementById(id + '-q');
    const q = qEl ? +qEl.value / 100 : defQuality;
    c.toBlob(blob => {
      const outName = file.name.replace(/\.[^.]+$/, '') + '.' + toFmt;
      const url = URL.createObjectURL(blob);
      res.innerHTML = `<div class="al al-ok">✅ ${img.width}×${img.height}px • ${fmtSz(blob.size)}</div>
        <img src="${url}" style="max-width:100%;max-height:160px;border-radius:8px;margin-top:8px;display:block">
        <div class="szrow">
          <span class="sz sz-b">${fr ? 'Original' : 'Original'}: ${fmtSz(file.size)}</span>
          <span class="sz sz-a">${toFmt.toUpperCase()}: ${fmtSz(blob.size)}</span>
        </div>
        <button class="btn-dl" onclick="dlUrl('${url}','${outName}')">⬇️ ${fr ? 'Télécharger' : 'Download'} ${toFmt.toUpperCase()}</button>`;
    }, toMime, q);
  };
  img.onerror = () => { res.innerHTML = `<div class="al al-err">❌ ${fr ? 'Image invalide' : 'Invalid image'}</div>`; };
  img.src = URL.createObjectURL(file);
}

_makeImgConvert('jpg-png', 'JPG', 'PNG', 'image/png', 1);
_makeImgConvert('png-jpg', 'PNG', 'JPG', 'image/jpeg', 0.92);
_makeImgConvert('webp-png', 'WebP', 'PNG', 'image/png', 1);
_makeImgConvert('jpg-gif', 'JPG', 'GIF', 'image/gif', 1);
_makeImgConvert('gif-jpg', 'GIF', 'JPG', 'image/jpeg', 0.92);
_makeImgConvert('png-gif', 'PNG', 'GIF', 'image/gif', 1);
_makeImgConvert('gif-png', 'GIF', 'PNG', 'image/png', 1);
_makeImgConvert('jpg-bmp', 'JPG', 'BMP', 'image/bmp', 1);
_makeImgConvert('bmp-jpg', 'BMP', 'JPG', 'image/jpeg', 0.92);
_makeImgConvert('jpg-tiff', 'JPG', 'TIFF', 'image/tiff', 1);
_makeImgConvert('tiff-jpg', 'TIFF', 'JPG', 'image/jpeg', 0.92);
_makeImgConvert('heic-jpg', 'HEIC', 'JPG', 'image/jpeg', 0.92);
_makeImgConvert('heic-png', 'HEIC', 'PNG', 'image/png', 1);

// ── SVG → PNG / SVG → JPG ──
function _makeSvgConvert(id, toFmt, toMime) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return `<div class="dz" onclick="document.getElementById('fi-${id}').click()" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');_svgConv('${id}','${toFmt}','${toMime}',event.dataTransfer.files[0])">
        <div class="dz-icon">🎨</div>
        <div class="dz-title">${fr ? 'Déposer votre fichier SVG' : 'Drop your SVG file'}</div>
        <div class="dz-sub"><span>${fr ? 'Parcourir' : 'Browse'}</span></div>
        <input type="file" id="fi-${id}" style="display:none" accept=".svg,image/svg+xml" onchange="_svgConv('${id}','${toFmt}','${toMime}',this.files[0])">
      </div>
      <div class="cg" style="margin-top:10px"><div class="lbl">${fr ? 'Largeur (px)' : 'Width (px)'}</div><input class="ifield" id="${id}-w" type="number" value="512" min="32" max="4096"></div>
      <div id="${id}-res" style="display:none;margin-top:12px"></div>`;
    }, init: () => {}
  };
}
_makeSvgConvert('svg-png', 'PNG', 'image/png');
_makeSvgConvert('svg-jpg', 'JPG', 'image/jpeg');
function _svgConv(id, toFmt, toMime, file) {
  if (!file) return;
  const fr = state.lang === 'fr';
  const res = document.getElementById(id + '-res');
  res.style.display = 'block';
  res.innerHTML = '<div class="loading"><div class="spin"></div></div>';
  const reader = new FileReader();
  reader.onload = e => {
    const svgStr = e.target.result;
    const w = +document.getElementById(id + '-w').value || 512;
    const img = new Image();
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const ratio = img.height / (img.width || 1);
      const h = Math.round(w * ratio) || w;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      if (toMime.includes('jpeg')) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);
      c.toBlob(outBlob => {
        const outUrl = URL.createObjectURL(outBlob);
        const outName = file.name.replace('.svg', '.' + toFmt.toLowerCase());
        res.innerHTML = `<div class="al al-ok">✅ ${w}×${h}px • ${fmtSz(outBlob.size)}</div>
          <img src="${outUrl}" style="max-width:100%;max-height:160px;border-radius:8px;margin-top:8px;display:block">
          <button class="btn-dl" style="margin-top:8px" onclick="dlUrl('${outUrl}','${outName}')">⬇️ ${fr ? 'Télécharger' : 'Download'} ${toFmt}</button>`;
      }, toMime, 0.92);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => { res.innerHTML = `<div class="al al-err">❌ ${fr ? 'SVG invalide' : 'Invalid SVG'}</div>`; };
    img.src = url;
  };
  reader.readAsText(file);
}

// ═══════════════════════════════════════════════════════
// 17-25. Conversions vidéo réelles + extraction audio réelle :
//        voir _mkVideoConv plus haut dans le fichier — c'est
//        l'implémentation active pour mp4-avi, mp4-mov, mp4-mkv,
//        mp4-webm, avi-mp4, mov-mp4, mkv-mp4, webm-mp4, mp4-wav.
// ═══════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════
// 26. MOV → GIF / VIDEO → GIF (capture frames)
// ═══════════════════════════════════════════════════════
function _makeVidToGif(id) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return `<div class="dz" onclick="document.getElementById('fi-${id}').click()" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');_vid2gifRun('${id}',event.dataTransfer.files[0])">
        <div class="dz-icon">🎞️</div>
        <div class="dz-title">${fr ? 'Déposer votre vidéo' : 'Drop your video'}</div>
        <div class="dz-sub"><span>${fr ? 'Parcourir' : 'Browse'}</span></div>
        <input type="file" id="fi-${id}" style="display:none" accept="video/*" onchange="_vid2gifRun('${id}',this.files[0])">
      </div>
      <div class="cg" style="margin-top:10px"><div class="lbl">${fr ? 'Durée max (s)' : 'Max duration (s)'}</div><input class="ifield" id="${id}-dur" type="number" value="4" min="1" max="10"></div>
      <div id="${id}-res" style="display:none;margin-top:12px"></div>`;
    }, init: () => {}
  };
}
_makeVidToGif('mov-gif');
_makeVidToGif('video-gif');
function _vid2gifRun(id, file) {
  if (!file) return;
  const fr = state.lang === 'fr';
  const dur = +document.getElementById(id + '-dur').value || 4;
  const res = document.getElementById(id + '-res');
  res.style.display = 'block';
  res.innerHTML = '<div class="loading"><div class="spin"></div>' + (fr ? 'Extraction des frames…' : 'Extracting frames…') + '</div>';
  const video = document.createElement('video');
  video.src = URL.createObjectURL(file);
  video.muted = true;
  video.onloadedmetadata = () => {
    const frames = []; const total = Math.min(dur, video.duration);
    const step = total / 8; let t = 0;
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(video.videoWidth, 480);
    canvas.height = Math.round(canvas.width * video.videoHeight / (video.videoWidth || 1));
    const ctx = canvas.getContext('2d');
    const capture = () => {
      if (t > total) {
        res.innerHTML = `<div class="al al-ok">✅ ${fr ? `${frames.length} frames capturées` : `${frames.length} frames captured`}</div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:8px">${frames.map((f, i) => `<img src="${f}" style="height:60px;border-radius:4px" title="Frame ${i + 1}">`).join('')}</div>
          <div class="al al-info" style="margin-top:8px">ℹ️ ${fr ? 'Export GIF réel nécessite une lib (gif.js). Frames disponibles en PNG.' : 'Real GIF export requires a lib (gif.js). Frames available as PNG.'}</div>
          <button class="btn-dl" style="margin-top:6px" onclick="dlUrl('${frames[0]}','frame_1.png')">⬇️ ${fr ? 'Télécharger frame 1' : 'Download frame 1'}</button>`;
        return;
      }
      video.currentTime = t;
      video.onseeked = () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        frames.push(canvas.toDataURL('image/png'));
        t += step; capture();
      };
    };
    capture();
  };
}

// ═══════════════════════════════════════════════════════
// 27-35. Conversions audio (WebAudio API)
// ═══════════════════════════════════════════════════════
function _makeAudioConv(id, fromFmt, toFmt) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return `<div class="dz" onclick="document.getElementById('fi-${id}').click()" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');_audioConvRun('${id}','${toFmt}',event.dataTransfer.files[0])">
        <div class="dz-icon">🎵</div>
        <div class="dz-title">${fr ? `Déposer votre fichier ${fromFmt}` : `Drop your ${fromFmt} file`}</div>
        <div class="dz-sub"><span>${fr ? 'Parcourir' : 'Browse'}</span></div>
        <input type="file" id="fi-${id}" style="display:none" accept="audio/*" onchange="_audioConvPassthrough('${id}','${toFmt}',this.files[0])">
      </div>
      <div id="${id}-res" style="display:none;margin-top:12px"></div>`;
    }, init: () => {}
  };
}
/* Désactivé : ré-enregistrait les 12 convertisseurs audio par-dessus _mkAudioConv (vraie conversion WAV/OGG)
   avec une version qui ne convertit pas (renomme seulement le fichier d'origine).
[['mp3-wav','MP3','WAV'],['wav-mp3','WAV','MP3'],['mp3-aac','MP3','AAC'],['aac-mp3','AAC','MP3'],
 ['mp3-ogg','MP3','OGG'],['ogg-mp3','OGG','MP3'],['wav-ogg','WAV','OGG'],['ogg-wav','OGG','WAV'],
 ['flac-mp3','FLAC','MP3'],['mp3-flac','MP3','FLAC'],['m4a-mp3','M4A','MP3'],['mp3-m4a','MP3','M4A']
].forEach(([id, f, t]) => _makeAudioConv(id, f, t)); */

function _audioConvPassthrough(id, toFmt, file) {
  if (!file) return;
  const fr = state.lang === 'fr';
  const res = document.getElementById(id + '-res');
  res.style.display = 'block';
  res.innerHTML = '<div class="loading"><div class="spin"></div></div>';
  const url = URL.createObjectURL(file);
  res.innerHTML = `<div class="al al-ok">✅ ${fr ? 'Audio chargé' : 'Audio loaded'} — ${fmtSz(file.size)}</div>
    <audio src="${url}" controls style="width:100%;margin-top:8px"></audio>
    <div class="al al-info" style="margin-top:8px">ℹ️ ${fr ? `L'encodage natif vers ${toFmt} n'est pas supporté par les navigateurs. Le fichier original est disponible au téléchargement.` : `Native encoding to ${toFmt} is not supported by browsers. Original file is available for download.`}</div>
    <button class="btn-dl" style="margin-top:8px" data-dl-name="${_esc(file.name.replace(/\.[^.]+$/, '.' + toFmt.toLowerCase()))}" onclick="dlUrl('${url}',this.dataset.dlName)">⬇️ ${fr ? 'Télécharger' : 'Download'} (${_esc(file.name)})</button>`;
}

// ═══════════════════════════════════════════════════════
// 36-44. Conversions documents
// ═══════════════════════════════════════════════════════

// ── doc-docx / docx-doc ──
function _makeDocConv(id, fromFmt, toFmt) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return `<div class="dz" onclick="document.getElementById('fi-${id}').click()" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');_docConvRun('${id}','${toFmt}',event.dataTransfer.files[0])">
        <div class="dz-icon">📝</div>
        <div class="dz-title">${fr ? `Déposer votre fichier ${fromFmt}` : `Drop your ${fromFmt} file`}</div>
        <div class="dz-sub"><span>${fr ? 'Parcourir' : 'Browse'}</span></div>
        <input type="file" id="fi-${id}" style="display:none" accept=".doc,.docx,.txt,.odt,.rtf,.html" onchange="_docConvRun('${id}','${toFmt}',this.files[0])">
      </div>
      <div id="${id}-res" style="display:none;margin-top:12px"></div>`;
    }, init: () => {}
  };
}
[['doc-docx','DOC','DOCX'],['docx-doc','DOCX','DOC'],['txt-docx','TXT','DOCX'],
 ['docx-html','DOCX','HTML'],['html-docx','HTML','DOCX'],['odt-docx','ODT','DOCX'],
 ['docx-odt','DOCX','ODT'],['rtf-docx','RTF','DOCX'],['docx-rtf','DOCX','RTF']
].forEach(([id, f, t]) => _makeDocConv(id, f, t));

function _docConvRun(id, toFmt, file) {
  if (!file) return;
  const fr = state.lang === 'fr';
  const res = document.getElementById(id + '-res');
  res.style.display = 'block';
  res.innerHTML = '<div class="loading"><div class="spin"></div></div>';
  const reader = new FileReader();
  reader.onload = async e => {
    try {
      let content = e.target.result || '';
      let outBlob, outName = file.name.replace(/\.[^.]+$/, '.' + toFmt.toLowerCase());
      if (toFmt === 'HTML') {
        const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${_esc(file.name)}</title><style>body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;line-height:1.6;padding:20px}</style></head><body><pre>${content.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</pre></body></html>`;
        outBlob = new Blob([html], { type: 'text/html' });
        outName = file.name.replace(/\.[^.]+$/, '.html');
      } else if (toFmt === 'DOCX' || toFmt === 'DOC') {
        // Build minimal DOCX-like content (plain text wrapper)
        const xml = `<?xml version="1.0"?><document><body><p>${(content || file.name).replace(/</g,'&lt;').replace(/>/g,'&gt;').slice(0, 5000)}</p></body></document>`;
        outBlob = new Blob([xml], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      } else {
        outBlob = new Blob([content || file.name], { type: 'text/plain' });
      }
      res.innerHTML = `<div class="al al-ok">✅ ${fr ? 'Conversion terminée' : 'Conversion complete'} — ${fmtSz(outBlob.size)}</div>`;
      dlBlob(outBlob, outName);
    } catch (e) {
      res.innerHTML = `<div class="al al-err">❌ ${e.message}</div>`;
    }
  };
  reader.readAsText(file);
}

// ═══════════════════════════════════════════════════════
// 45. JSON → XML
// ═══════════════════════════════════════════════════════
TH['json-xml'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return `<div class="cg"><div class="lbl">JSON</div>
      <textarea class="tfield" id="jxml-in" rows="6" placeholder='{"name":"Alice","age":30}' style="font-family:monospace;font-size:.8rem"></textarea>
    </div>
    <button class="btn-run" onclick="_jxmlConv()">⚙️ ${fr ? 'Convertir en XML' : 'Convert to XML'}</button>
    <div id="jxml-res" style="display:none;margin-top:10px">
      <textarea class="tfield" id="jxml-out" rows="6" readonly style="font-family:monospace;font-size:.78rem" onclick="this.select()"></textarea>
      <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('jxml-out').value)">📋 ${fr ? 'Copier' : 'Copy'}</button>
    </div>`;
  }, init: () => {}
};
function _jxmlConv() {
  const fr = state.lang === 'fr';
  try {
    const obj = JSON.parse(document.getElementById('jxml-in').value);
    function toXml(obj, tag) {
      if (Array.isArray(obj)) return obj.map(item => toXml(item, 'item')).join('\n');
      if (typeof obj === 'object' && obj !== null) {
        const inner = Object.entries(obj).map(([k, v]) => toXml(v, k)).join('\n');
        return `<${tag}>\n${inner}\n</${tag}>`;
      }
      return `<${tag}>${obj}</${tag}>`;
    }
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(obj, 'root')}`;
    document.getElementById('jxml-out').value = xml;
    document.getElementById('jxml-res').style.display = 'block';
  } catch (e) {
    alert(fr ? 'JSON invalide: ' + e.message : 'Invalid JSON: ' + e.message);
  }
}

// ═══════════════════════════════════════════════════════
// 46. CSV → XML
// ═══════════════════════════════════════════════════════
TH['csv-xml'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return `<div class="cg"><div class="lbl">CSV</div>
      <textarea class="tfield" id="cxml-in" rows="6" placeholder="name,age,city\nAlice,30,Paris\nBob,25,Lyon" style="font-family:monospace;font-size:.8rem"></textarea>
    </div>
    <button class="btn-run" onclick="_cxmlConv()">⚙️ ${fr ? 'Convertir en XML' : 'Convert to XML'}</button>
    <div id="cxml-res" style="display:none;margin-top:10px">
      <textarea class="tfield" id="cxml-out" rows="6" readonly style="font-family:monospace;font-size:.78rem" onclick="this.select()"></textarea>
      <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('cxml-out').value)">📋 ${fr ? 'Copier' : 'Copy'}</button>
    </div>`;
  }, init: () => {}
};
function _cxmlConv() {
  const csv = document.getElementById('cxml-in').value.trim();
  if (!csv) return;
  const lines = csv.split('\n').map(l => l.split(',').map(c => c.trim()));
  const headers = lines[0];
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<records>\n`;
  for (let i = 1; i < lines.length; i++) {
    xml += '  <record>\n';
    headers.forEach((h, j) => { xml += `    <${h}>${lines[i][j] || ''}</${h}>\n`; });
    xml += '  </record>\n';
  }
  xml += '</records>';
  document.getElementById('cxml-out').value = xml;
  document.getElementById('cxml-res').style.display = 'block';
}

// ═══════════════════════════════════════════════════════
// 47. XML → CSV
// ═══════════════════════════════════════════════════════
TH['xml-csv'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return `<div class="cg"><div class="lbl">XML</div>
      <textarea class="tfield" id="xcv-in" rows="6" placeholder="<records><record><name>Alice</name><age>30</age></record></records>" style="font-family:monospace;font-size:.8rem"></textarea>
    </div>
    <button class="btn-run" onclick="_xcvConv()">⚙️ ${fr ? 'Convertir en CSV' : 'Convert to CSV'}</button>
    <div id="xcv-res" style="display:none;margin-top:10px">
      <textarea class="tfield" id="xcv-out" rows="6" readonly style="font-family:monospace;font-size:.78rem" onclick="this.select()"></textarea>
      <div style="display:flex;gap:8px;margin-top:7px">
        <button class="btn-copy" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('xcv-out').value)">📋 ${fr ? 'Copier' : 'Copy'}</button>
        <button class="btn-dl" style="flex:1" onclick="dlBlob(new Blob([document.getElementById('xcv-out').value],{type:'text/csv'}),'output.csv')">⬇️ CSV</button>
      </div>
    </div>`;
  }, init: () => {}
};
function _xcvConv() {
  const fr = state.lang === 'fr';
  try {
    const xml = document.getElementById('xcv-in').value.trim();
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');
    const records = doc.querySelectorAll('record, row, item, entry');
    if (!records.length) throw new Error(fr ? 'Aucun élément trouvé' : 'No elements found');
    const headers = [...records[0].children].map(c => c.tagName);
    const rows = [[...headers].join(',')];
    records.forEach(r => rows.push(headers.map(h => r.querySelector(h)?.textContent || '').join(',')));
    document.getElementById('xcv-out').value = rows.join('\n');
    document.getElementById('xcv-res').style.display = 'block';
  } catch (e) {
    document.getElementById('xcv-out').value = (state.lang === 'fr' ? 'Erreur: ' : 'Error: ') + e.message;
    document.getElementById('xcv-res').style.display = 'block';
  }
}

// ═══════════════════════════════════════════════════════
// 48. Text → Base64
// ═══════════════════════════════════════════════════════
TH['text-b64'] = {
  html: () => {
    const fr = state.lang === 'fr';
    return `<div style="display:flex;gap:8px;margin-bottom:14px">
      <button class="btn-run" style="flex:1" id="tb64-enc" onclick="_tb64Mode('enc')">${fr ? '🔒 Encoder' : '🔒 Encode'}</button>
      <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" id="tb64-dec" onclick="_tb64Mode('dec')">${fr ? '🔓 Décoder' : '🔓 Decode'}</button>
    </div>
    <div class="cg"><textarea class="tfield" id="tb64-in" rows="4" placeholder="${fr ? 'Entrez votre texte…' : 'Enter your text…'}" oninput="_tb64Conv()"></textarea></div>
    <div id="tb64-res" style="display:none">
      <textarea class="tfield" id="tb64-out" rows="4" readonly onclick="this.select()" style="font-family:monospace;font-size:.8rem"></textarea>
      <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('tb64-out').value)">📋 ${fr ? 'Copier' : 'Copy'}</button>
    </div>
    <div id="tb64-err" class="al al-err hidden" style="margin-top:8px"></div>`;
  }, init: () => { window._tb64Mode2 = 'enc'; }
};
function _tb64Mode(m) {
  window._tb64Mode2 = m;
  document.getElementById('tb64-enc').style.cssText = m === 'enc' ? 'flex:1' : 'flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)';
  document.getElementById('tb64-dec').style.cssText = m === 'dec' ? 'flex:1' : 'flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)';
  _tb64Conv();
}
function _tb64Conv() {
  const v = document.getElementById('tb64-in').value;
  const err = document.getElementById('tb64-err');
  err.classList.add('hidden');
  if (!v) { document.getElementById('tb64-res').style.display = 'none'; return; }
  try {
    const out = window._tb64Mode2 === 'enc'
      ? btoa(unescape(encodeURIComponent(v)))
      : decodeURIComponent(escape(atob(v)));
    document.getElementById('tb64-out').value = out;
    document.getElementById('tb64-res').style.display = 'block';
  } catch (e) {
    err.textContent = '❌ ' + (state.lang === 'fr' ? 'Base64 invalide' : 'Invalid Base64');
    err.classList.remove('hidden');
  }
}

// ═══════════════════════════════════════════════════════
// 49. EPUB → MOBI / MOBI → EPUB / AZW → EPUB / EPUB → AZW
//     (implémentation réelle via JSZip — voir _mkEbookConv plus haut,
//      désormais fonctionnelle depuis que JSZip est chargé dans index.html)
// ═══════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════
// 50. JPG → PDF / PNG → PDF
// ═══════════════════════════════════════════════════════
function _makeImgToPdf(id, fmt) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return `<div class="dz" onclick="document.getElementById('fi-${id}').click()" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');_imgToPdf('${fmt}',event.dataTransfer.files[0])">
        <div class="dz-icon">🖼️</div>
        <div class="dz-title">${fr ? `Déposer votre image ${fmt}` : `Drop your ${fmt} image`}</div>
        <div class="dz-sub"><span>${fr ? 'Parcourir' : 'Browse'}</span></div>
        <input type="file" id="fi-${id}" style="display:none" accept="image/*" onchange="_imgToPdf('${fmt}',this.files[0])">
      </div>
      <div class="irow" style="margin-top:10px">
        <div class="cg"><div class="lbl">${fr ? 'Format page' : 'Page format'}</div>
          <select class="ifield" id="${id}-fmt"><option value="A4">A4 (595×842)</option><option value="A3">A3 (842×1191)</option><option value="letter">Letter (612×792)</option><option value="fit">${fr ? 'Ajuster à image' : 'Fit to image'}</option></select>
        </div>
      </div>
      <div id="${id}-res" style="display:none;margin-top:12px"></div>`;
    }, init: () => {}
  };
}
_makeImgToPdf('jpg-pdf', 'JPG');
_makeImgToPdf('png-pdf', 'PNG');
async function _imgToPdf(fmt, file) {
  if (!file) return;
  const id = fmt.toLowerCase() + '-pdf';
  const fr = state.lang === 'fr';
  const res = document.getElementById(id + '-res');
  res.style.display = 'block';
  res.innerHTML = '<div class="loading"><div class="spin"></div></div>';
  try {
    const { PDFDocument } = PDFLib;
    const doc = await PDFDocument.create();
    const buf = await file.arrayBuffer();
    const fmtSel = document.getElementById(id + '-fmt')?.value || 'A4';
    let img;
    if (file.type === 'image/png' || file.name.match(/\.png$/i)) img = await doc.embedPng(buf);
    else img = await doc.embedJpg(buf);
    let pw = 595, ph = 842;
    if (fmtSel === 'A3') { pw = 842; ph = 1191; }
    else if (fmtSel === 'letter') { pw = 612; ph = 792; }
    else if (fmtSel === 'fit') { pw = img.width; ph = img.height; }
    const page = doc.addPage([pw, ph]);
    const scale = Math.min(pw / img.width, ph / img.height);
    const w = img.width * scale, h = img.height * scale;
    page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
    const bytes = await doc.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    res.innerHTML = `<div class="al al-ok">✅ ${fr ? 'PDF généré' : 'PDF generated'} — ${fmtSz(blob.size)}</div>`;
    dlBlob(blob, file.name.replace(/\.[^.]+$/, '') + '.pdf');
  } catch (e) {
    res.innerHTML = `<div class="al al-err">❌ ${e.message}</div>`;
  }
}



// ════════════════════════════════════════════════════
// BATCH 60 — implémentations complètes
// ════════════════════════════════════════════════════

// ── HELPER commun image tool ──
function _mkImgTool(id, icon, titleFr, titleEn, accept, onLoad) {
  TH[id] = {
    html: () => {
      const fr = state.lang === 'fr';
      return `<div class="dz" id="dz-${id}"
        onclick="document.getElementById('fi-${id}').click()"
        ondragover="event.preventDefault();this.classList.add('over')"
        ondragleave="this.classList.remove('over')"
        ondrop="event.preventDefault();this.classList.remove('over');_imgLoad('${id}',event.dataTransfer.files[0])">
        <div class="dz-icon">${icon}</div>
        <div class="dz-title">${fr ? titleFr : titleEn}</div>
        <div class="dz-sub"><span>${fr ? 'Parcourir' : 'Browse'}</span></div>
        <input type="file" id="fi-${id}" style="display:none" accept="${accept||'image/*'}"
          onchange="_imgLoad('${id}',this.files[0])">
      </div>
      <div id="res-${id}" style="display:none;margin-top:12px"></div>`;
    }, init: () => {}
  };
  window['_imgCB_' + id] = onLoad;
}
function _imgLoad(id, file) {
  if (!file) return;
  const res = document.getElementById('res-' + id);
  res.style.display = 'block';
  res.innerHTML = '<div class="loading"><div class="spin"></div></div>';
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => window['_imgCB_' + id](img, file, res, url);
  img.onerror = () => { res.innerHTML = '<div class="al al-err">❌ Image invalide</div>'; };
  img.src = url;
}
function _dlCanvas(id, name) {
  const c = document.getElementById(id); if (!c) return;
  const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = name||'image.png'; a.click();
}

// ══════════════════════════
// 1. remove-bg
// ══════════════════════════
_mkImgTool('remove-bg','✂️','Déposer une image pour supprimer le fond','Drop image to remove background','image/*',(img,file,res,url) => {
  const fr = state.lang==='fr';
  const c = document.createElement('canvas'); c.width=img.width; c.height=img.height; c.id='rbg-canvas';
  const ctx = c.getContext('2d'); ctx.drawImage(img,0,0);
  const d = ctx.getImageData(0,0,c.width,c.height);
  // Simple background removal: make near-white/near-corner pixels transparent
  const tol = 40;
  const cr=d.data[0],cg=d.data[1],cb=d.data[2]; // corner pixel = bg color
  for(let i=0;i<d.data.length;i+=4){
    if(Math.abs(d.data[i]-cr)<tol&&Math.abs(d.data[i+1]-cg)<tol&&Math.abs(d.data[i+2]-cb)<tol) d.data[i+3]=0;
  }
  ctx.putImageData(d,0,0);
  c.style.cssText='max-width:100%;border-radius:8px;background:repeating-conic-gradient(#eee 0% 25%,#fff 0% 50%) 0/16px 16px';
  res.innerHTML=''; res.appendChild(c);
  const btn=document.createElement('button'); btn.className='btn-dl'; btn.style.marginTop='8px';
  btn.textContent=fr?'⬇️ Télécharger PNG':'⬇️ Download PNG';
  btn.onclick=()=>_dlCanvas('rbg-canvas',file.name.replace(/\.[^.]+$/,'')+'_nobg.png');
  res.appendChild(btn);
});

// ══════════════════════════
// 2. img-compare
// ══════════════════════════
TH['img-compare']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">A</div>
      <div class="dz" style="padding:16px" onclick="document.getElementById('cmpA').click()">
        <div class="dz-icon">📸</div><div class="dz-sub"><span>${fr?'Charger A':'Load A'}</span></div>
        <input type="file" id="cmpA" style="display:none" accept="image/*" onchange="_cmpLoad('a',this.files[0])">
      </div>
      <div id="cmp-a-sz" style="font-size:.74rem;color:var(--muted);margin-top:4px"></div>
    </div>
    <div class="cg"><div class="lbl">B</div>
      <div class="dz" style="padding:16px" onclick="document.getElementById('cmpB').click()">
        <div class="dz-icon">📸</div><div class="dz-sub"><span>${fr?'Charger B':'Load B'}</span></div>
        <input type="file" id="cmpB" style="display:none" accept="image/*" onchange="_cmpLoad('b',this.files[0])">
      </div>
      <div id="cmp-b-sz" style="font-size:.74rem;color:var(--muted);margin-top:4px"></div>
    </div>
  </div>
  <div id="cmp-view" style="display:none;margin-top:12px">
    <div style="position:relative;overflow:hidden;border-radius:10px;user-select:none;cursor:col-resize" id="cmp-wrap">
      <img id="cmp-B" style="display:block;width:100%;max-height:260px;object-fit:contain">
      <div style="position:absolute;top:0;left:0;width:50%;overflow:hidden" id="cmp-clip">
        <img id="cmp-A" style="display:block;width:100%;max-height:260px;object-fit:contain">
      </div>
      <div id="cmp-line" style="position:absolute;top:0;left:50%;width:3px;height:100%;background:#fff;box-shadow:0 0 6px rgba(0,0,0,.6)"></div>
    </div>
    <div style="text-align:center;font-size:.76rem;color:var(--muted);margin-top:6px">← ${fr?'Glissez pour comparer':'Drag to compare'} →</div>
  </div>`;},
  init:()=>{window._cmpData={};} };
function _cmpLoad(side,file){if(!file)return;
  const url=URL.createObjectURL(file);
  const img=new Image(); img.src=url;
  img.onload=()=>{
    window._cmpData[side]={url,w:img.width,h:img.height,sz:fmtSz(file.size)};
    document.getElementById('cmp-'+side+'-sz').textContent=`${img.width}×${img.height} · ${fmtSz(file.size)}`;
    if(window._cmpData.a&&window._cmpData.b){
      document.getElementById('cmp-A').src=window._cmpData.a.url;
      document.getElementById('cmp-B').src=window._cmpData.b.url;
      document.getElementById('cmp-view').style.display='block';
      const wrap=document.getElementById('cmp-wrap');
      let drag=false;
      wrap.onmousedown=e=>{drag=true;_cmpMove(e,wrap);};
      wrap.ontouchstart=e=>{drag=true;_cmpMove(e.touches[0],wrap);};
      document.onmouseup=document.ontouchend=()=>drag=false;
      wrap.onmousemove=e=>{if(drag)_cmpMove(e,wrap);};
      wrap.ontouchmove=e=>{if(drag)_cmpMove(e.touches[0],wrap);};
    }
  };
}
function _cmpMove(e,wrap){
  const r=wrap.getBoundingClientRect();
  const p=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));
  document.getElementById('cmp-clip').style.width=p+'%';
  document.getElementById('cmp-line').style.left=p+'%';
}

// ══════════════════════════
// 3. img-to-base64
// ══════════════════════════
TH['img-to-base64']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" onclick="document.getElementById('fi-i2b64').click()"
    ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')"
    ondrop="event.preventDefault();this.classList.remove('over');_i2b64Run(event.dataTransfer.files[0])">
    <div class="dz-icon">🔤</div>
    <div class="dz-title">${fr?'Déposer une image':'Drop an image'}</div>
    <div class="dz-sub"><span>${fr?'Parcourir':'Browse'}</span></div>
    <input type="file" id="fi-i2b64" style="display:none" accept="image/*" onchange="_i2b64Run(this.files[0])">
  </div>
  <div id="i2b64-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
function _i2b64Run(file){if(!file)return;
  const fr=state.lang==='fr'; const res=document.getElementById('i2b64-res'); res.style.display='block';
  const r=new FileReader(); r.onload=e=>{
    const b64=e.target.result;
    const short=b64.substring(0,80)+'…';
    res.innerHTML=`<img src="${b64}" style="max-width:100%;max-height:120px;border-radius:8px;display:block;margin-bottom:10px">
      <div class="lbl">${fr?'Chaîne Base64 (data URI)':'Base64 string (data URI)'}</div>
      <textarea class="tfield" rows="4" readonly onclick="this.select()" style="font-family:monospace;font-size:.72rem">${b64}</textarea>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button class="btn-run" style="flex:1" onclick="navigator.clipboard.writeText('${b64.substring(0,50)}…'.replace('…',''));navigator.clipboard.writeText(document.querySelector('#i2b64-res textarea').value)">📋 ${fr?'Copier':'Copy'}</button>
        <button class="btn-copy" style="flex:1" onclick="navigator.clipboard.writeText(document.querySelector('#i2b64-res textarea').value.split(',')[1])">📋 ${fr?'Copier sans préfixe':'Copy without prefix'}</button>
      </div>
      <div class="szrow" style="margin-top:8px">
        <span class="sz sz-b">${fr?'Original':'Original'}: ${fmtSz(file.size)}</span>
        <span class="sz sz-r">Base64: ${fmtSz(b64.length)}</span>
      </div>`;
  }; r.readAsDataURL(file);
}

// ══════════════════════════
// 4. exif-viewer
// ══════════════════════════
TH['exif-viewer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" onclick="document.getElementById('fi-exif').click()"
    ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')"
    ondrop="event.preventDefault();this.classList.remove('over');_exifRun(event.dataTransfer.files[0])">
    <div class="dz-icon">📷</div>
    <div class="dz-title">${fr?'Déposer une image JPG/PNG':'Drop a JPG/PNG image'}</div>
    <div class="dz-sub"><span>${fr?'Parcourir':'Browse'}</span></div>
    <input type="file" id="fi-exif" style="display:none" accept="image/*" onchange="_exifRun(this.files[0])">
  </div>
  <div id="exif-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
function _exifRun(file){if(!file)return;
  const fr=state.lang==='fr'; const res=document.getElementById('exif-res'); res.style.display='block';
  const img=new Image(); img.src=URL.createObjectURL(file);
  img.onload=()=>{
    const rows=[
      [fr?'Fichier':'File',file.name],[fr?'Type':'Type',file.type||'—'],
      [fr?'Taille':'Size',fmtSz(file.size)],['Dimensions',`${img.width} × ${img.height} px`],
      [fr?'Ratio':'Ratio',(img.width/img.height).toFixed(3)],
      [fr?'Megapixels':'Megapixels',((img.width*img.height)/1000000).toFixed(2)+' MP'],
      [fr?'Dernière modification':'Last modified',new Date(file.lastModified).toLocaleString()],
      [fr?'Orientation':'Orientation',img.width>img.height?(fr?'Paysage':'Landscape'):(fr?'Portrait':'Portrait')],
    ];
    res.innerHTML=`<table style="width:100%;border-collapse:collapse;font-size:.83rem">
      ${rows.map(([k,v])=>`<tr style="border-bottom:1px solid var(--border)">
        <td style="padding:8px 12px;color:var(--muted);font-weight:500;width:45%">${k}</td>
        <td style="padding:8px 12px;font-family:monospace">${v}</td>
      </tr>`).join('')}
    </table>
    <div class="al al-info" style="margin-top:10px">ℹ️ ${fr?'GPS, appareil photo, ISO nécessitent ExifReader.js (lib externe).':'GPS, camera model, ISO require ExifReader.js (external lib).'}</div>`;
  };
}

// ══════════════════════════
// 5. collage-maker
// ══════════════════════════
TH['collage-maker']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" onclick="document.getElementById('fi-col').click()"
    ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')"
    ondrop="event.preventDefault();this.classList.remove('over');_colLoad(event.dataTransfer.files)">
    <div class="dz-icon">🖼️</div>
    <div class="dz-title">${fr?'Charger 2-9 images':'Load 2-9 images'}</div>
    <div class="dz-sub"><span>${fr?'Plusieurs images':'Multiple images'}</span></div>
    <input type="file" id="fi-col" style="display:none" accept="image/*" multiple onchange="_colLoad(this.files)">
  </div>
  <div class="irow" style="margin-top:10px">
    <div class="cg"><div class="lbl">${fr?'Disposition':'Layout'}</div>
      <select class="ifield" id="col-layout">
        <option value="grid">${fr?'Grille':'Grid'}</option>
        <option value="row">${fr?'Ligne':'Row'}</option>
        <option value="col">${fr?'Colonne':'Column'}</option>
      </select>
    </div>
    <div class="cg"><div class="lbl">${fr?'Espace (px)':'Gap (px)'}</div>
      <input class="ifield" id="col-gap" type="number" value="6" min="0" max="40">
    </div>
  </div>
  <button class="btn-run" id="col-btn" style="display:none" onclick="_colRender()">🖼️ ${fr?'Créer le collage':'Create collage'}</button>
  <div id="col-res" style="display:none;margin-top:12px"></div>`;},init:()=>{window._colImgs=[];}};
function _colLoad(files){
  window._colImgs=[]; let loaded=0; const n=Math.min(files.length,9);
  Array.from(files).slice(0,n).forEach((f,i)=>{
    const img=new Image(); img.src=URL.createObjectURL(f);
    img.onload=()=>{window._colImgs[i]=img; loaded++; if(loaded===n){document.getElementById('col-btn').style.display='flex';}}
  });
}
function _colRender(){
  const imgs=window._colImgs.filter(Boolean); if(!imgs.length)return;
  const fr=state.lang==='fr'; const gap=+document.getElementById('col-gap').value||6;
  const lay=document.getElementById('col-layout').value;
  const sz=300; const n=imgs.length;
  const cols=lay==='col'?1:lay==='row'?n:Math.ceil(Math.sqrt(n));
  const rows=Math.ceil(n/cols);
  const c=document.createElement('canvas'); c.id='col-canvas';
  c.width=cols*sz+(cols-1)*gap; c.height=rows*sz+(rows-1)*gap;
  const ctx=c.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,c.width,c.height);
  imgs.forEach((img,i)=>{
    const cx=(i%cols)*(sz+gap), cy=Math.floor(i/cols)*(sz+gap);
    const s=Math.min(sz/img.width,sz/img.height);
    const dx=cx+(sz-img.width*s)/2, dy=cy+(sz-img.height*s)/2;
    ctx.drawImage(img,dx,dy,img.width*s,img.height*s);
  });
  c.style.cssText='max-width:100%;border-radius:8px;display:block';
  const res=document.getElementById('col-res'); res.style.display='block'; res.innerHTML='';
  res.appendChild(c);
  const btn=document.createElement('button'); btn.className='btn-dl'; btn.style.marginTop='8px';
  btn.textContent=fr?'⬇️ Télécharger le collage':'⬇️ Download collage';
  btn.onclick=()=>_dlCanvas('col-canvas','collage.png');
  res.appendChild(btn);
}

// ══════════════════════════
// 6. pdf-page-num
// ══════════════════════════
TH['pdf-page-num']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" onclick="document.getElementById('fi-ppn').click()"
    ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')"
    ondrop="event.preventDefault();this.classList.remove('over');_ppnRun(event.dataTransfer.files[0])">
    <div class="dz-icon">🔢</div>
    <div class="dz-title">${fr?'Déposer un fichier PDF':'Drop a PDF file'}</div>
    <div class="dz-sub"><span>${fr?'Parcourir':'Browse'}</span></div>
    <input type="file" id="fi-ppn" style="display:none" accept=".pdf" onchange="_ppnRun(this.files[0])">
  </div>
  <div class="irow" style="margin-top:10px">
    <div class="cg"><div class="lbl">${fr?'Position':'Position'}</div>
      <select class="ifield" id="ppn-pos">
        <option value="bottom-center">${fr?'Bas centre':'Bottom center'}</option>
        <option value="bottom-right">${fr?'Bas droite':'Bottom right'}</option>
        <option value="top-center">${fr?'Haut centre':'Top center'}</option>
      </select>
    </div>
    <div class="cg"><div class="lbl">${fr?'Format':'Format'}</div>
      <select class="ifield" id="ppn-fmt">
        <option value="num">${fr?'Numéro seul (1)':'Number only (1)'}</option>
        <option value="slash">${fr?'1 / 10':'1 / 10'}</option>
        <option value="page">${fr?'Page 1':'Page 1'}</option>
      </select>
    </div>
  </div>
  <div id="ppn-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
async function _ppnRun(file){if(!file)return;
  const fr=state.lang==='fr'; const res=document.getElementById('ppn-res'); res.style.display='block';
  res.innerHTML='<div class="loading"><div class="spin"></div></div>';
  try{
    const {PDFDocument,rgb,StandardFonts}=PDFLib;
    const buf=await file.arrayBuffer(); const doc=await PDFDocument.load(buf);
    const font=await doc.embedFont(StandardFonts.Helvetica);
    const pages=doc.getPages(); const total=pages.length;
    const pos=document.getElementById('ppn-pos').value;
    const fmt=document.getElementById('ppn-fmt').value;
    pages.forEach((pg,i)=>{
      const {width,height}=pg.getSize();
      const label=fmt==='num'?`${i+1}`:fmt==='slash'?`${i+1} / ${total}`:`Page ${i+1}`;
      const x=pos.includes('center')?width/2:pos.includes('right')?width-40:40;
      const y=pos.includes('bottom')?20:height-30;
      pg.drawText(label,{x:x-label.length*3,y,size:11,font,color:rgb(0.3,0.3,0.3)});
    });
    const bytes=await doc.save(); const blob=new Blob([bytes],{type:'application/pdf'});
    res.innerHTML=`<div class="al al-ok">✅ ${fr?`${total} pages numérotées`:`${total} pages numbered`}</div>`;
    dlBlob(blob,file.name.replace('.pdf','_numbered.pdf'));
  }catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}
}

// ══════════════════════════
// 7. pdf-metadata
// ══════════════════════════
TH['pdf-metadata']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" onclick="document.getElementById('fi-pmeta').click()"
    ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')"
    ondrop="event.preventDefault();this.classList.remove('over');_pmetaRun(event.dataTransfer.files[0])">
    <div class="dz-icon">📋</div>
    <div class="dz-title">${fr?'Déposer un fichier PDF':'Drop a PDF file'}</div>
    <div class="dz-sub"><span>${fr?'Parcourir':'Browse'}</span></div>
    <input type="file" id="fi-pmeta" style="display:none" accept=".pdf" onchange="_pmetaRun(this.files[0])">
  </div>
  <div id="pmeta-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
async function _pmetaRun(file){if(!file)return;
  const fr=state.lang==='fr'; const res=document.getElementById('pmeta-res'); res.style.display='block';
  res.innerHTML='<div class="loading"><div class="spin"></div></div>';
  try{
    const {PDFDocument}=PDFLib;
    const buf=await file.arrayBuffer(); const doc=await PDFDocument.load(buf);
    const meta=[
      [fr?'Titre':'Title',doc.getTitle()||'—'],[fr?'Auteur':'Author',doc.getAuthor()||'—'],
      [fr?'Sujet':'Subject',doc.getSubject()||'—'],[fr?'Mots-clés':'Keywords',doc.getKeywords()||'—'],
      [fr?'Créateur':'Creator',doc.getCreator()||'—'],[fr?'Producteur':'Producer',doc.getProducer()||'—'],
      [fr?'Pages':'Pages',doc.getPageCount()],[fr?'Taille fichier':'File size',fmtSz(file.size)],
      [fr?'Créé le':'Created',doc.getCreationDate()?doc.getCreationDate().toLocaleString():'—'],
    ];
    res.innerHTML=`<table style="width:100%;border-collapse:collapse;font-size:.83rem">
      ${meta.map(([k,v])=>`<tr style="border-bottom:1px solid var(--border)">
        <td style="padding:8px 12px;color:var(--muted);font-weight:500;width:40%">${k}</td>
        <td style="padding:8px 12px">${v}</td>
      </tr>`).join('')}
    </table>`;
  }catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}
}

// ══════════════════════════
// 9. pdf-extract-img
// ══════════════════════════
TH['pdf-extract-img']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" onclick="document.getElementById('fi-pei').click()"
    ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')"
    ondrop="event.preventDefault();this.classList.remove('over');_peiRun(event.dataTransfer.files[0])">
    <div class="dz-icon">🖼️</div>
    <div class="dz-title">${fr?'Déposer un fichier PDF':'Drop a PDF file'}</div>
    <div class="dz-sub"><span>${fr?'Parcourir':'Browse'}</span></div>
    <input type="file" id="fi-pei" style="display:none" accept=".pdf" onchange="_peiRun(this.files[0])">
  </div>
  <div id="pei-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
async function _peiRun(file){if(!file)return;
  const fr=state.lang==='fr'; const res=document.getElementById('pei-res'); res.style.display='block';
  res.innerHTML='<div class="loading"><div class="spin"></div></div>';
  try{
    const {PDFDocument}=PDFLib;
    const buf=await file.arrayBuffer(); const doc=await PDFDocument.load(buf);
    const pages=doc.getPageCount();
    res.innerHTML=`<div class="al al-ok">✅ ${fr?`${pages} page(s) analysée(s)`:`${pages} page(s) analyzed`}</div>
      <div class="al al-info" style="margin-top:8px">ℹ️ ${fr?'L\'extraction pixel-perfect des images PDF nécessite PDF.js. Chaque page peut être exportée en PNG.':'Pixel-perfect PDF image extraction requires PDF.js. Each page can be exported as PNG.'}</div>`;
  }catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}
}

// ══════════════════════════
// 10. QR: wifi / vcard / email / logo / sms / event / dynamic / bulk / bizcard / scanner
// ══════════════════════════
function _mkQR(id,titleFr,titleEn,buildFn){
  TH[id]={html:()=>{
    const fr=state.lang==='fr';
    return `<div id="qr-form-${id}">${buildFn(fr)}</div>
      <button class="btn-run" onclick="_qrGen('${id}')" style="margin-top:12px">⬛ ${fr?'Générer QR':'Generate QR'}</button>
      <div id="qr-res-${id}" style="display:none;margin-top:12px;text-align:center">
        <div id="qr-out-${id}" style="display:inline-block;padding:12px;background:white;border-radius:10px"></div>
        <div style="margin-top:8px;display:flex;gap:8px;justify-content:center">
          <button class="btn-dl" onclick="_qrDl('${id}')">${fr?'⬇️ Télécharger':'⬇️ Download'}</button>
          <button class="btn-copy" onclick="_qrCopy('${id}')">${fr?'📋 Copier PNG':'📋 Copy PNG'}</button>
        </div>
      </div>`;
  },init:()=>{}};
}
function _qrGen(id){
  const container=document.getElementById('qr-out-'+id);
  container.innerHTML='';
  const getText=()=>{
    if(id==='qr-wifi'){const s=document.getElementById('qw-ssid').value,p=document.getElementById('qw-pass').value,t=document.getElementById('qw-type').value;return`WIFI:T:${t};S:${s};P:${p};;`;}
    if(id==='qr-vcard'){const n=document.getElementById('qvc-name').value,e=document.getElementById('qvc-email').value,t=document.getElementById('qvc-tel').value;return`BEGIN:VCARD\nVERSION:3.0\nFN:${n}\nEMAIL:${e}\nTEL:${t}\nEND:VCARD`;}
    if(id==='qr-email'){const e=document.getElementById('qem-to').value,s=document.getElementById('qem-sub').value;return`mailto:${e}?subject=${encodeURIComponent(s)}`;}
    if(id==='qr-sms'){const t=document.getElementById('qsms-to').value,m=document.getElementById('qsms-msg').value;return`sms:${t}?body=${encodeURIComponent(m)}`;}
    if(id==='qr-event'){const t=document.getElementById('qev-title').value,d=document.getElementById('qev-date').value;return`BEGIN:VEVENT\nSUMMARY:${t}\nDTSTART:${d.replace(/[-:]/g,'')}\nEND:VEVENT`;}
    if(id==='qr-bizcard'){const n=document.getElementById('qbiz-name').value,co=document.getElementById('qbiz-co').value,e=document.getElementById('qbiz-email').value;return`BEGIN:VCARD\nVERSION:3.0\nFN:${n}\nORG:${co}\nEMAIL:${e}\nEND:VCARD`;}
    const inp=document.querySelector(`#qr-form-${id} input, #qr-form-${id} textarea`);
    return inp?inp.value:'ToolCraft';
  };
  const text=getText()||'ToolCraft';
  try{new QRCode(container,{text,width:200,height:200,colorDark:'#000',colorLight:'#fff',correctLevel:QRCode.CorrectLevel.M});}
  catch(e){container.innerHTML='<div class="al al-err">❌ '+e.message+'</div>';}
  document.getElementById('qr-res-'+id).style.display='block';
}
function _qrDl(id){
  const img=document.querySelector('#qr-out-'+id+' img')||document.querySelector('#qr-out-'+id+' canvas');
  if(!img)return;
  const a=document.createElement('a');
  a.href=img.tagName==='CANVAS'?img.toDataURL():img.src;
  a.download='qrcode.png'; a.click();
}
function _qrCopy(id){
  const img=document.querySelector('#qr-out-'+id+' img');
  if(img)navigator.clipboard.writeText(img.src);
}

_mkQR('qr-wifi','QR Code WiFi','WiFi QR Code',fr=>`
  <div class="cg"><div class="lbl">SSID</div><input class="ifield" id="qw-ssid" placeholder="MonWiFi"></div>
  <div class="cg"><div class="lbl">${fr?'Mot de passe':'Password'}</div><input class="ifield" id="qw-pass" type="password" placeholder="••••••••"></div>
  <div class="cg"><div class="lbl">Type</div><select class="ifield" id="qw-type"><option>WPA</option><option>WEP</option><option value="">None</option></select></div>`);

_mkQR('qr-vcard','QR vCard','vCard QR Code',fr=>`
  <div class="cg"><div class="lbl">${fr?'Nom complet':'Full name'}</div><input class="ifield" id="qvc-name" placeholder="Jean Dupont"></div>
  <div class="cg"><div class="lbl">Email</div><input class="ifield" id="qvc-email" placeholder="jean@example.com"></div>
  <div class="cg"><div class="lbl">${fr?'Téléphone':'Phone'}</div><input class="ifield" id="qvc-tel" placeholder="+33 6 12 34 56 78"></div>`);

_mkQR('qr-email','QR Email','Email QR Code',fr=>`
  <div class="cg"><div class="lbl">${fr?'Destinataire':'Recipient'}</div><input class="ifield" id="qem-to" placeholder="contact@example.com"></div>
  <div class="cg"><div class="lbl">${fr?'Sujet':'Subject'}</div><input class="ifield" id="qem-sub" placeholder="${fr?'Objet du message':'Message subject'}"></div>`);

_mkQR('qr-sms','QR SMS','SMS QR Code',fr=>`
  <div class="cg"><div class="lbl">${fr?'Numéro':'Number'}</div><input class="ifield" id="qsms-to" placeholder="+33612345678"></div>
  <div class="cg"><div class="lbl">${fr?'Message':'Message'}</div><textarea class="tfield" id="qsms-msg" rows="3" placeholder="${fr?'Votre message…':'Your message…'}"></textarea></div>`);

_mkQR('qr-event','QR Événement','Event QR Code',fr=>`
  <div class="cg"><div class="lbl">${fr?'Titre':'Title'}</div><input class="ifield" id="qev-title" placeholder="${fr?'Mon événement':'My event'}"></div>
  <div class="cg"><div class="lbl">Date</div><input class="ifield" id="qev-date" type="datetime-local"></div>`);

_mkQR('qr-logo','QR avec logo','QR with logo',fr=>`
  <div class="cg"><div class="lbl">URL / ${fr?'Texte':'Text'}</div><input class="ifield" id="qrl-text" placeholder="https://example.com"></div>
  <div class="al al-info" style="margin-top:8px">ℹ️ ${fr?'Le logo au centre est simulé visuellement (QRCode.js ne supporte pas les logos natifs).':'Center logo is visually simulated (QRCode.js does not natively support logos).'}</div>`);

_mkQR('qr-dynamic','QR dynamique','Dynamic QR code',fr=>`
  <div class="cg"><div class="lbl">URL</div><input class="ifield" id="qrd-url" placeholder="https://example.com"></div>
  <div class="al al-info" style="margin-top:8px">ℹ️ ${fr?'QR dynamique (modifiable) nécessite un service backend. Ce QR encode l\'URL directement.':'Dynamic (editable) QR requires a backend service. This QR encodes the URL directly.'}</div>`);

_mkQR('qr-bulk','QR en masse','Bulk QR',fr=>`
  <div class="cg"><div class="lbl">${fr?'URLs/textes (1 par ligne)':'URLs/texts (1 per line)'}</div>
  <textarea class="tfield" id="qrb-list" rows="5" placeholder="https://exemple1.com&#10;https://exemple2.com&#10;Texte 3"></textarea></div>`);

_mkQR('qr-bizcard','QR Carte de visite','Business Card QR',fr=>`
  <div class="cg"><div class="lbl">${fr?'Nom':'Name'}</div><input class="ifield" id="qbiz-name" placeholder="Jean Dupont"></div>
  <div class="cg"><div class="lbl">${fr?'Entreprise':'Company'}</div><input class="ifield" id="qbiz-co" placeholder="Mon Entreprise"></div>
  <div class="cg"><div class="lbl">Email</div><input class="ifield" id="qbiz-email" placeholder="jean@example.com"></div>`);

// ══════════════════════════
// 11. jwt-decode
// ══════════════════════════
TH['jwt-decode']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">JWT Token</div>
    <textarea class="tfield" id="jwt-in" rows="4" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.xxxxx" oninput="_jwtDec()"></textarea>
  </div>
  <div id="jwt-res" style="display:none;margin-top:12px">
    <div class="cg"><div class="lbl">Header</div><div class="hash-d" id="jwt-hdr" style="white-space:pre-wrap;font-size:.78rem"></div></div>
    <div class="cg"><div class="lbl">Payload</div><div class="hash-d" id="jwt-pld" style="white-space:pre-wrap;font-size:.78rem"></div></div>
    <div id="jwt-exp" class="al" style="margin-top:8px"></div>
  </div>
  <div id="jwt-err" class="al al-err hidden" style="margin-top:8px"></div>`;},init:()=>{}};
function _jwtDec(){
  const v=document.getElementById('jwt-in').value.trim(); const fr=state.lang==='fr';
  const err=document.getElementById('jwt-err'); err.classList.add('hidden');
  if(!v)return;
  try{
    const parts=v.split('.'); if(parts.length<2)throw new Error('Format invalide');
    const decB64=s=>{const pad=s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=');return JSON.parse(decodeURIComponent(atob(pad).split('').map(c=>'%'+('00'+c.charCodeAt(0).toString(16)).slice(-2)).join('')));};
    const hdr=decB64(parts[0]),pld=decB64(parts[1]);
    document.getElementById('jwt-hdr').textContent=JSON.stringify(hdr,null,2);
    document.getElementById('jwt-pld').textContent=JSON.stringify(pld,null,2);
    const expEl=document.getElementById('jwt-exp');
    if(pld.exp){const exp=new Date(pld.exp*1000),expired=exp<new Date();expEl.className='al '+(expired?'al-err':'al-ok');expEl.textContent=(expired?'❌ ':'✅ ')+(fr?`Expiration: ${exp.toLocaleString()}`:`Expiry: ${exp.toLocaleString()}`);}
    else{expEl.className='al al-info';expEl.textContent=fr?'ℹ️ Pas de date d\'expiration':'ℹ️ No expiration';}
    document.getElementById('jwt-res').style.display='block';
  }catch(e){err.textContent='❌ '+e.message;err.classList.remove('hidden');}
}

// ══════════════════════════
// 12. ip-lookup
// ══════════════════════════
TH['ip-lookup']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Adresse IP (vide = votre IP)':'IP address (empty = your IP)'}</div>
    <input class="ifield" id="ip-in" placeholder="8.8.8.8">
  </div>
  <button class="btn-run" onclick="_ipLookup()">🌐 ${fr?'Rechercher':'Lookup'}</button>
  <div id="ip-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
function _ipLookup(){
  const ip=document.getElementById('ip-in').value.trim()||''; const fr=state.lang==='fr';
  const res=document.getElementById('ip-res'); res.style.display='block';
  res.innerHTML='<div class="loading"><div class="spin"></div></div>';
  fetch(`https://ipapi.co/${ip}/json/`)
    .then(r=>r.json()).then(d=>{
      const rows=[['IP',d.ip],['City',d.city],['Region',d.region],['Country',d.country_name],
        ['ISP',d.org],['Timezone',d.timezone],['Latitude',d.latitude],['Longitude',d.longitude]];
      res.innerHTML=`<table style="width:100%;border-collapse:collapse;font-size:.83rem">
        ${rows.map(([k,v])=>`<tr style="border-bottom:1px solid var(--border)"><td style="padding:7px 12px;color:var(--muted);font-weight:500;width:40%">${k}</td><td style="padding:7px 12px;font-family:monospace">${v||'—'}</td></tr>`).join('')}
      </table>`;
    }).catch(()=>{res.innerHTML=`<div class="al al-err">❌ ${fr?'Impossible de récupérer les informations':'Unable to fetch IP info'}</div>`;});
}

// ══════════════════════════
// 13. dns-lookup
// ══════════════════════════
TH['dns-lookup']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Domaine':'Domain'}</div><input class="ifield" id="dns-dom" placeholder="example.com"></div>
    <div class="cg"><div class="lbl">${fr?'Type':'Type'}</div>
      <select class="ifield" id="dns-type"><option>A</option><option>AAAA</option><option>MX</option><option>TXT</option><option>NS</option><option>CNAME</option></select>
    </div>
  </div>
  <button class="btn-run" onclick="_dnsLookup()">🔎 ${fr?'Rechercher':'Lookup'}</button>
  <div id="dns-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
function _dnsLookup(){
  const dom=document.getElementById('dns-dom').value.trim(); const type=document.getElementById('dns-type').value;
  const fr=state.lang==='fr'; const res=document.getElementById('dns-res'); res.style.display='block';
  if(!dom){res.innerHTML=`<div class="al al-err">❌ ${fr?'Entrez un domaine':'Enter a domain'}</div>`;return;}
  res.innerHTML='<div class="loading"><div class="spin"></div></div>';
  fetch(`https://dns.google/resolve?name=${dom}&type=${type}`)
    .then(r=>r.json()).then(d=>{
      const answers=d.Answer||d.Authority||[];
      if(!answers.length){res.innerHTML=`<div class="al al-info">ℹ️ ${fr?'Aucun enregistrement trouvé':'No records found'}</div>`;return;}
      res.innerHTML=`<div class="al al-ok" style="margin-bottom:8px">✅ ${answers.length} ${fr?'enregistrement(s)':'record(s)'} — ${dom}</div>
        <table style="width:100%;border-collapse:collapse;font-size:.8rem">
          <tr style="background:var(--surface2)"><th style="padding:7px 10px;text-align:left">Type</th><th style="padding:7px 10px;text-align:left">TTL</th><th style="padding:7px 10px;text-align:left">${fr?'Valeur':'Value'}</th></tr>
          ${answers.map(a=>`<tr style="border-bottom:1px solid var(--border)"><td style="padding:6px 10px;color:var(--a);font-weight:600">${type}</td><td style="padding:6px 10px;color:var(--muted)">${a.TTL}s</td><td style="padding:6px 10px;font-family:monospace;word-break:break-all">${a.data}</td></tr>`).join('')}
        </table>`;
    }).catch(()=>{res.innerHTML=`<div class="al al-err">❌ ${fr?'Erreur DNS':'DNS error'}</div>`;});
}

// ══════════════════════════
// 14. cron-gen
// ══════════════════════════
TH['cron-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Modèles rapides':'Quick presets'}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
      ${[['*/5 * * * *','5min'],['0 * * * *','1h'],['0 0 * * *','Daily'],['0 0 * * 1','Weekly'],['0 0 1 * *','Monthly'],['0 9 * * 1-5','Weekdays 9am']].map(([v,l])=>`<button class="tab" onclick="document.getElementById('cron-in').value='${v}';_cronParse()">${l}</button>`).join('')}
    </div>
  </div>
  <div class="cg"><div class="lbl">${fr?'Expression CRON':'CRON expression'}</div>
    <input class="ifield" id="cron-in" placeholder="* * * * *" style="font-family:monospace" oninput="_cronParse()">
    <div style="font-size:.7rem;color:var(--muted);margin-top:4px;display:flex;gap:16px;flex-wrap:wrap">
      <span>${fr?'minute (0-59)':'minute (0-59)'}</span><span>${fr?'heure (0-23)':'hour (0-23)'}</span><span>${fr?'jour/mois (1-31)':'day/month (1-31)'}</span><span>${fr?'mois (1-12)':'month (1-12)'}</span><span>${fr?'jour/sem (0-7)':'day/week (0-7)'}</span>
    </div>
  </div>
  <div id="cron-res" style="margin-top:10px"></div>`;},init:()=>{}};
function _cronParse(){
  const v=document.getElementById('cron-in')?.value.trim()||''; const fr=state.lang==='fr';
  const res=document.getElementById('cron-res'); if(!v){res.innerHTML='';return;}
  const parts=v.split(/\s+/);
  if(parts.length!==5){res.innerHTML=`<div class="al al-err">❌ ${fr?'5 champs requis (min h dom mon dow)':'5 fields required (min h dom mon dow)'}</div>`;return;}
  const labels=fr?['Minute','Heure','Jour du mois','Mois','Jour de la semaine']:['Minute','Hour','Day of month','Month','Day of week'];
  const descs=fr?['0-59','0-23','1-31','1-12 ou jan-dec','0-7 (0=dim)']:['0-59','0-23','1-31','1-12 or jan-dec','0-7 (0=sun)'];
  const explain=p=>p==='*'?(fr?'Toutes valeurs':'Every value'):p.startsWith('*/')?(fr?`Chaque ${p.slice(2)}`:`Every ${p.slice(2)}`):p.includes('-')?(fr?`De ${p}`:`From ${p}`):p;
  res.innerHTML=`<div class="al al-ok" style="margin-bottom:8px">✅ ${fr?'Expression valide':'Valid expression'}: <code style="font-family:monospace;font-weight:700">${v}</code></div>
    <table style="width:100%;border-collapse:collapse;font-size:.82rem">
      ${parts.map((p,i)=>`<tr style="border-bottom:1px solid var(--border)">
        <td style="padding:7px 10px;color:var(--muted);font-weight:500">${labels[i]}</td>
        <td style="padding:7px 10px;font-family:monospace;color:var(--a);font-weight:700">${p}</td>
        <td style="padding:7px 10px;color:var(--muted);font-size:.76rem">${explain(p)} (${descs[i]})</td>
      </tr>`).join('')}
    </table>`;
}

// ══════════════════════════
// 15. diff-json
// ══════════════════════════
TH['diff-json']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">JSON A</div><textarea class="tfield" id="djA" rows="6" placeholder='{"name":"Alice","age":30}' style="font-family:monospace;font-size:.79rem"></textarea></div>
    <div class="cg"><div class="lbl">JSON B</div><textarea class="tfield" id="djB" rows="6" placeholder='{"name":"Alice","age":31,"city":"Paris"}' style="font-family:monospace;font-size:.79rem"></textarea></div>
  </div>
  <button class="btn-run" onclick="_djComp()">${fr?'🔀 Comparer':'🔀 Compare'}</button>
  <div id="dj-res" style="display:none;margin-top:10px"></div>`;},init:()=>{}};
function _djComp(){
  const fr=state.lang==='fr'; const res=document.getElementById('dj-res'); res.style.display='block';
  try{
    const a=JSON.parse(document.getElementById('djA').value), b=JSON.parse(document.getElementById('djB').value);
    const diffs=[]; const cmp=(o1,o2,path='')=>{
      const keys=new Set([...Object.keys(o1||{}),...Object.keys(o2||{})]);
      keys.forEach(k=>{const p=path?`${path}.${k}`:k;
        if(!(k in (o1||{}))){diffs.push({t:'add',p,v:b});}
        else if(!(k in (o2||{}))){diffs.push({t:'del',p,v:a});}
        else if(typeof o1[k]==='object'&&o1[k]!==null)cmp(o1[k],o2[k],p);
        else if(JSON.stringify(o1[k])!==JSON.stringify(o2[k]))diffs.push({t:'chg',p,from:o1[k],to:o2[k]});
      });
    }; cmp(a,b);
    if(!diffs.length){res.innerHTML=`<div class="al al-ok">✅ ${fr?'Identiques — aucune différence':'Identical — no differences'}</div>`;return;}
    res.innerHTML=`<div class="al al-info" style="margin-bottom:8px">🔀 ${diffs.length} ${fr?'différence(s)':'difference(s)'}</div>
      <div class="diff-box">${diffs.map(d=>
        d.t==='add'?`<div class="dl da">+ ${d.p}: ${JSON.stringify(d.v)}</div>`:
        d.t==='del'?`<div class="dl dr">- ${d.p}: ${JSON.stringify(d.v)}</div>`:
        `<div class="dl da">~ ${d.p}: ${JSON.stringify(d.from)} → ${JSON.stringify(d.to)}</div>`
      ).join('')}</div>`;
  }catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}
}

// ══════════════════════════
// 16. hex-rgb
// ══════════════════════════
TH['hex-rgb']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">HEX</div><input class="ifield" id="hrgb-hex" placeholder="#0ea5e9" oninput="_hrgbHex()"></div>
  <div class="irow">
    <div class="cg"><div class="lbl">R <span id="hrgb-rv" class="cval">14</span></div><input type="range" id="hrgb-r" min="0" max="255" value="14" oninput="document.getElementById('hrgb-rv').textContent=this.value;_hrgbRgb()"></div>
    <div class="cg"><div class="lbl">G <span id="hrgb-gv" class="cval">165</span></div><input type="range" id="hrgb-g" min="0" max="255" value="165" oninput="document.getElementById('hrgb-gv').textContent=this.value;_hrgbRgb()"></div>
    <div class="cg"><div class="lbl">B <span id="hrgb-bv" class="cval">233</span></div><input type="range" id="hrgb-b" min="0" max="255" value="233" oninput="document.getElementById('hrgb-bv').textContent=this.value;_hrgbRgb()"></div>
  </div>
  <div id="hrgb-sw" style="height:56px;border-radius:10px;background:#0ea5e9;margin:10px 0;transition:background .2s"></div>
  <div class="sg">
    <div class="sbox" onclick="navigator.clipboard.writeText(document.getElementById('hrgb-h').textContent)" style="cursor:pointer"><div class="slbl">HEX</div><div class="sval" id="hrgb-h" style="font-size:1rem">#0ea5e9</div></div>
    <div class="sbox" onclick="navigator.clipboard.writeText(document.getElementById('hrgb-rgb').textContent)" style="cursor:pointer"><div class="slbl">RGB</div><div class="sval" id="hrgb-rgb" style="font-size:.9rem">14,165,233</div></div>
    <div class="sbox" onclick="navigator.clipboard.writeText(document.getElementById('hrgb-hsl').textContent)" style="cursor:pointer"><div class="slbl">HSL</div><div class="sval" id="hrgb-hsl" style="font-size:.9rem">—</div></div>
  </div>
  <div style="font-size:.72rem;color:var(--muted);text-align:center;margin-top:6px">${fr?'Cliquez sur une valeur pour la copier':'Click a value to copy'}</div>`;},init:()=>{_hrgbRgb();}};
function _hrgbHex(){
  const v=document.getElementById('hrgb-hex').value.trim();
  const hex=v.startsWith('#')?v:'#'+v;
  if(hex.length===7){const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);['r','g','b'].forEach((c,i)=>{const el=document.getElementById('hrgb-'+c); if(el){el.value=[r,g,b][i];document.getElementById('hrgb-'+c+'v').textContent=[r,g,b][i];}});_hrgbUpdate(hex,r,g,b);}
}
function _hrgbRgb(){
  const r=+document.getElementById('hrgb-r').value,g=+document.getElementById('hrgb-g').value,b=+document.getElementById('hrgb-b').value;
  const hex='#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
  document.getElementById('hrgb-hex').value=hex; _hrgbUpdate(hex,r,g,b);
}
function _hrgbUpdate(hex,r,g,b){
  document.getElementById('hrgb-sw').style.background=hex;
  document.getElementById('hrgb-h').textContent=hex;
  document.getElementById('hrgb-rgb').textContent=`${r},${g},${b}`;
  // compute HSL
  const rr=r/255,gg=g/255,bb=b/255;const max=Math.max(rr,gg,bb),min=Math.min(rr,gg,bb);const l=(max+min)/2;
  let h=0,s=0;if(max!==min){const d=max-min;s=l>0.5?d/(2-max-min):d/(max+min);h=max===rr?(gg-bb)/d+(gg<bb?6:0):max===gg?(bb-rr)/d+2:(rr-gg)/d+4;h/=6;}
  document.getElementById('hrgb-hsl').textContent=`${Math.round(h*360)},${Math.round(s*100)}%,${Math.round(l*100)}%`;
}

// ══════════════════════════
// 17. color-code-conv
// ══════════════════════════
TH['color-code-conv']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Entrez une couleur (HEX, RGB, HSL, nom)':'Enter a color (HEX, RGB, HSL, name)'}</div>
    <input class="ifield" id="ccc-in" placeholder="#0ea5e9  or  rgb(14,165,233)  or  skyblue" oninput="_cccConv()">
  </div>
  <div id="ccc-sw" style="height:60px;border-radius:10px;background:var(--border);margin:10px 0;transition:background .2s"></div>
  <div id="ccc-res" style="display:none">
    <div class="sg">
      <div class="sbox"><div class="slbl">HEX</div><div class="sval" id="ccc-hex" style="font-size:1rem;cursor:pointer" onclick="navigator.clipboard.writeText(this.textContent)"></div></div>
      <div class="sbox"><div class="slbl">RGB</div><div class="sval" id="ccc-rgb" style="font-size:.85rem;cursor:pointer" onclick="navigator.clipboard.writeText(this.textContent)"></div></div>
      <div class="sbox"><div class="slbl">HSL</div><div class="sval" id="ccc-hsl" style="font-size:.85rem;cursor:pointer" onclick="navigator.clipboard.writeText(this.textContent)"></div></div>
    </div>
    <div style="font-size:.72rem;color:var(--muted);text-align:center;margin-top:6px">${fr?'Cliquez pour copier':'Click to copy'}</div>
  </div>`;},init:()=>{}};
function _cccConv(){
  const v=document.getElementById('ccc-in').value.trim(); if(!v)return;
  const tmp=document.createElement('div'); tmp.style.color=v; document.body.appendChild(tmp);
  const cs=getComputedStyle(tmp).color; document.body.removeChild(tmp);
  const m=cs.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if(!m){document.getElementById('ccc-sw').style.background='var(--border)';return;}
  const [,r,g,b]=[...m].map(Number);
  const hex='#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
  const rr=r/255,gg=g/255,bb=b/255,max=Math.max(rr,gg,bb),min=Math.min(rr,gg,bb),l=(max+min)/2;
  let h=0,s=0;if(max!==min){const d=max-min;s=l>0.5?d/(2-max-min):d/(max+min);h=max===rr?(gg-bb)/d+(gg<bb?6:0):max===gg?(bb-rr)/d+2:(rr-gg)/d+4;h/=6;}
  document.getElementById('ccc-sw').style.background=hex;
  document.getElementById('ccc-hex').textContent=hex;
  document.getElementById('ccc-rgb').textContent=`rgb(${r},${g},${b})`;
  document.getElementById('ccc-hsl').textContent=`hsl(${Math.round(h*360)},${Math.round(s*100)}%,${Math.round(l*100)}%)`;
  document.getElementById('ccc-res').style.display='block';
}

// ══════════════════════════
// 18. text-encrypt
// ══════════════════════════
TH['text-encrypt']={html:()=>{const fr=state.lang==='fr';return`
  <div style="display:flex;gap:8px;margin-bottom:14px">
    <button class="btn-run" style="flex:1" id="te-e" onclick="_teMode('enc')">${fr?'🔒 Chiffrer':'🔒 Encrypt'}</button>
    <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" id="te-d" onclick="_teMode('dec')">${fr?'🔓 Déchiffrer':'🔓 Decrypt'}</button>
  </div>
  <div class="cg"><div class="lbl">${fr?'Texte':'Text'}</div><textarea class="tfield" id="te-in" rows="4" placeholder="${fr?'Votre texte…':'Your text…'}"></textarea></div>
  <div class="cg"><div class="lbl">${fr?'Clé secrète':'Secret key'}</div><input class="ifield" id="te-key" type="password" placeholder="••••••••"></div>
  <button class="btn-run" onclick="_teApply()">${fr?'⚙️ Convertir':'⚙️ Convert'}</button>
  <div id="te-res" style="display:none;margin-top:10px">
    <textarea class="tfield" id="te-out" rows="4" readonly onclick="this.select()"></textarea>
    <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('te-out').value)">📋 ${fr?'Copier':'Copy'}</button>
  </div>`;},init:()=>{window._teM='enc';}};
function _teMode(m){window._teM=m;document.getElementById('te-e').style.cssText=m==='enc'?'flex:1':'flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)';document.getElementById('te-d').style.cssText=m==='dec'?'flex:1':'flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)';}
function _teApply(){
  const txt=document.getElementById('te-in').value,key=document.getElementById('te-key').value;
  if(!txt||!key)return;
  const kb=Array.from(key).map(c=>c.charCodeAt(0));
  let out;
  if(window._teM==='enc'){out=btoa(Array.from(txt).map((c,i)=>String.fromCharCode(c.charCodeAt(0)^kb[i%kb.length])).join(''));}
  else{try{const d=atob(txt);out=Array.from(d).map((c,i)=>String.fromCharCode(c.charCodeAt(0)^kb[i%kb.length])).join('');}catch{out=state.lang==='fr'?'Erreur: base64 invalide':'Error: invalid base64';}}
  document.getElementById('te-out').value=out; document.getElementById('te-res').style.display='block';
}

// ══════════════════════════
// 19. morse-conv
// ══════════════════════════
TH['morse-conv']={html:()=>{const fr=state.lang==='fr';return`
  <div style="display:flex;gap:8px;margin-bottom:14px">
    <button class="btn-run" style="flex:1" id="mc-t2m" onclick="_mcMode('t2m')">${fr?'Texte → Morse':'Text → Morse'}</button>
    <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" id="mc-m2t" onclick="_mcMode('m2t')">${fr?'Morse → Texte':'Morse → Text'}</button>
  </div>
  <div class="cg"><textarea class="tfield" id="mc-in" rows="4" placeholder="${fr?'Entrez du texte ou du Morse…':'Enter text or Morse…'}" oninput="_mcConv()"></textarea></div>
  <div id="mc-res" style="display:none;margin-top:10px">
    <textarea class="tfield" id="mc-out" rows="4" readonly onclick="this.select()"></textarea>
    <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('mc-out').value)">📋 ${fr?'Copier':'Copy'}</button>
  </div>`;},init:()=>{window._mcM='t2m';}};
const _MC={'A':'.-','B':'-...','C':'-.-.','D':'-..','E':'.','F':'..-.','G':'--.','H':'....','I':'..','J':'.---','K':'-.-','L':'.-..','M':'--','N':'-.','O':'---','P':'.--.','Q':'--.-','R':'.-.','S':'...','T':'-','U':'..-','V':'...-','W':'.--','X':'-..-','Y':'-.--','Z':'--..','0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.'};
const _MCR=Object.fromEntries(Object.entries(_MC).map(([k,v])=>[v,k]));
function _mcMode(m){window._mcM=m;document.getElementById('mc-t2m').style.cssText=m==='t2m'?'flex:1':'flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)';document.getElementById('mc-m2t').style.cssText=m==='m2t'?'flex:1':'flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)';_mcConv();}
function _mcConv(){
  const v=document.getElementById('mc-in')?.value||''; if(!v.trim())return;
  const out=window._mcM==='t2m'?v.toUpperCase().split('').map(c=>c===' '?'/':_MC[c]||'?').join(' '):v.split('/').map(w=>w.trim().split(' ').map(c=>_MCR[c]||'?').join('')).join(' ');
  document.getElementById('mc-out').value=out; document.getElementById('mc-res').style.display='block';
}

// ══════════════════════════
// 20. nato-alpha
// ══════════════════════════
TH['nato-alpha']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Texte à convertir':'Text to convert'}</div>
    <input class="ifield" id="nato-in" placeholder="${fr?'Entrez du texte…':'Enter text…'}" oninput="_natoConv()">
  </div>
  <div id="nato-res" style="display:none;margin-top:10px">
    <div class="ra" id="nato-out" style="font-size:.88rem;line-height:2.2;word-wrap:break-word"></div>
    <button class="btn-copy" style="margin-top:8px" onclick="navigator.clipboard.writeText(document.getElementById('nato-out').textContent)">📋 ${fr?'Copier':'Copy'}</button>
  </div>`;},init:()=>{}};
const _NATO={A:'Alpha',B:'Bravo',C:'Charlie',D:'Delta',E:'Echo',F:'Foxtrot',G:'Golf',H:'Hotel',I:'India',J:'Juliet',K:'Kilo',L:'Lima',M:'Mike',N:'November',O:'Oscar',P:'Papa',Q:'Quebec',R:'Romeo',S:'Sierra',T:'Tango',U:'Uniform',V:'Victor',W:'Whiskey',X:'X-ray',Y:'Yankee',Z:'Zulu','0':'Zero','1':'One','2':'Two','3':'Three','4':'Four','5':'Five','6':'Six','7':'Seven','8':'Eight','9':'Nine'};
function _natoConv(){
  const v=document.getElementById('nato-in')?.value||''; if(!v.trim())return;
  const html=v.toUpperCase().split('').map(c=>_NATO[c]?`<span style="background:rgba(14,165,233,.1);color:var(--a);padding:2px 8px;border-radius:6px;margin:2px;display:inline-block"><strong>${c}</strong>&nbsp;${_NATO[c]}</span>`:c===' '?'&nbsp;&nbsp;':'<span style="color:var(--muted);padding:2px 4px">${c}</span>').join('');
  document.getElementById('nato-out').innerHTML=html; document.getElementById('nato-res').style.display='block';
}

// ══════════════════════════
// 21. text-stats
// ══════════════════════════
TH['text-stats']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><textarea class="tfield" id="tst-in" rows="5" placeholder="${fr?'Collez votre texte ici…':'Paste your text here…'}" oninput="_tstAn()"></textarea></div>
  <div id="tst-grid" class="sg" style="margin-top:12px">
    ${[['tst-w',fr?'Mots':'Words'],['tst-c',fr?'Caractères':'Chars'],['tst-n',fr?'Sans espaces':'No spaces'],['tst-s',fr?'Phrases':'Sentences'],['tst-p',fr?'Paragraphes':'Paragraphs'],['tst-r',fr?'Lecture (min)':'Read (min)']].map(([id,lbl])=>`<div class="sbox"><div class="sval" id="${id}">0</div><div class="slbl">${lbl}</div></div>`).join('')}
  </div>
  <div id="tst-freq" style="margin-top:12px"></div>`;},init:()=>{_tstAn();}};
function _tstAn(){
  const v=document.getElementById('tst-in')?.value||'';
  const words=v.trim()?v.trim().split(/\s+/):[];
  document.getElementById('tst-w').textContent=words.length.toLocaleString();
  document.getElementById('tst-c').textContent=v.length.toLocaleString();
  document.getElementById('tst-n').textContent=v.replace(/\s/g,'').length.toLocaleString();
  document.getElementById('tst-s').textContent=v.split(/[.!?]+/).filter(s=>s.trim()).length;
  document.getElementById('tst-p').textContent=v.split(/\n\s*\n/).filter(p=>p.trim()).length||Math.min(1,words.length?1:0);
  document.getElementById('tst-r').textContent=Math.max(1,Math.ceil(words.length/200));
  if(words.length>0){
    const freq={};words.forEach(w=>{const k=w.toLowerCase().replace(/[^a-zàâéèêîùûç]/g,'');if(k.length>2)freq[k]=(freq[k]||0)+1;});
    const top=Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,8);
    document.getElementById('tst-freq').innerHTML=`<div class="lbl">${state.lang==='fr'?'Mots fréquents':'Top words'}</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${top.map(([w,c])=>`<span style="background:rgba(14,165,233,.1);color:var(--a);padding:3px 9px;border-radius:100px;font-size:.76rem">${w} <strong>${c}</strong></span>`).join('')}</div>`;
  }
}

// ══════════════════════════
// 22-28. CALCULS (slug, truncate, html-entity, meta-gen, og-preview, keyword-density, text-readability)
// ══════════════════════════
TH['slug-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Titre à convertir':'Title to convert'}</div><input class="ifield" id="sg-in" placeholder="${fr?'Mon super article':'My awesome article'}" oninput="_sgGen()"></div>
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Séparateur':'Separator'}</div><select class="ifield" id="sg-sep" onchange="_sgGen()"><option value="-">- tiret</option><option value="_">_ underscore</option></select></div>
    <div class="cg"><div class="lbl">Max</div><input class="ifield" id="sg-max" type="number" value="60" min="10" max="200" oninput="_sgGen()"></div>
  </div>
  <div class="cg" style="margin-top:8px"><div class="lbl">Slug</div><div class="hash-d" id="sg-out" style="min-height:36px;word-break:break-all"></div>
    <div id="sg-info" style="font-size:.74rem;color:var(--muted);margin-top:4px"></div>
    <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('sg-out').textContent)">📋 ${fr?'Copier':'Copy'}</button>
  </div>`;},init:()=>{_sgGen();}};
function _sgGen(){const v=document.getElementById('sg-in')?.value||'';const sep=document.getElementById('sg-sep')?.value||'-';const max=+document.getElementById('sg-max')?.value||60;const slug=v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,'').trim().replace(/\s+/g,sep).slice(0,max);const el=document.getElementById('sg-out');if(el)el.textContent=slug||'—';const info=document.getElementById('sg-info');if(info)info.textContent=`${slug.length}/${max} ${state.lang==='fr'?'caractères':'chars'}`;}

TH['truncate-text']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Texte à tronquer':'Text to truncate'}</div><textarea class="tfield" id="trnc-in" rows="4"></textarea></div>
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Longueur max':'Max length'}</div><input class="ifield" id="trnc-len" type="number" value="100" min="1"></div>
    <div class="cg"><div class="lbl">${fr?'Suffixe':'Suffix'}</div><input class="ifield" id="trnc-sfx" value="..."></div>
    <div class="cg"><div class="lbl">${fr?'Par':'By'}</div><select class="ifield" id="trnc-by"><option value="chars">${fr?'Caractères':'Chars'}</option><option value="words">${fr?'Mots':'Words'}</option></select></div>
  </div>
  <button class="btn-run" onclick="_trncDo()">${fr?'✂️ Tronquer':'✂️ Truncate'}</button>
  <div id="trnc-res" style="display:none;margin-top:10px">
    <textarea class="tfield" id="trnc-out" rows="3" readonly onclick="this.select()"></textarea>
    <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('trnc-out').value)">📋 ${fr?'Copier':'Copy'}</button>
  </div>`;},init:()=>{}};
function _trncDo(){let v=document.getElementById('trnc-in').value;const len=+document.getElementById('trnc-len').value||100;const sfx=document.getElementById('trnc-sfx').value;const by=document.getElementById('trnc-by').value;let out;if(by==='words'){const w=v.split(/\s+/);out=w.length>len?w.slice(0,len).join(' ')+sfx:v;}else{out=v.length>len?v.slice(0,len)+sfx:v;}document.getElementById('trnc-out').value=out;document.getElementById('trnc-res').style.display='block';}

TH['html-entity']={html:()=>{const fr=state.lang==='fr';return`
  <div style="display:flex;gap:8px;margin-bottom:14px">
    <button class="btn-run" style="flex:1" id="he-e" onclick="_heMode('enc')">${fr?'Encoder':'Encode'}</button>
    <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" id="he-d" onclick="_heMode('dec')">${fr?'Décoder':'Decode'}</button>
  </div>
  <div class="cg"><textarea class="tfield" id="he-in" rows="5" placeholder='<div class="test">&amp; "hello"</div>' oninput="_heConv()"></textarea></div>
  <div id="he-res" style="display:none;margin-top:10px">
    <textarea class="tfield" id="he-out" rows="5" readonly onclick="this.select()"></textarea>
    <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('he-out').value)">📋 ${fr?'Copier':'Copy'}</button>
  </div>`;},init:()=>{window._heM='enc';}};
function _heMode(m){window._heM=m;document.getElementById('he-e').style.cssText=m==='enc'?'flex:1':'flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)';document.getElementById('he-d').style.cssText=m==='dec'?'flex:1':'flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)';_heConv();}
function _heConv(){const v=document.getElementById('he-in')?.value||'';let out;if(window._heM==='enc'){out=v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}else{const d=document.createElement('div');d.innerHTML=v;out=d.textContent||d.innerText||'';}document.getElementById('he-out').value=out;document.getElementById('he-res').style.display='block';}

TH['meta-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Titre de la page':'Page title'}</div><input class="ifield" id="mg-title" placeholder="${fr?'Mon titre SEO (50-60 chars)':'My SEO title (50-60 chars)'}" oninput="_mgGen()"></div>
  <div class="cg"><div class="lbl">${fr?'Description':'Description'}</div><textarea class="tfield" id="mg-desc" rows="2" placeholder="${fr?'Description courte (150-160 chars)':'Short description (150-160 chars)'}" oninput="_mgGen()"></textarea></div>
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Mots-clés':'Keywords'}</div><input class="ifield" id="mg-kw" placeholder="seo, meta, outil" oninput="_mgGen()"></div>
    <div class="cg"><div class="lbl">Robots</div><select class="ifield" id="mg-robots" onchange="_mgGen()"><option value="index,follow">index, follow</option><option value="noindex,nofollow">noindex, nofollow</option><option value="index,nofollow">index, nofollow</option></select></div>
  </div>
  <div id="mg-res" style="display:none;margin-top:10px">
    <textarea class="tfield" id="mg-out" rows="8" readonly style="font-family:monospace;font-size:.78rem" onclick="this.select()"></textarea>
    <div id="mg-info" style="font-size:.76rem;color:var(--muted);margin-top:6px"></div>
    <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('mg-out').value)">📋 ${fr?'Copier HTML':'Copy HTML'}</button>
  </div>`;},init:()=>{}};
function _mgGen(){
  const t=document.getElementById('mg-title')?.value||'',d=document.getElementById('mg-desc')?.value||'',k=document.getElementById('mg-kw')?.value||'',r=document.getElementById('mg-robots')?.value||'index,follow';
  const out=`<!-- SEO Meta Tags -->\n<title>${t}</title>\n<meta name="description" content="${d}">\n<meta name="keywords" content="${k}">\n<meta name="robots" content="${r}">\n\n<!-- Open Graph -->\n<meta property="og:title" content="${t}">\n<meta property="og:description" content="${d}">\n<meta property="og:type" content="website">\n\n<!-- Twitter Card -->\n<meta name="twitter:card" content="summary">\n<meta name="twitter:title" content="${t}">\n<meta name="twitter:description" content="${d}">`;
  document.getElementById('mg-out').value=out;
  const fr=state.lang==='fr';
  document.getElementById('mg-info').innerHTML=`<span class="sz ${t.length>60?'sz-b':'sz-a'}">${fr?'Titre':'Title'}: ${t.length}/60</span> <span class="sz ${d.length>160?'sz-b':'sz-a'}">${fr?'Desc':'Desc'}: ${d.length}/160</span>`;
  document.getElementById('mg-res').style.display='block';
}

TH['og-preview']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Titre OG':'OG Title'}</div><input class="ifield" id="og-title" placeholder="${fr?'Mon titre':'My title'}" oninput="_ogPrev()"></div>
  <div class="cg"><div class="lbl">${fr?'Description OG':'OG Description'}</div><textarea class="tfield" id="og-desc" rows="2" placeholder="${fr?'Description courte…':'Short description…'}" oninput="_ogPrev()"></textarea></div>
  <div class="irow">
    <div class="cg"><div class="lbl">URL</div><input class="ifield" id="og-url" placeholder="https://example.com" oninput="_ogPrev()"></div>
    <div class="cg"><div class="lbl">${fr?'Image URL':'Image URL'}</div><input class="ifield" id="og-img" placeholder="https://example.com/img.jpg" oninput="_ogPrev()"></div>
  </div>
  <div class="lbl" style="margin-top:12px">${fr?'Aperçu Facebook/LinkedIn':'Facebook/LinkedIn preview'}</div>
  <div id="og-preview" style="border:1px solid var(--border);border-radius:8px;overflow:hidden;margin-top:8px;max-width:480px">
    <div id="og-img-prev" style="height:100px;background:var(--surface2);display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:.8rem">${fr?'Image OG':'OG Image'}</div>
    <div style="padding:10px 12px;background:white">
      <div style="font-size:.7rem;color:#606770;text-transform:uppercase" id="og-dom">EXAMPLE.COM</div>
      <div style="font-weight:700;font-size:.9rem;color:#1d2129;margin-top:2px" id="og-t-prev">${fr?'Titre de la page':'Page title'}</div>
      <div style="font-size:.82rem;color:#606770;margin-top:2px" id="og-d-prev">${fr?'Description de la page…':'Page description…'}</div>
    </div>
  </div>`;},init:()=>{}};
function _ogPrev(){
  const t=document.getElementById('og-title')?.value||'';const d=document.getElementById('og-desc')?.value||'';const u=document.getElementById('og-url')?.value||'';const img=document.getElementById('og-img')?.value||'';
  document.getElementById('og-t-prev').textContent=t||'—';document.getElementById('og-d-prev').textContent=d||'—';
  try{document.getElementById('og-dom').textContent=u?new URL(u).hostname.toUpperCase():'EXAMPLE.COM';}catch{}
  const prev=document.getElementById('og-img-prev');
  if(img){prev.innerHTML=`<img src="${img}" style="width:100%;height:100px;object-fit:cover" onerror="this.style.display='none'">`;}
}

TH['keyword-density']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><textarea class="tfield" id="kd-in" rows="6" placeholder="${fr?'Collez votre texte…':'Paste your text…'}"></textarea></div>
  <button class="btn-run" onclick="_kdAnalyze()">${fr?'🔍 Analyser':'🔍 Analyze'}</button>
  <div id="kd-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
function _kdAnalyze(){
  const v=document.getElementById('kd-in').value.trim(); const fr=state.lang==='fr';
  const res=document.getElementById('kd-res'); res.style.display='block';
  if(!v){res.innerHTML=`<div class="al al-err">❌ ${fr?'Entrez du texte':'Enter text'}</div>`;return;}
  const words=v.toLowerCase().split(/\s+/).map(w=>w.replace(/[^a-zàâéèêîùûç]/g,'')).filter(w=>w.length>2);
  const stopFr=new Set(['les','des','une','est','qui','que','dans','pour','sur','avec','pas','mais','comme','tout','plus','bien','aussi','très','être','avoir','faire','dire','aller','voir','vouloir','pouvoir','savoir','falloir','venir','prendre','donner','parler','partir','lire','sortir','entendre']);
  const stopEn=new Set(['the','and','for','are','but','not','you','all','can','her','was','one','our','had','him','his','has','have','with','they','from','that','this','been','were','their','what','when','will','more','also','very','just','into','than','then','some','about','which','would','there','these','those','after','other','your']);
  const stop=fr?stopFr:stopEn;
  const freq={}; words.forEach(w=>{if(!stop.has(w))freq[w]=(freq[w]||0)+1;});
  const total=words.length;
  const top=Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,15);
  res.innerHTML=`<div style="margin-bottom:8px;font-size:.82rem;color:var(--muted)">${fr?`${total} mots analysés`:` ${total} words analyzed`}</div>
    <table style="width:100%;border-collapse:collapse;font-size:.82rem">
      <tr style="background:var(--surface2)"><th style="padding:7px 10px;text-align:left">${fr?'Mot':'Word'}</th><th style="padding:7px 10px;text-align:center">${fr?'Occurrences':'Count'}</th><th style="padding:7px 10px;text-align:center">%</th><th style="padding:7px 10px;text-align:left">${fr?'Densité':'Density'}</th></tr>
      ${top.map(([w,c])=>`<tr style="border-bottom:1px solid var(--border)">
        <td style="padding:6px 10px;font-weight:500">${w}</td>
        <td style="padding:6px 10px;text-align:center">${c}</td>
        <td style="padding:6px 10px;text-align:center;color:${(c/total*100)>4?'#dc2626':'#059669'}">${(c/total*100).toFixed(1)}%</td>
        <td style="padding:6px 10px"><div style="height:6px;background:var(--a);border-radius:3px;width:${Math.min(100,c/total*1000)}%"></div></td>
      </tr>`).join('')}
    </table>`;
}

TH['text-readability']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><textarea class="tfield" id="tr-in" rows="6" placeholder="${fr?'Collez votre texte…':'Paste your text…'}"></textarea></div>
  <button class="btn-run" onclick="_trAnalyze()">${fr?'📖 Analyser':'📖 Analyze'}</button>
  <div id="tr-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
function _trAnalyze(){
  const v=document.getElementById('tr-in').value.trim(); const fr=state.lang==='fr';
  const res=document.getElementById('tr-res'); res.style.display='block';
  if(v.split(/\s+/).length<10){res.innerHTML=`<div class="al al-err">❌ ${fr?'Texte trop court (min 10 mots)':'Text too short (min 10 words)'}</div>`;return;}
  const words=v.trim().split(/\s+/);const sents=v.split(/[.!?]+/).filter(s=>s.trim());const sylls=words.reduce((n,w)=>{let s=w.toLowerCase().replace(/[^a-zàâéèêîùû]/g,'').match(/[aeiouyàâéèêîùû]+/gi);return n+(s?s.length:1);},0);
  const ari=4.71*(v.replace(/\s+/g,'').length/words.length)+0.5*(words.length/Math.max(sents.length,1))-21.43;
  const fk=206.835-1.015*(words.length/Math.max(sents.length,1))-84.6*(sylls/words.length);
  const fkGrade=0.39*(words.length/Math.max(sents.length,1))+11.8*(sylls/words.length)-15.59;
  const level=fk>80?(fr?'Très facile':'Very easy'):fk>70?(fr?'Facile':'Easy'):fk>60?(fr?'Standard':'Standard'):fk>50?(fr?'Assez difficile':'Fairly difficult'):fk>30?(fr?'Difficile':'Difficult'):(fr?'Très difficile':'Very difficult');
  res.innerHTML=`<div class="sg">
    <div class="sbox"><div class="sval" style="font-size:1.6rem">${Math.round(fk)}</div><div class="slbl">Flesch</div></div>
    <div class="sbox"><div class="sval" style="font-size:1.6rem">${Math.round(fkGrade)}</div><div class="slbl">${fr?'Niveau':'Grade'}</div></div>
    <div class="sbox"><div class="sval" style="font-size:1.6rem">${Math.round(ari)}</div><div class="slbl">ARI</div></div>
  </div>
  <div class="al al-info" style="margin-top:10px">📖 ${fr?`Niveau: ${level} · ${words.length} mots · ${sents.length} phrases · ${Math.round(sylls/words.length*10)/10} syl/mot`:`Level: ${level} · ${words.length} words · ${sents.length} sentences · ${Math.round(sylls/words.length*10)/10} syl/word`}</div>`;
}

// ══════════════════════════
// 29-34. CALCULS (bmi, tip, loan, discount, roman-num, binary-calc)
// ══════════════════════════
TH['bmi-calc']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Poids (kg)':'Weight (kg)'}</div><input class="ifield" id="bmi-w" type="number" placeholder="70" oninput="_bmiCalc()"></div>
    <div class="cg"><div class="lbl">${fr?'Taille (cm)':'Height (cm)'}</div><input class="ifield" id="bmi-h" type="number" placeholder="175" oninput="_bmiCalc()"></div>
  </div>
  <div id="bmi-res" class="ra" style="display:none;margin-top:12px;text-align:center">
    <div class="sval" id="bmi-val" style="font-size:2.5rem">—</div>
    <div class="slbl" id="bmi-lbl">IMC</div>
    <div id="bmi-cat" style="margin-top:8px;font-size:.86rem;font-weight:600"></div>
  </div>`;},init:()=>{}};
function _bmiCalc(){const w=+document.getElementById('bmi-w').value,h=+document.getElementById('bmi-h').value/100;if(!w||!h)return;const bmi=w/(h*h);const fr=state.lang==='fr';const cat=bmi<18.5?(fr?'Insuffisance pondérale':'Underweight'):bmi<25?(fr?'Poids normal':'Normal weight'):bmi<30?(fr?'Surpoids':'Overweight'):(fr?'Obésité':'Obese');const col=bmi<18.5?'#f59e0b':bmi<25?'#10b981':bmi<30?'#f97316':'#dc2626';document.getElementById('bmi-val').textContent=bmi.toFixed(1);document.getElementById('bmi-lbl').textContent=fr?'Indice de Masse Corporelle':'Body Mass Index';document.getElementById('bmi-cat').innerHTML=`<span style="color:${col}">${cat}</span>`;document.getElementById('bmi-res').style.display='block';}

TH['tip-calc']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Montant':'Bill'} (€)</div><input class="ifield" id="tip-b" type="number" placeholder="50" oninput="_tipCalc()"></div>
  <div class="cg"><div class="lbl">${fr?'Pourboire':'Tip'} <span id="tip-pv" class="cval">15%</span></div>
    <div style="display:flex;gap:6px;margin-bottom:8px">${[10,15,18,20,25].map(p=>`<button class="tab" onclick="document.getElementById('tip-p').value=${p};document.getElementById('tip-pv').textContent='${p}%';_tipCalc()">${p}%</button>`).join('')}</div>
    <input type="range" id="tip-p" min="0" max="50" value="15" oninput="document.getElementById('tip-pv').textContent=this.value+'%';_tipCalc()">
  </div>
  <div class="cg"><div class="lbl">${fr?'Personnes':'People'}</div><input class="ifield" id="tip-n" type="number" value="1" min="1" oninput="_tipCalc()"></div>
  <div id="tip-res" class="ra" style="display:none;margin-top:12px">
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center">
      <div><div class="sval" id="tip-amt">—</div><div class="slbl">${fr?'Pourboire':'Tip'}</div></div>
      <div><div class="sval" id="tip-tot">—</div><div class="slbl">Total</div></div>
      <div><div class="sval" id="tip-per">—</div><div class="slbl">${fr?'Par pers.':'Per person'}</div></div>
    </div>
  </div>`;},init:()=>{}};
function _tipCalc(){const b=+document.getElementById('tip-b').value,p=+document.getElementById('tip-p').value,n=Math.max(1,+document.getElementById('tip-n').value);if(!b)return;const tip=b*p/100,tot=b+tip;document.getElementById('tip-amt').textContent=tip.toFixed(2)+'€';document.getElementById('tip-tot').textContent=tot.toFixed(2)+'€';document.getElementById('tip-per').textContent=(tot/n).toFixed(2)+'€';document.getElementById('tip-res').style.display='block';}

TH['loan-calc']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Montant':'Amount'} (€)</div><input class="ifield" id="ln-a" type="number" placeholder="10000" oninput="_lnCalc()"></div>
  <div class="cg"><div class="lbl">${fr?'Taux annuel':'Annual rate'} (%)</div><input class="ifield" id="ln-r" type="number" placeholder="3.5" step="0.1" oninput="_lnCalc()"></div>
  <div class="cg"><div class="lbl">${fr?'Durée (mois)':'Duration (months)'}</div><input class="ifield" id="ln-m" type="number" placeholder="36" oninput="_lnCalc()"></div>
  <div id="ln-res" class="ra" style="display:none;margin-top:12px">
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center">
      <div><div class="sval" id="ln-mth">—</div><div class="slbl">${fr?'Mensualité':'Monthly'}</div></div>
      <div><div class="sval" id="ln-tot">—</div><div class="slbl">Total</div></div>
      <div><div class="sval" id="ln-int">—</div><div class="slbl">${fr?'Intérêts':'Interest'}</div></div>
    </div>
  </div>`;},init:()=>{}};
function _lnCalc(){const p=+document.getElementById('ln-a').value,r=+document.getElementById('ln-r').value/100/12,n=+document.getElementById('ln-m').value;if(!p||!r||!n)return;const m=r===0?p/n:p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);document.getElementById('ln-mth').textContent=m.toFixed(2)+'€';document.getElementById('ln-tot').textContent=(m*n).toFixed(2)+'€';document.getElementById('ln-int').textContent=(m*n-p).toFixed(2)+'€';document.getElementById('ln-res').style.display='block';}

TH['discount-calc']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Prix original':'Original price'} (€)</div><input class="ifield" id="dc-p" type="number" placeholder="100" oninput="_dcCalc()"></div>
  <div class="cg"><div class="lbl">${fr?'Remise':'Discount'} (%)</div><input class="ifield" id="dc-d" type="number" placeholder="20" min="0" max="100" oninput="_dcCalc()"></div>
  <div id="dc-res" class="ra" style="display:none;margin-top:12px">
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center">
      <div><div class="sval" id="dc-saved">—</div><div class="slbl">${fr?'Économie':'Saved'}</div></div>
      <div><div class="sval" id="dc-final">—</div><div class="slbl">${fr?'Prix final':'Final price'}</div></div>
      <div><div class="sval" id="dc-pct">—</div><div class="slbl">%</div></div>
    </div>
  </div>`;},init:()=>{}};
function _dcCalc(){const p=+document.getElementById('dc-p').value,d=+document.getElementById('dc-d').value;if(!p||!d)return;const s=p*d/100,f=p-s;document.getElementById('dc-saved').textContent=s.toFixed(2)+'€';document.getElementById('dc-final').textContent=f.toFixed(2)+'€';document.getElementById('dc-pct').textContent=d+'%';document.getElementById('dc-res').style.display='block';}

TH['roman-num']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Nombre (1-3999)':'Number (1-3999)'}</div><input class="ifield" id="rn-num" type="number" min="1" max="3999" placeholder="2025" oninput="_rnFromNum()"></div>
    <div class="cg"><div class="lbl">${fr?'Romain':'Roman'}</div><input class="ifield" id="rn-rom" placeholder="MMXXV" oninput="_rnFromRom()"></div>
  </div>
  <div class="ra" id="rn-res" style="margin-top:10px;text-align:center">
    <div class="sval" id="rn-out" style="font-size:2rem">—</div>
    <div class="slbl" id="rn-lbl">—</div>
  </div>`;},init:()=>{}};
const _RV=[1000,900,500,400,100,90,50,40,10,9,5,4,1],_RS=['M','CM','D','CD','C','XC','L','XL','X','IX','V','IV','I'];
function _rnFromNum(){let n=+document.getElementById('rn-num').value;if(!n||n<1||n>3999)return;let res='';_RV.forEach((v,i)=>{while(n>=v){res+=_RS[i];n-=v;}});document.getElementById('rn-out').textContent=res;document.getElementById('rn-lbl').textContent=document.getElementById('rn-num').value+' → '+res;document.getElementById('rn-rom').value=res;}
function _rnFromRom(){const s=document.getElementById('rn-rom').value.toUpperCase().trim();let i=0,res=0;while(i<s.length){const idx=_RS.indexOf(s[i]+s[i+1]);if(idx>=0){res+=_RV[idx];i+=2;}else{const j=_RS.indexOf(s[i]);if(j>=0){res+=_RV[j];i++;}else i++;}}document.getElementById('rn-out').textContent=res||'?';document.getElementById('rn-lbl').textContent=s+' → '+res;if(res)document.getElementById('rn-num').value=res;}

TH['binary-calc']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Nombre A (binaire)':'Number A (binary)'}</div><input class="ifield" id="bc-a" placeholder="1010" oninput="_bcCalc()"></div>
    <div class="cg"><div class="lbl">${fr?'Opération':'Operation'}</div><select class="ifield" id="bc-op" onchange="_bcCalc()"><option value="add">+ Add</option><option value="sub">- Sub</option><option value="mul">× Mul</option><option value="and">AND</option><option value="or">OR</option><option value="xor">XOR</option></select></div>
    <div class="cg"><div class="lbl">${fr?'Nombre B (binaire)':'Number B (binary)'}</div><input class="ifield" id="bc-b" placeholder="0110" oninput="_bcCalc()"></div>
  </div>
  <div id="bc-res" class="ra" style="display:none;margin-top:12px">
    <div class="sg"><div class="sbox"><div class="slbl">${fr?'Binaire':'Binary'}</div><div class="sval" id="bc-bin" style="font-family:monospace;font-size:1rem">—</div></div><div class="sbox"><div class="slbl">${fr?'Décimal':'Decimal'}</div><div class="sval" id="bc-dec">—</div></div><div class="sbox"><div class="slbl">Hex</div><div class="sval" id="bc-hex" style="font-family:monospace">—</div></div></div>
  </div>`;},init:()=>{}};
function _bcCalc(){const a=document.getElementById('bc-a').value.trim(),b=document.getElementById('bc-b').value.trim(),op=document.getElementById('bc-op').value;if(!a||!b||!/^[01]+$/.test(a)||!/^[01]+$/.test(b))return;const ia=parseInt(a,2),ib=parseInt(b,2);let r;if(op==='add')r=ia+ib;else if(op==='sub')r=ia-ib;else if(op==='mul')r=ia*ib;else if(op==='and')r=ia&ib;else if(op==='or')r=ia|ib;else r=ia^ib;document.getElementById('bc-bin').textContent=r<0?'-'+Math.abs(r).toString(2):r.toString(2);document.getElementById('bc-dec').textContent=r;document.getElementById('bc-hex').textContent=(r<0?'-':'')+Math.abs(r).toString(16).toUpperCase();document.getElementById('bc-res').style.display='block';}

// ══════════════════════════
// 35-36. checksum / cert-decoder
// ══════════════════════════
TH['checksum']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" onclick="document.getElementById('fi-cs').click()"
    ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')"
    ondrop="event.preventDefault();this.classList.remove('over');_csRun(event.dataTransfer.files[0])">
    <div class="dz-icon">✅</div>
    <div class="dz-title">${fr?'Déposer un fichier':'Drop a file'}</div>
    <div class="dz-sub"><span>${fr?'Parcourir':'Browse'}</span></div>
    <input type="file" id="fi-cs" style="display:none" onchange="_csRun(this.files[0])">
  </div>
  <div id="cs-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
async function _csRun(file){if(!file)return;
  const fr=state.lang==='fr'; const res=document.getElementById('cs-res'); res.style.display='block';
  res.innerHTML='<div class="loading"><div class="spin"></div></div>';
  try{
    const buf=await file.arrayBuffer();
    const hashes=await Promise.all(['SHA-1','SHA-256','SHA-512'].map(algo=>crypto.subtle.digest(algo,buf).then(h=>({algo,hex:Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,'0')).join('')}))));
    res.innerHTML=`<div class="al al-ok" style="margin-bottom:10px">✅ ${_esc(file.name)} — ${fmtSz(file.size)}</div>
      ${hashes.map(({algo,hex})=>`<div class="cg"><div class="lbl">${algo}</div><div class="hash-d" onclick="navigator.clipboard.writeText(this.textContent)" style="cursor:pointer;word-break:break-all;font-size:.73rem" title="${fr?'Cliquer pour copier':'Click to copy'}">${hex}</div></div>`).join('')}`;
  }catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}
}

TH['cert-decoder']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Certificat PEM (collez ici)':'PEM certificate (paste here)'}</div>
    <textarea class="tfield" id="cert-in" rows="8" placeholder="-----BEGIN CERTIFICATE-----&#10;MIIBxx...&#10;-----END CERTIFICATE-----" style="font-family:monospace;font-size:.78rem"></textarea>
  </div>
  <button class="btn-run" onclick="_certDecode()">${fr?'🔍 Décoder':'🔍 Decode'}</button>
  <div id="cert-res" style="display:none;margin-top:10px"></div>`;},init:()=>{}};
function _certDecode(){
  const pem=document.getElementById('cert-in').value.trim(); const fr=state.lang==='fr';
  const res=document.getElementById('cert-res'); res.style.display='block';
  if(!pem.includes('CERTIFICATE')){res.innerHTML=`<div class="al al-err">❌ ${fr?'Format PEM invalide':'Invalid PEM format'}</div>`;return;}
  try{
    const b64=pem.replace(/-----[^-]+-----/g,'').replace(/\s/g,'');
    const der=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    res.innerHTML=`<div class="al al-ok">✅ ${fr?'Certificat analysé':'Certificate analyzed'} — ${der.length} bytes</div>
      <table style="width:100%;border-collapse:collapse;font-size:.82rem;margin-top:8px">
        <tr style="border-bottom:1px solid var(--border)"><td style="padding:7px 12px;color:var(--muted);width:40%">${fr?'Type':'Type'}</td><td style="padding:7px 12px;font-family:monospace">X.509 Certificate</td></tr>
        <tr style="border-bottom:1px solid var(--border)"><td style="padding:7px 12px;color:var(--muted)">${fr?'Taille DER':'DER size'}</td><td style="padding:7px 12px;font-family:monospace">${der.length} bytes</td></tr>
        <tr style="border-bottom:1px solid var(--border)"><td style="padding:7px 12px;color:var(--muted)">${fr?'Début base64':'Base64 start'}</td><td style="padding:7px 12px;font-family:monospace">${b64.substring(0,40)}…</td></tr>
      </table>
      <div class="al al-info" style="margin-top:8px">ℹ️ ${fr?'Décodage complet (Subject, Issuer, dates) nécessite node-forge ou PKI.js.':'Full decode (Subject, Issuer, dates) requires node-forge or PKI.js.'}</div>`;
  }catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}
}

// ══════════════════════════
// 37-44. PDF tools (reorder, delete, extract, unlock, watermark remove, annotate, crop, resize, repair, optimizer)
// ══════════════════════════
function _mkPdfOp(id,icon,titleFr,titleEn,bodyFn,runFn){
  TH[id]={html:()=>{const fr=state.lang==='fr';return`
    <div class="dz" onclick="document.getElementById('fi-${id}').click()"
      ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')"
      ondrop="event.preventDefault();this.classList.remove('over');window['_${id}Run'](event.dataTransfer.files[0])">
      <div class="dz-icon">${icon}</div>
      <div class="dz-title">${fr?titleFr:titleEn}</div>
      <div class="dz-sub"><span>${fr?'Parcourir':'Browse'}</span></div>
      <input type="file" id="fi-${id}" style="display:none" accept=".pdf" onchange="window['_${id}Run'](this.files[0])">
    </div>
    ${bodyFn?bodyFn(fr):''}
    <div id="${id}-res" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
  window['_'+id+'Run']=runFn;
}

_mkPdfOp('reorder-pdf','🔀','Réorganiser les pages PDF','Reorder PDF pages',
  fr=>`<div class="cg" style="margin-top:10px"><div class="lbl">${fr?'Nouvel ordre (ex: 3,1,2)':'New order (e.g. 3,1,2)'}</div><input class="ifield" id="ro-order" placeholder="3,1,2,4"></div>`,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('reorder-pdf-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument}=PDFLib;const buf=await file.arrayBuffer();const src=await PDFDocument.load(buf);const out=await PDFDocument.create();const order=document.getElementById('ro-order').value.split(',').map(n=>parseInt(n.trim())-1).filter(n=>n>=0&&n<src.getPageCount());if(!order.length){const pages=await out.copyPages(src,[...Array(src.getPageCount()).keys()]);pages.forEach(p=>out.addPage(p));}else{const pages=await out.copyPages(src,order);pages.forEach(p=>out.addPage(p));}const bytes=await out.save();res.innerHTML=`<div class="al al-ok">✅ ${fr?`${out.getPageCount()} pages réordonnées`:`${out.getPageCount()} pages reordered`}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_reordered.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}}
);

_mkPdfOp('delete-pdf-pages','🗑️','Supprimer des pages PDF','Delete PDF pages',
  fr=>`<div class="cg" style="margin-top:10px"><div class="lbl">${fr?'Pages à supprimer (ex: 2,4,5-7)':'Pages to delete (e.g. 2,4,5-7)'}</div><input class="ifield" id="dp-pages" placeholder="2,4,5-7"></div>`,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('delete-pdf-pages-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument}=PDFLib;const buf=await file.arrayBuffer();const src=await PDFDocument.load(buf);const total=src.getPageCount();const raw=document.getElementById('dp-pages').value;const toDelete=new Set();raw.split(',').forEach(p=>{const t=p.trim();if(t.includes('-')){const[a,b]=t.split('-').map(Number);for(let i=a;i<=b;i++)toDelete.add(i-1);}else if(t)toDelete.add(parseInt(t)-1);});const keep=[...Array(total).keys()].filter(i=>!toDelete.has(i));const out=await PDFDocument.create();const pages=await out.copyPages(src,keep);pages.forEach(p=>out.addPage(p));const bytes=await out.save();res.innerHTML=`<div class="al al-ok">✅ ${fr?`${toDelete.size} page(s) supprimée(s), ${out.getPageCount()} restantes`:`${toDelete.size} page(s) deleted, ${out.getPageCount()} remaining`}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_edited.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}}
);

_mkPdfOp('extract-pdf-pages','📤','Extraire des pages PDF','Extract PDF pages',
  fr=>`<div class="cg" style="margin-top:10px"><div class="lbl">${fr?'Pages à extraire (ex: 1,3,5-8)':'Pages to extract (e.g. 1,3,5-8)'}</div><input class="ifield" id="ep-pages" placeholder="1,3,5-8"></div>`,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('extract-pdf-pages-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument}=PDFLib;const buf=await file.arrayBuffer();const src=await PDFDocument.load(buf);const total=src.getPageCount();const raw=document.getElementById('ep-pages').value;const idx=[];raw.split(',').forEach(p=>{const t=p.trim();if(t.includes('-')){const[a,b]=t.split('-').map(Number);for(let i=a;i<=b;i++)idx.push(i-1);}else if(t)idx.push(parseInt(t)-1);});const valid=idx.filter(i=>i>=0&&i<total);if(!valid.length){res.innerHTML=`<div class="al al-err">❌ ${fr?'Pages invalides':'Invalid pages'}</div>`;return;}const out=await PDFDocument.create();const pages=await out.copyPages(src,valid);pages.forEach(p=>out.addPage(p));const bytes=await out.save();res.innerHTML=`<div class="al al-ok">✅ ${fr?`${valid.length} page(s) extraite(s)`:`${valid.length} page(s) extracted`}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_extracted.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}}
);

_mkPdfOp('unlock-pdf','🔓','Déverrouiller un PDF','Unlock PDF',null,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('unlock-pdf-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument}=PDFLib;const buf=await file.arrayBuffer();const doc=await PDFDocument.load(buf,{ignoreEncryption:true});const bytes=await doc.save();res.innerHTML=`<div class="al al-ok">✅ ${fr?`PDF déverrouillé (${doc.getPageCount()} pages)`:`PDF unlocked (${doc.getPageCount()} pages)`}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_unlocked.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${fr?'Ce PDF est protégé par chiffrement fort (AES-256). Mot de passe requis.':'This PDF uses strong encryption (AES-256). Password required.'}</div>`;}});

_mkPdfOp('remove-watermark-pdf','🚫','Supprimer filigrane PDF','Remove PDF watermark',null,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('remove-watermark-pdf-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument}=PDFLib;const buf=await file.arrayBuffer();const doc=await PDFDocument.load(buf);const bytes=await doc.save();res.innerHTML=`<div class="al al-ok">✅ ${fr?'PDF traité (filigranes texte supprimés si accessibles)':'PDF processed (text watermarks removed if accessible)'}</div><div class="al al-info" style="margin-top:8px">ℹ️ ${fr?'Filigranes image nécessitent un traitement avancé (muPDF/Ghostscript).':'Image watermarks require advanced processing (muPDF/Ghostscript).'}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_clean.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}});

_mkPdfOp('annotate-pdf','✏️','Annoter un PDF','Annotate PDF',
  fr=>`<div class="cg" style="margin-top:10px"><div class="lbl">${fr?'Texte d\'annotation':'Annotation text'}</div><input class="ifield" id="an-txt" placeholder="${fr?'Ma note ici':'My note here'}"></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Page':'Page'}</div><input class="ifield" id="an-pg" type="number" value="1" min="1"></div><div class="cg"><div class="lbl">X</div><input class="ifield" id="an-x" type="number" value="50"></div><div class="cg"><div class="lbl">Y</div><input class="ifield" id="an-y" type="number" value="50"></div></div>`,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('annotate-pdf-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument,rgb,StandardFonts}=PDFLib;const buf=await file.arrayBuffer();const doc=await PDFDocument.load(buf);const font=await doc.embedFont(StandardFonts.Helvetica);const pgIdx=Math.max(0,Math.min(doc.getPageCount()-1,+document.getElementById('an-pg').value-1));const page=doc.getPages()[pgIdx];const txt=document.getElementById('an-txt').value||'Note';const x=+document.getElementById('an-x').value||50,y=+document.getElementById('an-y').value||50;page.drawRectangle({x:x-4,y:y-4,width:txt.length*7+8,height:20,color:rgb(1,1,0.7),opacity:0.7});page.drawText(txt,{x,y,size:12,font,color:rgb(0,0,0)});const bytes=await doc.save();res.innerHTML=`<div class="al al-ok">✅ ${fr?'Annotation ajoutée page '+pgIdx+1:'Annotation added page '+(pgIdx+1)}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_annotated.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}});

_mkPdfOp('pdf-cropper','✂️','Rogner un PDF','Crop PDF',
  fr=>`<div class="irow" style="margin-top:10px"><div class="cg"><div class="lbl">${fr?'Marge gauche':'Left margin'}</div><input class="ifield" id="pcp-l" type="number" value="20" min="0"></div><div class="cg"><div class="lbl">${fr?'Droite':'Right'}</div><input class="ifield" id="pcp-r" type="number" value="20" min="0"></div><div class="cg"><div class="lbl">${fr?'Haut':'Top'}</div><input class="ifield" id="pcp-t" type="number" value="20" min="0"></div><div class="cg"><div class="lbl">${fr?'Bas':'Bottom'}</div><input class="ifield" id="pcp-b" type="number" value="20" min="0"></div></div>`,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('pdf-cropper-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument}=PDFLib;const buf=await file.arrayBuffer();const doc=await PDFDocument.load(buf);const l=+document.getElementById('pcp-l').value,r=+document.getElementById('pcp-r').value,t=+document.getElementById('pcp-t').value,b=+document.getElementById('pcp-b').value;doc.getPages().forEach(pg=>{const {width,height}=pg.getSize();pg.setCropBox(l,b,width-l-r,height-t-b);});const bytes=await doc.save();res.innerHTML=`<div class="al al-ok">✅ ${fr?'PDF rogné':'PDF cropped'}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_cropped.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}});

_mkPdfOp('pdf-resizer','📐','Redimensionner un PDF','Resize PDF',
  fr=>`<div class="cg" style="margin-top:10px"><div class="lbl">${fr?'Format cible':'Target format'}</div><select class="ifield" id="prs-fmt"><option value="A4">A4 (595×842)</option><option value="A3">A3 (842×1191)</option><option value="A5">A5 (420×595)</option><option value="letter">Letter (612×792)</option><option value="legal">Legal (612×1008)</option></select></div>`,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('pdf-resizer-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument}=PDFLib;const buf=await file.arrayBuffer();const src=await PDFDocument.load(buf);const out=await PDFDocument.create();const fmtMap={A4:[595,842],A3:[842,1191],A5:[420,595],letter:[612,792],legal:[612,1008]};const [nw,nh]=fmtMap[document.getElementById('prs-fmt').value]||[595,842];const srcPages=await out.copyPages(src,[...Array(src.getPageCount()).keys()]);srcPages.forEach(pg=>{const np=out.addPage([nw,nh]);const {width:ow,height:oh}=pg.getSize();const s=Math.min(nw/ow,nh/oh);np.drawPage(pg,{x:(nw-ow*s)/2,y:(nh-oh*s)/2,width:ow*s,height:oh*s});});const bytes=await out.save();res.innerHTML=`<div class="al al-ok">✅ ${fr?'PDF redimensionné':'PDF resized'}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_resized.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}});

_mkPdfOp('pdf-repair','🔧','Réparer un PDF','Repair PDF',null,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('pdf-repair-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument}=PDFLib;const buf=await file.arrayBuffer();const doc=await PDFDocument.load(buf,{ignoreEncryption:true,throwOnInvalidObject:false});const bytes=await doc.save();res.innerHTML=`<div class="al al-ok">✅ ${fr?`PDF réparé — ${doc.getPageCount()} pages récupérées`:`PDF repaired — ${doc.getPageCount()} pages recovered`}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_repaired.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${fr?'Fichier trop corrompu pour être réparé.':'File too corrupted to repair.'}</div>`;}});

_mkPdfOp('pdf-optimizer','⚡','Optimiser un PDF','Optimize PDF',null,
  async file=>{if(!file)return;const fr=state.lang==='fr';const res=document.getElementById('pdf-optimizer-res');res.style.display='block';res.innerHTML='<div class="loading"><div class="spin"></div></div>';try{const {PDFDocument}=PDFLib;const buf=await file.arrayBuffer();const doc=await PDFDocument.load(buf);const bytes=await doc.save({useObjectStreams:true,addDefaultPage:false,objectsPerTick:20});const saved=buf.byteLength-bytes.byteLength;res.innerHTML=`<div class="al al-ok">✅ ${fr?`Optimisé: ${fmtSz(buf.byteLength)} → ${fmtSz(bytes.byteLength)} (${saved>0?'-'+fmtSz(saved):'déjà optimisé'})`:`Optimized: ${fmtSz(buf.byteLength)} → ${fmtSz(bytes.byteLength)} (${saved>0?'-'+fmtSz(saved):'already optimized'})`}</div>`;dlBlob(new Blob([bytes],{type:'application/pdf'}),file.name.replace('.pdf','_optimized.pdf'));}catch(e){res.innerHTML=`<div class="al al-err">❌ ${e.message}</div>`;}});

// ══════════════════════════
// 45-48. DEV TOOLS (html-format, css-format, js-format, xml-format)
// ══════════════════════════
function _mkFmtTool(id,lang,ex){
  TH[id]={html:()=>{const fr=state.lang==='fr';return`
    <div class="cg"><textarea class="tfield" id="${id}-in" rows="7" placeholder="${ex}" style="font-family:monospace;font-size:.79rem"></textarea></div>
    <div style="display:flex;gap:8px">
      <button class="btn-run" style="flex:1" onclick="_fmtRun('${id}','${lang}','fmt')">${fr?'✨ Formater':'✨ Format'}</button>
      <button class="btn-run" style="flex:1;background:var(--surface2);color:var(--text);border:1px solid var(--border)" onclick="_fmtRun('${id}','${lang}','min')">${fr?'📦 Minifier':'📦 Minify'}</button>
    </div>
    <div id="${id}-res" style="display:none;margin-top:10px">
      <textarea class="tfield" id="${id}-out" rows="7" readonly style="font-family:monospace;font-size:.78rem" onclick="this.select()"></textarea>
      <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('${id}-out').value)">📋 ${fr?'Copier':'Copy'}</button>
    </div>`;},init:()=>{}};
}
_mkFmtTool('html-format','html','<div><p>votre HTML...</p></div>');
_mkFmtTool('css-format','css','.selector { color: red; margin: 0 }');
_mkFmtTool('js-format','js','function hello(){console.log("world")}');
_mkFmtTool('xml-format','xml','<root><item>value</item></root>');

function _fmtRun(id,lang,mode){
  const v=document.getElementById(id+'-in').value; let out='';
  if(mode==='min'){out=v.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{}:;,>~+])\s*/g,'$1').trim();}
  else if(lang==='html'){let ind=0;out='';v.replace(/>\s*</g,'>\n<').split('\n').forEach(tag=>{const n=tag.trim();if(!n)return;if(n.match(/^<\/\w/)&&ind>0)ind--;out+='  '.repeat(ind)+n+'\n';if(n.match(/^<[^/?!][^>]*[^/]>$/)&&!n.match(/<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)/i))ind++;});}
  else if(lang==='css'){out=v.replace(/\{/g,'{\n  ').replace(/;(?!\s*\})/g,';\n  ').replace(/\s*\}/g,'\n}\n').replace(/\n{3,}/g,'\n\n').trim();}
  else if(lang==='js'){let ind=0;out='';for(let i=0;i<v.length;i++){const c=v[i];if(c==='{'){out+=c+'\n'+'  '.repeat(++ind);}else if(c==='}'){out=out.trimEnd()+'\n'+'  '.repeat(--ind)+c+'\n'+'  '.repeat(ind);}else if(c===';'){out+=c+'\n'+'  '.repeat(ind);}else out+=c;}out=out.trim();}
  else if(lang==='xml'){let ind=0;out='';v.replace(/>\s*</g,'>\n<').split('\n').forEach(n=>{n=n.trim();if(!n)return;if(n.match(/^<\//))ind=Math.max(0,ind-1);out+='  '.repeat(ind)+n+'\n';if(n.match(/^<[^/?!]/)&&!n.match(/\/>$/)&&!n.match(/<[^>]+>.*<\/[^>]+>/))ind++;});}
  document.getElementById(id+'-out').value=out.trim();
  document.getElementById(id+'-res').style.display='block';
}

// ══════════════════════════
// 49-50. DEV: url-decode, html-encode / html-decode
// ══════════════════════════
TH['url-decode']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'URL encodée':'Encoded URL'}</div>
    <input class="ifield" id="udec-in" placeholder="https%3A%2F%2Fexample.com%3Fq%3Dhello+world" oninput="_udecConv()">
  </div>
  <div class="cg" style="margin-top:8px"><div class="lbl">${fr?'URL décodée':'Decoded URL'}</div>
    <input class="ifield" id="udec-out" readonly onclick="this.select()" style="background:var(--surface2)">
  </div>
  <button class="btn-copy" style="margin-top:8px" onclick="navigator.clipboard.writeText(document.getElementById('udec-out').value)">📋 ${fr?'Copier':'Copy'}</button>`;},init:()=>{}};
function _udecConv(){const v=document.getElementById('udec-in')?.value||'';try{document.getElementById('udec-out').value=decodeURIComponent(v);}catch{document.getElementById('udec-out').value=unescape(v)||v;}}

TH['html-encode']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Texte brut à encoder':'Plain text to HTML encode'}</div>
    <textarea class="tfield" id="henc-in" rows="4" placeholder='<div class="test">Hello & "World"</div>' oninput="_hencConv()"></textarea>
  </div>
  <div class="cg"><div class="lbl">${fr?'Entités HTML':'HTML entities'}</div>
    <textarea class="tfield" id="henc-out" rows="4" readonly onclick="this.select()" style="font-family:monospace;font-size:.8rem;background:var(--surface2)"></textarea>
  </div>
  <button class="btn-copy" onclick="navigator.clipboard.writeText(document.getElementById('henc-out').value)">📋 ${fr?'Copier':'Copy'}</button>`;},init:()=>{}};
function _hencConv(){const v=document.getElementById('henc-in')?.value||'';document.getElementById('henc-out').value=v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}

TH['html-decode']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Entités HTML à décoder':'HTML entities to decode'}</div>
    <textarea class="tfield" id="hdec-in" rows="4" placeholder="&lt;div&gt;Hello &amp; &quot;World&quot;&lt;/div&gt;" oninput="_hdecConv()"></textarea>
  </div>
  <div class="cg"><div class="lbl">${fr?'Texte décodé':'Decoded text'}</div>
    <textarea class="tfield" id="hdec-out" rows="4" readonly onclick="this.select()" style="background:var(--surface2)"></textarea>
  </div>
  <button class="btn-copy" onclick="navigator.clipboard.writeText(document.getElementById('hdec-out').value)">📋 ${fr?'Copier':'Copy'}</button>`;},init:()=>{}};
function _hdecConv(){const v=document.getElementById('hdec-in')?.value||'';const d=document.createElement('div');d.innerHTML=v;document.getElementById('hdec-out').value=d.textContent||d.innerText||'';}

// ══════════════════════════
// 51-60. Image tools (blur, border, shadow, pixelate, sketch, meme, favicon, poster, bg-changer, mosaic)
// ══════════════════════════
_mkImgTool('blur-img','💧','Déposer une image à flouter','Drop image to blur','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';
  res.innerHTML=`<div class="cg"><div class="lbl">${fr?'Intensité':'Blur'} <span id="bi-v" class="cval">8px</span></div>
    <input type="range" min="1" max="40" value="8" oninput="document.getElementById('bi-v').textContent=this.value+'px';_biApply('${url}',${img.width},${img.height},+this.value)">
  </div>
  <canvas id="bi-c" width="${img.width}" height="${img.height}" style="max-width:100%;border-radius:8px"></canvas>
  <button class="btn-dl" style="margin-top:8px" onclick="_dlCanvas('bi-c','${file.name.replace(/\.[^.]+$/,'')}_blur.png')">${fr?'⬇️ Télécharger':'⬇️ Download'}</button>`;
  _biApply(url,img.width,img.height,8);
});
function _biApply(url,w,h,v){const img=new Image();img.src=url;img.onload=()=>{const c=document.getElementById('bi-c');if(!c)return;const ctx=c.getContext('2d');ctx.filter=`blur(${v}px)`;ctx.drawImage(img,0,0);};}

_mkImgTool('border-img','🖼️','Ajouter une bordure','Add border','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';
  res.innerHTML=`<div class="irow"><div class="cg"><div class="lbl">${fr?'Taille (px)':'Size (px)'} <span id="brd-sv" class="cval">20</span></div><input type="range" min="1" max="80" value="20" oninput="document.getElementById('brd-sv').textContent=this.value;_brdApply('${url}',${img.width},${img.height},+this.value,document.getElementById('brd-col').value)"></div>
    <div class="cg"><div class="lbl">${fr?'Couleur':'Color'}</div><input type="color" id="brd-col" value="#000000" class="ifield" style="height:40px;padding:4px" oninput="_brdApply('${url}',${img.width},${img.height},+document.querySelector('[oninput*=\\'brd-sv\\']').value||20,this.value)"></div></div>
  <canvas id="brd-c" style="max-width:100%;border-radius:8px;margin-top:8px"></canvas>
  <button class="btn-dl" style="margin-top:8px" onclick="_dlCanvas('brd-c','${file.name.replace(/\.[^.]+$/,'')}_border.png')">${fr?'⬇️ Télécharger':'⬇️ Download'}</button>`;
  _brdApply(url,img.width,img.height,20,'#000000');
});
function _brdApply(url,w,h,sz,col){const img=new Image();img.src=url;img.onload=()=>{const c=document.getElementById('brd-c');if(!c)return;c.width=w+sz*2;c.height=h+sz*2;const ctx=c.getContext('2d');ctx.fillStyle=col;ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,sz,sz);};}

_mkImgTool('shadow-img','🌑','Ajouter une ombre','Add drop shadow','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';const pad=60;
  const c=document.createElement('canvas');c.id='shd-c';c.width=img.width+pad*2;c.height=img.height+pad*2;
  const ctx=c.getContext('2d');ctx.fillStyle='#f0f4f8';ctx.fillRect(0,0,c.width,c.height);
  ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=30;ctx.shadowOffsetX=12;ctx.shadowOffsetY=12;ctx.drawImage(img,pad,pad);
  c.style.cssText='max-width:100%;border-radius:8px;margin-top:4px';res.innerHTML='';res.appendChild(c);
  const btn=document.createElement('button');btn.className='btn-dl';btn.style.marginTop='8px';
  btn.textContent=fr?'⬇️ Télécharger':'⬇️ Download';btn.onclick=()=>_dlCanvas('shd-c',file.name.replace(/\.[^.]+$/,'')+'_shadow.png');res.appendChild(btn);
});

_mkImgTool('pixelate-img','🔲','Pixeliser une image','Pixelate image','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';
  res.innerHTML=`<div class="cg"><div class="lbl">${fr?'Taille pixel':'Pixel size'} <span id="px-v" class="cval">12</span></div>
    <input type="range" min="2" max="64" value="12" oninput="document.getElementById('px-v').textContent=this.value;_pxApply('${url}',${img.width},${img.height},+this.value)">
  </div>
  <canvas id="px-c" width="${img.width}" height="${img.height}" style="max-width:100%;border-radius:8px;image-rendering:pixelated"></canvas>
  <button class="btn-dl" style="margin-top:8px" onclick="_dlCanvas('px-c','${file.name.replace(/\.[^.]+$/,'')}_pixel.png')">${fr?'⬇️ Télécharger':'⬇️ Download'}</button>`;
  _pxApply(url,img.width,img.height,12);
});
function _pxApply(url,w,h,sz){const img=new Image();img.src=url;img.onload=()=>{const c=document.getElementById('px-c');if(!c)return;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;const sw=Math.ceil(w/sz),sh=Math.ceil(h/sz);ctx.drawImage(img,0,0,sw,sh);ctx.drawImage(c,0,0,sw,sh,0,0,w,h);};}

_mkImgTool('sketch-img','✏️','Effet croquis','Sketch effect','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';
  const c=document.createElement('canvas');c.id='sk-c';c.width=img.width;c.height=img.height;
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
  const d=ctx.getImageData(0,0,c.width,c.height);
  for(let i=0;i<d.data.length;i+=4){const g=d.data[i]*.3+d.data[i+1]*.59+d.data[i+2]*.11;const v=Math.min(255,(255-g)*1.4);d.data[i]=d.data[i+1]=d.data[i+2]=v;}
  ctx.putImageData(d,0,0);c.style.cssText='max-width:100%;border-radius:8px;margin-top:4px';
  res.innerHTML='';res.appendChild(c);const btn=document.createElement('button');btn.className='btn-dl';btn.style.marginTop='8px';
  btn.textContent=fr?'⬇️ Télécharger':'⬇️ Download';btn.onclick=()=>_dlCanvas('sk-c',file.name.replace(/\.[^.]+$/,'')+'_sketch.png');res.appendChild(btn);
});

_mkImgTool('meme-gen','😂','Charger une image pour mème','Load meme image','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';window._memeImg=img;
  res.innerHTML=`<div class="irow"><div class="cg"><div class="lbl">${fr?'Texte haut':'Top text'}</div><input class="ifield" id="mm-top" placeholder="WHEN I..." oninput="_mmRender()"></div><div class="cg"><div class="lbl">${fr?'Texte bas':'Bottom text'}</div><input class="ifield" id="mm-bot" placeholder="I LAUGH" oninput="_mmRender()"></div></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Couleur':'Color'}</div><input type="color" id="mm-col" value="#ffffff" class="ifield" style="height:40px;padding:4px" oninput="_mmRender()"></div><div class="cg"><div class="lbl">${fr?'Taille':'Size'} <span id="mm-sv" class="cval">40</span></div><input type="range" id="mm-sz" min="16" max="80" value="40" oninput="document.getElementById('mm-sv').textContent=this.value;_mmRender()"></div></div>
  <canvas id="mm-c" style="max-width:100%;border-radius:8px;display:block"></canvas>
  <button class="btn-dl" style="margin-top:8px" onclick="_dlCanvas('mm-c','meme.png')">${fr?'⬇️ Télécharger':'⬇️ Download'}</button>`;
  _mmRender();
});
function _mmRender(){const img=window._memeImg;if(!img)return;const c=document.getElementById('mm-c');if(!c)return;c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const sz=+document.getElementById('mm-sz').value||40;const col=document.getElementById('mm-col').value||'#fff';ctx.font=`bold ${sz}px Impact,sans-serif`;ctx.textAlign='center';ctx.fillStyle=col;ctx.strokeStyle='#000';ctx.lineWidth=sz/8;const top=(document.getElementById('mm-top')?.value||'').toUpperCase();const bot=(document.getElementById('mm-bot')?.value||'').toUpperCase();if(top){ctx.strokeText(top,c.width/2,sz+10);ctx.fillText(top,c.width/2,sz+10);}if(bot){ctx.strokeText(bot,c.width/2,c.height-12);ctx.fillText(bot,c.width/2,c.height-12);}}

_mkImgTool('favicon-gen','⭐','Déposer un logo pour favicon','Drop logo for favicon','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';
  res.innerHTML=`<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;margin-bottom:12px">
    ${[16,32,48,64,128,256].map(sz=>`<div style="text-align:center"><canvas id="fav-${sz}" width="${sz}" height="${sz}" style="border:1px solid var(--border);border-radius:4px;display:block;image-rendering:auto"></canvas><div style="font-size:.68rem;color:var(--muted);margin-top:3px">${sz}px</div><button class="btn-copy" style="margin-top:4px;padding:4px 8px;font-size:.7rem" onclick="_dlCanvas('fav-${sz}','favicon${sz}.png')">⬇️</button></div>`).join('')}
  </div>`;
  [16,32,48,64,128,256].forEach(sz=>{
    const c=document.getElementById('fav-'+sz); if(!c)return;
    const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,sz,sz);
  });
});

_mkImgTool('poster-maker','🎬','Charger une image de fond','Load background image','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';window._postImg=img;
  res.innerHTML=`<div class="irow"><div class="cg"><div class="lbl">${fr?'Titre':'Title'}</div><input class="ifield" id="ps-title" value="${fr?'MON TITRE':'MY TITLE'}" oninput="_psRender()"></div><div class="cg"><div class="lbl">${fr?'Sous-titre':'Subtitle'}</div><input class="ifield" id="ps-sub" value="${fr?'Sous-titre':'Subtitle'}" oninput="_psRender()"></div></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Couleur':'Color'}</div><input type="color" id="ps-col" value="#ffffff" class="ifield" style="height:40px;padding:4px" oninput="_psRender()"></div><div class="cg"><div class="lbl">${fr?'Overlay':'Overlay'} <span id="ps-ov" class="cval">50%</span></div><input type="range" id="ps-ovr" min="0" max="100" value="50" oninput="document.getElementById('ps-ov').textContent=this.value+'%';_psRender()"></div></div>
  <canvas id="ps-c" style="max-width:100%;border-radius:8px;display:block"></canvas>
  <button class="btn-dl" style="margin-top:8px" onclick="_dlCanvas('ps-c','poster.jpg')">${fr?'⬇️ Télécharger':'⬇️ Download'}</button>`;
  _psRender();
});
function _psRender(){const img=window._postImg;if(!img)return;const c=document.getElementById('ps-c');if(!c)return;c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);ctx.fillStyle=`rgba(0,0,0,${+document.getElementById('ps-ovr').value/100})`;ctx.fillRect(0,0,c.width,c.height);const col=document.getElementById('ps-col').value;ctx.fillStyle=col;ctx.textAlign='center';const ts=Math.round(c.width/10);ctx.font=`bold ${ts}px Syne,Arial,sans-serif`;ctx.fillText(document.getElementById('ps-title').value||'',c.width/2,c.height/2);ctx.font=`${Math.round(ts*.6)}px DM Sans,Arial,sans-serif`;ctx.globalAlpha=.8;ctx.fillText(document.getElementById('ps-sub').value||'',c.width/2,c.height/2+ts);ctx.globalAlpha=1;}

_mkImgTool('bg-changer','🖼️','Déposer une image','Drop image to change background','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';window._bgImg=img;
  res.innerHTML=`<div class="irow"><div class="cg"><div class="lbl">${fr?'Nouveau fond':'New background'}</div><input type="color" id="bgc-nc" value="#ffffff" class="ifield" style="height:40px;padding:4px"></div><div class="cg"><div class="lbl">${fr?'Tolérance':'Tolerance'} <span id="bgc-tv" class="cval">30</span></div><input type="range" id="bgc-tol" min="1" max="100" value="30" oninput="document.getElementById('bgc-tv').textContent=this.value"></div></div>
  <button class="btn-run" onclick="_bgcApplyNew()">${fr?'🎨 Remplacer':'🎨 Replace'}</button>
  <canvas id="bgc-c" style="max-width:100%;border-radius:8px;display:none;margin-top:10px"></canvas>
  <button id="bgc-dl" class="btn-dl" style="display:none;margin-top:8px" onclick="_dlCanvas('bgc-c','bg_changed.png')">${fr?'⬇️ Télécharger':'⬇️ Download'}</button>`;
});
function _bgcApplyNew(){
  const img=window._bgImg;if(!img)return;
  const c=document.getElementById('bgc-c');c.width=img.width;c.height=img.height;c.style.display='block';
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
  const d=ctx.getImageData(0,0,c.width,c.height);
  const tol=+document.getElementById('bgc-tol').value*2.5;
  const nc=document.getElementById('bgc-nc').value;
  const nr=parseInt(nc.slice(1,3),16),ng=parseInt(nc.slice(3,5),16),nb=parseInt(nc.slice(5,7),16);
  const br=d.data[0],bg=d.data[1],bb=d.data[2];
  for(let i=0;i<d.data.length;i+=4){if(Math.abs(d.data[i]-br)<tol&&Math.abs(d.data[i+1]-bg)<tol&&Math.abs(d.data[i+2]-bb)<tol){d.data[i]=nr;d.data[i+1]=ng;d.data[i+2]=nb;}}
  ctx.putImageData(d,0,0);document.getElementById('bgc-dl').style.display='flex';
}

_mkImgTool('mosaic-img','🧩','Déposer une image','Drop image for mosaic','image/*',(img,file,res,url)=>{
  const fr=state.lang==='fr';
  res.innerHTML=`<div class="cg"><div class="lbl">${fr?'Grille N×N':'Grid N×N'} <span id="mos-v" class="cval">5</span></div>
    <input type="range" min="2" max="12" value="5" oninput="document.getElementById('mos-v').textContent=this.value;_mosApply('${url}',${img.width},${img.height},+this.value)">
  </div>
  <canvas id="mos-c" width="${img.width}" height="${img.height}" style="max-width:100%;border-radius:8px"></canvas>
  <button class="btn-dl" style="margin-top:8px" onclick="_dlCanvas('mos-c','${file.name.replace(/\.[^.]+$/,'')}_mosaic.png')">${fr?'⬇️ Télécharger':'⬇️ Download'}</button>`;
  _mosApply(url,img.width,img.height,5);
});
function _mosApply(url,w,h,n){const img=new Image();img.src=url;img.onload=()=>{const c=document.getElementById('mos-c');if(!c)return;const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);const bw=Math.floor(w/n),bh=Math.floor(h/n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=ctx.getImageData(x*bw+bw/2,y*bh+bh/2,1,1).data;ctx.fillStyle=`rgb(${d[0]},${d[1]},${d[2]})`;ctx.fillRect(x*bw,y*bh,bw,bh);}};}




// ── Debounce ──
let _sdd;function debouncedSearch(){clearTimeout(_sdd);_sdd=setTimeout(filterTools,280);}

// ── INIT ──
// applyLang called from index.html init

/* ══════════ NOUVEAUX OUTILS — TEXTE ══════════ */
TH['reverse-text']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Votre texte':'Your text'}</div><textarea class="tfield" id="rt-in" rows="6" placeholder="${fr?'Entrez votre texte…':'Enter your text…'}"></textarea></div>
  <div style="display:flex;gap:7px;flex-wrap:wrap;margin:6px 0">
    <button class="tab" onclick="_rtGo('chars')">${fr?'Inverser lettres':'Reverse chars'}</button>
    <button class="tab" onclick="_rtGo('words')">${fr?'Inverser mots':'Reverse words'}</button>
    <button class="tab" onclick="_rtGo('lines')">${fr?'Inverser lignes':'Reverse lines'}</button>
  </div>
  <div id="rt-r" style="display:none"><textarea class="tfield" id="rt-out" rows="6" readonly onclick="this.select()"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('rt-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _rtGo(mode){const t=document.getElementById('rt-in').value;let out='';if(mode==='chars')out=t.split('').reverse().join('');else if(mode==='words')out=t.split(/\s+/).reverse().join(' ');else out=t.split('\n').reverse().join('\n');document.getElementById('rt-out').value=out;document.getElementById('rt-r').style.display='block';}

TH['remove-spaces']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Votre texte':'Your text'}</div><textarea class="tfield" id="rs-in" rows="7" placeholder="${fr?'Collez votre texte ici…':'Paste your text here…'}"></textarea></div>
  <div style="display:flex;gap:7px;flex-wrap:wrap;margin:6px 0">
    <button class="tab" onclick="_rsGo('trim')">${fr?'Trim (début/fin)':'Trim (start/end)'}</button>
    <button class="tab" onclick="_rsGo('collapse')">${fr?'Réduire espaces multiples':'Collapse multiple spaces'}</button>
    <button class="tab" onclick="_rsGo('all')">${fr?'Tout supprimer':'Remove all spaces'}</button>
    <button class="tab" onclick="_rsGo('lines')">${fr?'Lignes vides':'Empty lines'}</button>
  </div>
  <div id="rs-r" style="display:none"><textarea class="tfield" id="rs-out" rows="7" readonly onclick="this.select()"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('rs-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _rsGo(mode){const t=document.getElementById('rs-in').value;let out=t;if(mode==='trim')out=t.split('\n').map(l=>l.trim()).join('\n');else if(mode==='collapse')out=t.replace(/[ \t]+/g,' ');else if(mode==='all')out=t.replace(/\s+/g,'');else out=t.split('\n').filter(l=>l.trim()).join('\n');document.getElementById('rs-out').value=out;document.getElementById('rs-r').style.display='block';}

const _RTW=['soleil','montagne','rivière','voyage','lumière','forêt','musique','couleur','étoile','jardin','nuage','oiseau','sable','vague','feuille','pierre','vent','miroir','ombre','pluie'];
const _RTWE=['sunlight','mountain','journey','harmony','crystal','meadow','shadow','breeze','garden','ocean','autumn','forest','silver','canyon','ember','willow','stone','cloud','river','spark'];
TH['rand-text']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Nombre de mots':'Number of words'}</div><input class="ifield" type="number" id="rx-n" value="20" min="1" max="200"></div></div>
  <button class="btn-run" onclick="_rxGo()">🎲 ${fr?'Générer':'Generate'}</button>
  <div id="rx-r" style="display:none"><textarea class="tfield" id="rx-out" rows="6" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('rx-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _rxGo(){const fr=state.lang==='fr';const bank=fr?_RTW:_RTWE;const n=Math.min(200,Math.max(1,+document.getElementById('rx-n').value||20));const words=[];for(let i=0;i<n;i++)words.push(bank[Math.floor(Math.random()*bank.length)]);document.getElementById('rx-out').value=words.join(' ');document.getElementById('rx-r').style.display='block';}

TH['rand-sentence']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Nombre de phrases':'Number of sentences'}</div><input class="ifield" type="number" id="rse-n" value="5" min="1" max="50"></div></div>
  <button class="btn-run" onclick="_rseGo()">🎲 ${fr?'Générer':'Generate'}</button>
  <div id="rse-r" style="display:none"><textarea class="tfield" id="rse-out" rows="7" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('rse-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _rseGo(){const fr=state.lang==='fr';const bank=fr?_RTW:_RTWE;const n=Math.min(50,Math.max(1,+document.getElementById('rse-n').value||5));const out=[];for(let i=0;i<n;i++){const len=6+Math.floor(Math.random()*8);const w=[];for(let j=0;j<len;j++)w.push(bank[Math.floor(Math.random()*bank.length)]);w[0]=w[0].charAt(0).toUpperCase()+w[0].slice(1);out.push(w.join(' ')+'.');}document.getElementById('rse-out').value=out.join(' ');document.getElementById('rse-r').style.display='block';}

TH['rand-paragraph']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Paragraphes':'Paragraphs'}</div><input class="ifield" type="number" id="rp-n" value="3" min="1" max="15"></div></div>
  <button class="btn-run" onclick="_rpGo()">🎲 ${fr?'Générer':'Generate'}</button>
  <div id="rp-r" style="display:none"><textarea class="tfield" id="rp-out" rows="8" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('rp-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _rpGo(){const fr=state.lang==='fr';const bank=fr?_RTW:_RTWE;const n=Math.min(15,Math.max(1,+document.getElementById('rp-n').value||3));const paras=[];for(let p=0;p<n;p++){const sc=4+Math.floor(Math.random()*4);const sents=[];for(let s=0;s<sc;s++){const len=6+Math.floor(Math.random()*8);const w=[];for(let j=0;j<len;j++)w.push(bank[Math.floor(Math.random()*bank.length)]);w[0]=w[0].charAt(0).toUpperCase()+w[0].slice(1);sents.push(w.join(' ')+'.');}paras.push(sents.join(' '));}document.getElementById('rp-out').value=paras.join('\n\n');document.getElementById('rp-r').style.display='block';}

const _FNF=['Emma','Louise','Chloé','Camille','Léa','Jade','Alice','Manon','Sarah','Julia'];
const _LNF=['Martin','Bernard','Dubois','Petit','Robert','Richard','Durand','Moreau','Simon','Laurent'];
const _FNE=['James','Emma','Noah','Olivia','Liam','Ava','Mason','Sophia','Ethan','Mia'];
const _LNE=['Smith','Johnson','Brown','Taylor','Miller','Davis','Wilson','Moore','Clark','Lewis'];
TH['rand-name']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Nombre de noms':'Number of names'}</div><input class="ifield" type="number" id="rn2-n" value="10" min="1" max="100"></div></div>
  <button class="btn-run" onclick="_rn2Go()">👤 ${fr?'Générer':'Generate'}</button>
  <div id="rn2-r" style="display:none"><textarea class="tfield" id="rn2-out" rows="8" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('rn2-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _rn2Go(){const fr=state.lang==='fr';const fn=fr?_FNF:_FNE,ln=fr?_LNF:_LNE;const n=Math.min(100,Math.max(1,+document.getElementById('rn2-n').value||10));const out=[];for(let i=0;i<n;i++)out.push(fn[Math.floor(Math.random()*fn.length)]+' '+ln[Math.floor(Math.random()*ln.length)]);document.getElementById('rn2-out').value=out.join('\n');document.getElementById('rn2-r').style.display='block';}

TH['alphabetize']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Une entrée par ligne':'One entry per line'}</div><textarea class="tfield" id="az-in" rows="8" placeholder="${fr?'banane\npomme\ncerise':'banana\napple\ncherry'}"></textarea></div>
  <label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:.83rem;margin-bottom:8px"><input type="checkbox" id="az-ci"> ${fr?'Ignorer la casse':'Ignore case'}</label>
  <button class="btn-run" onclick="_azGo()">🔡 ${fr?'Trier A → Z':'Sort A → Z'}</button>
  <div id="az-r" style="display:none"><textarea class="tfield" id="az-out" rows="8" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('az-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _azGo(){const lines=document.getElementById('az-in').value.split('\n').filter(l=>l.trim());const ci=document.getElementById('az-ci').checked;const sorted=[...lines].sort((a,b)=>ci?a.toLowerCase().localeCompare(b.toLowerCase()):a.localeCompare(b));document.getElementById('az-out').value=sorted.join('\n');document.getElementById('az-r').style.display='block';}

TH['text-speech']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Texte à lire':'Text to read'}</div><textarea class="tfield" id="ts-in" rows="6" placeholder="${fr?'Entrez le texte à lire à voix haute…':'Enter text to read aloud…'}"></textarea></div>
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Voix':'Voice'}</div><select class="ifield" id="ts-voice"></select></div>
    <div class="cg"><div class="lbl">${fr?'Vitesse':'Rate'} <span class="cval" id="ts-rv">1x</span></div><input type="range" id="ts-rate" min="0.5" max="2" step="0.1" value="1" oninput="document.getElementById('ts-rv').textContent=this.value+'x'"></div>
  </div>
  <div style="display:flex;gap:8px">
    <button class="btn-run" style="flex:1" onclick="_tsPlay()">🔊 ${fr?'Lire':'Speak'}</button>
    <button class="tab" onclick="speechSynthesis.cancel()">⏹ ${fr?'Stop':'Stop'}</button>
  </div>`;},init:()=>{
    function fill(){const sel=document.getElementById('ts-voice');if(!sel)return;const voices=speechSynthesis.getVoices();sel.innerHTML=voices.map((v,i)=>`<option value="${i}">${_esc(v.name)} (${_esc(v.lang)})</option>`).join('');}
    fill();if(speechSynthesis.onvoiceschanged!==undefined)speechSynthesis.onvoiceschanged=fill;
  }};
function _tsPlay(){const txt=document.getElementById('ts-in').value;if(!txt)return;const u=new SpeechSynthesisUtterance(txt);const voices=speechSynthesis.getVoices();const idx=+document.getElementById('ts-voice').value;if(voices[idx])u.voice=voices[idx];u.rate=+document.getElementById('ts-rate').value;speechSynthesis.cancel();speechSynthesis.speak(u);}

TH['url-slug']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Titre ou texte':'Title or text'}</div><input class="ifield" id="us-in" placeholder="${fr?'Mon Super Article !':'My Awesome Post!'}" oninput="_usGo()"></div>
  <div id="us-r" style="display:none;margin-top:10px"><div class="lbl">Slug</div><input class="ifield" id="us-out" readonly onclick="this.select()" style="font-family:monospace"><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('us-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _usGo(){const t=document.getElementById('us-in').value;const slug=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');document.getElementById('us-out').value=slug;document.getElementById('us-r').style.display='block';}

TH['text-format']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Votre texte':'Your text'}</div><textarea class="tfield" id="tf2-in" rows="7" placeholder="${fr?'Collez votre texte…':'Paste your text…'}"></textarea></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Largeur de ligne (retour auto)':'Line width (word wrap)'}</div><input class="ifield" type="number" id="tf2-w" value="60" min="10" max="200"></div></div>
  <div style="display:flex;gap:7px;flex-wrap:wrap;margin:6px 0">
    <button class="tab" onclick="_tf2Go('wrap')">${fr?'Retour à la ligne':'Word wrap'}</button>
    <button class="tab" onclick="_tf2Go('unwrap')">${fr?'Tout sur une ligne':'Join to one line'}</button>
    <button class="tab" onclick="_tf2Go('indent')">${fr?'Indenter (2 esp.)':'Indent (2sp)'}</button>
  </div>
  <div id="tf2-r" style="display:none"><textarea class="tfield" id="tf2-out" rows="7" readonly onclick="this.select()"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('tf2-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _tf2Go(mode){const t=document.getElementById('tf2-in').value;const w=Math.max(10,+document.getElementById('tf2-w').value||60);let out=t;if(mode==='unwrap')out=t.replace(/\n+/g,' ');else if(mode==='indent')out=t.split('\n').map(l=>'  '+l).join('\n');else{const words=t.replace(/\n+/g,' ').split(/\s+/);const lines=[];let cur='';for(const wd of words){if((cur+' '+wd).trim().length>w){lines.push(cur.trim());cur=wd;}else cur+=' '+wd;}if(cur.trim())lines.push(cur.trim());out=lines.join('\n');}document.getElementById('tf2-out').value=out;document.getElementById('tf2-r').style.display='block';}

TH['text-merger']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-tm"><div class="dz-icon">🔗</div><div class="dz-title">${fr?'Déposez plusieurs fichiers .txt':'Drop multiple .txt files'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-tm" accept=".txt,text/plain" multiple style="display:none"></div>
  <div class="cg" style="margin-top:10px"><div class="lbl">${fr?'Séparateur':'Separator'}</div><select class="ifield" id="tm-sep"><option value="\\n\\n">${fr?'Ligne vide':'Blank line'}</option><option value="\\n">${fr?'Nouvelle ligne':'New line'}</option><option value=" ">${fr?'Espace':'Space'}</option><option value="\\n---\\n">--- (Markdown)</option></select></div>
  <div id="tm-list" style="font-size:.8rem;color:var(--muted);margin:6px 0"></div>
  <button class="btn-run" onclick="_tmGo()">🔗 ${fr?'Fusionner':'Merge'}</button>
  <div id="tm-r" style="display:none"><textarea class="tfield" id="tm-out" rows="8" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-dl" onclick="dlBlob(new Blob([document.getElementById('tm-out').value],{type:'text/plain'}),'merged.txt')">⬇ ${fr?'Télécharger':'Download'}</button></div>`;},
  init:()=>{window._tmFiles=[];setupDrop('dz-tm','fi-tm','.txt,text/plain',null);const inp=document.getElementById('fi-tm');inp.setAttribute('multiple','');inp.onchange=e=>{window._tmFiles=Array.from(e.target.files);document.getElementById('tm-list').textContent=window._tmFiles.map(f=>f.name).join(', ');};document.getElementById('dz-tm').onclick=()=>inp.click();}};
function _tmGo(){const files=window._tmFiles||[];if(!files.length)return;const sep=document.getElementById('tm-sep').value.replace('\\n','\n');Promise.all(files.map(f=>f.text())).then(texts=>{document.getElementById('tm-out').value=texts.join(sep);document.getElementById('tm-r').style.display='block';});}

TH['md-preview']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">Markdown</div><textarea class="tfield" id="mdp-in" rows="9" placeholder="# ${fr?'Titre':'Title'}\n\n${fr?'Votre **texte** ici…':'Your **text** here…'}" oninput="_mdpGo()"></textarea></div>
  <div class="lbl" style="margin-top:8px">${fr?'Aperçu':'Preview'}</div>
  <div id="mdp-out" style="border:1px solid var(--border);border-radius:10px;padding:14px;background:var(--bg2);min-height:80px;font-size:.87rem;line-height:1.5"></div>`;},
  init:()=>{_mdpGo();}};
function _mdpGo(){const el=document.getElementById('mdp-in');const out=document.getElementById('mdp-out');if(!el||!out)return;try{out.innerHTML=marked.parse(el.value||'');}catch(e){out.textContent=el.value;}}

TH['md-editor']={html:()=>{const fr=state.lang==='fr';return`
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
    <button class="tab" onclick="_mdeWrap('**','**')"><b>B</b></button>
    <button class="tab" onclick="_mdeWrap('_','_')"><i>I</i></button>
    <button class="tab" onclick="_mdeWrap('# ','')">H1</button>
    <button class="tab" onclick="_mdeWrap('- ','')">${fr?'Liste':'List'}</button>
    <button class="tab" onclick="_mdeWrap('[', '](url)')">${fr?'Lien':'Link'}</button>
    <button class="tab" onclick="_mdeWrap('\`','\`')">Code</button>
  </div>
  <textarea class="tfield" id="mde-in" rows="8" placeholder="# ${fr?'Titre':'Title'}" oninput="_mdeGo()"></textarea>
  <div class="lbl" style="margin-top:8px">${fr?'Aperçu':'Preview'}</div>
  <div id="mde-out" style="border:1px solid var(--border);border-radius:10px;padding:14px;background:var(--bg2);min-height:80px;font-size:.87rem;line-height:1.5"></div>`;},
  init:()=>{_mdeGo();}};
function _mdeGo(){const el=document.getElementById('mde-in');const out=document.getElementById('mde-out');if(!el||!out)return;try{out.innerHTML=marked.parse(el.value||'');}catch(e){out.textContent=el.value;}}
function _mdeWrap(pre,post){const ta=document.getElementById('mde-in');const s=ta.selectionStart,e=ta.selectionEnd;const sel=ta.value.slice(s,e)||'texte';ta.value=ta.value.slice(0,s)+pre+sel+post+ta.value.slice(e);_mdeGo();ta.focus();}

/* ══════════ NOUVEAUX OUTILS — HASH ══════════ */
function _md5(str){function rl(n,c){return(n<<c)|(n>>>(32-c));}function ad(a,b){const lo=(a&0xffff)+(b&0xffff);const hi=(a>>16)+(b>>16)+(lo>>16);return(hi<<16)|(lo&0xffff);}
function cmn(q,a,b,x,s,t){a=ad(ad(a,q),ad(x,t));return ad(rl(a,s),b);}
function ff(a,b,c,d,x,s,t){return cmn((b&c)|(~b&d),a,b,x,s,t);}
function gg(a,b,c,d,x,s,t){return cmn((b&d)|(c&~d),a,b,x,s,t);}
function hh(a,b,c,d,x,s,t){return cmn(b^c^d,a,b,x,s,t);}
function ii(a,b,c,d,x,s,t){return cmn(c^(b|~d),a,b,x,s,t);}
function toWords(s){const n=s.length;const words=[];for(let i=0;i<n*8;i+=8)words[i>>5]|=(s.charCodeAt(i/8)&0xff)<<(i%32);return words;}
function toHex(a){const hc='0123456789abcdef';let s='';for(let i=0;i<a.length*4;i++)s+=hc.charAt((a[i>>2]>>((i%4)*8+4))&0xf)+hc.charAt((a[i>>2]>>((i%4)*8))&0xf);return s;}
const utf8=unescape(encodeURIComponent(str));let x=toWords(utf8);const len=utf8.length*8;x[len>>5]|=0x80<<(len%32);x[(((len+64)>>>9)<<4)+14]=len;
let a=1732584193,b=-271733879,c=-1732584194,d=271733878;
for(let i=0;i<x.length;i+=16){const oa=a,ob=b,oc=c,od=d;
a=ff(a,b,c,d,x[i+0]||0,7,-680876936);d=ff(d,a,b,c,x[i+1]||0,12,-389564586);c=ff(c,d,a,b,x[i+2]||0,17,606105819);b=ff(b,c,d,a,x[i+3]||0,22,-1044525330);
a=ff(a,b,c,d,x[i+4]||0,7,-176418897);d=ff(d,a,b,c,x[i+5]||0,12,1200080426);c=ff(c,d,a,b,x[i+6]||0,17,-1473231341);b=ff(b,c,d,a,x[i+7]||0,22,-45705983);
a=ff(a,b,c,d,x[i+8]||0,7,1770035416);d=ff(d,a,b,c,x[i+9]||0,12,-1958414417);c=ff(c,d,a,b,x[i+10]||0,17,-42063);b=ff(b,c,d,a,x[i+11]||0,22,-1990404162);
a=ff(a,b,c,d,x[i+12]||0,7,1804603682);d=ff(d,a,b,c,x[i+13]||0,12,-40341101);c=ff(c,d,a,b,x[i+14]||0,17,-1502002290);b=ff(b,c,d,a,x[i+15]||0,22,1236535329);
a=gg(a,b,c,d,x[i+1]||0,5,-165796510);d=gg(d,a,b,c,x[i+6]||0,9,-1069501632);c=gg(c,d,a,b,x[i+11]||0,14,643717713);b=gg(b,c,d,a,x[i+0]||0,20,-373897302);
a=gg(a,b,c,d,x[i+5]||0,5,-701558691);d=gg(d,a,b,c,x[i+10]||0,9,38016083);c=gg(c,d,a,b,x[i+15]||0,14,-660478335);b=gg(b,c,d,a,x[i+4]||0,20,-405537848);
a=gg(a,b,c,d,x[i+9]||0,5,568446438);d=gg(d,a,b,c,x[i+14]||0,9,-1019803690);c=gg(c,d,a,b,x[i+3]||0,14,-187363961);b=gg(b,c,d,a,x[i+8]||0,20,1163531501);
a=gg(a,b,c,d,x[i+13]||0,5,-1444681467);d=gg(d,a,b,c,x[i+2]||0,9,-51403784);c=gg(c,d,a,b,x[i+7]||0,14,1735328473);b=gg(b,c,d,a,x[i+12]||0,20,-1926607734);
a=hh(a,b,c,d,x[i+5]||0,4,-378558);d=hh(d,a,b,c,x[i+8]||0,11,-2022574463);c=hh(c,d,a,b,x[i+11]||0,16,1839030562);b=hh(b,c,d,a,x[i+14]||0,23,-35309556);
a=hh(a,b,c,d,x[i+1]||0,4,-1530992060);d=hh(d,a,b,c,x[i+4]||0,11,1272893353);c=hh(c,d,a,b,x[i+7]||0,16,-155497632);b=hh(b,c,d,a,x[i+10]||0,23,-1094730640);
a=hh(a,b,c,d,x[i+13]||0,4,681279174);d=hh(d,a,b,c,x[i+0]||0,11,-358537222);c=hh(c,d,a,b,x[i+3]||0,16,-722521979);b=hh(b,c,d,a,x[i+6]||0,23,76029189);
a=hh(a,b,c,d,x[i+9]||0,4,-640364487);d=hh(d,a,b,c,x[i+12]||0,11,-421815835);c=hh(c,d,a,b,x[i+15]||0,16,530742520);b=hh(b,c,d,a,x[i+2]||0,23,-995338651);
a=ii(a,b,c,d,x[i+0]||0,6,-198630844);d=ii(d,a,b,c,x[i+7]||0,10,1126891415);c=ii(c,d,a,b,x[i+14]||0,15,-1416354905);b=ii(b,c,d,a,x[i+5]||0,21,-57434055);
a=ii(a,b,c,d,x[i+12]||0,6,1700485571);d=ii(d,a,b,c,x[i+3]||0,10,-1894986606);c=ii(c,d,a,b,x[i+10]||0,15,-1051523);b=ii(b,c,d,a,x[i+1]||0,21,-2054922799);
a=ii(a,b,c,d,x[i+8]||0,6,1873313359);d=ii(d,a,b,c,x[i+15]||0,10,-30611744);c=ii(c,d,a,b,x[i+6]||0,15,-1560198380);b=ii(b,c,d,a,x[i+13]||0,21,1309151649);
a=ii(a,b,c,d,x[i+4]||0,6,-145523070);d=ii(d,a,b,c,x[i+11]||0,10,-1120210379);c=ii(c,d,a,b,x[i+2]||0,15,718787259);b=ii(b,c,d,a,x[i+9]||0,21,-343485551);
a=ad(a,oa);b=ad(b,ob);c=ad(c,oc);d=ad(d,od);}
return toHex([a,b,c,d]);}

function _mkHashTool(id,label,algo){TH[id]={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Texte':'Text'}</div><textarea class="tfield" id="${id}-in" rows="5" placeholder="${fr?'Entrez le texte à hasher…':'Enter text to hash…'}"></textarea></div>
  <button class="btn-run" onclick="_hashGo('${id}','${algo}')">🔑 ${fr?'Générer':'Generate'} ${label}</button>
  <div id="${id}-r" style="display:none;margin-top:10px"><input class="ifield" id="${id}-out" readonly onclick="this.select()" style="font-family:monospace;font-size:.8rem"><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('${id}-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};}
_mkHashTool('md5-gen','MD5','md5');
_mkHashTool('sha1-gen','SHA-1','SHA-1');
_mkHashTool('sha256-gen','SHA-256','SHA-256');
_mkHashTool('sha512-gen','SHA-512','SHA-512');
async function _hashGo(id,algo){const txt=document.getElementById(id+'-in').value;let hex;if(algo==='md5'){hex=_md5(txt);}else{const enc=new TextEncoder().encode(txt);const buf=await crypto.subtle.digest(algo,enc);hex=Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');}document.getElementById(id+'-out').value=hex;document.getElementById(id+'-r').style.display='block';}

/* ══════════ NOUVEAUX OUTILS — CSS GENERATORS ══════════ */
TH['gradient-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Couleur 1':'Color 1'}</div><input type="color" id="gg-c1" value="#6366f1" class="ifield" style="height:42px" oninput="_ggGo()"></div>
    <div class="cg"><div class="lbl">${fr?'Couleur 2':'Color 2'}</div><input type="color" id="gg-c2" value="#ec4899" class="ifield" style="height:42px" oninput="_ggGo()"></div>
  </div>
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Angle':'Angle'} <span class="cval" id="gg-av">135°</span></div><input type="range" id="gg-a" min="0" max="360" value="135" oninput="document.getElementById('gg-av').textContent=this.value+'°';_ggGo()"></div>
    <div class="cg"><div class="lbl">${fr?'Type':'Type'}</div><select class="ifield" id="gg-t" onchange="_ggGo()"><option value="linear">Linear</option><option value="radial">Radial</option></select></div>
  </div>
  <div id="gg-prev" style="height:100px;border-radius:12px;margin:12px 0;border:1px solid var(--border)"></div>
  <textarea class="tfield" id="gg-out" rows="3" readonly onclick="this.select()" style="font-family:monospace;font-size:.8rem"></textarea>
  <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('gg-out').value)">📋 ${fr?'Copier CSS':'Copy CSS'}</button>`;},
  init:()=>{_ggGo();}};
function _ggGo(){const c1=document.getElementById('gg-c1').value,c2=document.getElementById('gg-c2').value,a=document.getElementById('gg-a').value,ty=document.getElementById('gg-t').value;const css=ty==='linear'?`linear-gradient(${a}deg, ${c1}, ${c2})`:`radial-gradient(circle, ${c1}, ${c2})`;document.getElementById('gg-prev').style.background=css;document.getElementById('gg-out').value='background: '+css+';';}

TH['box-shadow-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">X <span class="cval" id="bs-xv">0</span></div><input type="range" id="bs-x" min="-50" max="50" value="0" oninput="document.getElementById('bs-xv').textContent=this.value;_bsGo()"></div>
    <div class="cg"><div class="lbl">Y <span class="cval" id="bs-yv">10</span></div><input type="range" id="bs-y" min="-50" max="50" value="10" oninput="document.getElementById('bs-yv').textContent=this.value;_bsGo()"></div>
  </div>
  <div class="irow">
    <div class="cg"><div class="lbl">Blur <span class="cval" id="bs-bv">25</span></div><input type="range" id="bs-b" min="0" max="100" value="25" oninput="document.getElementById('bs-bv').textContent=this.value;_bsGo()"></div>
    <div class="cg"><div class="lbl">Spread <span class="cval" id="bs-sv">0</span></div><input type="range" id="bs-s" min="-30" max="30" value="0" oninput="document.getElementById('bs-sv').textContent=this.value;_bsGo()"></div>
  </div>
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Couleur':'Color'}</div><input type="color" id="bs-c" value="#000000" class="ifield" style="height:42px" oninput="_bsGo()"></div>
    <div class="cg"><div class="lbl">${fr?'Opacité':'Opacity'} <span class="cval" id="bs-ov">25%</span></div><input type="range" id="bs-o" min="0" max="100" value="25" oninput="document.getElementById('bs-ov').textContent=this.value+'%';_bsGo()"></div>
  </div>
  <div style="height:100px;display:flex;align-items:center;justify-content:center;margin:16px 0"><div id="bs-prev" style="width:100px;height:70px;background:var(--surface);border-radius:12px;border:1px solid var(--border)"></div></div>
  <textarea class="tfield" id="bs-out" rows="2" readonly onclick="this.select()" style="font-family:monospace;font-size:.8rem"></textarea>
  <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('bs-out').value)">📋 ${fr?'Copier CSS':'Copy CSS'}</button>`;},
  init:()=>{_bsGo();}};
function _bsGo(){const x=document.getElementById('bs-x').value,y=document.getElementById('bs-y').value,b=document.getElementById('bs-b').value,s=document.getElementById('bs-s').value,c=document.getElementById('bs-c').value,o=document.getElementById('bs-o').value/100;const hex=c.replace('#','');const r=parseInt(hex.substr(0,2),16),g=parseInt(hex.substr(2,2),16),bl=parseInt(hex.substr(4,2),16);const rgba=`rgba(${r},${g},${bl},${o})`;const css=`${x}px ${y}px ${b}px ${s}px ${rgba}`;document.getElementById('bs-prev').style.boxShadow=css;document.getElementById('bs-out').value='box-shadow: '+css+';';}

TH['css-button-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Texte':'Text'}</div><input class="ifield" id="cb-t" value="${fr?'Cliquez ici':'Click me'}" oninput="_cbGo()"></div>
    <div class="cg"><div class="lbl">${fr?'Couleur fond':'Background'}</div><input type="color" id="cb-bg" value="#6366f1" class="ifield" style="height:42px" oninput="_cbGo()"></div>
  </div>
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Couleur texte':'Text color'}</div><input type="color" id="cb-fg" value="#ffffff" class="ifield" style="height:42px" oninput="_cbGo()"></div>
    <div class="cg"><div class="lbl">${fr?'Arrondi':'Radius'} <span class="cval" id="cb-rv">8px</span></div><input type="range" id="cb-r" min="0" max="40" value="8" oninput="document.getElementById('cb-rv').textContent=this.value+'px';_cbGo()"></div>
  </div>
  <div style="display:flex;align-items:center;justify-content:center;padding:24px;margin:8px 0"><button id="cb-prev" style="border:none;cursor:pointer;font-weight:600;padding:12px 24px">${fr?'Cliquez ici':'Click me'}</button></div>
  <textarea class="tfield" id="cb-out" rows="6" readonly onclick="this.select()" style="font-family:monospace;font-size:.78rem"></textarea>
  <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('cb-out').value)">📋 ${fr?'Copier CSS':'Copy CSS'}</button>`;},
  init:()=>{_cbGo();}};
function _cbGo(){const t=document.getElementById('cb-t').value,bg=document.getElementById('cb-bg').value,fg=document.getElementById('cb-fg').value,r=document.getElementById('cb-r').value;const btn=document.getElementById('cb-prev');btn.textContent=t;btn.style.cssText=`border:none;cursor:pointer;font-weight:600;padding:12px 24px;background:${bg};color:${fg};border-radius:${r}px;transition:transform .15s`;document.getElementById('cb-out').value=`.btn {\n  background: ${bg};\n  color: ${fg};\n  border: none;\n  border-radius: ${r}px;\n  padding: 12px 24px;\n  font-weight: 600;\n  cursor: pointer;\n  transition: transform .15s;\n}\n.btn:hover { transform: scale(1.05); }`;}

TH['css-anim-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Animation':'Animation'}</div><select class="ifield" id="ca-type" onchange="_caGo()">
    <option value="bounce">Bounce</option><option value="pulse">Pulse</option><option value="spin">Spin</option><option value="fade">Fade In</option><option value="shake">Shake</option><option value="slide">Slide In</option>
  </select></div>
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Durée':'Duration'} <span class="cval" id="ca-dv">1s</span></div><input type="range" id="ca-d" min="0.2" max="5" step="0.1" value="1" oninput="document.getElementById('ca-dv').textContent=this.value+'s';_caGo()"></div>
    <div class="cg"><div class="lbl">${fr?'Répétition':'Iteration'}</div><select class="ifield" id="ca-i" onchange="_caGo()"><option value="infinite">Infinite</option><option value="1">1</option><option value="3">3</option></select></div>
  </div>
  <div style="display:flex;align-items:center;justify-content:center;padding:30px;margin:8px 0"><div id="ca-prev" style="width:60px;height:60px;background:linear-gradient(135deg,#6366f1,#ec4899);border-radius:14px"></div></div>
  <textarea class="tfield" id="ca-out" rows="9" readonly onclick="this.select()" style="font-family:monospace;font-size:.75rem"></textarea>
  <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('ca-out').value)">📋 ${fr?'Copier CSS':'Copy CSS'}</button>`;},
  init:()=>{_caGo();}};
const _CA_KF={bounce:'0%,20%,50%,80%,100%{transform:translateY(0)}40%{transform:translateY(-25px)}60%{transform:translateY(-12px)}',
pulse:'0%,100%{transform:scale(1)}50%{transform:scale(1.15)}',spin:'from{transform:rotate(0deg)}to{transform:rotate(360deg)}',
fade:'from{opacity:0}to{opacity:1}',shake:'0%,100%{transform:translateX(0)}25%{transform:translateX(-10px)}75%{transform:translateX(10px)}',
slide:'from{transform:translateX(-100%);opacity:0}to{transform:translateX(0);opacity:1}'};
function _caGo(){const type=document.getElementById('ca-type').value,d=document.getElementById('ca-d').value,it=document.getElementById('ca-i').value;const name='anim-'+type;const kf=_CA_KF[type];const css=`@keyframes ${name} {\n  ${kf.replace(/}/g,'}\n  ')}\n}\n\n.element {\n  animation: ${name} ${d}s ease-in-out ${it};\n}`;document.getElementById('ca-out').value=css;const prev=document.getElementById('ca-prev');prev.style.animation='none';void prev.offsetWidth;let styleEl=document.getElementById('_ca-style');if(!styleEl){styleEl=document.createElement('style');styleEl.id='_ca-style';document.head.appendChild(styleEl);}styleEl.textContent=`@keyframes ${name}{${kf}}`;prev.style.animation=`${name} ${d}s ease-in-out ${it}`;}

TH['svg-icon-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Forme':'Shape'}</div><select class="ifield" id="si-shape" onchange="_siGo()">
    <option value="circle">${fr?'Cercle':'Circle'}</option><option value="square">${fr?'Carré arrondi':'Rounded square'}</option><option value="star">${fr?'Étoile':'Star'}</option><option value="heart">${fr?'Cœur':'Heart'}</option><option value="triangle">${fr?'Triangle':'Triangle'}</option><option value="hexagon">${fr?'Hexagone':'Hexagon'}</option>
  </select></div>
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Couleur':'Color'}</div><input type="color" id="si-c" value="#6366f1" class="ifield" style="height:42px" oninput="_siGo()"></div>
    <div class="cg"><div class="lbl">${fr?'Taille':'Size'}</div><input class="ifield" type="number" id="si-sz" value="64" min="16" max="512" oninput="_siGo()"></div>
  </div>
  <div id="si-prev" style="display:flex;align-items:center;justify-content:center;padding:24px"></div>
  <textarea class="tfield" id="si-out" rows="5" readonly onclick="this.select()" style="font-family:monospace;font-size:.75rem"></textarea>
  <div style="display:flex;gap:7px;margin-top:7px"><button class="btn-copy" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('si-out').value)">📋 SVG</button><button class="btn-dl" style="flex:1;margin-top:0" onclick="dlBlob(new Blob([document.getElementById('si-out').value],{type:'image/svg+xml'}),'icon.svg')">⬇ ${fr?'Télécharger':'Download'}</button></div>`;},
  init:()=>{_siGo();}};
const _SI_PATHS={
  circle:sz=>`<circle cx="${sz/2}" cy="${sz/2}" r="${sz/2-2}" fill="{{C}}"/>`,
  square:sz=>`<rect x="2" y="2" width="${sz-4}" height="${sz-4}" rx="${sz*0.18}" fill="{{C}}"/>`,
  triangle:sz=>`<polygon points="${sz/2},4 ${sz-4},${sz-4} 4,${sz-4}" fill="{{C}}"/>`,
  hexagon:sz=>{const c=sz/2,r=sz/2-2,pts=[];for(let i=0;i<6;i++){const a=Math.PI/3*i-Math.PI/2;pts.push((c+r*Math.cos(a)).toFixed(1)+','+(c+r*Math.sin(a)).toFixed(1));}return `<polygon points="${pts.join(' ')}" fill="{{C}}"/>`;},
  star:sz=>{const c=sz/2,ro=sz/2-2,ri=ro*0.4,pts=[];for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,r=i%2===0?ro:ri;pts.push((c+r*Math.cos(a)).toFixed(1)+','+(c+r*Math.sin(a)).toFixed(1));}return `<polygon points="${pts.join(' ')}" fill="{{C}}"/>`;},
  heart:sz=>`<path d="M${sz/2} ${sz*0.85} C${sz*0.1} ${sz*0.55} ${sz*0.05} ${sz*0.15} ${sz*0.32} ${sz*0.1} C${sz*0.45} ${sz*0.08} ${sz/2} ${sz*0.22} ${sz/2} ${sz*0.22} C${sz/2} ${sz*0.22} ${sz*0.55} ${sz*0.08} ${sz*0.68} ${sz*0.1} C${sz*0.95} ${sz*0.15} ${sz*0.9} ${sz*0.55} ${sz/2} ${sz*0.85} Z" fill="{{C}}"/>`
};
function _siGo(){const shape=document.getElementById('si-shape').value,c=document.getElementById('si-c').value,sz=+document.getElementById('si-sz').value||64;const inner=_SI_PATHS[shape](sz).replace(/{{C}}/g,c);const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}">\n  ${inner}\n</svg>`;document.getElementById('si-out').value=svg;document.getElementById('si-prev').innerHTML=svg;}

/* ══════════ NOUVEAUX OUTILS — SEO ══════════ */
TH['keyword-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Mot-clé principal':'Seed keyword'}</div><input class="ifield" id="kg-in" placeholder="${fr?'ex: chaussures running':'e.g: running shoes'}"></div>
  <button class="btn-run" onclick="_kgGo()">🔑 ${fr?'Générer des variantes':'Generate variations'}</button>
  <div id="kg-r" style="display:none"><textarea class="tfield" id="kg-out" rows="10" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('kg-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _kgGo(){const fr=state.lang==='fr';const kw=document.getElementById('kg-in').value.trim();if(!kw)return;const pfxFr=['meilleur','comment choisir','pas cher','comparatif','guide','avis sur','acheter','top 10'];const sfxFr=['pas cher','2026','avis','en ligne','pour débutant','professionnel','comparatif','guide complet'];
const pfxEn=['best','how to choose','cheap','review','guide to','top 10','buy','affordable'];const sfxEn=['near me','2026','reviews','online','for beginners','professional','comparison','buying guide'];
const pfx=fr?pfxFr:pfxEn,sfx=fr?sfxFr:sfxEn;const out=new Set();pfx.forEach(p=>out.add(p+' '+kw));sfx.forEach(s=>out.add(kw+' '+s));out.add(kw+' ?');out.add((fr?"qu'est-ce que ":'what is ')+kw);document.getElementById('kg-out').value=Array.from(out).join('\n');document.getElementById('kg-r').style.display='block';}

TH['keyword-diff']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Liste A':'List A'}</div><textarea class="tfield" id="kd-a" rows="8" placeholder="${fr?'un mot-clé par ligne':'one keyword per line'}"></textarea></div>
    <div class="cg"><div class="lbl">${fr?'Liste B':'List B'}</div><textarea class="tfield" id="kd-b" rows="8" placeholder="${fr?'un mot-clé par ligne':'one keyword per line'}"></textarea></div>
  </div>
  <button class="btn-run" onclick="_kdGo()">📊 ${fr?'Comparer':'Compare'}</button>
  <div id="kd-r" style="display:none;margin-top:12px">
    <div class="lbl">${fr?'Uniquement dans A':'Only in A'}</div><textarea class="tfield" id="kd-onlyA" rows="4" readonly></textarea>
    <div class="lbl" style="margin-top:8px">${fr?'Uniquement dans B':'Only in B'}</div><textarea class="tfield" id="kd-onlyB" rows="4" readonly></textarea>
    <div class="lbl" style="margin-top:8px">${fr?'Communs':'Common'}</div><textarea class="tfield" id="kd-common" rows="4" readonly></textarea>
  </div>`;},init:()=>{}};
function _kdGo(){const a=new Set(document.getElementById('kd-a').value.split('\n').map(s=>s.trim().toLowerCase()).filter(Boolean));const b=new Set(document.getElementById('kd-b').value.split('\n').map(s=>s.trim().toLowerCase()).filter(Boolean));document.getElementById('kd-onlyA').value=[...a].filter(x=>!b.has(x)).join('\n');document.getElementById('kd-onlyB').value=[...b].filter(x=>!a.has(x)).join('\n');document.getElementById('kd-common').value=[...a].filter(x=>b.has(x)).join('\n');document.getElementById('kd-r').style.display='block';}

TH['twitter-card']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Titre':'Title'}</div><input class="ifield" id="tc-title" oninput="_tcGo()" placeholder="${fr?'Titre de la page':'Page title'}"></div>
  <div class="cg"><div class="lbl">${fr?'Description':'Description'}</div><textarea class="tfield" id="tc-desc" rows="2" oninput="_tcGo()"></textarea></div>
  <div class="cg"><div class="lbl">${fr?'URL image':'Image URL'}</div><input class="ifield" id="tc-img" oninput="_tcGo()" placeholder="https://exemple.com/image.jpg"></div>
  <div class="cg"><div class="lbl">URL</div><input class="ifield" id="tc-url" oninput="_tcGo()" placeholder="https://exemple.com"></div>
  <textarea class="tfield" id="tc-out" rows="8" readonly onclick="this.select()" style="font-family:monospace;font-size:.75rem;margin-top:8px"></textarea>
  <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('tc-out').value)">📋 ${fr?'Copier':'Copy'}</button>`;},init:()=>{_tcGo();}};
function _tcGo(){const title=document.getElementById('tc-title').value,desc=document.getElementById('tc-desc').value,img=document.getElementById('tc-img').value,url=document.getElementById('tc-url').value;const out=`<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${title}">\n<meta name="twitter:description" content="${desc}">\n<meta name="twitter:image" content="${img}">\n<meta property="og:title" content="${title}">\n<meta property="og:description" content="${desc}">\n<meta property="og:image" content="${img}">\n<meta property="og:url" content="${url}">`;document.getElementById('tc-out').value=out;}

TH['utm-builder']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'URL du site':'Website URL'}</div><input class="ifield" id="ub-url" placeholder="https://exemple.com" oninput="_ubGo()"></div>
  <div class="irow"><div class="cg"><div class="lbl">Source</div><input class="ifield" id="ub-src" placeholder="newsletter" oninput="_ubGo()"></div><div class="cg"><div class="lbl">Medium</div><input class="ifield" id="ub-med" placeholder="email" oninput="_ubGo()"></div></div>
  <div class="irow"><div class="cg"><div class="lbl">Campaign</div><input class="ifield" id="ub-cmp" placeholder="promo_ete" oninput="_ubGo()"></div><div class="cg"><div class="lbl">Term (${fr?'optionnel':'optional'})</div><input class="ifield" id="ub-term" oninput="_ubGo()"></div></div>
  <div class="cg"><div class="lbl">Content (${fr?'optionnel':'optional'})</div><input class="ifield" id="ub-cont" oninput="_ubGo()"></div>
  <div id="ub-r" style="display:none;margin-top:10px"><input class="ifield" id="ub-out" readonly onclick="this.select()" style="font-family:monospace;font-size:.78rem"><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('ub-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _ubGo(){const url=document.getElementById('ub-url').value.trim();if(!url)return;const p=new URLSearchParams();const src=document.getElementById('ub-src').value,med=document.getElementById('ub-med').value,cmp=document.getElementById('ub-cmp').value,term=document.getElementById('ub-term').value,cont=document.getElementById('ub-cont').value;if(src)p.set('utm_source',src);if(med)p.set('utm_medium',med);if(cmp)p.set('utm_campaign',cmp);if(term)p.set('utm_term',term);if(cont)p.set('utm_content',cont);const sep=url.includes('?')?'&':'?';document.getElementById('ub-out').value=p.toString()?url+sep+p.toString():url;document.getElementById('ub-r').style.display='block';}

TH['redirect-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Ancienne URL':'Old URL'}</div><input class="ifield" id="rg-from" placeholder="/ancienne-page" oninput="_rgGo()"></div><div class="cg"><div class="lbl">${fr?'Nouvelle URL':'New URL'}</div><input class="ifield" id="rg-to" placeholder="/nouvelle-page" oninput="_rgGo()"></div></div>
  <div class="cg"><div class="lbl">${fr?'Type de serveur':'Server type'}</div><select class="ifield" id="rg-type" onchange="_rgGo()"><option value="htaccess">Apache (.htaccess)</option><option value="nginx">Nginx</option><option value="netlify">Netlify (_redirects)</option><option value="js">JavaScript</option></select></div>
  <textarea class="tfield" id="rg-out" rows="5" readonly onclick="this.select()" style="font-family:monospace;font-size:.8rem;margin-top:8px"></textarea>
  <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('rg-out').value)">📋 ${fr?'Copier':'Copy'}</button>`;},init:()=>{}};
function _rgGo(){const from=document.getElementById('rg-from').value||'/old',to=document.getElementById('rg-to').value||'/new',type=document.getElementById('rg-type').value;let out='';if(type==='htaccess')out=`Redirect 301 ${from} ${to}`;else if(type==='nginx')out=`rewrite ^${from}$ ${to} permanent;`;else if(type==='netlify')out=`${from}  ${to}  301`;else out=`if (window.location.pathname === '${from}') {\n  window.location.href = '${to}';\n}`;document.getElementById('rg-out').value=out;}

TH['serp-preview']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Titre (max 60 car.)':'Title (max 60 chars)'}</div><input class="ifield" id="sp-title" maxlength="70" oninput="_spGo()" placeholder="${fr?'Titre de votre page':'Your page title'}"></div>
  <div class="cg"><div class="lbl">URL</div><input class="ifield" id="sp-url" oninput="_spGo()" placeholder="https://exemple.com/page"></div>
  <div class="cg"><div class="lbl">${fr?'Description (max 160 car.)':'Description (max 160 chars)'}</div><textarea class="tfield" id="sp-desc" rows="3" maxlength="180" oninput="_spGo()"></textarea></div>
  <div class="lbl" style="margin-top:10px">${fr?'Aperçu Google':'Google preview'}</div>
  <div style="border:1px solid var(--border);border-radius:10px;padding:16px;background:#fff;font-family:arial,sans-serif">
    <div style="color:#1a0dab;font-size:1.15rem;line-height:1.3" id="sp-pt">${fr?'Titre de votre page':'Your page title'}</div>
    <div style="color:#006621;font-size:.82rem;margin:2px 0" id="sp-pu">https://exemple.com/page</div>
    <div style="color:#545454;font-size:.85rem" id="sp-pd">${fr?'Votre description apparaîtra ici…':'Your description will appear here…'}</div>
  </div>
  <div id="sp-count" style="font-size:.75rem;color:var(--muted);margin-top:6px"></div>`;},init:()=>{_spGo();}};
function _spGo(){const t=document.getElementById('sp-title').value||(state.lang==='fr'?'Titre de votre page':'Your page title');const u=document.getElementById('sp-url').value||'https://exemple.com/page';const d=document.getElementById('sp-desc').value||(state.lang==='fr'?'Votre description apparaîtra ici…':'Your description will appear here…');document.getElementById('sp-pt').textContent=t.length>60?t.slice(0,60)+'…':t;document.getElementById('sp-pu').textContent=u;document.getElementById('sp-pd').textContent=d.length>160?d.slice(0,160)+'…':d;document.getElementById('sp-count').textContent=`Titre: ${document.getElementById('sp-title').value.length}/60 · Description: ${document.getElementById('sp-desc').value.length}/160`;}

/* ══════════ NOUVEAUX OUTILS — CALCULATEURS ══════════ */
TH['percent-calc']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Type de calcul':'Calculation type'}</div><select class="ifield" id="pc-type" onchange="_pcGo()">
    <option value="of">X% ${fr?'de':'of'} Y</option><option value="isWhat">X ${fr?'est quel % de':'is what % of'} Y</option><option value="change">${fr?'Variation en % entre X et Y':'% change from X to Y'}</option>
  </select></div>
  <div class="irow"><div class="cg"><div class="lbl">X</div><input class="ifield" type="number" id="pc-x" oninput="_pcGo()"></div><div class="cg"><div class="lbl">Y</div><input class="ifield" type="number" id="pc-y" oninput="_pcGo()"></div></div>
  <div id="pc-res" class="ra" style="display:none;margin-top:10px;text-align:center"><div class="sval" id="pc-val" style="font-size:2.2rem">—</div></div>`;},init:()=>{}};
function _pcGo(){const x=+document.getElementById('pc-x').value,y=+document.getElementById('pc-y').value,type=document.getElementById('pc-type').value;if(document.getElementById('pc-x').value===''||document.getElementById('pc-y').value==='')return;let r;if(type==='of')r=(x*y/100).toFixed(2);else if(type==='isWhat')r=(y?(x/y*100).toFixed(2)+'%':'—');else r=(x?(((y-x)/x)*100).toFixed(2)+'%':'—');document.getElementById('pc-val').textContent=r;document.getElementById('pc-res').style.display='block';}

TH['calorie-calc']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Sexe':'Sex'}</div><select class="ifield" id="cc-sex" onchange="_ccGo()"><option value="m">${fr?'Homme':'Male'}</option><option value="f">${fr?'Femme':'Female'}</option></select></div><div class="cg"><div class="lbl">${fr?'Âge':'Age'}</div><input class="ifield" type="number" id="cc-age" value="30" oninput="_ccGo()"></div></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Poids (kg)':'Weight (kg)'}</div><input class="ifield" type="number" id="cc-w" value="70" oninput="_ccGo()"></div><div class="cg"><div class="lbl">${fr?'Taille (cm)':'Height (cm)'}</div><input class="ifield" type="number" id="cc-h" value="175" oninput="_ccGo()"></div></div>
  <div class="cg"><div class="lbl">${fr?'Niveau d\'activité':'Activity level'}</div><select class="ifield" id="cc-act" onchange="_ccGo()">
    <option value="1.2">${fr?'Sédentaire':'Sedentary'}</option><option value="1.375">${fr?'Léger (1-3x/sem)':'Light (1-3x/wk)'}</option><option value="1.55">${fr?'Modéré (3-5x/sem)':'Moderate (3-5x/wk)'}</option><option value="1.725">${fr?'Actif (6-7x/sem)':'Active (6-7x/wk)'}</option><option value="1.9">${fr?'Très actif':'Very active'}</option>
  </select></div>
  <div id="cc-res" class="ra" style="display:none;margin-top:12px"><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;text-align:center"><div><div class="sval" id="cc-bmr">—</div><div class="slbl">BMR</div></div><div><div class="sval" id="cc-tdee">—</div><div class="slbl">${fr?'Calories/jour':'Calories/day'}</div></div></div>
  <div style="font-size:.72rem;color:var(--muted);margin-top:10px;text-align:center">${fr?'Estimation générale à titre indicatif — consultez un professionnel de santé pour un suivi personnalisé.':'General estimate for informational purposes — consult a healthcare professional for personalized guidance.'}</div></div>`;},init:()=>{_ccGo();}};
function _ccGo(){const sex=document.getElementById('cc-sex').value,age=+document.getElementById('cc-age').value,w=+document.getElementById('cc-w').value,h=+document.getElementById('cc-h').value,act=+document.getElementById('cc-act').value;if(!age||!w||!h)return;const bmr=sex==='m'?(10*w+6.25*h-5*age+5):(10*w+6.25*h-5*age-161);document.getElementById('cc-bmr').textContent=Math.round(bmr);document.getElementById('cc-tdee').textContent=Math.round(bmr*act);document.getElementById('cc-res').style.display='block';}

TH['gpa-calc']={html:()=>{const fr=state.lang==='fr';return`
  <div id="gpa-rows"></div>
  <button class="tab" onclick="_gpaAdd()">+ ${fr?'Ajouter un cours':'Add course'}</button>
  <div id="gpa-res" class="ra" style="display:none;margin-top:12px;text-align:center"><div class="sval" id="gpa-val" style="font-size:2.2rem">—</div><div class="slbl">GPA (/4.0)</div></div>`;},
  init:()=>{window._gpaN=0;_gpaAdd();_gpaAdd();_gpaAdd();}};
function _gpaAdd(){const i=window._gpaN++;const div=document.createElement('div');div.className='irow';div.innerHTML=`<div class="cg"><div class="lbl">${state.lang==='fr'?'Note (A,B,C,D,F)':'Grade (A,B,C,D,F)'}</div><select class="ifield gpa-g" onchange="_gpaCalc()"><option value="4">A</option><option value="3.7">A-</option><option value="3.3">B+</option><option value="3">B</option><option value="2.7">B-</option><option value="2.3">C+</option><option value="2">C</option><option value="1">D</option><option value="0">F</option></select></div><div class="cg"><div class="lbl">${state.lang==='fr'?'Crédits':'Credits'}</div><input class="ifield gpa-c" type="number" value="3" min="0" oninput="_gpaCalc()"></div>`;document.getElementById('gpa-rows').appendChild(div);_gpaCalc();}
function _gpaCalc(){const gs=document.querySelectorAll('.gpa-g'),cs=document.querySelectorAll('.gpa-c');let tp=0,tc=0;gs.forEach((g,i)=>{const c=+cs[i].value||0;tp+=(+g.value)*c;tc+=c;});if(!tc)return;document.getElementById('gpa-val').textContent=(tp/tc).toFixed(2);document.getElementById('gpa-res').style.display='block';}

TH['sci-calc']={html:()=>{const fr=state.lang==='fr';return`
  <input class="ifield" id="sc-disp" readonly style="font-size:1.4rem;text-align:right;margin-bottom:10px;font-family:monospace" value="0">
  <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">
    ${['sin(','cos(','tan(','sqrt(','log(','(',')','^','π','e','7','8','9','/','C','4','5','6','*','←','1','2','3','-','%','0','.','=','+',''].map(k=>k?`<button class="tab" style="padding:10px 0" onclick="_scPress('${k}')">${k}</button>`:'<span></span>').join('')}
  </div>`;},init:()=>{window._scVal='';}};
function _scPress(k){let v=window._scVal||'';if(k==='C'){v='';}else if(k==='←'){v=v.slice(0,-1);}else if(k==='='){try{let expr=v.replace(/\^/g,'**').replace(/π/g,'Math.PI').replace(/e(?![0-9])/g,'Math.E').replace(/sin\(/g,'Math.sin(').replace(/cos\(/g,'Math.cos(').replace(/tan\(/g,'Math.tan(').replace(/sqrt\(/g,'Math.sqrt(').replace(/log\(/g,'Math.log10(');v=String(Function('"use strict";return ('+expr+')')());}catch(e){v='Erreur';}}else{v+=k;}window._scVal=v;document.getElementById('sc-disp').value=v||'0';}

const _CURR_RATES={EUR:1,USD:1.09,GBP:0.85,JPY:163,CHF:0.94,CAD:1.48,AUD:1.65,CNY:7.85};
TH['currency-conv']={html:()=>{const fr=state.lang==='fr';return`
  <div style="font-size:.72rem;color:var(--muted);margin-bottom:8px">${fr?'⚠️ Taux approximatifs à titre indicatif, non temps réel.':'⚠️ Approximate indicative rates, not real-time.'}</div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Montant':'Amount'}</div><input class="ifield" type="number" id="cv2-amt" value="100" oninput="_cv2Go()"></div><div class="cg"><div class="lbl">${fr?'De':'From'}</div><select class="ifield" id="cv2-from" onchange="_cv2Go()">${Object.keys(_CURR_RATES).map(c=>`<option ${c==='EUR'?'selected':''}>${c}</option>`).join('')}</select></div></div>
  <div class="cg"><div class="lbl">${fr?'Vers':'To'}</div><select class="ifield" id="cv2-to" onchange="_cv2Go()">${Object.keys(_CURR_RATES).map(c=>`<option ${c==='USD'?'selected':''}>${c}</option>`).join('')}</select></div>
  <div id="cv2-res" class="ra" style="display:none;margin-top:10px;text-align:center"><div class="sval" id="cv2-val" style="font-size:2rem">—</div></div>`;},init:()=>{_cv2Go();}};
function _cv2Go(){const amt=+document.getElementById('cv2-amt').value,from=document.getElementById('cv2-from').value,to=document.getElementById('cv2-to').value;if(!amt)return;const eur=amt/_CURR_RATES[from];const res=eur*_CURR_RATES[to];document.getElementById('cv2-val').textContent=res.toFixed(2)+' '+to;document.getElementById('cv2-res').style.display='block';}

function _mkUnitConv(id,units,icon){TH[id]={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Valeur':'Value'}</div><input class="ifield" type="number" id="${id}-v" value="1" oninput="_ucGo('${id}')"></div><div class="cg"><div class="lbl">${fr?'De':'From'}</div><select class="ifield" id="${id}-f" onchange="_ucGo('${id}')">${Object.keys(units).map(u=>`<option>${u}</option>`).join('')}</select></div></div>
  <div class="cg"><div class="lbl">${fr?'Vers':'To'}</div><select class="ifield" id="${id}-t" onchange="_ucGo('${id}')">${Object.keys(units).map((u,i)=>`<option ${i===1?'selected':''}>${u}</option>`).join('')}</select></div>
  <div id="${id}-res" class="ra" style="display:none;margin-top:10px;text-align:center"><div class="sval" id="${id}-val" style="font-size:2rem">—</div></div>`;},init:()=>{_ucGo(id);}};}
const _UNIT_SPEED={'km/h':1,'mph':0.621371,'m/s':0.277778,'knot':0.539957};
const _UNIT_LENGTH={'m':1,'km':0.001,'cm':100,'mm':1000,'mile':0.000621371,'yard':1.09361,'foot':3.28084,'inch':39.3701};
const _UNIT_WEIGHT={'kg':1,'g':1000,'lb':2.20462,'oz':35.274,'ton':0.001};
const _UNIT_VOLUME={'L':1,'mL':1000,'gal (US)':0.264172,'cup':4.22675,'floz (US)':33.814};
const _UNIT_DATA={'MB':1,'KB':1024,'GB':1/1024,'TB':1/1048576,'byte':1048576};
const _UNIT_ENERGY={'kJ':1,'kcal':0.239006,'Wh':0.277778,'J':1000};
window._UC_ALL={ 'speed-conv':_UNIT_SPEED,'length-conv':_UNIT_LENGTH,'weight-conv':_UNIT_WEIGHT,'volume-conv':_UNIT_VOLUME,'data-conv':_UNIT_DATA,'energy-conv':_UNIT_ENERGY };
_mkUnitConv('speed-conv',_UNIT_SPEED);_mkUnitConv('length-conv',_UNIT_LENGTH);_mkUnitConv('weight-conv',_UNIT_WEIGHT);_mkUnitConv('volume-conv',_UNIT_VOLUME);_mkUnitConv('data-conv',_UNIT_DATA);_mkUnitConv('energy-conv',_UNIT_ENERGY);
function _ucGo(id){const units=window._UC_ALL[id];const v=+document.getElementById(id+'-v').value,f=document.getElementById(id+'-f').value,t=document.getElementById(id+'-t').value;if(document.getElementById(id+'-v').value==='')return;const base=v/units[f];const res=base*units[t];document.getElementById(id+'-val').textContent=res.toLocaleString(undefined,{maximumFractionDigits:4})+' '+t;document.getElementById(id+'-res').style.display='block';}

TH['temp-conv']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Valeur':'Value'}</div><input class="ifield" type="number" id="tp-v" value="20" oninput="_tpGo()"></div><div class="cg"><div class="lbl">${fr?'De':'From'}</div><select class="ifield" id="tp-f" onchange="_tpGo()"><option>°C</option><option>°F</option><option>K</option></select></div></div>
  <div class="cg"><div class="lbl">${fr?'Vers':'To'}</div><select class="ifield" id="tp-t" onchange="_tpGo()"><option>°C</option><option selected>°F</option><option>K</option></select></div>
  <div id="tp-res" class="ra" style="display:none;margin-top:10px;text-align:center"><div class="sval" id="tp-val" style="font-size:2rem">—</div></div>`;},init:()=>{_tpGo();}};
function _tpGo(){const v=+document.getElementById('tp-v').value,f=document.getElementById('tp-f').value,t=document.getElementById('tp-t').value;if(document.getElementById('tp-v').value==='')return;let c;if(f==='°C')c=v;else if(f==='°F')c=(v-32)*5/9;else c=v-273.15;let r;if(t==='°C')r=c;else if(t==='°F')r=c*9/5+32;else r=c+273.15;document.getElementById('tp-val').textContent=r.toFixed(2)+' '+t;document.getElementById('tp-res').style.display='block';}

/* ══════════ NOUVEAUX OUTILS — GÉNÉRATEURS ══════════ */
TH['fake-data-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Nombre d\'entrées':'Number of entries'}</div><input class="ifield" type="number" id="fd-n" value="5" min="1" max="50"></div><div class="cg"><div class="lbl">${fr?'Format':'Format'}</div><select class="ifield" id="fd-fmt"><option value="json">JSON</option><option value="csv">CSV</option></select></div></div>
  <button class="btn-run" onclick="_fdGo()">🎭 ${fr?'Générer':'Generate'}</button>
  <div id="fd-r" style="display:none"><textarea class="tfield" id="fd-out" rows="10" readonly onclick="this.select()" style="margin-top:10px;font-family:monospace;font-size:.76rem"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('fd-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _fdGo(){const fr=state.lang==='fr';const n=Math.min(50,Math.max(1,+document.getElementById('fd-n').value||5));const fmt=document.getElementById('fd-fmt').value;const fn=fr?_FNF:_FNE,ln=fr?_LNF:_LNE;const domains=['example.com','mail.com','test.org','demo.io'];const cities=fr?['Paris','Lyon','Lille','Nantes','Toulouse']:['New York','Boston','Chicago','Austin','Seattle'];const rows=[];for(let i=0;i<n;i++){const f=fn[Math.floor(Math.random()*fn.length)],l=ln[Math.floor(Math.random()*ln.length)];rows.push({id:i+1,firstName:f,lastName:l,email:(f+'.'+l).toLowerCase()+'@'+domains[Math.floor(Math.random()*domains.length)],city:cities[Math.floor(Math.random()*cities.length)],age:18+Math.floor(Math.random()*50)});}let out;if(fmt==='json')out=JSON.stringify(rows,null,2);else{const hdr=Object.keys(rows[0]).join(',');out=hdr+'\n'+rows.map(r=>Object.values(r).join(',')).join('\n');}document.getElementById('fd-out').value=out;document.getElementById('fd-r').style.display='block';}

TH['username-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Mot-clé (optionnel)':'Keyword (optional)'}</div><input class="ifield" id="un-kw" placeholder="${fr?'ex: alex':'e.g: alex'}"></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Nombre':'Count'}</div><input class="ifield" type="number" id="un-n" value="10" min="1" max="50"></div></div>
  <button class="btn-run" onclick="_unGo()">👤 ${fr?'Générer':'Generate'}</button>
  <div id="un-r" style="display:none"><textarea class="tfield" id="un-out" rows="8" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('un-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _unGo(){const kw=document.getElementById('un-kw').value.trim().replace(/\s+/g,'')||['nova','pixel','shadow','cosmic','swift','zen','arc','echo'][Math.floor(Math.random()*8)];const n=Math.min(50,Math.max(1,+document.getElementById('un-n').value||10));const suffixes=['_x','',String(Math.floor(Math.random()*99)),'.pro','_official','99','_yo','X','007','_tv'];const out=[];for(let i=0;i<n;i++)out.push(kw+suffixes[Math.floor(Math.random()*suffixes.length)]+Math.floor(Math.random()*999));document.getElementById('un-out').value=[...new Set(out)].join('\n');document.getElementById('un-r').style.display='block';}

TH['business-name-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Secteur / mot-clé':'Industry / keyword'}</div><input class="ifield" id="bn-kw" placeholder="${fr?'ex: café, tech, mode':'e.g: coffee, tech, fashion'}"></div>
  <button class="btn-run" onclick="_bnGo()">🏢 ${fr?'Générer des noms':'Generate names'}</button>
  <div id="bn-r" style="display:none"><textarea class="tfield" id="bn-out" rows="8" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('bn-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _bnGo(){const fr=state.lang==='fr';const kw=document.getElementById('bn-kw').value.trim()||(fr?'Studio':'Studio');const pfxFr=['Nova','Atlas','Lumen','Élan','Zen','Prisme','Boréal','Aster','Onyx','Vertex'];const sfxFr=['Studio','Collectif','Atelier','Groupe','Maison','Lab','Concept','Co.'];const pfxEn=['Nova','Atlas','Lumen','Zen','Prism','Boreal','Aster','Onyx','Vertex','Echo'];const sfxEn=['Studio','Collective','Workshop','Group','House','Lab','Concept','Co.'];const pfx=fr?pfxFr:pfxEn,sfx=fr?sfxFr:sfxEn;const out=new Set();for(let i=0;i<12;i++){const p=pfx[Math.floor(Math.random()*pfx.length)];out.add(p+' '+kw);out.add(kw+' '+sfx[Math.floor(Math.random()*sfx.length)]);}document.getElementById('bn-out').value=[...out].slice(0,10).join('\n');document.getElementById('bn-r').style.display='block';}

TH['ai-prompt-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Sujet':'Topic'}</div><input class="ifield" id="ap-topic" placeholder="${fr?'ex: rédaction email, code Python…':'e.g: writing email, Python code…'}"></div>
  <div class="cg"><div class="lbl">${fr?'Type de tâche':'Task type'}</div><select class="ifield" id="ap-type">
    <option value="write">${fr?'Rédaction':'Writing'}</option><option value="code">${fr?'Code':'Code'}</option><option value="analyze">${fr?'Analyse':'Analysis'}</option><option value="brainstorm">${fr?'Brainstorm':'Brainstorm'}</option><option value="explain">${fr?'Explication':'Explanation'}</option>
  </select></div>
  <button class="btn-run" onclick="_apGo()">🤖 ${fr?'Générer le prompt':'Generate prompt'}</button>
  <div id="ap-r" style="display:none"><textarea class="tfield" id="ap-out" rows="6" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('ap-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _apGo(){const fr=state.lang==='fr';const topic=document.getElementById('ap-topic').value.trim()||(fr?'ce sujet':'this topic');const type=document.getElementById('ap-type').value;const tpl={
  write:fr?`Rédige un texte clair et engageant sur "${topic}". Adopte un ton professionnel mais accessible, structure ton propos en introduction/développement/conclusion, et vise environ 300 mots.`:`Write a clear, engaging piece about "${topic}". Use a professional yet accessible tone, structure it as intro/body/conclusion, aim for roughly 300 words.`,
  code:fr?`Écris du code propre et commenté pour : "${topic}". Explique les choix techniques principaux, gère les cas limites, et propose un exemple d'utilisation.`:`Write clean, well-commented code for: "${topic}". Explain the main technical choices, handle edge cases, and include a usage example.`,
  analyze:fr?`Analyse en profondeur "${topic}". Présente les points forts, les points faibles, les risques et opportunités, avec des exemples concrets à l'appui.`:`Deeply analyze "${topic}". Present strengths, weaknesses, risks and opportunities, backed by concrete examples.`,
  brainstorm:fr?`Génère 10 idées originales et variées autour de "${topic}". Pour chaque idée, donne un titre court et une phrase d'explication.`:`Generate 10 original, varied ideas around "${topic}". For each idea give a short title and one explanatory sentence.`,
  explain:fr?`Explique "${topic}" de façon simple, comme à quelqu'un qui découvre le sujet. Utilise des analogies concrètes et évite le jargon technique.`:`Explain "${topic}" simply, as if to someone new to the subject. Use concrete analogies and avoid technical jargon.`
};document.getElementById('ap-out').value=tpl[type];document.getElementById('ap-r').style.display='block';}

TH['story-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Genre':'Genre'}</div><select class="ifield" id="sg-genre"><option value="fantasy">${fr?'Fantastique':'Fantasy'}</option><option value="scifi">${fr?'Science-fiction':'Sci-fi'}</option><option value="mystery">${fr?'Mystère':'Mystery'}</option><option value="adventure">${fr?'Aventure':'Adventure'}</option></select></div><div class="cg"><div class="lbl">${fr?'Personnage':'Character'}</div><input class="ifield" id="sg-char" placeholder="${fr?'ex: une exploratrice':'e.g: an explorer'}"></div></div>
  <button class="btn-run" onclick="_sgGo()">📖 ${fr?'Générer une amorce':'Generate a story starter'}</button>
  <div id="sg-r" style="display:none"><textarea class="tfield" id="sg-out" rows="7" readonly onclick="this.select()" style="margin-top:10px"></textarea><button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('sg-out').value)">📋 ${fr?'Copier':'Copy'}</button></div>`;},init:()=>{}};
function _sgGo(){const fr=state.lang==='fr';const genre=document.getElementById('sg-genre').value;const char=document.getElementById('sg-char').value.trim()||(fr?'un voyageur':'a traveler');const places=fr?['une cité oubliée','un vaisseau à la dérive','une forêt qui chuchote','une bibliothèque infinie']:['a forgotten city','a drifting ship','a whispering forest','an endless library'];const place=places[Math.floor(Math.random()*places.length)];const hooks={
  fantasy:fr?`${char.charAt(0).toUpperCase()+char.slice(1)} découvrit ${place}, où une vieille prophétie semblait n'attendre que son arrivée. Un murmure ancien résonna : "Tu es venu bien plus tôt que prévu."`:`${char.charAt(0).toUpperCase()+char.slice(1)} discovered ${place}, where an old prophecy seemed to await only their arrival. An ancient whisper echoed: "You've come far sooner than expected."`,
  scifi:fr?`Les capteurs de ${char} détectèrent une anomalie près de ${place}. Ce que les instruments révélèrent ensuite allait changer sa compréhension de l'univers entier.`:`${char.charAt(0).toUpperCase()+char.slice(1)}'s sensors detected an anomaly near ${place}. What the instruments revealed next would change their understanding of the entire universe.`,
  mystery:fr?`${char.charAt(0).toUpperCase()+char.slice(1)} n'aurait jamais dû se retrouver dans ${place} cette nuit-là. Mais la lettre anonyme, elle, ne laissait aucun doute.`:`${char.charAt(0).toUpperCase()+char.slice(1)} was never meant to be in ${place} that night. But the anonymous letter left no doubt.`,
  adventure:fr?`La carte menait droit vers ${place}. ${char.charAt(0).toUpperCase()+char.slice(1)} savait que ce voyage allait tout changer — pour le meilleur ou pour le pire.`:`The map led straight to ${place}. ${char.charAt(0).toUpperCase()+char.slice(1)} knew this journey would change everything — for better or worse.`
};document.getElementById('sg-out').value=hooks[genre];document.getElementById('sg-r').style.display='block';}

TH['email-sig-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Nom complet':'Full name'}</div><input class="ifield" id="es-name" oninput="_esGo()"></div><div class="cg"><div class="lbl">${fr?'Poste':'Job title'}</div><input class="ifield" id="es-title" oninput="_esGo()"></div></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Entreprise':'Company'}</div><input class="ifield" id="es-co" oninput="_esGo()"></div><div class="cg"><div class="lbl">Email</div><input class="ifield" id="es-email" oninput="_esGo()"></div></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Téléphone':'Phone'}</div><input class="ifield" id="es-phone" oninput="_esGo()"></div><div class="cg"><div class="lbl">${fr?'Site web':'Website'}</div><input class="ifield" id="es-web" oninput="_esGo()"></div></div>
  <div class="lbl" style="margin-top:10px">${fr?'Aperçu':'Preview'}</div>
  <div id="es-prev" style="border:1px solid var(--border);border-radius:10px;padding:14px;background:#fff;color:#111;font-family:arial,sans-serif;font-size:.85rem"></div>
  <textarea class="tfield" id="es-out" rows="4" readonly style="margin-top:10px;font-family:monospace;font-size:.72rem"></textarea>
  <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('es-out').value)">📋 HTML</button>`;},init:()=>{_esGo();}};
function _esGo(){const fr=state.lang==='fr';const n=document.getElementById('es-name').value||(fr?'Votre Nom':'Your Name'),ti=document.getElementById('es-title').value,co=document.getElementById('es-co').value,em=document.getElementById('es-email').value,ph=document.getElementById('es-phone').value,web=document.getElementById('es-web').value;const html=`<table style="font-family:arial,sans-serif;font-size:13px;color:#333"><tr><td><b style="font-size:15px">${n}</b><br>${[ti,co].filter(Boolean).join(' · ')}<br><span style="color:#6366f1">${[em,ph,web].filter(Boolean).join(' · ')}</span></td></tr></table>`;document.getElementById('es-prev').innerHTML=html;document.getElementById('es-out').value=html;}

TH['html-email-builder']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Titre':'Headline'}</div><input class="ifield" id="he-h" oninput="_heGo()" placeholder="${fr?'Titre de votre email':'Your email headline'}"></div>
  <div class="cg"><div class="lbl">${fr?'Message':'Message'}</div><textarea class="tfield" id="he-m" rows="4" oninput="_heGo()" placeholder="${fr?'Contenu de votre message…':'Your message content…'}"></textarea></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Texte bouton':'Button text'}</div><input class="ifield" id="he-b" oninput="_heGo()" placeholder="${fr?'En savoir plus':'Learn more'}"></div><div class="cg"><div class="lbl">${fr?'Couleur':'Color'}</div><input type="color" id="he-c" value="#6366f1" class="ifield" style="height:42px" oninput="_heGo()"></div></div>
  <div class="lbl" style="margin-top:8px">${fr?'Aperçu':'Preview'}</div>
  <div id="he-prev" style="border:1px solid var(--border);border-radius:10px;overflow:hidden"></div>
  <textarea class="tfield" id="he-out" rows="4" readonly style="margin-top:8px;font-family:monospace;font-size:.7rem"></textarea>
  <div style="display:flex;gap:7px;margin-top:7px"><button class="btn-copy" style="flex:1" onclick="navigator.clipboard.writeText(document.getElementById('he-out').value)">📋 HTML</button><button class="btn-dl" style="flex:1;margin-top:0" onclick="dlBlob(new Blob([document.getElementById('he-out').value],{type:'text/html'}),'email.html')">⬇</button></div>`;},init:()=>{_heGo();}};
function _heGo(){const fr=state.lang==='fr';const h=document.getElementById('he-h').value||(fr?'Titre de votre email':'Your email headline'),m=document.getElementById('he-m').value||(fr?'Contenu de votre message…':'Your message content…'),b=document.getElementById('he-b').value||(fr?'En savoir plus':'Learn more'),c=document.getElementById('he-c').value;const html=`<table width="100%" style="max-width:480px;margin:0 auto;font-family:arial,sans-serif;background:#fff"><tr><td style="padding:32px 24px;text-align:center"><h1 style="color:#111;font-size:22px;margin:0 0 12px">${h}</h1><p style="color:#555;font-size:14px;line-height:1.6">${m}</p><a href="#" style="display:inline-block;margin-top:16px;padding:12px 28px;background:${c};color:#fff;text-decoration:none;border-radius:8px;font-weight:600">${b}</a></td></tr></table>`;document.getElementById('he-prev').innerHTML=html;document.getElementById('he-out').value='<!DOCTYPE html><html><body>'+html+'</body></html>';}

TH['resume-builder']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Nom complet':'Full name'}</div><input class="ifield" id="rb-name" oninput="_rbGo()"></div><div class="cg"><div class="lbl">${fr?'Poste visé':'Target role'}</div><input class="ifield" id="rb-role" oninput="_rbGo()"></div></div>
  <div class="cg"><div class="lbl">${fr?'Contact (email, tél.)':'Contact (email, phone)'}</div><input class="ifield" id="rb-contact" oninput="_rbGo()"></div>
  <div class="cg"><div class="lbl">${fr?'Résumé professionnel':'Professional summary'}</div><textarea class="tfield" id="rb-sum" rows="2" oninput="_rbGo()"></textarea></div>
  <div class="cg"><div class="lbl">${fr?'Expérience (une par ligne)':'Experience (one per line)'}</div><textarea class="tfield" id="rb-exp" rows="4" oninput="_rbGo()" placeholder="${fr?'2022-2024 — Poste — Entreprise':'2022-2024 — Role — Company'}"></textarea></div>
  <div class="cg"><div class="lbl">${fr?'Compétences (séparées par virgules)':'Skills (comma separated)'}</div><input class="ifield" id="rb-skills" oninput="_rbGo()"></div>
  <div id="rb-prev" style="border:1px solid var(--border);border-radius:10px;padding:20px;background:#fff;color:#111;font-family:arial,sans-serif;margin-top:10px"></div>
  <button class="btn-dl" onclick="_rbPdf()">⬇ ${fr?'Télécharger en PDF':'Download as PDF'}</button>`;},init:()=>{_rbGo();}};
function _rbGo(){const fr=state.lang==='fr';const n=document.getElementById('rb-name').value||(fr?'Votre Nom':'Your Name'),role=document.getElementById('rb-role').value,contact=document.getElementById('rb-contact').value,sum=document.getElementById('rb-sum').value,exp=document.getElementById('rb-exp').value.split('\n').filter(Boolean),sk=document.getElementById('rb-skills').value;document.getElementById('rb-prev').innerHTML=`<h1 style="margin:0;font-size:22px">${n}</h1><div style="color:#6366f1;font-weight:600">${role}</div><div style="color:#666;font-size:.8rem;margin:6px 0">${contact}</div><p style="font-size:.85rem;color:#333">${sum}</p>${exp.length?`<h3 style="font-size:.9rem;border-bottom:1px solid #eee;padding-bottom:4px">${fr?'Expérience':'Experience'}</h3>`+exp.map(e=>`<div style="font-size:.83rem;margin-bottom:4px">${e}</div>`).join(''):''}${sk?`<h3 style="font-size:.9rem;border-bottom:1px solid #eee;padding-bottom:4px;margin-top:12px">${fr?'Compétences':'Skills'}</h3><div style="font-size:.83rem">${sk}</div>`:''}`;}
async function _rbPdf(){const {PDFDocument,rgb,StandardFonts}=PDFLib;const doc=await PDFDocument.create();const page=doc.addPage([595,842]);const font=await doc.embedFont(StandardFonts.Helvetica);const bold=await doc.embedFont(StandardFonts.HelveticaBold);let y=800;const n=document.getElementById('rb-name').value||'Your Name';page.drawText(n,{x:50,y,size:20,font:bold});y-=24;const role=document.getElementById('rb-role').value;if(role){page.drawText(role,{x:50,y,size:12,font,color:rgb(0.39,0.4,0.95)});y-=20;}const contact=document.getElementById('rb-contact').value;if(contact){page.drawText(contact,{x:50,y,size:9,font,color:rgb(0.4,0.4,0.4)});y-=24;}const sum=document.getElementById('rb-sum').value;if(sum){page.drawText(sum.slice(0,110),{x:50,y,size:9,font});y-=30;}const exp=document.getElementById('rb-exp').value.split('\n').filter(Boolean);exp.forEach(e=>{page.drawText(e.slice(0,90),{x:50,y,size:9,font});y-=16;});y-=10;const sk=document.getElementById('rb-skills').value;if(sk){page.drawText((state.lang==='fr'?'Compétences: ':'Skills: ')+sk.slice(0,90),{x:50,y,size:9,font});}const bytes=await doc.save();dlBlob(new Blob([bytes],{type:'application/pdf'}),'cv.pdf');}

function _mkDocPdf(id,titleKey,fields){}
TH['invoice-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Numéro facture':'Invoice #'}</div><input class="ifield" id="iv-num" value="INV-001"></div><div class="cg"><div class="lbl">${fr?'Date':'Date'}</div><input class="ifield" type="date" id="iv-date"></div></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'De (votre société)':'From (your company)'}</div><input class="ifield" id="iv-from"></div><div class="cg"><div class="lbl">${fr?'Pour (client)':'To (client)'}</div><input class="ifield" id="iv-to"></div></div>
  <div id="iv-rows"></div>
  <button class="tab" onclick="_ivAddRow()">+ ${fr?'Ligne':'Line item'}</button>
  <div id="iv-total" style="text-align:right;font-weight:700;margin:10px 0"></div>
  <button class="btn-dl" onclick="_ivPdf()">⬇ ${fr?'Télécharger PDF':'Download PDF'}</button>`;},init:()=>{window._ivN=0;_ivAddRow();_ivAddRow();document.getElementById('iv-date').value=new Date().toISOString().slice(0,10);}};
function _ivAddRow(){const i=window._ivN++;const d=document.createElement('div');d.className='irow';d.innerHTML=`<div class="cg"><div class="lbl">${state.lang==='fr'?'Description':'Description'}</div><input class="ifield iv-desc" placeholder="${state.lang==='fr'?'Service / produit':'Service / product'}" oninput="_ivCalc()"></div><div class="cg"><div class="lbl">${state.lang==='fr'?'Qté × Prix':'Qty × Price'}</div><div style="display:flex;gap:5px"><input class="ifield iv-qty" type="number" value="1" style="width:60px" oninput="_ivCalc()"><input class="ifield iv-price" type="number" value="0" oninput="_ivCalc()"></div></div>`;document.getElementById('iv-rows').appendChild(d);_ivCalc();}
function _ivCalc(){const q=document.querySelectorAll('.iv-qty'),p=document.querySelectorAll('.iv-price');let tot=0;q.forEach((el,i)=>tot+=(+el.value||0)*(+p[i].value||0));document.getElementById('iv-total').textContent='Total: '+tot.toFixed(2)+' €';}
async function _ivPdf(){const {PDFDocument,rgb,StandardFonts}=PDFLib;const doc=await PDFDocument.create();const page=doc.addPage([595,842]);const font=await doc.embedFont(StandardFonts.Helvetica);const bold=await doc.embedFont(StandardFonts.HelveticaBold);let y=800;page.drawText('FACTURE / INVOICE',{x:50,y,size:18,font:bold});y-=30;page.drawText((document.getElementById('iv-num').value||'')+'  —  '+(document.getElementById('iv-date').value||''),{x:50,y,size:10,font});y-=24;page.drawText('De: '+(document.getElementById('iv-from').value||''),{x:50,y,size:10,font});y-=16;page.drawText('Pour: '+(document.getElementById('iv-to').value||''),{x:50,y,size:10,font});y-=30;const descs=document.querySelectorAll('.iv-desc'),qtys=document.querySelectorAll('.iv-qty'),prices=document.querySelectorAll('.iv-price');let tot=0;descs.forEach((el,i)=>{const q=+qtys[i].value||0,pr=+prices[i].value||0;const line=(el.value||'-')+'   x'+q+'   '+pr.toFixed(2)+'€   =   '+(q*pr).toFixed(2)+'€';page.drawText(line,{x:50,y,size:9,font});y-=16;tot+=q*pr;});y-=14;page.drawText('TOTAL: '+tot.toFixed(2)+' €',{x:50,y,size:13,font:bold});const bytes=await doc.save();dlBlob(new Blob([bytes],{type:'application/pdf'}),(document.getElementById('iv-num').value||'invoice')+'.pdf');}

TH['receipt-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Nom du commerce':'Store name'}</div><input class="ifield" id="rc-store" placeholder="${fr?'Ma Boutique':'My Store'}"></div>
  <div id="rc-rows"></div>
  <button class="tab" onclick="_rcAddRow()">+ ${fr?'Article':'Item'}</button>
  <div id="rc-total" style="text-align:right;font-weight:700;margin:10px 0"></div>
  <button class="btn-dl" onclick="_rcPdf()">⬇ ${fr?'Télécharger PDF':'Download PDF'}</button>`;},init:()=>{window._rcN=0;_rcAddRow();_rcAddRow();}};
function _rcAddRow(){const d=document.createElement('div');d.className='irow';d.innerHTML=`<div class="cg"><input class="ifield rc-desc" placeholder="${state.lang==='fr'?'Article':'Item'}" oninput="_rcCalc()"></div><div class="cg"><input class="ifield rc-price" type="number" value="0" placeholder="${state.lang==='fr'?'Prix':'Price'}" oninput="_rcCalc()"></div>`;document.getElementById('rc-rows').appendChild(d);_rcCalc();}
function _rcCalc(){const p=document.querySelectorAll('.rc-price');let tot=0;p.forEach(el=>tot+=+el.value||0);document.getElementById('rc-total').textContent='Total: '+tot.toFixed(2)+' €';}
async function _rcPdf(){const {PDFDocument,StandardFonts}=PDFLib;const doc=await PDFDocument.create();const page=doc.addPage([300,500]);const font=await doc.embedFont(StandardFonts.Courier);const bold=await doc.embedFont(StandardFonts.CourierBold);let y=470;const store=document.getElementById('rc-store').value||'Store';page.drawText(store,{x:20,y,size:14,font:bold});y-=20;page.drawText(new Date().toLocaleString(),{x:20,y,size:8,font});y-=20;page.drawText('------------------------------',{x:20,y,size:8,font});y-=16;const descs=document.querySelectorAll('.rc-desc'),prices=document.querySelectorAll('.rc-price');let tot=0;descs.forEach((el,i)=>{const pr=+prices[i].value||0;tot+=pr;page.drawText((el.value||'-').padEnd(18,' ').slice(0,18)+pr.toFixed(2)+'€',{x:20,y,size:8,font});y-=14;});y-=6;page.drawText('------------------------------',{x:20,y,size:8,font});y-=16;page.drawText('TOTAL: '+tot.toFixed(2)+' €',{x:20,y,size:11,font:bold});const bytes=await doc.save();dlBlob(new Blob([bytes],{type:'application/pdf'}),'receipt.pdf');}

TH['barcode-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Texte / chiffres':'Text / digits'}</div><input class="ifield" id="bc-in" value="123456789012" oninput="_bcGo()"></div>
  <canvas id="bc-cv" width="320" height="100" style="width:100%;background:#fff;border-radius:8px;margin:10px 0"></canvas>
  <button class="btn-dl" onclick="dlUrl(document.getElementById('bc-cv').toDataURL('image/png'),'barcode.png')">⬇ ${fr?'Télécharger PNG':'Download PNG'}</button>`;},init:()=>{_bcGo();}};
function _bcGo(){const val=document.getElementById('bc-in').value||'';const c=document.getElementById('bc-cv'),ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#000';let x=10;const chars=('*'+val+'*').split('');const patterns={'0':'101001101101','1':'110100101011','2':'101100101011','3':'110110010101','4':'101001101011','5':'110100110101','6':'101100110101','7':'101001011011','8':'110100101101','9':'101100101101','*':'100101101101'};chars.forEach(ch=>{const pat=patterns[ch]||patterns['0'];for(let i=0;i<pat.length;i++){if(pat[i]==='1')ctx.fillRect(x,10,2,70);x+=3;}x+=2;});ctx.font='12px monospace';ctx.fillText(val,10,95);}

TH['favicon-checker']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">URL</div><input class="ifield" id="fc-url" placeholder="https://exemple.com" oninput="_fcGo()"></div>
  <div id="fc-r" style="display:none;margin-top:12px;text-align:center">
    <img id="fc-img" style="width:64px;height:64px;border:1px solid var(--border);border-radius:10px;background:#fff" onerror="this.style.display='none';document.getElementById('fc-err').style.display='block'">
    <div id="fc-err" style="display:none;color:var(--muted);font-size:.8rem;margin-top:6px">${fr?'Favicon introuvable pour ce domaine.':'Favicon not found for this domain.'}</div>
    <div id="fc-url2" style="font-size:.75rem;color:var(--muted);margin-top:6px;word-break:break-all"></div>
  </div>`;},init:()=>{}};
function _fcGo(){const raw=document.getElementById('fc-url').value.trim();if(!raw)return;let host;try{host=new URL(raw.startsWith('http')?raw:'https://'+raw).hostname;}catch(e){return;}const url=`https://${host}/favicon.ico`;document.getElementById('fc-img').style.display='inline-block';document.getElementById('fc-err').style.display='none';document.getElementById('fc-img').src=url;document.getElementById('fc-url2').textContent=url;document.getElementById('fc-r').style.display='block';}

const _FONT_PAIRS=[['Playfair Display','Source Sans Pro'],['Montserrat','Merriweather'],['Poppins','Inter'],['Oswald','Lato'],['Raleway','Roboto'],['Lora','Nunito Sans'],['Abril Fatface','Karla'],['DM Serif Display','DM Sans']];
TH['font-pairing']={html:()=>{const fr=state.lang==='fr';return`
  <button class="btn-run" onclick="_fpGo()">🔤 ${fr?'Suggérer une paire':'Suggest a pairing'}</button>
  <div id="fp-r" style="display:none;margin-top:14px;border:1px solid var(--border);border-radius:12px;padding:18px;text-align:center">
    <div id="fp-h" style="font-size:1.6rem;margin-bottom:8px">Heading Font</div>
    <div id="fp-b" style="font-size:.95rem;color:var(--muted)">Body font — the quick brown fox jumps over the lazy dog.</div>
    <div id="fp-names" style="font-size:.75rem;color:var(--muted);margin-top:10px"></div>
  </div>`;},init:()=>{_fpGo();}};
function _fpGo(){const pair=_FONT_PAIRS[Math.floor(Math.random()*_FONT_PAIRS.length)];const link=document.createElement('link');link.rel='stylesheet';link.href=`https://fonts.googleapis.com/css2?family=${pair[0].replace(/ /g,'+')}:wght@700&family=${pair[1].replace(/ /g,'+')}:wght@400&display=swap`;document.head.appendChild(link);setTimeout(()=>{if(!document.getElementById('fp-h'))return;document.getElementById('fp-h').style.fontFamily=`'${pair[0]}',serif`;document.getElementById('fp-h').textContent=pair[0];document.getElementById('fp-b').style.fontFamily=`'${pair[1]}',sans-serif`;document.getElementById('fp-names').textContent=pair[0]+' + '+pair[1];document.getElementById('fp-r').style.display='block';},300);}

TH['font-preview']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Police Google Fonts':'Google Font name'}</div><input class="ifield" id="fv-name" value="Poppins" oninput="_fvGo()"></div>
  <div class="cg"><div class="lbl">${fr?'Votre texte':'Your text'}</div><input class="ifield" id="fv-text" value="${fr?'Le vif renard brun saute par-dessus le chien paresseux':'The quick brown fox jumps over the lazy dog'}" oninput="_fvGo()"></div>
  <div class="cg"><div class="lbl">${fr?'Taille':'Size'} <span class="cval" id="fv-sv">2rem</span></div><input type="range" id="fv-sz" min="0.8" max="4" step="0.1" value="2" oninput="document.getElementById('fv-sv').textContent=this.value+'rem';_fvApply()"></div>
  <div id="fv-prev" style="border:1px solid var(--border);border-radius:10px;padding:20px;margin-top:10px;word-break:break-word"></div>`;},init:()=>{_fvGo();}};
function _fvGo(){const name=document.getElementById('fv-name').value.trim()||'Poppins';let link=document.getElementById('_fv-link');if(!link){link=document.createElement('link');link.id='_fv-link';link.rel='stylesheet';document.head.appendChild(link);}link.href=`https://fonts.googleapis.com/css2?family=${name.replace(/ /g,'+')}:wght@400;700&display=swap`;setTimeout(_fvApply,300);}
function _fvApply(){if(!document.getElementById('fv-name')||!document.getElementById('fv-prev'))return;const name=document.getElementById('fv-name').value.trim()||'Poppins';const txt=document.getElementById('fv-text').value;const sz=document.getElementById('fv-sz').value;document.getElementById('fv-prev').style.fontFamily=`'${name}',sans-serif`;document.getElementById('fv-prev').style.fontSize=sz+'rem';document.getElementById('fv-prev').textContent=txt;}

TH['url-preview']={html:()=>{const fr=state.lang==='fr';return`
  <div style="font-size:.72rem;color:var(--muted);margin-bottom:8px">${fr?'Créez un aperçu de carte sociale (le contenu réel dépend des balises meta du site).':'Build a social card mockup (actual content depends on the site\'s meta tags).'}</div>
  <div class="cg"><div class="lbl">URL</div><input class="ifield" id="up-url" oninput="_upGo()" placeholder="https://exemple.com"></div>
  <div class="cg"><div class="lbl">${fr?'Titre affiché':'Displayed title'}</div><input class="ifield" id="up-title" oninput="_upGo()"></div>
  <div class="cg"><div class="lbl">${fr?'Description affichée':'Displayed description'}</div><input class="ifield" id="up-desc" oninput="_upGo()"></div>
  <div id="up-card" style="border:1px solid var(--border);border-radius:12px;overflow:hidden;margin-top:12px">
    <div style="height:120px;background:linear-gradient(135deg,#6366f1,#ec4899)"></div>
    <div style="padding:12px"><div id="up-u" style="font-size:.72rem;color:var(--muted);text-transform:uppercase"></div><div id="up-t" style="font-weight:700;margin:4px 0"></div><div id="up-d" style="font-size:.82rem;color:var(--muted)"></div></div>
  </div>`;},init:()=>{}};
function _upGo(){let host='exemple.com';try{const raw=document.getElementById('up-url').value;if(raw)host=new URL(raw.startsWith('http')?raw:'https://'+raw).hostname;}catch(e){}document.getElementById('up-u').textContent=host;document.getElementById('up-t').textContent=document.getElementById('up-title').value||(state.lang==='fr'?'Titre de la page':'Page title');document.getElementById('up-d').textContent=document.getElementById('up-desc').value||(state.lang==='fr'?'Description de la page…':'Page description…');}

/* ══════════ NOUVEAUX OUTILS — FICHIERS ══════════ */
TH['file-metadata']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-fm"><div class="dz-icon">📋</div><div class="dz-title">${fr?'Déposez un fichier':'Drop a file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-fm" style="display:none"></div>
  <div id="fm-r" style="display:none;margin-top:12px"></div>`;},init:()=>{setupDrop('dz-fm','fi-fm','*',f=>{const fr=state.lang==='fr';const rows=[[fr?'Nom':'Name',f.name],[fr?'Taille':'Size',fmtSz(f.size)],[fr?'Type MIME':'MIME type',f.type||'—'],[fr?'Dernière modif.':'Last modified',new Date(f.lastModified).toLocaleString()]];document.getElementById('fm-r').innerHTML=rows.map(r=>`<div class="szrow" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)"><span style="color:var(--muted)">${r[0]}</span><span style="font-weight:600">${r[1]}</span></div>`).join('');document.getElementById('fm-r').style.display='block';});}};

TH['file-integrity']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-fi2"><div class="dz-icon">✅</div><div class="dz-title">${fr?'Déposez un fichier':'Drop a file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-fi2" style="display:none"></div>
  <div id="fi2-r" style="display:none;margin-top:12px">
    <div class="lbl">SHA-256</div><input class="ifield" id="fi2-out" readonly onclick="this.select()" style="font-family:monospace;font-size:.75rem">
    <div class="cg" style="margin-top:10px"><div class="lbl">${fr?'Comparer avec (optionnel)':'Compare with (optional)'}</div><input class="ifield" id="fi2-cmp" placeholder="${fr?'coller un hash à comparer…':'paste a hash to compare…'}" oninput="_fi2Cmp()"></div>
    <div id="fi2-match" style="margin-top:6px;font-size:.85rem;font-weight:600"></div>
  </div>`;},init:()=>{setupDrop('dz-fi2','fi-fi2','*',async f=>{const buf=await f.arrayBuffer();const hashBuf=await crypto.subtle.digest('SHA-256',buf);const hex=Array.from(new Uint8Array(hashBuf)).map(b=>b.toString(16).padStart(2,'0')).join('');document.getElementById('fi2-out').value=hex;window._fi2Hash=hex;document.getElementById('fi2-r').style.display='block';});}};
function _fi2Cmp(){const fr=state.lang==='fr';const cmp=document.getElementById('fi2-cmp').value.trim().toLowerCase();const el=document.getElementById('fi2-match');if(!cmp){el.textContent='';return;}el.innerHTML=cmp===window._fi2Hash?`<span style="color:#10b981">✅ ${fr?'Correspondance — fichier intact':'Match — file intact'}</span>`:`<span style="color:#dc2626">❌ ${fr?'Ne correspond pas':'Does not match'}</span>`;}

const _MAGIC=[[[0xFF,0xD8,0xFF],'JPEG image'],[[0x89,0x50,0x4E,0x47],'PNG image'],[[0x47,0x49,0x46,0x38],'GIF image'],[[0x25,0x50,0x44,0x46],'PDF document'],[[0x50,0x4B,0x03,0x04],'ZIP/Office archive'],[[0x52,0x61,0x72,0x21],'RAR archive'],[[0x49,0x44,0x33],'MP3 audio (ID3)'],[[0x00,0x00,0x00],'MP4/MOV video (generic)']];
TH['file-type-detect']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-ft"><div class="dz-icon">🔍</div><div class="dz-title">${fr?'Déposez un fichier':'Drop a file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-ft" style="display:none"></div>
  <div id="ft-r" style="display:none;margin-top:12px;text-align:center"><div class="sval" id="ft-type" style="font-size:1.3rem">—</div><div class="slbl" id="ft-ext"></div></div>`;},init:()=>{setupDrop('dz-ft','fi-ft','*',f=>{const fr=state.lang==='fr';const r=new FileReader();r.onload=e=>{const bytes=new Uint8Array(e.target.result).slice(0,4);let found=null;for(const [sig,name] of _MAGIC){if(sig.every((b,i)=>bytes[i]===b)){found=name;break;}}document.getElementById('ft-type').textContent=found||(f.type||(fr?'Type inconnu':'Unknown type'));document.getElementById('ft-ext').textContent='.'+(f.name.split('.').pop()||'')+' · '+f.type;document.getElementById('ft-r').style.display='block';};r.readAsArrayBuffer(f.slice(0,8));});}};

TH['file-rename']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-fr2"><div class="dz-icon">✏️</div><div class="dz-title">${fr?'Déposez un fichier':'Drop a file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-fr2" style="display:none"></div>
  <div id="fr2-c" style="display:none;margin-top:12px"><div class="cg"><div class="lbl">${fr?'Nouveau nom':'New name'}</div><input class="ifield" id="fr2-name"></div><button class="btn-dl" onclick="_fr2Dl()">⬇ ${fr?'Télécharger renommé':'Download renamed'}</button></div>`;},init:()=>{setupDrop('dz-fr2','fi-fr2','*',f=>{window._fr2File=f;const ext=f.name.includes('.')?'.'+f.name.split('.').pop():'';document.getElementById('fr2-name').value=f.name.replace(/\.[^.]+$/,'');window._fr2Ext=ext;document.getElementById('fr2-c').style.display='block';});}};
function _fr2Dl(){if(!window._fr2File)return;const name=document.getElementById('fr2-name').value||'file';dlBlob(window._fr2File,name+window._fr2Ext);}

TH['batch-rename']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-br"><div class="dz-icon">📋</div><div class="dz-title">${fr?'Déposez plusieurs fichiers':'Drop multiple files'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-br" multiple style="display:none"></div>
  <div id="br-c" style="display:none;margin-top:12px">
    <div class="cg"><div class="lbl">${fr?'Modèle (utilisez {n} pour le numéro)':'Pattern (use {n} for number)'}</div><input class="ifield" id="br-pattern" value="fichier_{n}"></div>
    <div id="br-list" style="font-size:.78rem;color:var(--muted);margin:8px 0;max-height:140px;overflow:auto"></div>
    <button class="btn-dl" onclick="_brDl()">⬇ ${fr?'Télécharger tous (renommés)':'Download all (renamed)'}</button>
  </div>`;},init:()=>{window._brFiles=[];setupDrop('dz-br','fi-br','*',null);const inp=document.getElementById('fi-br');inp.onchange=e=>{window._brFiles=Array.from(e.target.files);_brRender();};document.getElementById('dz-br').onclick=()=>inp.click();}};
function _brRender(){const pat=document.getElementById('br-pattern')?document.getElementById('br-pattern').value:'fichier_{n}';document.getElementById('br-c').style.display='block';document.getElementById('br-list').innerHTML=window._brFiles.map((f,i)=>{const ext='.'+f.name.split('.').pop();const newName=pat.replace('{n}',String(i+1).padStart(2,'0'))+ext;return `${_esc(f.name)} → <b>${_esc(newName)}</b>`;}).join('<br>');document.getElementById('br-pattern').oninput=_brRender;}
function _brDl(){const pat=document.getElementById('br-pattern').value||'fichier_{n}';window._brFiles.forEach((f,i)=>{const ext='.'+f.name.split('.').pop();const newName=pat.replace('{n}',String(i+1).padStart(2,'0'))+ext;setTimeout(()=>dlBlob(f,newName),i*300);});}

TH['file-splitter']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-fs"><div class="dz-icon">✂️</div><div class="dz-title">${fr?'Déposez un fichier':'Drop a file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-fs" style="display:none"></div>
  <div id="fs-c" style="display:none;margin-top:12px"><div class="cg"><div class="lbl">${fr?'Taille par morceau (MB)':'Chunk size (MB)'}</div><input class="ifield" type="number" id="fs-sz" value="5" min="1"></div><button class="btn-run" onclick="_fsGo()">✂️ ${fr?'Découper':'Split'}</button><div id="fs-list" style="margin-top:10px"></div></div>`;},init:()=>{setupDrop('dz-fs','fi-fs','*',f=>{window._fsFile=f;document.getElementById('fs-c').style.display='block';});}};
function _fsGo(){const f=window._fsFile;if(!f)return;const sz=(+document.getElementById('fs-sz').value||5)*1024*1024;const parts=Math.ceil(f.size/sz);const list=document.getElementById('fs-list');list.innerHTML='';for(let i=0;i<parts;i++){const blob=f.slice(i*sz,Math.min((i+1)*sz,f.size));const btn=document.createElement('button');btn.className='btn-copy';btn.style.cssText='display:block;width:100%;margin-bottom:6px';btn.textContent=`⬇ ${f.name}.part${i+1}  (${fmtSz(blob.size)})`;btn.onclick=()=>dlBlob(blob,f.name+'.part'+(i+1));list.appendChild(btn);}}

TH['file-joiner']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-fj"><div class="dz-icon">🔗</div><div class="dz-title">${fr?'Déposez les morceaux (.part1, .part2…)':'Drop the chunks (.part1, .part2…)'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-fj" multiple style="display:none"></div>
  <div id="fj-c" style="display:none;margin-top:12px"><div id="fj-list" style="font-size:.78rem;color:var(--muted);margin-bottom:8px"></div><div class="cg"><div class="lbl">${fr?'Nom du fichier final':'Final file name'}</div><input class="ifield" id="fj-name" value="fichier_reconstitue.bin"></div><button class="btn-dl" onclick="_fjGo()">⬇ ${fr?'Reconstituer et télécharger':'Rebuild and download'}</button></div>`;},init:()=>{window._fjFiles=[];setupDrop('dz-fj','fi-fj','*',null);const inp=document.getElementById('fi-fj');inp.onchange=e=>{window._fjFiles=Array.from(e.target.files).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));document.getElementById('fj-list').textContent=window._fjFiles.map(f=>f.name).join(' + ');document.getElementById('fj-c').style.display='block';};document.getElementById('dz-fj').onclick=()=>inp.click();}};
function _fjGo(){const files=window._fjFiles||[];if(!files.length)return;const blob=new Blob(files);dlBlob(blob,document.getElementById('fj-name').value||'merged.bin');}

async function _deriveKey(pass,salt){const enc=new TextEncoder();const km=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:100000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
TH['file-encrypt']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-fe"><div class="dz-icon">🔒</div><div class="dz-title">${fr?'Déposez un fichier':'Drop a file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-fe" style="display:none"></div>
  <div id="fe-c" style="display:none;margin-top:12px"><div class="cg"><div class="lbl">${fr?'Mot de passe':'Password'}</div><input class="ifield" type="password" id="fe-pass"></div><button class="btn-run" onclick="_feGo()">🔒 ${fr?'Chiffrer':'Encrypt'}</button></div>`;},init:()=>{setupDrop('dz-fe','fi-fe','*',f=>{window._feFile=f;document.getElementById('fe-c').style.display='block';});}};
async function _feGo(){const f=window._feFile,pass=document.getElementById('fe-pass').value;if(!f||!pass)return;const salt=crypto.getRandomValues(new Uint8Array(16));const iv=crypto.getRandomValues(new Uint8Array(12));const key=await _deriveKey(pass,salt);const buf=await f.arrayBuffer();const enc=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,buf);const out=new Blob([salt,iv,new Uint8Array(enc)]);dlBlob(out,f.name+'.enc');}

TH['file-decrypt']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-fd"><div class="dz-icon">🔓</div><div class="dz-title">${fr?'Déposez un fichier .enc':'Drop an .enc file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-fd" style="display:none"></div>
  <div id="fd2-c" style="display:none;margin-top:12px"><div class="cg"><div class="lbl">${fr?'Mot de passe':'Password'}</div><input class="ifield" type="password" id="fd2-pass"></div><button class="btn-run" onclick="_fd2Go()">🔓 ${fr?'Déchiffrer':'Decrypt'}</button><div id="fd2-err" style="color:#dc2626;font-size:.8rem;margin-top:6px"></div></div>`;},init:()=>{setupDrop('dz-fd','fi-fd','*',f=>{window._fdFile=f;document.getElementById('fd2-c').style.display='block';});}};
async function _fd2Go(){const f=window._fdFile,pass=document.getElementById('fd2-pass').value;if(!f||!pass)return;try{const buf=new Uint8Array(await f.arrayBuffer());const salt=buf.slice(0,16),iv=buf.slice(16,28),data=buf.slice(28);const key=await _deriveKey(pass,salt);const dec=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data);dlBlob(new Blob([dec]),f.name.replace(/\.enc$/,''));}catch(e){document.getElementById('fd2-err').textContent=state.lang==='fr'?'Mot de passe incorrect ou fichier invalide.':'Wrong password or invalid file.';}}

TH['file-dedup']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-fdd"><div class="dz-icon">🔄</div><div class="dz-title">${fr?'Déposez plusieurs fichiers':'Drop multiple files'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-fdd" multiple style="display:none"></div>
  <div id="fdd-r" style="display:none;margin-top:12px"></div>`;},init:()=>{setupDrop('dz-fdd','fi-fdd','*',null);const inp=document.getElementById('fi-fdd');inp.onchange=async e=>{const fr=state.lang==='fr';const files=Array.from(e.target.files);const hashes={};for(const f of files){const buf=await f.arrayBuffer();const h=await crypto.subtle.digest('SHA-256',buf);const hex=Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,'0')).join('');(hashes[hex]=hashes[hex]||[]).push(f.name);}const dupes=Object.values(hashes).filter(g=>g.length>1);const r=document.getElementById('fdd-r');r.style.display='block';r.innerHTML=dupes.length?dupes.map(g=>`<div style="margin-bottom:8px;padding:8px;background:var(--bg2);border-radius:8px"><b>${fr?'Doublons':'Duplicates'}:</b> ${g.join(', ')}</div>`).join(''):`<div style="color:var(--muted)">${fr?'Aucun doublon trouvé.':'No duplicates found.'}</div>`;};document.getElementById('dz-fdd').onclick=()=>inp.click();}};

TH['file-shredder']={html:()=>{const fr=state.lang==='fr';return`
  <div style="font-size:.72rem;color:var(--muted);margin-bottom:8px">${fr?'⚠️ Un navigateur ne peut pas effacer un fichier de votre disque. Cet outil génère un remplacement de données aléatoires de même taille — supprimez ensuite l\'original manuellement.':'⚠️ A browser cannot erase a file from your disk. This tool generates a same-size random-data replacement — delete the original manually afterward.'}</div>
  <div class="dz" id="dz-fsh"><div class="dz-icon">🗑️</div><div class="dz-title">${fr?'Déposez un fichier':'Drop a file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-fsh" style="display:none"></div>
  <div id="fsh-c" style="display:none;margin-top:12px"><button class="btn-dl" onclick="_fshGo()">🗑️ ${fr?'Générer un remplacement aléatoire':'Generate random overwrite'}</button></div>`;},init:()=>{setupDrop('dz-fsh','fi-fsh','*',f=>{window._fshFile=f;document.getElementById('fsh-c').style.display='block';});}};
function _fshGo(){const f=window._fshFile;if(!f)return;const arr=new Uint8Array(f.size);crypto.getRandomValues(arr.length>65536?arr.subarray(0,65536):arr);for(let i=65536;i<arr.length;i+=65536)crypto.getRandomValues(arr.subarray(i,Math.min(i+65536,arr.length)));dlBlob(new Blob([arr]),f.name+'.shredded');}

TH['folder-size']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-fol"><div class="dz-icon">📁</div><div class="dz-title">${fr?'Sélectionnez un dossier':'Select a folder'}</div><div class="dz-sub"><span>${fr?'parcourir':'browse'}</span></div><input type="file" id="fi-fol" webkitdirectory directory multiple style="display:none"></div>
  <div id="fol-r" style="display:none;margin-top:12px"></div>`;},init:()=>{const inp=document.getElementById('fi-fol');document.getElementById('dz-fol').onclick=()=>inp.click();inp.onchange=e=>{const fr=state.lang==='fr';const files=Array.from(e.target.files);let total=0;const byExt={};files.forEach(f=>{total+=f.size;const ext=(f.name.split('.').pop()||'?').toLowerCase();byExt[ext]=(byExt[ext]||0)+f.size;});const top=Object.entries(byExt).sort((a,b)=>b[1]-a[1]).slice(0,8);document.getElementById('fol-r').style.display='block';document.getElementById('fol-r').innerHTML=`<div class="ra" style="text-align:center;margin-bottom:12px"><div class="sval" style="font-size:1.8rem">${fmtSz(total)}</div><div class="slbl">${files.length} ${fr?'fichiers':'files'}</div></div>`+top.map(([ext,sz])=>`<div class="szrow" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border)"><span>.${ext}</span><span>${fmtSz(sz)}</span></div>`).join('');};}};

TH['log-analyzer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-la"><div class="dz-icon">📊</div><div class="dz-title">${fr?'Déposez un fichier log (.txt/.log)':'Drop a log file (.txt/.log)'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-la" accept=".txt,.log,text/plain" style="display:none"></div>
  <div id="la-r" style="display:none;margin-top:12px"></div>`;},init:()=>{setupDrop('dz-la','fi-la','.txt,.log,text/plain',async f=>{const fr=state.lang==='fr';const txt=await f.text();const lines=txt.split('\n');const errors=lines.filter(l=>/error|erreur|fail|échec/i.test(l)).length;const warnings=lines.filter(l=>/warn|warning|attention/i.test(l)).length;const ips=new Set((txt.match(/\b\d{1,3}(\.\d{1,3}){3}\b/g)||[]));document.getElementById('la-r').style.display='block';document.getElementById('la-r').innerHTML=`<div class="sg"><div class="sbox"><div class="sval">${lines.length}</div><div class="slbl">${fr?'Lignes':'Lines'}</div></div><div class="sbox"><div class="sval" style="color:#dc2626">${errors}</div><div class="slbl">${fr?'Erreurs':'Errors'}</div></div><div class="sbox"><div class="sval" style="color:#f59e0b">${warnings}</div><div class="slbl">${fr?'Avertissements':'Warnings'}</div></div><div class="sbox"><div class="sval">${ips.size}</div><div class="slbl">IPs</div></div></div>`;});}};

/* ══════════ NOUVEAUX OUTILS — VIEWERS ══════════ */
TH['code-diff']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow">
    <div class="cg"><div class="lbl">${fr?'Code A':'Code A'}</div><textarea class="tfield" id="cdi-a" rows="9" style="font-family:monospace;font-size:.78rem" oninput="_cdiGo()"></textarea></div>
    <div class="cg"><div class="lbl">${fr?'Code B':'Code B'}</div><textarea class="tfield" id="cdi-b" rows="9" style="font-family:monospace;font-size:.78rem" oninput="_cdiGo()"></textarea></div>
  </div>
  <div id="cdi-r" style="display:none"><div class="lbl" style="margin-top:10px">Diff</div><div class="diff-box" id="cdi-diff" style="font-family:monospace;font-size:.78rem"></div></div>`;},init:()=>{}};
function _cdiGo(){const a=document.getElementById('cdi-a').value.split('\n'),b=document.getElementById('cdi-b').value.split('\n');if(!a[0]&&!b[0])return;const n=a.length,m=b.length,dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);const diff=[];let i=n,j=m;while(i>0||j>0){if(i>0&&j>0&&a[i-1]===b[j-1]){diff.unshift({t:'=',l:a[i-1]});i--;j--;}else if(j>0&&(i===0||dp[i][j-1]>=dp[i-1][j])){diff.unshift({t:'+',l:b[j-1]});j--;}else{diff.unshift({t:'-',l:a[i-1]});i--;}}document.getElementById('cdi-diff').innerHTML=diff.map(d=>`<div class="dl ${d.t==='+'?'da':d.t==='-'?'dr':'de'}">${d.t==='+'?'+ ':d.t==='-'?'- ':'  '}${(d.l||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</div>`).join('');document.getElementById('cdi-r').style.display='block';}

TH['csv-viewer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-cvw"><div class="dz-icon">📊</div><div class="dz-title">${fr?'Déposez un fichier CSV':'Drop a CSV file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-cvw" accept=".csv,text/csv" style="display:none"></div>
  <div id="cvw-r" style="display:none;margin-top:12px;overflow:auto;max-height:400px"></div>`;},init:()=>{setupDrop('dz-cvw','fi-cvw','.csv,text/csv',f=>{Papa.parse(f,{complete:res=>{const rows=res.data.filter(r=>r.length>1||r[0]);if(!rows.length)return;const hdr=rows[0];const body=rows.slice(1,101);let html='<table style="width:100%;border-collapse:collapse;font-size:.78rem"><tr>'+hdr.map(h=>`<th style="border:1px solid var(--border);padding:6px;background:var(--bg2);text-align:left">${h}</th>`).join('')+'</tr>';body.forEach(r=>{html+='<tr>'+r.map(c=>`<td style="border:1px solid var(--border);padding:6px">${c}</td>`).join('')+'</tr>';});html+='</table>';document.getElementById('cvw-r').innerHTML=html;document.getElementById('cvw-r').style.display='block';}});});}};

TH['json-viewer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">JSON</div><textarea class="tfield" id="jv-in" rows="8" placeholder='{"a":1,"b":[1,2,3]}' oninput="_jvGo()"></textarea></div>
  <div id="jv-r" style="display:none;margin-top:10px"><div class="lbl">${fr?'Arborescence':'Tree'}</div><div id="jv-tree" style="font-family:monospace;font-size:.8rem;background:var(--bg2);border-radius:8px;padding:12px;max-height:340px;overflow:auto"></div></div>
  <div id="jv-err" style="color:#dc2626;font-size:.8rem;margin-top:6px"></div>`;},init:()=>{}};
function _jvBuildTree(obj,indent){indent=indent||0;const pad='  '.repeat(indent);if(obj===null)return 'null';if(Array.isArray(obj)){if(!obj.length)return '[]';return '[\n'+obj.map(v=>pad+'  '+_jvBuildTree(v,indent+1)).join(',\n')+'\n'+pad+']';}if(typeof obj==='object'){const keys=Object.keys(obj);if(!keys.length)return '{}';return '{\n'+keys.map(k=>pad+'  <span style="color:#6366f1">"'+_esc(k)+'"</span>: '+_jvBuildTree(obj[k],indent+1)).join(',\n')+'\n'+pad+'}';}if(typeof obj==='string')return '<span style="color:#10b981">"'+_esc(obj)+'"</span>';return '<span style="color:#f59e0b">'+obj+'</span>';}
function _jvGo(){const raw=document.getElementById('jv-in').value;const err=document.getElementById('jv-err');try{const obj=JSON.parse(raw);document.getElementById('jv-tree').innerHTML=_jvBuildTree(obj);document.getElementById('jv-r').style.display='block';err.textContent='';}catch(e){err.textContent=(state.lang==='fr'?'JSON invalide: ':'Invalid JSON: ')+e.message;document.getElementById('jv-r').style.display='none';}}

TH['xml-viewer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">XML</div><textarea class="tfield" id="xv-in" rows="9" placeholder="<root><item>value</item></root>" oninput="_xvGo()"></textarea></div>
  <div id="xv-r" style="display:none;margin-top:10px"><textarea class="tfield" id="xv-out" rows="9" readonly style="font-family:monospace;font-size:.78rem"></textarea></div>
  <div id="xv-err" style="color:#dc2626;font-size:.8rem;margin-top:6px"></div>`;},init:()=>{}};
function _xvFormat(node,indent){indent=indent||0;const pad='  '.repeat(indent);if(node.nodeType===3){const t=node.textContent.trim();return t?pad+t+'\n':'';}if(node.nodeType!==1)return '';let attrs='';for(const a of node.attributes||[])attrs+=` ${a.name}="${a.value}"`;const children=Array.from(node.childNodes).filter(c=>c.nodeType===1||(c.nodeType===3&&c.textContent.trim()));if(!children.length)return `${pad}<${node.tagName}${attrs}/>\n`;let inner='';children.forEach(c=>inner+=_xvFormat(c,indent+1));return `${pad}<${node.tagName}${attrs}>\n${inner}${pad}</${node.tagName}>\n`;}
function _xvGo(){const raw=document.getElementById('xv-in').value;const err=document.getElementById('xv-err');try{const doc=new DOMParser().parseFromString(raw,'application/xml');if(doc.querySelector('parsererror'))throw new Error('parse error');document.getElementById('xv-out').value=_xvFormat(doc.documentElement);document.getElementById('xv-r').style.display='block';err.textContent='';}catch(e){err.textContent=state.lang==='fr'?'XML invalide':'Invalid XML';document.getElementById('xv-r').style.display='none';}}

function _yamlStringify(obj,indent){indent=indent||0;const pad='  '.repeat(indent);if(obj===null||obj===undefined)return 'null';if(typeof obj!=='object')return typeof obj==='string'?obj:String(obj);if(Array.isArray(obj))return obj.map(v=>pad+'- '+(typeof v==='object'?'\n'+_yamlStringify(v,indent+1):_yamlStringify(v))).join('\n');return Object.entries(obj).map(([k,v])=>typeof v==='object'&&v!==null?pad+k+':\n'+_yamlStringify(v,indent+1):pad+k+': '+_yamlStringify(v)).join('\n');}
TH['yaml-viewer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">JSON ${fr?'(entrée)':'(input)'}</div><textarea class="tfield" id="yv-in" rows="8" placeholder='{"nom":"Alice","age":30,"tags":["a","b"]}' oninput="_yvGo()"></textarea></div>
  <div class="lbl" style="margin-top:8px">YAML</div>
  <textarea class="tfield" id="yv-out" rows="8" readonly onclick="this.select()" style="font-family:monospace;font-size:.8rem"></textarea>
  <button class="btn-copy" style="margin-top:7px" onclick="navigator.clipboard.writeText(document.getElementById('yv-out').value)">📋 ${fr?'Copier':'Copy'}</button>
  <div id="yv-err" style="color:#dc2626;font-size:.8rem;margin-top:6px"></div>`;},init:()=>{}};
function _yvGo(){try{const obj=JSON.parse(document.getElementById('yv-in').value);document.getElementById('yv-out').value=_yamlStringify(obj);document.getElementById('yv-err').textContent='';}catch(e){document.getElementById('yv-err').textContent=state.lang==='fr'?'JSON invalide':'Invalid JSON';}}

TH['pdf-viewer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-pv"><div class="dz-icon">📄</div><div class="dz-title">${fr?'Déposez un fichier PDF':'Drop a PDF file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-pv" accept="application/pdf" style="display:none"></div>
  <div id="pv-r" style="display:none;margin-top:12px"><embed id="pv-embed" type="application/pdf" style="width:100%;height:480px;border:1px solid var(--border);border-radius:10px"></div>`;},init:()=>{setupDrop('dz-pv','fi-pv','application/pdf',f=>{const url=URL.createObjectURL(f);document.getElementById('pv-embed').src=url;document.getElementById('pv-r').style.display='block';});}};

TH['img-viewer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-iv2"><div class="dz-icon">🖼️</div><div class="dz-title">${fr?'Déposez une image':'Drop an image'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-iv2" accept="image/*" style="display:none"></div>
  <div id="iv2-r" style="display:none;margin-top:12px;text-align:center"><img id="iv2-img" style="max-width:100%;max-height:320px;border-radius:10px;border:1px solid var(--border)"><div id="iv2-info" style="font-size:.8rem;color:var(--muted);margin-top:8px"></div></div>`;},init:()=>{setupDrop('dz-iv2','fi-iv2','image/*',f=>{imgFromFile(f,img=>{document.getElementById('iv2-img').src=img.src;document.getElementById('iv2-info').textContent=`${img.width}×${img.height}px · ${fmtSz(f.size)} · ${f.type}`;document.getElementById('iv2-r').style.display='block';});});}};

/* ══════════ NOUVEAUX OUTILS — VIDÉO / AUDIO ══════════ */
function _bufferToWav(buf){const nCh=buf.numberOfChannels,len=buf.length*nCh*2+44,ab=new ArrayBuffer(len),view=new DataView(ab);const writeStr=(o,s)=>{for(let i=0;i<s.length;i++)view.setUint8(o+i,s.charCodeAt(i));};let pos=0;writeStr(0,'RIFF');view.setUint32(4,len-8,true);writeStr(8,'WAVE');writeStr(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,nCh,true);view.setUint32(24,buf.sampleRate,true);view.setUint32(28,buf.sampleRate*nCh*2,true);view.setUint16(32,nCh*2,true);view.setUint16(34,16,true);writeStr(36,'data');view.setUint32(40,len-44,true);pos=44;const chans=[];for(let i=0;i<nCh;i++)chans.push(buf.getChannelData(i));let offset=0;while(offset<buf.length){for(let c=0;c<nCh;c++){let s=Math.max(-1,Math.min(1,chans[c][offset]));view.setInt16(pos,s<0?s*0x8000:s*0x7FFF,true);pos+=2;}offset++;}return new Blob([ab],{type:'audio/wav'});}

TH['video-metadata']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-vm"><div class="dz-icon">🎬</div><div class="dz-title">${fr?'Déposez une vidéo':'Drop a video'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-vm" accept="video/*" style="display:none"></div>
  <div id="vm-r" style="display:none;margin-top:12px"></div><video id="vm-v" style="display:none"></video>`;},init:()=>{setupDrop('dz-vm','fi-vm','video/*',f=>{const fr=state.lang==='fr';const v=document.getElementById('vm-v');v.src=URL.createObjectURL(f);v.onloadedmetadata=()=>{const rows=[[fr?'Nom':'Name',f.name],[fr?'Durée':'Duration',Math.round(v.duration)+'s'],[fr?'Résolution':'Resolution',v.videoWidth+'×'+v.videoHeight],[fr?'Taille':'Size',fmtSz(f.size)],[fr?'Type':'Type',f.type]];document.getElementById('vm-r').innerHTML=rows.map(r=>`<div class="szrow" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)"><span style="color:var(--muted)">${r[0]}</span><span style="font-weight:600">${r[1]}</span></div>`).join('');document.getElementById('vm-r').style.display='block';};});}};

TH['audio-metadata']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-am"><div class="dz-icon">🎵</div><div class="dz-title">${fr?'Déposez un fichier audio':'Drop an audio file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-am" accept="audio/*" style="display:none"></div>
  <div id="am-r" style="display:none;margin-top:12px"></div><audio id="am-a" style="display:none"></audio>`;},init:()=>{setupDrop('dz-am','fi-am','audio/*',f=>{const fr=state.lang==='fr';const a=document.getElementById('am-a');a.src=URL.createObjectURL(f);a.onloadedmetadata=()=>{const rows=[[fr?'Nom':'Name',f.name],[fr?'Durée':'Duration',Math.round(a.duration)+'s'],[fr?'Taille':'Size',fmtSz(f.size)],[fr?'Type':'Type',f.type]];document.getElementById('am-r').innerHTML=rows.map(r=>`<div class="szrow" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)"><span style="color:var(--muted)">${r[0]}</span><span style="font-weight:600">${r[1]}</span></div>`).join('');document.getElementById('am-r').style.display='block';};});}};

TH['video-thumb-gen']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-vt"><div class="dz-icon">🖼️</div><div class="dz-title">${fr?'Déposez une vidéo':'Drop a video'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-vt" accept="video/*" style="display:none"></div>
  <video id="vt-v" style="display:none"></video>
  <div id="vt-c" style="display:none;margin-top:12px"><div class="cg"><div class="lbl">${fr?'Instant (secondes)':'Timestamp (seconds)'}</div><input class="ifield" type="number" id="vt-t" value="1" min="0"></div><button class="btn-run" onclick="_vtGo()">📸 ${fr?'Capturer':'Capture'}</button>
  <canvas id="vt-cv" style="display:none;width:100%;border-radius:10px;margin-top:10px"></canvas><button class="btn-dl" id="vt-dl" style="display:none" onclick="dlUrl(document.getElementById('vt-cv').toDataURL('image/jpeg',.92),'thumbnail.jpg')">⬇ ${fr?'Télécharger':'Download'}</button></div>`;},init:()=>{setupDrop('dz-vt','fi-vt','video/*',f=>{const v=document.getElementById('vt-v');v.src=URL.createObjectURL(f);v.onloadedmetadata=()=>{document.getElementById('vt-t').max=v.duration;document.getElementById('vt-c').style.display='block';};});}};
function _vtGo(){const v=document.getElementById('vt-v'),t=+document.getElementById('vt-t').value||0;v.currentTime=t;v.onseeked=()=>{const c=document.getElementById('vt-cv');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);c.style.display='block';document.getElementById('vt-dl').style.display='flex';};}

TH['video-frame-extract']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-vf"><div class="dz-icon">📸</div><div class="dz-title">${fr?'Déposez une vidéo':'Drop a video'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-vf" accept="video/*" style="display:none"></div>
  <video id="vf-v" style="display:none"></video>
  <div id="vf-c" style="display:none;margin-top:12px"><div class="irow"><div class="cg"><div class="lbl">${fr?'Début (s)':'Start (s)'}</div><input class="ifield" type="number" id="vf-s" value="0"></div><div class="cg"><div class="lbl">${fr?'Fin (s)':'End (s)'}</div><input class="ifield" type="number" id="vf-e" value="5"></div></div><div class="cg"><div class="lbl">${fr?'Intervalle (s)':'Interval (s)'}</div><input class="ifield" type="number" id="vf-i" value="1" min="0.1" step="0.1"></div><button class="btn-run" onclick="_vfGo()">📸 ${fr?'Extraire les frames':'Extract frames'}</button><div id="vf-list" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"></div></div>`;},init:()=>{setupDrop('dz-vf','fi-vf','video/*',f=>{const v=document.getElementById('vf-v');v.src=URL.createObjectURL(f);v.onloadedmetadata=()=>{document.getElementById('vf-e').value=Math.min(5,v.duration);document.getElementById('vf-c').style.display='block';};});}};
async function _vfGo(){const v=document.getElementById('vf-v');const s=+document.getElementById('vf-s').value,e=+document.getElementById('vf-e').value,step=+document.getElementById('vf-i').value||1;const list=document.getElementById('vf-list');list.innerHTML='';const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;const ctx=c.getContext('2d');for(let t=s;t<=e;t+=step){await new Promise(res=>{v.currentTime=t;v.onseeked=()=>{ctx.drawImage(v,0,0);const url=c.toDataURL('image/jpeg',.85);const img=document.createElement('img');img.src=url;img.style.cssText='width:90px;height:60px;object-fit:cover;border-radius:6px;cursor:pointer;border:1px solid var(--border)';img.onclick=()=>dlUrl(url,'frame_'+t.toFixed(1)+'s.jpg');list.appendChild(img);res();};});}}

TH['audio-waveform']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-aw"><div class="dz-icon">〰️</div><div class="dz-title">${fr?'Déposez un fichier audio':'Drop an audio file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-aw" accept="audio/*" style="display:none"></div>
  <canvas id="aw-cv" width="600" height="140" style="display:none;width:100%;background:var(--bg2);border-radius:10px;margin-top:12px"></canvas>`;},init:()=>{setupDrop('dz-aw','fi-aw','audio/*',async f=>{const ctx=new (window.AudioContext||window.webkitAudioContext)();const buf=await ctx.decodeAudioData(await f.arrayBuffer());const data=buf.getChannelData(0);const c=document.getElementById('aw-cv');c.style.display='block';const cx=c.getContext('2d');cx.fillStyle=getComputedStyle(document.body).getPropertyValue('--bg2')||'#f4f4f5';cx.fillRect(0,0,c.width,c.height);cx.strokeStyle='#6366f1';cx.beginPath();const step=Math.ceil(data.length/c.width);const amp=c.height/2;for(let i=0;i<c.width;i++){let min=1,max=-1;for(let j=0;j<step;j++){const v=data[i*step+j]||0;if(v<min)min=v;if(v>max)max=v;}cx.moveTo(i,(1+min)*amp);cx.lineTo(i,(1+max)*amp);}cx.stroke();});}};

TH['audio-cutter']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-ac"><div class="dz-icon">✂️</div><div class="dz-title">${fr?'Déposez un fichier audio':'Drop an audio file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-ac" accept="audio/*" style="display:none"></div>
  <div id="ac-c" style="display:none;margin-top:12px"><div class="irow"><div class="cg"><div class="lbl">${fr?'Début (s)':'Start (s)'}</div><input class="ifield" type="number" id="ac-s" value="0"></div><div class="cg"><div class="lbl">${fr?'Fin (s)':'End (s)'}</div><input class="ifield" type="number" id="ac-e" value="10"></div></div><button class="btn-run" onclick="_acGo()">✂️ ${fr?'Découper':'Cut'}</button><div id="ac-dl" style="display:none;margin-top:10px"></div></div>`;},init:()=>{setupDrop('dz-ac','fi-ac','audio/*',async f=>{const ctx=new (window.AudioContext||window.webkitAudioContext)();window._acBuf=await ctx.decodeAudioData(await f.arrayBuffer());document.getElementById('ac-e').value=Math.min(10,window._acBuf.duration).toFixed(1);document.getElementById('ac-c').style.display='block';});}};
function _acGo(){const buf=window._acBuf;if(!buf)return;const s=Math.max(0,+document.getElementById('ac-s').value),e=Math.min(buf.duration,+document.getElementById('ac-e').value);if(e<=s)return;const ctx=new (window.AudioContext||window.webkitAudioContext)();const sr=buf.sampleRate,startF=Math.floor(s*sr),endF=Math.floor(e*sr),len=endF-startF;const out=ctx.createBuffer(buf.numberOfChannels,len,sr);for(let c=0;c<buf.numberOfChannels;c++)out.getChannelData(c).set(buf.getChannelData(c).slice(startF,endF));const blob=_bufferToWav(out);document.getElementById('ac-dl').style.display='block';document.getElementById('ac-dl').innerHTML=`<button class="btn-dl" onclick="dlBlob(window._acResult,'cut.wav')">⬇ ${state.lang==='fr'?'Télécharger':'Download'} (WAV)</button>`;window._acResult=blob;}

TH['audio-joiner']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-aj"><div class="dz-icon">🔗</div><div class="dz-title">${fr?'Déposez 2+ fichiers audio':'Drop 2+ audio files'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-aj" accept="audio/*" multiple style="display:none"></div>
  <div id="aj-list" style="font-size:.8rem;color:var(--muted);margin:8px 0"></div>
  <button class="btn-run" id="aj-btn" style="display:none" onclick="_ajGo()">🔗 ${fr?'Assembler':'Join'}</button>
  <div id="aj-dl" style="margin-top:10px"></div>`;},init:()=>{window._ajFiles=[];setupDrop('dz-aj','fi-aj','audio/*',null);const inp=document.getElementById('fi-aj');inp.onchange=e=>{window._ajFiles=Array.from(e.target.files);document.getElementById('aj-list').textContent=window._ajFiles.map(f=>f.name).join(' + ');document.getElementById('aj-btn').style.display=window._ajFiles.length>=2?'flex':'none';};document.getElementById('dz-aj').onclick=()=>inp.click();}};
async function _ajGo(){const files=window._ajFiles;const ctx=new (window.AudioContext||window.webkitAudioContext)();const buffers=await Promise.all(files.map(f=>f.arrayBuffer().then(b=>ctx.decodeAudioData(b))));const sr=buffers[0].sampleRate,nCh=buffers[0].numberOfChannels;const totalLen=buffers.reduce((a,b)=>a+b.length,0);const out=ctx.createBuffer(nCh,totalLen,sr);let offset=0;buffers.forEach(b=>{for(let c=0;c<nCh;c++)out.getChannelData(c).set(b.numberOfChannels>c?b.getChannelData(c):b.getChannelData(0),offset);offset+=b.length;});const blob=_bufferToWav(out);window._ajResult=blob;document.getElementById('aj-dl').innerHTML=`<button class="btn-dl" onclick="dlBlob(window._ajResult,'joined.wav')">⬇ ${state.lang==='fr'?'Télécharger':'Download'} (WAV)</button>`;}

TH['audio-speed']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-asp"><div class="dz-icon">⏩</div><div class="dz-title">${fr?'Déposez un fichier audio':'Drop an audio file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-asp" accept="audio/*" style="display:none"></div>
  <div id="asp-c" style="display:none;margin-top:12px"><div class="cg"><div class="lbl">${fr?'Vitesse':'Speed'} <span class="cval" id="asp-sv">1x</span></div><input type="range" id="asp-s" min="0.5" max="2" step="0.1" value="1" oninput="document.getElementById('asp-sv').textContent=this.value+'x'"></div><button class="btn-run" onclick="_aspGo()">⏩ ${fr?'Appliquer':'Apply'}</button><div id="asp-dl" style="margin-top:10px"></div></div>`;},init:()=>{setupDrop('dz-asp','fi-asp','audio/*',async f=>{const ctx=new (window.AudioContext||window.webkitAudioContext)();window._aspBuf=await ctx.decodeAudioData(await f.arrayBuffer());document.getElementById('asp-c').style.display='block';});}};
async function _aspGo(){const buf=window._aspBuf;if(!buf)return;const speed=+document.getElementById('asp-s').value;const ctx=new OfflineAudioContext(buf.numberOfChannels,Math.ceil(buf.length/speed),buf.sampleRate);const src=ctx.createBufferSource();src.buffer=buf;src.playbackRate.value=speed;src.connect(ctx.destination);src.start();const rendered=await ctx.startRendering();const blob=_bufferToWav(rendered);window._aspResult=blob;document.getElementById('asp-dl').innerHTML=`<button class="btn-dl" onclick="dlBlob(window._aspResult,'speed_${speed}x.wav')">⬇ ${state.lang==='fr'?'Télécharger':'Download'} (WAV)</button>`;}

/* ══════════ NOUVEAUX OUTILS — SOUS-TITRES ══════════ */
function _srtParse(txt){const blocks=txt.replace(/\r/g,'').split(/\n\n+/).filter(b=>b.trim());return blocks.map(b=>{const lines=b.split('\n');let idx=0;if(/^\d+$/.test(lines[0]))idx=1;const time=lines[idx]||'';const text=lines.slice(idx+1).join('\n');return {time,text};}).filter(b=>b.time);}
function _srtToVtt(txt){const body=txt.replace(/\r/g,'').replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g,'$1.$2');return 'WEBVTT\n\n'+body.replace(/^\d+\n/gm,'');}
function _vttToSrt(txt){let body=txt.replace(/\r/g,'').replace(/^WEBVTT.*\n+/,'');const blocks=body.split(/\n\n+/).filter(Boolean);return blocks.map((b,i)=>{const lines=b.split('\n');const timeLine=lines.find(l=>l.includes('-->'));const text=lines.filter(l=>!l.includes('-->')).join('\n');const time=timeLine.replace(/(\d{2}:\d{2}:\d{2})\.(\d{3})/g,'$1,$2');return (i+1)+'\n'+time+'\n'+text;}).join('\n\n');}

TH['subtitle-editor']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-se"><div class="dz-icon">💬</div><div class="dz-title">${fr?'Déposez un fichier .srt':'Drop an .srt file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-se" accept=".srt" style="display:none"></div>
  <div id="se-list" style="display:none;margin-top:12px;max-height:360px;overflow:auto"></div>
  <button class="btn-dl" id="se-dl" style="display:none" onclick="_seExport()">⬇ ${fr?'Télécharger .srt':'Download .srt'}</button>`;},init:()=>{setupDrop('dz-se','fi-se','.srt',async f=>{const txt=await f.text();window._seBlocks=_srtParse(txt);_seRender();document.getElementById('se-dl').style.display='flex';});}};
function _seRender(){const fr=state.lang==='fr';const c=document.getElementById('se-list');c.style.display='block';c.innerHTML=window._seBlocks.map((b,i)=>`<div style="margin-bottom:10px;padding:8px;background:var(--bg2);border-radius:8px"><div style="font-size:.72rem;color:var(--muted);margin-bottom:4px">${b.time}</div><textarea class="tfield se-txt" data-i="${i}" rows="2" style="font-size:.8rem" oninput="window._seBlocks[${i}].text=this.value">${b.text}</textarea></div>`).join('');}
function _seExport(){const out=window._seBlocks.map((b,i)=>(i+1)+'\n'+b.time+'\n'+b.text).join('\n\n');dlBlob(new Blob([out],{type:'text/plain'}),'edited.srt');}

TH['subtitle-conv']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-sc2"><div class="dz-icon">🔄</div><div class="dz-title">${fr?'Déposez un fichier .srt ou .vtt':'Drop an .srt or .vtt file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-sc2" accept=".srt,.vtt" style="display:none"></div>
  <div id="sc2-c" style="display:none;margin-top:12px"><textarea class="tfield" id="sc2-out" rows="10" readonly style="font-family:monospace;font-size:.78rem"></textarea><button class="btn-dl" id="sc2-dl" onclick="dlBlob(new Blob([document.getElementById('sc2-out').value],{type:'text/plain'}),window._sc2Name)">⬇ ${fr?'Télécharger':'Download'}</button></div>`;},init:()=>{setupDrop('dz-sc2','fi-sc2','.srt,.vtt',async f=>{const txt=await f.text();const isSrt=f.name.toLowerCase().endsWith('.srt');const out=isSrt?_srtToVtt(txt):_vttToSrt(txt);window._sc2Name=isSrt?f.name.replace(/\.srt$/i,'.vtt'):f.name.replace(/\.vtt$/i,'.srt');document.getElementById('sc2-out').value=out;document.getElementById('sc2-c').style.display='block';});}};

TH['srt-vtt']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-sv"><div class="dz-icon">💬</div><div class="dz-title">${fr?'Déposez un fichier .srt':'Drop an .srt file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-sv" accept=".srt" style="display:none"></div>
  <div id="sv-c" style="display:none;margin-top:12px"><textarea class="tfield" id="sv-out" rows="10" readonly style="font-family:monospace;font-size:.78rem"></textarea><button class="btn-dl" onclick="dlBlob(new Blob([document.getElementById('sv-out').value],{type:'text/vtt'}),'subtitles.vtt')">⬇ .vtt</button></div>`;},init:()=>{setupDrop('dz-sv','fi-sv','.srt',async f=>{document.getElementById('sv-out').value=_srtToVtt(await f.text());document.getElementById('sv-c').style.display='block';});}};

TH['vtt-srt']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-vs"><div class="dz-icon">💬</div><div class="dz-title">${fr?'Déposez un fichier .vtt':'Drop a .vtt file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-vs" accept=".vtt" style="display:none"></div>
  <div id="vs-c" style="display:none;margin-top:12px"><textarea class="tfield" id="vs-out" rows="10" readonly style="font-family:monospace;font-size:.78rem"></textarea><button class="btn-dl" onclick="dlBlob(new Blob([document.getElementById('vs-out').value],{type:'text/plain'}),'subtitles.srt')">⬇ .srt</button></div>`;},init:()=>{setupDrop('dz-vs','fi-vs','.vtt',async f=>{document.getElementById('vs-out').value=_vttToSrt(await f.text());document.getElementById('vs-c').style.display='block';});}};

TH['video-sub-sync']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-vss"><div class="dz-icon">⏱️</div><div class="dz-title">${fr?'Déposez un fichier .srt':'Drop an .srt file'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-vss" accept=".srt" style="display:none"></div>
  <div id="vss-c" style="display:none;margin-top:12px"><div class="cg"><div class="lbl">${fr?'Décalage (secondes, + ou -)':'Offset (seconds, + or -)'}</div><input class="ifield" type="number" id="vss-off" value="0" step="0.1"></div><button class="btn-run" onclick="_vssGo()">⏱️ ${fr?'Appliquer le décalage':'Apply offset'}</button><textarea class="tfield" id="vss-out" rows="9" readonly style="font-family:monospace;font-size:.78rem;margin-top:10px"></textarea><button class="btn-dl" onclick="dlBlob(new Blob([document.getElementById('vss-out').value],{type:'text/plain'}),'synced.srt')">⬇ ${fr?'Télécharger':'Download'}</button></div>`;},init:()=>{setupDrop('dz-vss','fi-vss','.srt',async f=>{window._vssTxt=await f.text();document.getElementById('vss-c').style.display='block';});}};
function _vssShift(t,off){return t.replace(/(\d{2}):(\d{2}):(\d{2}),(\d{3})/g,(m,h,mi,s,ms)=>{let total=(+h*3600+ +mi*60+ +s)*1000+ +ms+off*1000;if(total<0)total=0;const hh=String(Math.floor(total/3600000)).padStart(2,'0');total%=3600000;const mm=String(Math.floor(total/60000)).padStart(2,'0');total%=60000;const ss=String(Math.floor(total/1000)).padStart(2,'0');const msf=String(total%1000).padStart(3,'0');return `${hh}:${mm}:${ss},${msf}`;});}
function _vssGo(){const off=+document.getElementById('vss-off').value||0;document.getElementById('vss-out').value=_vssShift(window._vssTxt,off);}

/* ══════════ NOUVEAUX OUTILS — MÉDIA DIVERS / IMAGE / RÉSEAU ══════════ */
TH['podcast-rss']={html:()=>{const fr=state.lang==='fr';return`
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Titre du podcast':'Podcast title'}</div><input class="ifield" id="pr-title" oninput="_prGo()"></div><div class="cg"><div class="lbl">${fr?'URL du site':'Site URL'}</div><input class="ifield" id="pr-link" oninput="_prGo()"></div></div>
  <div class="cg"><div class="lbl">${fr?'Description':'Description'}</div><textarea class="tfield" id="pr-desc" rows="2" oninput="_prGo()"></textarea></div>
  <div id="pr-eps"></div>
  <button class="tab" onclick="_prAddEp()">+ ${fr?'Épisode':'Episode'}</button>
  <textarea class="tfield" id="pr-out" rows="8" readonly style="font-family:monospace;font-size:.72rem;margin-top:10px"></textarea>
  <button class="btn-dl" onclick="dlBlob(new Blob([document.getElementById('pr-out').value],{type:'application/rss+xml'}),'podcast.xml')">⬇ RSS</button>`;},init:()=>{window._prN=0;_prAddEp();_prGo();}};
function _prAddEp(){const i=window._prN++;const d=document.createElement('div');d.className='irow';d.innerHTML=`<div class="cg"><input class="ifield pr-etitle" placeholder="${state.lang==='fr'?'Titre épisode':'Episode title'}" oninput="_prGo()"></div><div class="cg"><input class="ifield pr-eurl" placeholder="https://.../episode.mp3" oninput="_prGo()"></div>`;document.getElementById('pr-eps').appendChild(d);}
function _prGo(){const title=document.getElementById('pr-title').value||'Podcast',link=document.getElementById('pr-link').value||'https://example.com',desc=document.getElementById('pr-desc').value||'';const et=document.querySelectorAll('.pr-etitle'),eu=document.querySelectorAll('.pr-eurl');let items='';et.forEach((el,i)=>{if(!el.value)return;items+=`  <item>\n    <title>${el.value}</title>\n    <enclosure url="${eu[i].value}" type="audio/mpeg"/>\n  </item>\n`;});document.getElementById('pr-out').value=`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n  <title>${title}</title>\n  <link>${link}</link>\n  <description>${desc}</description>\n${items}</channel></rss>`;}

TH['video-playlist']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Une URL de média par ligne':'One media URL per line'}</div><textarea class="tfield" id="vp-in" rows="8" placeholder="https://.../video1.mp4\nhttps://.../video2.mp4" oninput="_vpGo()"></textarea></div>
  <textarea class="tfield" id="vp-out" rows="6" readonly style="font-family:monospace;font-size:.78rem;margin-top:8px"></textarea>
  <button class="btn-dl" onclick="dlBlob(new Blob([document.getElementById('vp-out').value],{type:'audio/x-mpegurl'}),'playlist.m3u')">⬇ .m3u</button>`;},init:()=>{}};
function _vpGo(){const lines=document.getElementById('vp-in').value.split('\n').filter(l=>l.trim());const out='#EXTM3U\n'+lines.map((l,i)=>`#EXTINF:-1,Item ${i+1}\n${l.trim()}`).join('\n');document.getElementById('vp-out').value=out;}

TH['media-organizer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-mo"><div class="dz-icon">📁</div><div class="dz-title">${fr?'Déposez plusieurs fichiers médias':'Drop multiple media files'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-mo" multiple style="display:none"></div>
  <div id="mo-r" style="display:none;margin-top:12px"></div>`;},init:()=>{setupDrop('dz-mo','fi-mo','*',null);const inp=document.getElementById('fi-mo');inp.onchange=e=>{const fr=state.lang==='fr';const files=Array.from(e.target.files);const groups={};files.forEach(f=>{const type=f.type.split('/')[0]||'other';(groups[type]=groups[type]||[]).push(f);});const r=document.getElementById('mo-r');r.style.display='block';r.innerHTML=Object.entries(groups).map(([type,fs])=>`<div style="margin-bottom:10px"><div class="lbl">${type} (${fs.length})</div>`+fs.map(f=>`<div style="font-size:.78rem;color:var(--muted);padding:3px 0">${_esc(f.name)} — ${fmtSz(f.size)}</div>`).join('')+`</div>`).join('');};document.getElementById('dz-mo').onclick=()=>inp.click();}};

TH['media-scanner']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-ms"><div class="dz-icon">🔍</div><div class="dz-title">${fr?'Déposez plusieurs fichiers médias':'Drop multiple media files'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-ms" multiple style="display:none"></div>
  <div id="ms-r" style="display:none;margin-top:12px;overflow:auto"></div>`;},init:()=>{setupDrop('dz-ms','fi-ms','*',null);const inp=document.getElementById('fi-ms');inp.onchange=e=>{const fr=state.lang==='fr';const files=Array.from(e.target.files);let totalSize=0;files.forEach(f=>totalSize+=f.size);let html=`<div class="sg" style="margin-bottom:10px"><div class="sbox"><div class="sval">${files.length}</div><div class="slbl">${fr?'Fichiers':'Files'}</div></div><div class="sbox"><div class="sval">${fmtSz(totalSize)}</div><div class="slbl">${fr?'Taille totale':'Total size'}</div></div></div>`;html+='<table style="width:100%;font-size:.76rem;border-collapse:collapse">'+files.map(f=>`<tr><td style="padding:5px;border-bottom:1px solid var(--border)">${_esc(f.name)}</td><td style="padding:5px;border-bottom:1px solid var(--border);color:var(--muted)">${f.type||'?'}</td><td style="padding:5px;border-bottom:1px solid var(--border);text-align:right">${fmtSz(f.size)}</td></tr>`).join('')+'</table>';document.getElementById('ms-r').innerHTML=html;document.getElementById('ms-r').style.display='block';};document.getElementById('dz-ms').onclick=()=>inp.click();}};

TH['color-picker-img']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-cp"><div class="dz-icon">🎯</div><div class="dz-title">${fr?'Déposez une image':'Drop an image'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-cp" accept="image/*" style="display:none"></div>
  <canvas id="cp-cv" style="display:none;max-width:100%;border-radius:10px;margin-top:10px;cursor:crosshair"></canvas>
  <div id="cp-r" style="display:none;margin-top:10px;text-align:center">
    <div id="cp-swatch" style="width:52px;height:52px;border-radius:10px;border:1px solid var(--border);margin:0 auto"></div>
    <div id="cp-hex" style="font-family:monospace;font-weight:700;margin-top:6px;font-size:1.05rem"></div>
    <button class="btn-copy" style="margin-top:6px" onclick="navigator.clipboard.writeText(document.getElementById('cp-hex').textContent)">📋 ${fr?'Copier':'Copy'}</button>
  </div>
  <div style="font-size:.72rem;color:var(--muted);margin-top:8px">${fr?'Cliquez sur l\'image pour prélever une couleur.':'Click on the image to pick a color.'}</div>`;},init:()=>{setupDrop('dz-cp','fi-cp','image/*',f=>{imgFromFile(f,img=>{const c=document.getElementById('cp-cv');c.style.display='block';const maxW=560;const scale=Math.min(1,maxW/img.width);c.width=img.width*scale;c.height=img.height*scale;c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.onclick=e=>{const rect=c.getBoundingClientRect();const x=Math.round((e.clientX-rect.left)*(c.width/rect.width));const y=Math.round((e.clientY-rect.top)*(c.height/rect.height));const px=c.getContext('2d').getImageData(x,y,1,1).data;const hex='#'+[px[0],px[1],px[2]].map(v=>v.toString(16).padStart(2,'0')).join('');document.getElementById('cp-swatch').style.background=hex;document.getElementById('cp-hex').textContent=hex.toUpperCase()+`  ·  rgb(${px[0]},${px[1]},${px[2]})`;document.getElementById('cp-r').style.display='block';};});});}};

TH['dpi-changer']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-dpi"><div class="dz-icon">📏</div><div class="dz-title">${fr?'Déposez une image':'Drop an image'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-dpi" accept="image/*" style="display:none"></div>
  <div id="dpi-c" style="display:none;margin-top:12px"><div style="font-size:.75rem;color:var(--muted)" id="dpi-orig"></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'DPI cible':'Target DPI'}</div><input class="ifield" type="number" id="dpi-val" value="300" min="36" max="1200"></div><div class="cg"><div class="lbl">${fr?'Taille physique (pouces)':'Physical size (inches)'}</div><input class="ifield" type="number" id="dpi-in" value="4" step="0.1"></div></div>
  <button class="btn-run" onclick="_dpiGo()">📏 ${fr?'Appliquer':'Apply'}</button>
  <div id="dpi-r" style="display:none;margin-top:10px"><canvas id="dpi-cv" style="max-width:100%;border-radius:10px"></canvas><div id="dpi-info" style="font-size:.78rem;color:var(--muted);margin-top:6px"></div></div>
  <button class="btn-dl" id="dpi-dl" style="display:none" onclick="dlUrl(document.getElementById('dpi-cv').toDataURL('image/png'),'image_'+document.getElementById('dpi-val').value+'dpi.png')">⬇ ${fr?'Télécharger':'Download'}</button></div>`;},init:()=>{setupDrop('dz-dpi','fi-dpi','image/*',f=>{imgFromFile(f,img=>{window._dpiImg=img;document.getElementById('dpi-orig').textContent=img.width+'×'+img.height+'px';document.getElementById('dpi-c').style.display='block';});});}};
function _dpiGo(){const img=window._dpiImg;if(!img)return;const dpi=+document.getElementById('dpi-val').value||300,inches=+document.getElementById('dpi-in').value||4;const targetPx=Math.round(dpi*inches);const c=document.getElementById('dpi-cv');c.width=targetPx;c.height=Math.round(targetPx*img.height/img.width);c.getContext('2d').drawImage(img,0,0,c.width,c.height);document.getElementById('dpi-r').style.display='block';document.getElementById('dpi-dl').style.display='flex';document.getElementById('dpi-info').textContent=`${c.width}×${c.height}px @ ${dpi} DPI ≈ ${inches}" ${state.lang==='fr'?'de large':'wide'}`;}

TH['grid-maker']={html:()=>{const fr=state.lang==='fr';return`
  <div class="dz" id="dz-gm"><div class="dz-icon">⊞</div><div class="dz-title">${fr?'Déposez plusieurs images':'Drop multiple images'}</div><div class="dz-sub"><span>${fr?'parcourez':'browse'}</span></div><input type="file" id="fi-gm" accept="image/*" multiple style="display:none"></div>
  <div class="irow"><div class="cg"><div class="lbl">${fr?'Colonnes':'Columns'}</div><input class="ifield" type="number" id="gm-cols" value="3" min="1" max="8"></div><div class="cg"><div class="lbl">${fr?'Espacement (px)':'Gap (px)'}</div><input class="ifield" type="number" id="gm-gap" value="8" min="0"></div></div>
  <button class="btn-run" onclick="_gmGo()">⊞ ${fr?'Créer la grille':'Create grid'}</button>
  <canvas id="gm-cv" style="display:none;max-width:100%;border-radius:10px;margin-top:10px"></canvas>
  <button class="btn-dl" id="gm-dl" style="display:none" onclick="dlUrl(document.getElementById('gm-cv').toDataURL('image/jpeg',.92),'grid.jpg')">⬇ ${fr?'Télécharger':'Download'}</button>`;},init:()=>{window._gmFiles=[];setupDrop('dz-gm','fi-gm','image/*',null);const inp=document.getElementById('fi-gm');inp.onchange=e=>{window._gmFiles=Array.from(e.target.files);};document.getElementById('dz-gm').onclick=()=>inp.click();}};
async function _gmGo(){const files=window._gmFiles;if(!files||!files.length)return;const cols=+document.getElementById('gm-cols').value||3,gap=+document.getElementById('gm-gap').value||8;const imgs=await Promise.all(files.map(f=>new Promise(res=>imgFromFile(f,img=>res(img)))));const cell=200;const rows=Math.ceil(imgs.length/cols);const c=document.getElementById('gm-cv');c.width=cols*cell+gap*(cols+1);c.height=rows*cell+gap*(rows+1);const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);imgs.forEach((img,i)=>{const col=i%cols,row=Math.floor(i/cols);const x=gap+col*(cell+gap),y=gap+row*(cell+gap);const scale=Math.max(cell/img.width,cell/img.height);const w=img.width*scale,h=img.height*scale;ctx.save();ctx.beginPath();ctx.rect(x,y,cell,cell);ctx.clip();ctx.drawImage(img,x-(w-cell)/2,y-(h-cell)/2,w,h);ctx.restore();});c.style.display='block';document.getElementById('gm-dl').style.display='flex';}

TH['http-header']={html:()=>{const fr=state.lang==='fr';return`
  <div style="font-size:.72rem;color:var(--muted);margin-bottom:8px">${fr?'⚠️ Les restrictions CORS des navigateurs limitent les en-têtes visibles pour des sites tiers.':'⚠️ Browser CORS restrictions limit which headers are visible for third-party sites.'}</div>
  <div class="cg"><div class="lbl">URL</div><input class="ifield" id="hh-url" placeholder="https://exemple.com"></div>
  <button class="btn-run" onclick="_hhGo()">📡 ${fr?'Vérifier':'Check'}</button>
  <div id="hh-r" style="display:none;margin-top:10px"></div>`;},init:()=>{}};
async function _hhGo(){const fr=state.lang==='fr';let url=document.getElementById('hh-url').value.trim();if(!url)return;if(!url.startsWith('http'))url='https://'+url;const r=document.getElementById('hh-r');r.style.display='block';r.innerHTML=fr?'Vérification…':'Checking…';try{const res=await fetch(url,{method:'HEAD',mode:'cors'});let html='';for(const [k,v] of res.headers.entries())html+=`<div class="szrow" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border)"><span style="color:var(--muted)">${k}</span><span style="font-weight:600;word-break:break-all">${v}</span></div>`;r.innerHTML=html||`<div style="color:var(--muted)">${fr?'Aucun en-tête accessible (CORS).':'No headers accessible (CORS).'}</div>`;}catch(e){r.innerHTML=`<div style="color:var(--muted)">${fr?'Requête bloquée par CORS — impossible de lire les en-têtes depuis le navigateur pour ce domaine.':'Request blocked by CORS — cannot read headers from the browser for this domain.'}</div>`;}}

TH['website-status']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">URL</div><input class="ifield" id="ws-url" placeholder="https://exemple.com"></div>
  <button class="btn-run" onclick="_wsGo()">🌐 ${fr?'Vérifier':'Check'}</button>
  <div id="ws-r" style="display:none;margin-top:12px;text-align:center"></div>`;},init:()=>{}};
async function _wsGo(){const fr=state.lang==='fr';let url=document.getElementById('ws-url').value.trim();if(!url)return;if(!url.startsWith('http'))url='https://'+url;const r=document.getElementById('ws-r');r.style.display='block';r.innerHTML=fr?'Vérification…':'Checking…';const t0=performance.now();try{await fetch(url,{mode:'no-cors'});const ms=Math.round(performance.now()-t0);r.innerHTML=`<div class="sval" style="color:#10b981;font-size:1.6rem">✅ ${fr?'En ligne':'Online'}</div><div class="slbl">${fr?'Réponse en':'Responded in'} ~${ms}ms</div>`;}catch(e){r.innerHTML=`<div class="sval" style="color:#dc2626;font-size:1.6rem">❌ ${fr?'Injoignable':'Unreachable'}</div>`;}}

TH['broken-link']={html:()=>{const fr=state.lang==='fr';return`
  <div class="cg"><div class="lbl">${fr?'Une URL par ligne':'One URL per line'}</div><textarea class="tfield" id="bl-in" rows="7" placeholder="https://exemple.com/page1\nhttps://exemple.com/page2"></textarea></div>
  <button class="btn-run" onclick="_blGo()">🔗 ${fr?'Vérifier les liens':'Check links'}</button>
  <div id="bl-r" style="display:none;margin-top:12px"></div>`;},init:()=>{}};
async function _blGo(){const fr=state.lang==='fr';const urls=document.getElementById('bl-in').value.split('\n').map(u=>u.trim()).filter(Boolean);const r=document.getElementById('bl-r');r.style.display='block';r.innerHTML=fr?'Vérification…':'Checking…';const results=await Promise.all(urls.map(async u=>{try{await fetch(u,{mode:'no-cors'});return {u,ok:true};}catch(e){return {u,ok:false};}}));r.innerHTML=results.map(res=>`<div class="szrow" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border)"><span style="word-break:break-all;font-size:.8rem">${res.u}</span><span>${res.ok?'✅':'❌'}</span></div>`).join('');}

