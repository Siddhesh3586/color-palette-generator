'use strict';
const $ = s => document.querySelector(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rand=(a,b)=>a+Math.random()*(b-a);
const MODES=[
 {id:'surprise',label:'🎲 Surprise me'},
 {id:'analogous',label:'🌊 Analogous'},
 {id:'complementary',label:'⚖️ Complementary'},
 {id:'triadic',label:'🔺 Triadic'},
 {id:'pastel',label:'🍬 Pastel'},
 {id:'earthy',label:'🌍 Earthy'},
 {id:'monochrome',label:'🖋 Monochrome'},
 {id:'sunset',label:'🌇 Sunset'},
];
const CURATED=[
 {name:'Haldi & Mehndi',colors:['#F2B705','#2E8B6E','#E4572E','#F4E9D8','#3B2F2F']},
 {name:'Monsoon Mumbai',colors:['#264653','#2A9D8F','#E9C46A','#F4A261','#E76F51']},
 {name:'Gulabi Shaam',colors:['#5C374C','#985277','#DE7C9D','#F6D8E0','#FFF3E4']},
 {name:'Chai Adda',colors:['#3B2F2F','#7A4A2B','#C08552','#E8C39E','#FFF6E9']},
 {name:'Neel Kamal',colors:['#0F2B46','#1D5C7A','#3E92CC','#A8DADC','#F1FAEE']},
 {name:'Basant',colors:['#606C38','#283618','#DDA15E','#BC6C25','#FEFAE0']},
];
const NAMES=[[0,'Laal'],[15,'Kesariya'],[35,'Narangi'],[50,'Haldi'],[70,'Neembu'],[95,'Hara'],[140,'Mehndi'],[170,'Firozi'],[200,'Aasmani'],[230,'Neela'],[265,'Baingani'],[300,'Gulabi'],[335,'Rani'],[361,'Laal']];
let mode='surprise', selected=0, exportFmt='css', genCount=0;
let palette=[], locks=[false,false,false,false,false];
let saved=[];
try{saved=JSON.parse(localStorage.getItem('rangdost-saved')||'[]');}catch(e){saved=[];}
try{genCount=+localStorage.getItem('rangdost-gen')||0;}catch(e){}

function hslToHex(h,s,l){
  h=((h%360)+360)%360; s=clamp(s,0,100)/100; l=clamp(l,0,100)/100;
  const c=(1-Math.abs(2*l-1))*s, x=c*(1-Math.abs((h/60)%2-1)), m=l-c/2;
  let r,g,b;
  if(h<60){r=c;g=x;b=0}else if(h<120){r=x;g=c;b=0}else if(h<180){r=0;g=c;b=x}
  else if(h<240){r=0;g=x;b=c}else if(h<300){r=x;g=0;b=c}else{r=c;g=0;b=x}
  const to=v=>Math.round((v+m)*255).toString(16).padStart(2,'0');
  return ('#'+to(r)+to(g)+to(b)).toUpperCase();
}
function hexToHsl(hex){
  const n=parseInt(hex.slice(1),16), r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0;const d=mx-mn,l=(mx+mn)/2;
  const s=d===0?0:d/(1-Math.abs(2*l-1));
  if(d){ if(mx===r)h=60*(((g-b)/d)%6); else if(mx===g)h=60*((b-r)/d+2); else h=60*((r-g)/d+4); }
  return {h:Math.round(((h%360)+360)%360),s:Math.round(s*100),l:Math.round(l*100),r:Math.round(r*255),g:Math.round(g*255),b:Math.round(b*255)};
}
function luminance(hex){
  const {r,g,b}=hexToHsl(hex);
  const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};
  return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);
}
function contrast(a,b){const l1=luminance(a),l2=luminance(b);return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);}
function textOn(hex){return contrast(hex,'#171310')>=contrast(hex,'#FFFFFF')?'#171310':'#FFFFFF';}
function colorName(hex){
  const {h,s,l}=hexToHsl(hex);
  if(l>93)return 'Safed'; if(l<8)return 'Kala'; if(s<10)return l>55?'Halka sunehra-gray':'Slate gray';
  let best=NAMES[0],bd=999;
  NAMES.forEach(n=>{const d=Math.abs(n[0]-h);if(d<bd){bd=d;best=n;}});
  return (l>72?'Halka ':l<28?'Gehra ':'')+best[1];
}
function makePalette(){
  const base=rand(0,360); let cols=[];
  const P=(h,s,l)=>hslToHex(h,s,l);
  switch(mode){
    case 'analogous': cols=[-40,-20,0,20,40].map((o,i)=>P(base+o,rand(55,85),[32,48,62,45,74][i]));break;
    case 'complementary': cols=[P(base,72,38),P(base,80,58),P(base+180,70,42),P(base+180,62,66),P(base,25,90)];break;
    case 'triadic': cols=[P(base,75,45),P(base+120,65,42),P(base+240,70,50),P(base,30,88),P(base+120,25,22)];break;
    case 'pastel': cols=[0,1,2,3,4].map(i=>P(base+i*rand(38,62),rand(55,80),rand(78,88)));break;
    case 'earthy': {const b=rand(18,45);cols=[P(b,45,24),P(b+14,52,40),P(b+30,48,58),P(95,28,34),P(b+8,38,86)];break;}
    case 'monochrome': cols=[18,34,50,68,86].map(l=>P(base,rand(35,65),l));break;
    case 'sunset': {const b=rand(340,390);cols=[P(b,82,42),P(b+28,92,55),P(b+52,96,64),P(280,38,30),P(45,90,88)];break;}
    default: {
      const styles=['analogous','complementary','triadic','pastel','earthy','sunset'];
      const keep=mode; mode=styles[Math.floor(Math.random()*styles.length)];
      cols=makePalette(); mode=keep; return cols;
    }
  }
  return cols;
}
let toastTimer;
function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove('show'),2200);
}
async function copyText(text,msg){
  try{await navigator.clipboard.writeText(text);toast(msg||('Copied '+text));}
  catch(e){
    const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);
    ta.select();try{document.execCommand('copy');toast(msg||('Copied '+text));}catch(_){toast(text);}
    ta.remove();
  }
}
function countUp(el,to){
  const from=+el.textContent.replace(/\D/g,'')||0, t0=performance.now();
  const step=t=>{const p=clamp((t-t0)/500,0,1);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
function renderModes(){
  $('#modeBar').innerHTML=MODES.map(m=>`<button type="button" role="tab" data-mode="${m.id}" class="${m.id===mode?'active':''}" aria-selected="${m.id===mode}">${m.label}</button>`).join('');
  document.querySelectorAll('#modeBar button').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;renderModes();generate();});
}
function renderPalette(animate){
  $('#palette').innerHTML=palette.map((hex,i)=>`
    <div class="swatch ${i===selected?'selected':''} ${animate&&!locks[i]?'pop':''}" data-i="${i}" role="button" tabindex="0"
      aria-label="Colour ${hex}, ${colorName(hex)}. Tap to copy." style="background:${hex};color:${textOn(hex)};animation-delay:${i*60}ms">
      <button class="lock ${locks[i]?'locked':''}" data-lock="${i}" type="button" aria-label="${locks[i]?'Unlock':'Lock'} ${hex}" aria-pressed="${locks[i]}">${locks[i]?'🔒':'🔓'}</button>
      <span><span class="hex">${hex}</span><br><span class="name">${colorName(hex)}</span><br><span class="copy-hint">Tap to copy</span></span>
    </div>`).join('');
  document.querySelectorAll('.swatch').forEach(el=>{
    const i=+el.dataset.i;
    el.addEventListener('click',e=>{
      if(e.target.closest('.lock'))return;
      selected=i; renderPalette(false); renderDetail(); copyText(palette[i]);
    });
    el.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();selected=i;renderPalette(false);renderDetail();copyText(palette[i]);}
    });
  });
  document.querySelectorAll('.lock').forEach(b=>b.onclick=e=>{
    e.stopPropagation(); const i=+b.dataset.lock; locks[i]=!locks[i];
    toast(locks[i]?('🔒 '+palette[i]+' lock ho gaya'):('🔓 '+palette[i]+' unlock'));
    renderPalette(false);
  });
  renderExport();
}
function renderDetail(){
  const hex=palette[selected], c=hexToHsl(hex);
  $('#detailTitle').textContent=hex+' · '+colorName(hex);
  $('#detailSub').textContent='Slider ghumao, rang badlo — palette live update hoga.';
  const onDark=contrast(hex,'#171310'), onLight=contrast(hex,'#FFFFFF');
  const best=Math.max(onDark,onLight);
  const chip=$('#contrastChip');
  chip.textContent=`Contrast ${best.toFixed(2)}:1 · ${best>=7?'AAA ✓':best>=4.5?'AA ✓':'bade text ke liye theek'}`;
  chip.classList.toggle('warn',best<4.5);
  const pv=$('#preview'); pv.style.background=hex; pv.style.color=textOn(hex);
  const fmts=[['HEX',hex],['RGB',`rgb(${c.r}, ${c.g}, ${c.b})`],['HSL',`hsl(${c.h}, ${c.s}%, ${c.l}%)`]];
  $('#formats').innerHTML=fmts.map(f=>`<button type="button" class="fmt" data-copy="${f[1]}"><span>${f[0]}</span><b>${f[1]}</b></button>`).join('');
  document.querySelectorAll('.fmt').forEach(b=>b.onclick=()=>copyText(b.dataset.copy));
  $('#hSlider').value=c.h; $('#sSlider').value=c.s; $('#lSlider').value=c.l;
  $('#hVal').textContent=c.h+'°'; $('#sVal').textContent=c.s+'%'; $('#lVal').textContent=c.l+'%';
  const shades=[12,24,36,48,60,72,82,90,96].map(l=>hslToHex(c.h,c.s,l));
  $('#shades').innerHTML=shades.map(s=>`<button type="button" class="shade" data-hex="${s}" style="background:${s}" aria-label="Shade ${s}, tap to copy" title="${s}"></button>`).join('');
  document.querySelectorAll('.shade').forEach(b=>b.onclick=()=>copyText(b.dataset.hex));
}
function exportText(){
  const p=palette;
  if(exportFmt==='css')return ':root {\n'+p.map((c,i)=>`  --rang-${i+1}: ${c};`).join('\n')+'\n}';
  if(exportFmt==='tailwind')return 'colors: {\n  rang: {\n'+p.map((c,i)=>`    ${(i+1)*100}: '${c}',`).join('\n')+'\n  }\n}';
  if(exportFmt==='json')return JSON.stringify({name:'Chroma Studio palette',colors:p},null,2);
  return `background: linear-gradient(90deg, ${p.join(', ')});`;
}
function renderExport(){$('#exportCode').textContent=exportText();}
function persistSaved(){try{localStorage.setItem('rangdost-saved',JSON.stringify(saved));}catch(e){}}
function cardHTML(item,idx,curated){
  return `<div class="saved-card">
    <button type="button" class="saved-strip" data-apply="${idx}" data-curated="${curated?1:0}" aria-label="Apply palette ${item.name||''}">
      ${item.colors.map(c=>`<i style="background:${c}"></i>`).join('')}
    </button>
    <div class="saved-meta"><span><b>${item.name||'Saved'}</b><br><span class="hexes">${item.colors.join(' ')}</span></span>
    ${curated?'':`<span><button class="icon-btn" data-copyall="${idx}" aria-label="Copy all hex codes">⧉</button><button class="icon-btn" data-del="${idx}" aria-label="Delete palette">🗑</button></span>`}
    </div></div>`;
}
function renderSaved(){
  $('#savedGrid').innerHTML=saved.map((s,i)=>cardHTML(s,i,false)).join('');
  $('#savedEmpty').style.display=saved.length?'none':'block';
  countUp($('#savedCount'),saved.length);
  bindCards('#savedGrid');
}
function bindCards(scope){
  document.querySelectorAll(scope+' [data-apply]').forEach(b=>b.onclick=()=>{
    const src=b.dataset.curated==='1'?CURATED:saved;
    palette=[...src[+b.dataset.apply].colors]; locks=[false,false,false,false,false]; selected=0;
    renderPalette(true); renderDetail();
    window.scrollTo({top:0,behavior:'smooth'}); toast('Palette apply ho gaya 🎨');
  });
  document.querySelectorAll(scope+' [data-del]').forEach(b=>b.onclick=()=>{
    saved.splice(+b.dataset.del,1); persistSaved(); renderSaved(); toast('Palette delete ho gaya');
  });
  document.querySelectorAll(scope+' [data-copyall]').forEach(b=>b.onclick=()=>{
    copyText(saved[+b.dataset.copyall].colors.join(', '),'Saare HEX copy ho gaye');
  });
}
function generate(){
  const fresh=makePalette();
  palette=palette.length?palette.map((c,i)=>locks[i]?c:fresh[i]):fresh;
  genCount++; try{localStorage.setItem('rangdost-gen',genCount);}catch(e){}
  countUp($('#genCount'),genCount);
  renderPalette(true); renderDetail();
}
['hSlider','sSlider','lSlider'].forEach(id=>{
  document.getElementById(id).addEventListener('input',()=>{
    palette[selected]=hslToHex(+$('#hSlider').value,+$('#sSlider').value,+$('#lSlider').value);
    renderPalette(false); renderDetail();
  });
});
$('#generateBtn').onclick=generate;
$('#saveBtn').onclick=()=>{
  if(saved.some(s=>s.colors.join()===palette.join())){toast('Yeh palette pehle se saved hai ♥');return;}
  saved.unshift({name:'Palette '+(saved.length+1),colors:[...palette]});
  persistSaved(); renderSaved(); toast('♥ Palette save ho gaya');
};
$('#clearSaved').onclick=()=>{
  if(!saved.length){toast('Kuch saved hi nahi hai');return;}
  saved=[]; persistSaved(); renderSaved(); toast('Saved palettes clear ho gaye');
};
document.querySelectorAll('#exportTabs button').forEach(b=>b.onclick=()=>{
  exportFmt=b.dataset.fmt;
  document.querySelectorAll('#exportTabs button').forEach(x=>x.classList.toggle('active',x===b));
  renderExport();
});
$('#copyExport').onclick=()=>copyText(exportText(),'Export copy ho gaya — paste kar do!');
$('#downloadPng').onclick=()=>{
  const cv=document.createElement('canvas'); cv.width=1500; cv.height=600;
  const ctx=cv.getContext('2d');
  palette.forEach((c,i)=>{
    ctx.fillStyle=c; ctx.fillRect(i*300,0,300,600);
    ctx.fillStyle=textOn(c); ctx.font='bold 44px system-ui'; ctx.textAlign='center';
    ctx.fillText(c,i*300+150,540);
  });
  const a=document.createElement('a'); a.download='chroma-studio-palette.png'; a.href=cv.toDataURL('image/png'); a.click();
  toast('⬇ PNG download ho gaya');
};
$('#shareBtn').onclick=async()=>{
  const text='Mera Chroma Studio palette: '+palette.join(' ')+' — '+location.href;
  if(navigator.share){try{await navigator.share({title:'Chroma Studio palette',text});}catch(e){}}
  else copyText(text,'Share text copy ho gaya');
};
document.addEventListener('keydown',e=>{
  if(e.code==='Space'&&!/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)){
    e.preventDefault(); generate();
  }
});
renderModes();
palette=makePalette();
countUp($('#genCount'),genCount);
renderPalette(true); renderDetail(); renderSaved();
$('#curatedGrid').innerHTML=CURATED.map((s,i)=>cardHTML(s,i,true)).join('');
bindCards('#curatedGrid');
