/* Studio mousquetons — générateur de flashs « carabiner / keychain »
   Les éléments viennent de assets/carabiner/manifest.json (fichiers du site)
   et des éléments importés depuis le studio (base de données du site). */
{
const ENABLE_CLIENT_BOOKING=false; // passe à true pour ouvrir le bouton « Demander un devis » aux clients
const MAX_CHARMS=7;

const A=window.__atelier;
const $=s=>document.querySelector(s);
const esc=A.esc,toast=A.toast,ls=A.ls;
const f=n=>Math.round(n*100)/100;
const root=$('#studio-app');
const BASE='assets/carabiner/';
const REG={bases:{},chains:{},charms:{},sparkles:{}};
const CAT_NAMES={'pop-culture':'Pop culture',kawaii:'Kawaii','test-fan-art':'Test fan art',symboles:'Symboles',objets:'Objets',sparkles:'Sparkles'};
const PALETTES={
  signature:{n:'Noir et rouge signature',base:'#151515',chain:'#151515',f2:'#e3262b',charms:['#e3262b','#151515','#f4f4f1','#e3262b']},
  kawaii:{n:'Pastel kawaii',base:'#f6b7d2',chain:'#cbb5f4',f2:'#ff8fb8',charms:['#ffd1e8','#bde7ff','#fff1a8','#c9f2d0','#e2ccff']},
  chrome:{n:'Chrome Y2K',base:'#c4c8d0',chain:'#a9aeb8',f2:'#8fd3ff',charms:['#d9dde4','#8fd3ff','#c0c4cc','#ff9de2']}
};
const MODES={sticker:'Sticker',dotwork:'Dotwork',chrome:'Métal / chrome',outline:'Contour simple'};
const SW={fin:1.2,moyen:2.2,bold:3.6};
const LEN={court:60,moyen:120,long:180};
const BGS={papier:'Papier grainé',blanc:'Blanc',transparent:'Transparent',peau:'Peau'};
const W=400,H=560;

const S=Object.assign({base:'coeur',items:[],mode:'sticker',sw:'moyen',color:false,palette:'signature',bg:'papier',cm:12,baseColor:null,sel:null,tab:'composer',cat:'pop-culture',seq:1},ls.get('atelier.studio',{}));
if(!MODES[S.mode])S.mode='sticker';
const save=()=>ls.set('atelier.studio',S);

/* ---------- chargement des SVG ---------- */
const KNOWN=['f','f2','k','w','l','s','h','ring','t'];
function parseSVG(text,normalize){
  const doc=new DOMParser().parseFromString(text,'image/svg+xml'),svg=doc.documentElement;
  if(!svg||svg.nodeName.toLowerCase()!=='svg')throw new Error('SVG illisible');
  svg.querySelectorAll('script,foreignObject,iframe,style').forEach(n=>n.remove());
  svg.querySelectorAll('*').forEach(n=>{for(const a of [...n.attributes]){if(/^on/i.test(a.name)||(/href$/i.test(a.name)&&!/^#/.test(a.value)))n.removeAttribute(a.name)}});
  let vb=(svg.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number);
  if(vb.length!==4||vb.some(isNaN))vb=[0,0,parseFloat(svg.getAttribute('width'))||100,parseFloat(svg.getAttribute('height'))||100];
  if(normalize&&!svg.querySelector(KNOWN.map(c=>'.'+c).join(','))){
    svg.querySelectorAll('path,circle,ellipse,rect,polygon,polyline,line').forEach(n=>{
      const st=n.getAttribute('style')||'',fill=(n.getAttribute('fill')||(st.match(/fill:\s*([^;]+)/)||[])[1]||'').trim().toLowerCase();
      n.setAttribute('class',fill==='none'||n.nodeName==='line'||n.nodeName==='polyline'?'l':/^(#000|#000000|black|#111|#111111)$/.test(fill)?'k':/^(#fff|#ffffff|white)$/.test(fill)?'w':'f');
      ['fill','stroke','stroke-width','style'].forEach(a=>n.removeAttribute(a));
    });
  }
  return{vb,body:svg.innerHTML};
}
const rasterBody=r=>`<image href="${r.url}" width="100" height="${f(100*r.h/r.w)}"/>`;
const get=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u);return r.text()});
async function loadKit(){
  const m=JSON.parse(await get(BASE+'manifest.json'));
  await Promise.all([
    ...m.bases.map(async b=>{const p=parseSVG(await get(BASE+b.file));const V={};
      if(b.raster)await Promise.all(Object.entries(b.raster).map(async([k,r])=>{const bl=await fetch(BASE+r.file).then(x=>{if(!x.ok)throw new Error(r.file);return x.blob()});const url=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(bl)});
        V[k]={vb:[0,0,r.w,r.h],attach:r.attach,body:`<image href="${url}" width="${r.w}" height="${r.h}"/>`,img:true}}));
      const o=V.outline;if(o)for(const k in V)V[k].width=b.width*V[k].vb[2]/o.vb[2]*.65;
      REG.bases[b.id]={...b,...p,raster:null,...(o?{vb:o.vb,body:o.body,attach:o.attach}:{}),variants:V}}),
    ...m.chains.map(async c=>{const V={};
      if(c.raster)await Promise.all(Object.entries(c.raster).map(async([k,r])=>{const bl=await fetch(BASE+r.file).then(x=>{if(!x.ok)throw new Error(r.file);return x.blob()});const url=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(bl)});
        V[k]=[{vb:[0,0,r.w,r.h],body:`<image href="${url}" width="${r.w}" height="${r.h}"/>`}]}));
      const u=c.files?await Promise.all(c.files.map(async x=>parseSVG(await get(BASE+x)))):(V.outline||Object.values(V)[0]);
      REG.chains[c.id]={...c,raster:null,units:u,variants:V}}),
    ...m.charms.filter(c=>c.raster).map(async c=>{const R={};await Promise.all(Object.entries(c.raster).map(async([k,u])=>{const bl=await fetch(BASE+u).then(r=>{if(!r.ok)throw new Error(u);return r.blob()});const url=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(bl)});const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});R[k]={url,w:im.naturalWidth||100,h:im.naturalHeight||100}}));
      const o=R.outline||Object.values(R)[0];REG.charms[c.id]={...c,cat:c.category,raster:R,vb:[0,0,100,f(100*o.h/o.w)],hook:c.hook||[50,1],body:rasterBody(o)}}),
    ...m.charms.filter(c=>!c.raster).map(async c=>{const p=parseSVG(await get(BASE+c.file));REG.charms[c.id]={...c,cat:c.category,hook:c.hook||[p.vb[0]+p.vb[2]/2,p.vb[1]],...p}}),
    ...m.sparkles.map(async c=>{const p=parseSVG(await get(BASE+c.file));REG.sparkles[c.id]={...c,cat:'sparkles',...p}})
  ]);
}
async function regUpload(id,x){
  try{
    const url='/_blob/'+encodeURIComponent(x.img);let p;
    if(/svg/.test(x.type||'')){p=parseSVG(await get(url),true)}
    else{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});p={vb:[0,0,im.naturalWidth||100,im.naturalHeight||100],body:`<image href="${url}" width="${im.naturalWidth||100}" height="${im.naturalHeight||100}"/>`}}
    const e={id:'u-'+id,name:String(x.name||'Élément'),upload:id,img:x.img,...p};
    if(x.kind==='base'){e.width=170;e.attach=[p.vb[0]+p.vb[2]*.35,p.vb[0]+p.vb[2]*.65,p.vb[1]+p.vb[3]*.97];REG.bases[e.id]=e}
    else if(x.kind==='chain'){REG.chains[e.id]={...e,units:[p],step:16,width:10}}
    else if(x.kind==='sparkle'){e.cat='sparkles';REG.sparkles[e.id]=e}
    else{e.cat=String(x.cat||'mes-charms');e.hook=[p.vb[0]+p.vb[2]/2,p.vb[1]];REG.charms[e.id]=e}
  }catch(err){}
}

/* ---------- couleurs ---------- */
const hex=c=>{c=String(c||'#000').replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16)||0;return[n>>16&255,n>>8&255,n&255]};
const toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return toHex(x.map((v,i)=>v+(y[i]-v)*t))};
const gray=c=>{const [r,g,b]=hex(c),l=.3*r+.59*g+.11*b;return toHex([l,l,l])};
const col=c=>S.color?c:gray(c);
const pal=()=>PALETTES[S.palette]||PALETTES.signature;

/* ---------- lettres ---------- */
function letters(it){
  const txt=String(it.text||'').toUpperCase().slice(0,10),n=Math.max(1,txt.length),FONT='font-family="Arial Black,Archivo,sans-serif" font-weight="900"';
  if(it.form==='plaque'){
    const w=Math.max(60,22+n*14),vw=Math.max(100,w+12),x=(vw-w)/2;
    return{vb:[0,0,vw,60],hook:[vw/2,1],body:`<path class="f ring" fill-rule="evenodd" d="M${vw/2} 0a6 6 0 1 0 .01 0ZM${vw/2} 3a3 3 0 1 0 .01 0Z"/><rect class="f" x="${x}" y="12" width="${w}" height="44" rx="9"/><rect class="l" x="${x+5}" y="17" width="${w-10}" height="34" rx="6"/><rect class="h" x="${x+8}" y="19" width="${w-16}" height="3" rx="1.5"/><text class="t" x="${vw/2}" y="35" text-anchor="middle" dominant-baseline="central" font-size="18" letter-spacing="1.5" ${FONT}>${esc(txt)}</text>`};
  }
  let b=`<path class="f ring" fill-rule="evenodd" d="M50 0a6 6 0 1 0 .01 0ZM50 3a3 3 0 1 0 .01 0Z"/><path class="l" d="M50 10L50 ${14+n*26}"/>`;
  [...txt].forEach((c,i)=>{const y=26+i*26;b+=`<circle class="${i%2?'f2':'f'}" cx="50" cy="${y}" r="12.5"/><circle class="h" cx="45" cy="${y-5}" r="2.2"/><text class="t" x="50" y="${y+1}" text-anchor="middle" dominant-baseline="central" font-size="14" ${FONT}>${esc(c)}</text>`});
  return{vb:[0,0,100,26+n*26],hook:[50,1],body:b};
}

/* ---------- rendu ---------- */
const baseFor=(b,mode)=>b&&b.variants&&b.variants[mode]?{...b,...b.variants[mode]}:b;
function layout(mode=S.mode){
  const b=baseFor(REG.bases[S.base]||Object.values(REG.bases)[0],mode);if(!b)return null;
  const bs=b.width/b.vb[2],bx=W/2-b.width/2,by=24,[x1,x2,ay]=b.attach;
  const hang=S.items.filter(i=>i.kind!=='sparkle'),n=hang.length;
  const A1=bx+(x1-b.vb[0])*bs,A2=bx+(x2-b.vb[0])*bs,AY=by+(ay-b.vb[1])*bs;
  const anchors={};hang.forEach((it,i)=>{anchors[it.id]=[n<2?(A1+A2)/2:A1+(A2-A1)*i/(n-1),AY]});
  return{b,bs,bx,by,anchors};
}
function itemArt(it){if(it.kind==='letters')return letters(it);if(it.kind==='sparkle')return REG.sparkles[it.ref];return REG.charms[it.ref]}
const rngS=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const spark4=(x,y,r)=>`M${f(x)} ${f(y-r)}Q${f(x+r*.12)} ${f(y-r*.12)} ${f(x+r)} ${f(y)}Q${f(x+r*.12)} ${f(y+r*.12)} ${f(x)} ${f(y+r)}Q${f(x-r*.12)} ${f(y+r*.12)} ${f(x-r)} ${f(y)}Q${f(x-r*.12)} ${f(y-r*.12)} ${f(x)} ${f(y-r)}Z`;
function build(o={}){
  const L=layout(o.mode||S.mode);if(!L)return'';
  const mode=o.mode||S.mode,P=pal(),sw=SW[S.sw],bg=o.bg??S.bg,defs=[],css=[],out=[];
  const scope='#cbx ';
  css.push(`${scope}.l{fill:none;stroke:#000;stroke-linecap:round;stroke-linejoin:round}`,`${scope}.f,${scope}.f2,${scope}.k,${scope}.w{stroke:#000;stroke-linejoin:round;stroke-linecap:round}`,`${scope}.k{fill:#111}`,`${scope}.w{fill:#fff}`,`${scope}.t{fill:#111;stroke:none}`);
  if(mode==='outline')css.push(`${scope}.f,${scope}.f2{fill:#fff}`,`${scope}.s,${scope}.h{display:none}`,`${scope}.k{fill:#000}`,`${scope}.t{fill:#000}`);
  else if(mode==='dotwork')css.push(`${scope}.h{fill:#fff;stroke:none}`,`${scope}.k{fill:#111}`);
  else css.push(`${scope}.s{fill:#000;fill-opacity:.22;stroke:none}`,`${scope}.h{fill:#fff;fill-opacity:.95;stroke:none}`);
  const fx=mode==='sticker'?'fx-sticker':mode==='chrome'?'fx-soft':'';
  defs.push(`<filter id="fx-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.5"/><feOffset dx="2" dy="4" result="b"/><feFlood flood-color="#000" flood-opacity=".22"/><feComposite in2="b" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    `<filter id="fx-sticker" x="-40%" y="-40%" width="180%" height="180%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="wb"/><feMorphology in="SourceAlpha" operator="dilate" radius="7.6" result="d2"/><feFlood flood-color="#c9c4ba"/><feComposite in2="d2" operator="in" result="edge"/><feOffset in="d" dx="2" dy="4" result="od"/><feGaussianBlur in="od" stdDeviation="2.5" result="bd"/><feFlood flood-color="#000" flood-opacity=".22"/><feComposite in2="bd" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="edge"/><feMergeNode in="wb"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    `<filter id="fx-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .14 0"/></filter>`);
  /* motif de points pour le dotwork : semé une fois, dense ou léger */
  const dots=(id,scale,dens,ink,paper)=>{const t=f(9/scale),r=rngS(id.length*97+dens*13);let c='';const n=Math.round(dens);
    for(let k=0;k<n;k++)c+=`<circle cx="${f(r()*t)}" cy="${f(r()*t)}" r="${f((.45+r()*.35)/scale)}"/>`;
    return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${t}" height="${t}"><rect width="${t}" height="${t}" fill="${paper}"/><g fill="${ink}">${c}</g></pattern>`};
  const paint=(gid,c1,c2,scale)=>{
    const a=col(c1),b2=col(c2),w=f(sw/scale);
    css.push(`${scope}#${gid} *{stroke-width:${mode==='chrome'||mode==='sticker'?f(w*.8):w}}`);
    if(mode==='outline')return;
    if(mode==='dotwork'){
      const ink=S.color?mix(a,'#000',.55):'#111',paper=S.color?mix(a,'#fff',.82):'#fbfaf6';
      defs.push(dots(gid+'-d1',scale,16,ink,paper),dots(gid+'-d2',scale,30,ink,S.color?mix(b2,'#fff',.7):'#f1efe9'),dots(gid+'-d3',scale,46,ink,'none'));
      css.push(`${scope}#${gid} .f{fill:url(#${gid}-d1)}`,`${scope}#${gid} .f2{fill:url(#${gid}-d2)}`,`${scope}#${gid} .s{fill:url(#${gid}-d3);stroke:none}`);
    }else{
      /* métal : bandes claires et sombres comme un reflet chromé */
      const m=S.color?a:'#9a9da3',m2=S.color?b2:'#7d8087';
      defs.push(`<linearGradient id="${gid}-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(m,'#fff',.85)}"/><stop offset=".22" stop-color="${mix(m,'#fff',.35)}"/><stop offset=".4" stop-color="${mix(m,'#000',.35)}"/><stop offset=".55" stop-color="${mix(m,'#fff',.7)}"/><stop offset=".78" stop-color="${m}"/><stop offset="1" stop-color="${mix(m,'#000',.55)}"/></linearGradient><linearGradient id="${gid}-g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(m2,'#fff',.8)}"/><stop offset=".35" stop-color="${mix(m2,'#000',.3)}"/><stop offset=".6" stop-color="${mix(m2,'#fff',.6)}"/><stop offset="1" stop-color="${mix(m2,'#000',.5)}"/></linearGradient>`);
      css.push(`${scope}#${gid} .f{fill:url(#${gid}-g1);stroke:#141414}`,`${scope}#${gid} .f2{fill:url(#${gid}-g2);stroke:#141414}`);
    }
    if(S.color&&hex(a).reduce((x,y)=>x+y)<120)css.push(`${scope}#${gid} .t{fill:#fff}`);
  };
  const art=(e,x)=>`<g transform="${x}">${e.raster?rasterBody(e.raster[mode]||e.raster.outline):e.body}</g>`;
  // base
  const b=L.b,bc=S.baseColor||P.base;
  paint('base',bc,P.f2,L.bs);
  out.push({z:-1e3,s:`<g id="base" data-id="base"${fx&&!b.img?` filter="url(#${fx})"`:''}>${art(b,`translate(${f(L.bx)} ${L.by}) scale(${f(L.bs)}) translate(${-b.vb[0]} ${-b.vb[1]})`)}</g>`});
  if(mode==='sticker'&&!o.clean&&!b.img){const bw=b.width,bh=b.vb[3]*L.bs,tx=L.bx+bw*.82,ty=L.by+bh*.06;
    out.push({z:1e4,s:`<g pointer-events="none"><rect x="${f(tx-26)}" y="${f(ty-9)}" width="52" height="18" fill="#fff" fill-opacity=".55" stroke="#b9b4aa" stroke-width=".8" transform="rotate(38 ${f(tx)} ${f(ty)})"/><path d="${spark4(L.bx-14,L.by+bh*.35,9)}${spark4(L.bx+bw+16,L.by+bh*.7,7)}" fill="#111"/></g>`})}
  // éléments
  const hang=S.items.filter(i=>i.kind!=='sparkle');
  S.items.forEach((it,idx)=>{
    const e=itemArt(it);if(!e)return;
    const c=it.color||P.charms[hang.indexOf(it)>=0?hang.indexOf(it)%P.charms.length:idx%P.charms.length],gid='it-'+it.id;
    let s='';
    if(it.kind==='sparkle'){
      const sc=.34*(it.scale||1);paint(gid,it.color||P.f2,c,sc);
      s=art(e,`translate(${f(it.x)} ${f(it.y)}) rotate(${it.angle||0}) scale(${f(sc)}) translate(${-e.vb[0]-e.vb[2]/2} ${-e.vb[1]-e.vb[3]/2})`);
    }else{
      const [ax,ay]=L.anchors[it.id],len=LEN[it.len]||LEN.moyen,a=(it.angle||0)*Math.PI/180;
      const hx=ax+(it.dx||0)+Math.sin(a)*len,hy=ay+(it.dy||0)+Math.cos(a)*len,vx=hx-ax,vy=hy-ay,dist=Math.hypot(vx,vy),th=Math.atan2(-vx,vy)*180/Math.PI;
      const ch=REG.chains[it.chain]||Object.values(REG.chains)[0];
      let chain='';
      if(ch&&dist>2){const n=Math.max(1,Math.round(dist/ch.step)),U=(ch.variants&&ch.variants[mode])||ch.units;for(let k=0;k<n;k++){const u=U[k%U.length],t=(k+.5)/n,sc=dist/n/u.vb[3];chain+=`<g transform="translate(${f(ax+vx*t)} ${f(ay+vy*t)}) rotate(${f(th)}) scale(${f(sc)}) translate(${-u.vb[0]-u.vb[2]/2} ${-u.vb[1]-u.vb[3]/2})">${u.body}</g>`}}
      const sc=(it.kind==="letters"?.8:.72)*(it.scale||1);paint(gid,c,P.f2,sc);
      paint(gid+'c',P.chain,P.f2,ch?(LEN.moyen/Math.max(1,Math.round(LEN.moyen/ch.step)))/ch.units[0].vb[3]:1);
      s=`<g id="${gid}c">${chain}</g>`+art(e,`translate(${f(hx)} ${f(hy)}) rotate(${f(th)}) scale(${f(sc)}) translate(${-e.hook[0]} ${-e.hook[1]})`);
      it._hook=[hx,hy];
    }
    out.push({z:it.z||0,i:idx,s:`<g id="${gid}" data-id="${it.id}"${fx&&!e.raster?` filter="url(#${fx})"`:''}>${s}</g>`});
  });
  out.sort((p,q)=>p.z-q.z||(p.i||0)-(q.i||0));
  let bgs='';
  if(bg==='papier')bgs=`<rect x="-2000" y="-2000" width="4400" height="4600" fill="#f2eee5"/>`+(o.grain===false?'':`<rect x="-2000" y="-2000" width="4400" height="4600" filter="url(#fx-grain)"/>`);
  else if(bg==='blanc')bgs=`<rect x="-2000" y="-2000" width="4400" height="4600" fill="#fff"/>`;
  else if(bg==='peau')bgs=`<rect x="-2000" y="-2000" width="4400" height="4600" fill="#e8c4a8"/>`;
  let comp=out.map(x=>x.s).join('');
  if(o.mirror)comp=`<g transform="translate(${W} 0) scale(-1 1)">${comp}</g>`;
  const vb=o.vb||[0,0,W,H];
  return `<svg id="cbx" xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}"${o.size?` width="${o.size[0]}" height="${o.size[1]}"`:''}><style>${css.join('')}</style><defs>${defs.join('')}</defs>${bgs}<g id="comp">${comp}</g>${o.extra||''}</svg>`;
}

/* ---------- interface ---------- */
root.innerHTML=`
<div class="head"><h2>Studio<sup>bêta</sup></h2><div class="btns" style="align-items:center"><p class="lead" style="margin:0;max-width:40ch">Compose des flashs mousqueton, puis exporte le stencil ou la planche.</p><a class="btn sm" href="#top">Retour au site</a></div></div>
<div class="sgrid">
  <div class="scanvas">
    <div class="chips" id="sb-bg"></div>
    <div class="sbox" id="sbox"><p class="note" style="padding:20px">Chargement des éléments…</p></div>
    <p class="note" id="s-dims" style="margin:8px 0 0"></p>
  </div>
  <div class="spanel">
    <div class="chips stabs" id="s-tabs"></div>
    <div id="t-composer">
      <h3>Base</h3><div class="sthumbs" id="s-bases"></div>
      <h3>Charms <span class="note" id="s-count"></span></h3>
      <div class="chips" id="s-cats"></div>
      <div class="sthumbs" id="s-charms"></div>
      <div id="s-placed"></div>
      <h3>Perles lettres et plaques</h3>
      <div class="catrow"><input id="s-word" maxlength="10" placeholder="HOT, CUTE, initiales, date…" aria-label="Mot pour les perles ou la plaque"><button class="btn sm inv" id="s-addword" type="button">Ajouter</button></div>
      <div class="chips" id="s-form"></div>
      <div id="s-edit"></div>
      <div id="s-upload"></div>
    </div>
    <div id="t-style" hidden>
      <h3>Rendu</h3><div class="chips" id="s-mode"></div>
      <h3>Épaisseur du trait</h3><div class="chips" id="s-sw"></div>
      <h3>Couleur</h3><div class="chips" id="s-color"></div>
      <h3>Palette</h3><div class="chips" id="s-pal"></div>
      <div class="field" style="margin-top:16px"><label for="s-basecol">Couleur du mousqueton</label><div class="catrow"><input type="color" id="s-basecol"><button class="btn sm" id="s-basereset" type="button">Couleur de la palette</button></div></div>
      <div class="field"><label for="s-cm">Hauteur du tatouage (cm)</label><input id="s-cm" type="number" min="3" max="40" step="0.5"></div>
    </div>
    <div id="t-export" hidden>
      <h3>Stencil</h3>
      <p class="note">Trait noir pur, 300 DPI à la taille choisie, prêt pour le thermocopieur.</p>
      <label class="check"><input type="checkbox" id="x-mirror"> Miroir horizontal</label>
      <label class="check"><input type="checkbox" id="x-transp"> Fond transparent</label>
      <button class="btn p" id="x-stencil" type="button">Exporter le stencil PNG</button>
      <h3 style="margin-top:28px">Planche flash</h3>
      <p class="note">Rendu actuel, avec le fond choisi.</p>
      <label class="check"><input type="checkbox" id="x-grain" checked> Grain papier</label>
      <div class="field"><label for="x-sign">Signature</label><input id="x-sign" maxlength="40"></div>
      <button class="btn inv" id="x-planche" type="button">Exporter la planche PNG</button>
      <div id="x-client"></div>
    </div>
  </div>
</div>
<dialog id="s-dlg"><div class="in"><div id="s-dlg-body"></div><div class="btns" style="margin-top:12px;justify-content:flex-end"><button class="btn sm inv" id="s-dlg-x" type="button">Fermer</button></div></div></dialog>`;
$('#x-sign').value=A.CONFIG.artiste;
$('#s-dlg-x').onclick=()=>$('#s-dlg').close();

function chips(el,opts,cur,on){el.innerHTML=opts.map(([v,l])=>`<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${v===cur}">${esc(l)}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;for(const c of el.children)c.setAttribute('aria-pressed',c===b);on(b.dataset.v)}}
const thumb=e=>`<svg class="thumb" viewBox="${e.vb.join(' ')}">${e.body}</svg>`;

let raf=0;
const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})};
function render(){
  const box=$('#sbox');
  box.className='sbox bg-'+S.bg;
  box.innerHTML=build();
  const svg=$('#cbx');if(!svg)return;
  const sel=S.sel&&(S.sel==='base'?svg.querySelector('#base'):svg.querySelector('#it-'+S.sel));
  if(sel){try{const bb=sel.getBBox();svg.insertAdjacentHTML('beforeend',`<rect x="${bb.x-6}" y="${bb.y-6}" width="${bb.width+12}" height="${bb.height+12}" rx="8" fill="none" stroke="#1f3dff" stroke-width="1.5" stroke-dasharray="5 4" pointer-events="none"/>`+(S.sel!=='base'?`<g data-delsel="1" style="cursor:pointer" transform="translate(${bb.x+bb.width+6} ${bb.y-6})"><circle r="13" fill="#ff4b1f" stroke="#111" stroke-width="1.5"/><path d="M-5-5L5 5M5-5L-5 5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><title>Supprimer</title></g>`:''))}catch(_){}}
  try{const bb=svg.querySelector('#comp').getBBox(),r=bb.width/bb.height;$('#s-dims').textContent=`Taille du tatouage : ${fr(S.cm*r)} × ${fr(S.cm)} cm · glisse un élément pour le déplacer, touche-le pour le modifier.`}catch(_){}
}
const fr=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:1});

function drawPanels(){
  chips($('#s-tabs'),[['composer','Composer'],['style','Style'],['export','Exporter']],S.tab,v=>{S.tab=v;showTab();save()});
  showTab();
  chips($('#sb-bg'),Object.entries(BGS),S.bg,v=>{S.bg=v;save();draw()});
  $('#s-bases').innerHTML=Object.values(REG.bases).map(b=>`<button type="button" data-b="${esc(b.id)}" aria-pressed="${b.id===S.base}" title="${esc(b.name)}">${thumb(baseFor(b,S.mode))}<span>${esc(b.name)}</span></button>`).join('');
  const cats=[...new Set(Object.values(REG.charms).map(c=>c.cat))];
  if(!cats.includes(S.cat))S.cat=cats[0];
  chips($('#s-cats'),cats.map(c=>[c,CAT_NAMES[c]||c]),S.cat,v=>{S.cat=v;save();drawCharms()});
  chips($('#s-form'),[['perles','Perles lettres'],['plaque','Plaque gravée']],S.form||'perles',v=>{S.form=v;save()});
  drawCharms();drawEdit();drawUpload();drawStyle();drawClient();
}
function showTab(){for(const t of['composer','style','export'])$('#t-'+t).hidden=S.tab!==t}
function drawCharms(){
  const list=S.cat==='sparkles'?Object.values(REG.sparkles):Object.values(REG.charms).filter(c=>c.cat===S.cat);
  const admin=A.getAdmin();
  $('#s-charms').innerHTML=list.map(c=>`<button type="button" data-c="${esc(c.id)}" title="${esc(c.name)}">${thumb(c)}<span>${esc(c.name)}</span>${admin&&c.upload?`<i class="x" data-del="${esc(c.upload)}" role="button" aria-label="Supprimer">×</i>`:''}</button>`).join('')||'<p class="note">Rien dans cette catégorie pour l’instant.</p>';
  {const pl=S.items;$('#s-placed').innerHTML=pl.length?`<h3>Sur ton mousqueton</h3><div class="chips">${pl.map(i=>`<button type="button" class="chip" data-pid="${esc(i.id)}" aria-pressed="${i.id===S.sel}">${esc(i.kind==='letters'?'« '+i.text+' »':(itemArt(i)||{}).name||'Élément')} <b data-pdel="${esc(i.id)}" aria-label="Supprimer" style="color:#ff4b1f;margin-left:6px">✕</b></button>`).join('')}</div>`:'';
   $('#s-placed').onclick=e=>{const d=e.target.closest('[data-pdel]');if(d){delItem(d.dataset.pdel);return}const b=e.target.closest('[data-pid]');if(b){S.sel=b.dataset.pid;drawCharms();drawEdit();draw()}}}
  $('#s-count').textContent=`${S.items.filter(i=>i.kind!=='sparkle').length} / ${MAX_CHARMS}`;
}
function addItem(it){
  if(it.kind!=='sparkle'&&S.items.filter(i=>i.kind!=='sparkle').length>=MAX_CHARMS){toast(`${MAX_CHARMS} charms maximum`);return}
  it.id='i'+(S.seq++);const nh=S.items.filter(i=>i.kind!=='sparkle').length;Object.assign(it,{z:it.z??S.items.length,scale:it.scale||1,angle:it.angle??(it.kind==='sparkle'?0:[0,-18,18,-30,30,-9,9][nh%7]),dx:0,dy:0});
  if(it.kind!=='sparkle'){it.chain=it.chain||Object.keys(REG.chains)[0];it.len=it.len||['moyen','long','court'][S.items.length%3]}
  S.items.push(it);S.sel=it.id;save();drawCharms();drawEdit();draw();
}
$('#s-bases').onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;S.base=b.dataset.b;for(const c of $('#s-bases').children)c.setAttribute('aria-pressed',c===b);save();draw()};
$('#s-charms').onclick=async e=>{
  const d=e.target.closest('[data-del]');
  if(d){e.stopPropagation();if(d.dataset.sure!=='1'){d.dataset.sure='1';d.textContent='?';toast('Touche encore pour supprimer');return}await delUpload(d.dataset.del);return}
  const b=e.target.closest('[data-c]');if(!b)return;const id=b.dataset.c;
  if(S.cat==='sparkles')addItem({kind:'sparkle',ref:id,x:60+Math.random()*280,y:40+Math.random()*420,angle:Math.round(Math.random()*40-20)});
  else addItem({kind:'charm',ref:id});
};
$('#s-addword').onclick=()=>{const t=$('#s-word').value.trim();if(!t)return;addItem({kind:'letters',text:t.slice(0,10),form:S.form||'perles'});$('#s-word').value=''};
$('#s-word').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#s-addword').click()}});

function delItem(id){S.items=S.items.filter(i=>i.id!==id);if(S.sel===id)S.sel=null;save();drawCharms();drawEdit();draw()}
function drawEdit(){
  const el=$('#s-edit'),it=S.items.find(i=>i.id===S.sel);
  if(S.sel==='base'){el.innerHTML=`<div class="sedit"><h3>Mousqueton</h3><p class="note">Choisis la base au-dessus ; sa couleur se règle dans l’onglet Style.</p></div>`;return}
  if(!it){el.innerHTML=`<div class="sedit"><p class="note" style="margin:0">Touche un élément sur le canvas pour le modifier.</p></div>`;return}
  const e=itemArt(it),hang=it.kind!=='sparkle';
  el.innerHTML=`<div class="sedit"><h3>${esc(it.kind==='letters'?'« '+it.text+' »':e?e.name:'Élément')}</h3>
  ${it.kind==='letters'?`<div class="field"><label for="e-text">Texte</label><input id="e-text" maxlength="10" value="${esc(it.text)}"></div>`:''}
  ${hang?`<div class="field"><label>Chaîne</label><div class="chips" id="e-chain"></div></div><div class="field"><label>Longueur</label><div class="chips" id="e-len"></div></div>`:''}
  <div class="field"><label for="e-angle">Angle</label><input type="range" id="e-angle" min="-60" max="60" step="1" value="${it.angle||0}"></div>
  <div class="field"><label for="e-scale">Taille</label><input type="range" id="e-scale" min=".4" max="1.8" step=".05" value="${it.scale||1}"></div>
  <div class="field"><label for="e-color">Couleur</label><div class="catrow"><input type="color" id="e-color" value="${esc(it.color||'#e3262b')}"><button class="btn sm" id="e-cr" type="button">Palette</button></div></div>
  <div class="btns"><button class="btn sm" id="e-up" type="button">Devant</button><button class="btn sm" id="e-down" type="button">Derrière</button><button class="btn sm" id="e-reset" type="button">Recentrer</button><button class="btn sm" id="e-del" type="button" style="background:#ff4b1f;color:#fff;border-color:#111">Supprimer ✕</button></div></div>`;
  if(hang){chips($('#e-chain'),Object.values(REG.chains).map(c=>[c.id,c.name]),it.chain,v=>{it.chain=v;save();draw()});chips($('#e-len'),[['court','Court'],['moyen','Moyen'],['long','Long']],it.len,v=>{it.len=v;save();draw()})}
  const t=$('#e-text');if(t)t.oninput=()=>{it.text=t.value.slice(0,10)||'A';save();draw()};
  $('#e-angle').oninput=ev=>{it.angle=+ev.target.value;save();draw()};
  $('#e-scale').oninput=ev=>{it.scale=+ev.target.value;save();draw()};
  $('#e-color').oninput=ev=>{it.color=ev.target.value;save();draw()};
  $('#e-cr').onclick=()=>{it.color=null;save();draw()};
  const zs=()=>S.items.map(i=>i.z||0);
  $('#e-up').onclick=()=>{it.z=Math.max(...zs())+1;save();draw()};
  $('#e-down').onclick=()=>{it.z=Math.min(...zs())-1;save();draw()};
  $('#e-reset').onclick=()=>{it.dx=0;it.dy=0;it.angle=0;$('#e-angle').value=0;save();draw()};
  $('#e-del').onclick=()=>delItem(it.id);
}
function drawStyle(){
  chips($('#s-mode'),Object.entries(MODES),S.mode,v=>{S.mode=v;save();draw();$('#s-bases').querySelectorAll('[data-b]').forEach(x=>{const b=REG.bases[x.dataset.b];if(b&&b.variants)x.querySelector('svg').outerHTML=thumb(baseFor(b,v))})});
  chips($('#s-sw'),[['fin','Fin'],['moyen','Moyen'],['bold','Bold']],S.sw,v=>{S.sw=v;save();draw()});
  chips($('#s-color'),[['1','Couleur'],['0','Noir et blanc']],S.color?'1':'0',v=>{S.color=v==='1';save();draw()});
  chips($('#s-pal'),Object.entries(PALETTES).map(([k,p])=>[k,p.n]),S.palette,v=>{S.palette=v;save();draw()});
  $('#s-basecol').value=S.baseColor||pal().base;
  $('#s-basecol').oninput=e=>{S.baseColor=e.target.value;save();draw()};
  $('#s-basereset').onclick=()=>{S.baseColor=null;$('#s-basecol').value=pal().base;save();draw()};
  $('#s-cm').value=S.cm;$('#s-cm').onchange=e=>{S.cm=Math.min(40,Math.max(3,+e.target.value||12));e.target.value=S.cm;save();draw()};
}

/* ---------- glisser sur le canvas ---------- */
let drag=null;
const pt=(svg,e)=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
$('#sbox').addEventListener('pointerdown',e=>{
  const svg=$('#cbx');if(!svg)return;
  if(e.target.closest('[data-delsel]')){delItem(S.sel);return}
  const g=e.target.closest('[data-id]');
  if(!g){if(S.sel){S.sel=null;drawEdit();draw()}return}
  const id=g.dataset.id;S.sel=id;drawEdit();
  if(id!=='base'){const it=S.items.find(i=>i.id===id),p=pt(svg,e);drag={it,x:p.x,y:p.y,ox:it.kind==='sparkle'?it.x:it.dx||0,oy:it.kind==='sparkle'?it.y:it.dy||0};try{$('#sbox').setPointerCapture(e.pointerId)}catch(_){}}
  draw();
});
$('#sbox').addEventListener('pointermove',e=>{if(!drag)return;const svg=$('#cbx');if(!svg)return;const p=pt(svg,e),dx=p.x-drag.x,dy=p.y-drag.y;if(drag.it.kind==='sparkle'){drag.it.x=drag.ox+dx;drag.it.y=drag.oy+dy}else{drag.it.dx=drag.ox+dx;drag.it.dy=drag.oy+dy}draw()});
const endDrag=()=>{if(drag){drag=null;save()}};
$('#sbox').addEventListener('pointerup',endDrag);$('#sbox').addEventListener('pointercancel',endDrag);

/* ---------- exports ---------- */
function bbox(){const svg=$('#cbx');const bb=svg.querySelector('#comp').getBBox();return[bb.x-14,bb.y-14,bb.width+28,bb.height+28]}
async function raster(svgText,w,h,bgWhite){
  const url=URL.createObjectURL(new Blob([svgText],{type:'image/svg+xml'}));
  try{
    const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
    if(bgWhite){x.fillStyle='#fff';x.fillRect(0,0,w,h)}
    x.drawImage(im,0,0,w,h);
    return await new Promise(res=>c.toBlob(res,'image/png'));
  }finally{URL.revokeObjectURL(url)}
}
async function deliver(blob,name){
  const dl=await window.claude?.use?.('downloads').catch(()=>null);
  if(dl){try{await dl.save({filename:name,data:blob});toast('Fichier enregistré');return}catch(err){if(err?.code==='declined')return;if(err?.code==='rate_limited'){toast('Une demande est déjà ouverte');return}}}
  const u=URL.createObjectURL(blob);
  $('#s-dlg-body').innerHTML=`<p style="margin-top:0">Le téléchargement direct n’est pas disponible ici. Fais un appui long ou un clic droit sur l’image pour l’enregistrer.</p><img src="${u}" alt="Export" style="width:100%;height:auto;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/20px 20px;border-radius:6px">`;
  try{$('#s-dlg').showModal()}catch(_){$('#s-dlg').setAttribute('open','')}
}
const px=cm=>Math.round(cm/2.54*300);
async function exportStencil(){
  if(!S.items.length&&!REG.bases[S.base])return;
  let vb=bbox();const mir=$('#x-mirror').checked,tr=$('#x-transp').checked;
  if(mir)vb=[W-vb[0]-vb[2],vb[1],vb[2],vb[3]];
  const h=Math.min(7000,px(S.cm)),w=Math.round(h*vb[2]/vb[3]);
  const s=build({mode:'outline',bg:'transparent',mirror:mir,vb,size:[w,h]});
  const blob=await raster(s,w,h,!tr);deliver(blob,`stencil-mousqueton${mir?'-miroir':''}.png`);
}
async function exportPlanche(){
  const vb=bbox();vb[3]+=34;const sign=$('#x-sign').value.trim();
  const h=Math.min(7000,px(S.cm)),w=Math.round(h*vb[2]/vb[3]);
  const extra=sign?`<text x="${vb[0]+vb[2]-12}" y="${vb[1]+vb[3]-12}" text-anchor="end" font-family="Arial Black,Archivo,sans-serif" font-weight="900" font-size="13" fill="#111">${esc(sign)}</text>`:'';
  const s=build({vb,size:[w,h],grain:$('#x-grain').checked,extra});
  const blob=await raster(s,w,h,false);deliver(blob,'planche-mousqueton.png');
}
$('#x-stencil').onclick=()=>exportStencil().catch(()=>toast('Export impossible'));
$('#x-planche').onclick=()=>exportPlanche().catch(()=>toast('Export impossible'));

/* ---------- parcours client ---------- */
function recap(){
  const b=REG.bases[S.base],parts=S.items.map(i=>i.kind==='letters'?`${i.form==='plaque'?'Plaque':'Perles'} « ${i.text} »`:(itemArt(i)||{}).name).filter(Boolean);
  return `Projet mousqueton : ${b?b.name:''}${parts.length?' avec '+parts.join(', '):''}. Rendu ${MODES[S.mode].toLowerCase()}, ${S.color?'couleur ('+pal().n.toLowerCase()+')':'noir et blanc'}.`;
}
function drawClient(){
  const el=$('#x-client');
  if(!ENABLE_CLIENT_BOOKING){el.innerHTML='';return}
  el.innerHTML=`<h3 style="margin-top:28px">Ton projet</h3><button class="btn p" id="x-book" type="button">Envoyer ce projet / demander un devis</button>`;
  $('#x-book').onclick=()=>{
    $('#s-dlg-body').innerHTML=`<h3 style="margin-top:0">Récapitulatif</h3><p>${esc(recap())}</p><div class="field"><label for="x-cm">Taille souhaitée (cm de haut)</label><input id="x-cm" type="number" min="3" max="40" step="0.5" value="${S.cm}"></div><div class="btns"><button class="btn p" id="x-fill" type="button">Pré-remplir ma demande</button><button class="btn" id="x-img" type="button">Enregistrer l’image</button></div><p class="note">Le formulaire ne peut pas joindre l’image tout seul : enregistre-la et ajoute-la à ton message.</p>`;
    try{$('#s-dlg').showModal()}catch(_){$('#s-dlg').setAttribute('open','')}
    $('#x-img').onclick=()=>exportPlanche().catch(()=>toast('Export impossible'));
    $('#x-fill').onclick=()=>{S.cm=Math.min(40,Math.max(3,+$('#x-cm').value||S.cm));save();$('#s-dlg').close();A.fillStudioBooking(recap(),`${fr(S.cm)} cm de haut`)};
  };
}

/* ---------- import d'éléments (artiste) ---------- */
function drawUpload(){
  const el=$('#s-upload');
  if(!(A.getAdmin()&&A.getDB()&&A.getAssets())){el.innerHTML='';return}
  const cats=[...new Set(Object.values(REG.charms).map(c=>c.cat))];
  el.innerHTML=`<div class="sedit"><h3>Ajouter un élément</h3><p class="note">Importe un SVG (idéalement avec les classes f, f2, l, k, w) ou un PNG. Il apparaît tout de suite dans le studio.</p>
  <div class="two"><div class="field"><label for="u-kind">Type</label><select id="u-kind"><option value="charm">Charm</option><option value="sparkle">Sparkle</option><option value="base">Base (mousqueton)</option><option value="chain">Maillon de chaîne</option></select></div>
  <div class="field"><label for="u-cat">Catégorie</label><input id="u-cat" list="u-cats" value="${esc(S.cat==='sparkles'?cats[0]||'':S.cat)}"><datalist id="u-cats">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div></div>
  <div class="field"><label for="u-name">Nom</label><input id="u-name" maxlength="30"></div>
  <div class="field"><label for="u-file">Fichier</label><input id="u-file" type="file" accept="image/svg+xml,image/png"></div><p class="note" id="u-st" role="status"></p></div>`;
  $('#u-file').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;const st=$('#u-st');st.textContent='Envoi…';
    try{const up=await A.getAssets().upload(file);const kind=$('#u-kind').value;
      await A.getDB().collection('studio').add({kind,cat:kind==='charm'?($('#u-cat').value.trim().toLowerCase().slice(0,24)||'mes-charms'):'',name:($('#u-name').value.trim()||file.name.replace(/\.[^.]+$/,'')).slice(0,30),img:up.id,type:file.type,t:Date.now()});
      st.textContent='Ajouté.';e.target.value='';$('#u-name').value='';
    }catch(err){st.textContent=err?.message||'Envoi impossible'}
  };
}
async function delUpload(docId){
  const e=[...Object.values(REG.charms),...Object.values(REG.sparkles),...Object.values(REG.bases),...Object.values(REG.chains)].find(x=>x.upload===docId);
  try{await A.getDB().doc('studio/'+docId).delete();if(e?.img){try{await A.getAssets().delete(e.img)}catch(_){}}toast('Élément supprimé')}catch(_){toast('Suppression impossible')}
}
let listening=false;
function listenUploads(){
  const db=A.getDB();if(!db||listening)return;listening=true;
  db.collection('studio').orderBy('t','asc').onSnapshot(async s=>{
    for(const k of['bases','chains','charms','sparkles'])for(const id of Object.keys(REG[k]))if(REG[k][id].upload)delete REG[k][id];
    await Promise.all(s.docs.map(d=>regUpload(d.id,d.data())));
    drawPanels();draw();
  },()=>{});
}

/* ---------- démarrage ---------- */
loadKit().then(()=>{
  if(!REG.bases[S.base])S.base=Object.keys(REG.bases)[0];
  S.items=S.items.filter(i=>i.kind==='letters'||(i.kind!=='sparkle'&&itemArt(i)));if(!S.items.length){const cs=Object.keys(REG.charms);if(cs[0])addItem({kind:'charm',ref:cs[0],len:'moyen'});addItem({kind:'letters',text:'HOT',form:'perles',len:'long'});if(cs[1])addItem({kind:'charm',ref:cs[1],len:'court'});S.sel=null}
  S.items=S.items.filter(i=>i.kind==='letters'||itemArt(i));
  drawPanels();render();
  A.onReady(()=>{listenUploads();drawPanels()});
}).catch(()=>{$('#sbox').innerHTML='<p class="note" style="padding:20px">Les éléments du studio ne peuvent pas se charger ici.</p>'});
}
