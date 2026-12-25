'use strict';
const Art=(()=>{
const W=1080,H=1920,paper='#fff9e9',ink='#203f42',red='#984637',gold='#ab864e';
const themes=[['老宅松綠','#415f53'],['海岸藍','#36566a'],['茶花紅','#853e43'],['稻穗金','#ac8c58'],['山嵐紫','#655974'],['深夜墨','#263740']];
const letters='ABC', colors=themes.map(t=>t[1]);
// Bundle the Taiwan face for all dynamic story text, regardless of the phone's installed fonts.
// OTF source, copyright and OFL are in OFL-NotoSerifTC.txt.
let typeReady;
function prepareType(){
 if(typeReady)return typeReady;
 typeReady=(async()=>{
  const face=new FontFace('IslandStoryTC','url("./NotoSerifTC-SemiBold.woff2") format("woff2")',{weight:'600'});
  let timer;
  try{
   await Promise.race([face.load(),new Promise((_,reject)=>{timer=setTimeout(reject,45000)})]);
   document.fonts.add(face);
   const matched=await document.fonts.load('600 48px "IslandStoryTC"','島嶼日常塔羅');
   if(face.status!=='loaded'||!matched.includes(face))throw Error('font unavailable');
   return true
  }catch(e){document.fonts.delete(face);throw e}
  finally{clearTimeout(timer)}
 })().catch(()=>{typeReady=null;return false});
 return typeReady
}
const serif='"IslandStoryTC","Songti TC","Noto Serif TC","Noto Serif CJK TC","PMingLiU","Songti SC",serif';
const latin='Baskerville,Georgia,serif';
const turn={start:6.4,stagger:.60,duration:.90};
const revealed=turn.start+2*turn.stagger+turn.duration;
const writing=new Image();
writing.src=letterpress.src;
const mk=(w=W,h=H)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
let cloth,base,active=-1,ctx,seed=81;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const set=(c)=>ctx=c.getContext('2d',{alpha:true});
function shape(d,fill,stroke,w=1){const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p)}}
function rect(x,y,w,h,r,fill,line,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=lw;ctx.stroke()}}
function line(x,y,X,Y,color=ink,width=2){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
function oval(x,y,rx,ry,fill,stroke,w=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function at(x,y,r,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);fn();ctx.restore()}
function font(px,fam=serif,weight=600){ctx.font=(fam===serif?600:weight)+' '+px+'px '+fam}
function label(str,x,y,px,style=ink,fam=serif,weight=600,width=999){font(px,fam,weight);ctx.fillStyle=style;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,x,y,width)}
function spaced(s,x,y,size,gap,col=ink,f=serif,weight=600){font(size,f,weight);let a=Array.from(s),w=a.map(c=>ctx.measureText(c).width);let left=x-(w.reduce((s,n)=>s+n,0)+gap*(w.length-1))/2;a.forEach((c,i)=>{label(c,left+w[i]/2,y,size,col,f,weight);left+=w[i]+gap})}
function flower(x,y,r,col=ink){at(x,y,0,()=>{ctx.scale(r/32,r/32);for(let i=0;i<4;i++){shape('M0 0Q-15 -15 0 -31Q15 -15 0 0Z',null,col,2.6);ctx.rotate(Math.PI/2)}oval(0,0,4,4,red)})}
function note(i,y){
 const {words,w,h,scale}=letterpress;
 if(writing.complete&&writing.naturalWidth){
  ctx.drawImage(writing,0,i*h*scale,w*scale,h*scale,(W-w)/2,y-h/2,w,h);
 }else label(words[i],540,y,i?46:56,i?ink:paper,'"Kaiti TC",'+serif,500,746)
}
function star(x,y,r,col){at(x,y,0,()=>{ctx.scale(r/22,r/22);shape('M0 -24Q2 -2 20 0Q2 2 0 24Q-2 2 -20 0Q-2 -2 0 -24Z',col)})}
function grain(linen){
 const tile=mk(240,240),tc=tile.getContext('2d'),pixels=tc.createImageData(240,240),v=pixels.data;
 for(let i=0;i<v.length;i+=4){let x=i/4%240,y=Math.floor(i/960),u=(random()-.5)*(linen?53:20);
 if(linen)u+=Math.sin(x*1.57)*10+Math.sin(y*1.57)*11+Math.sin((x+y)*.785)*4;
 v[i]=v[i+1]=v[i+2]=u>0?255:0;v[i+3]=Math.abs(u)}
 tc.putImageData(pixels,0,0);ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,W,H);
}
function table(theme){
 seed=81;cloth=mk();set(cloth);ctx.fillStyle=colors[theme];ctx.fillRect(0,0,W,H);
 const g=ctx.createRadialGradient(350,500,30,550,800,1220);g.addColorStop(0,'#f6eab530');g.addColorStop(.8,'#22342e24');g.addColorStop(1,'#101b1e6d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);grain(true);
 for(let n=0;n<1250;n++){let x=random()*W,y=random()*H,l=5+random()*63;line(x,y,x+(n%2?l:0),y+(n%2?0:l),n%3?'#ffffff13':'#16100921',random()*2)}
 let ray=ctx.createLinearGradient(0,0,W,H*.37);for(let [p,a] of [[0,'18'],[.25,'01'],[.33,'19'],[.35,'03'],[.43,'00'],[.5,'16'],[.68,'00'],[.92,'16'],[1,'00']])ray.addColorStop(p,'#ffeecc'+a);ctx.fillStyle=ray;ctx.fillRect(0,0,W,H)
}
// A · The perimeter is a continuous strip. Each corner is the middle of one
// motif. An integer number of mesh repeats spans each side including its turns.
let lace;
function laceBorder(){
 if(lace){ctx.drawImage(lace,0,0);return}
 const target=ctx,layer=mk();
 const col='#fff2cf',soft='#f7e4bc',thread='#f9e9c7';
 const corners=[[125,314],[955,314],[955,1606],[125,1606]];
 const step=66,cols=14,rows=21,halfArc=64*Math.PI/4;
 const ticks=[0,cols,cols+rows,2*cols+rows,2*(cols+rows)].map(n=>n*step),total=ticks[4];
 function section(s){
  const u=(s%total+total)%total;
  const side=u<ticks[1]?0:u<ticks[2]?1:u<ticks[3]?2:3;
  return [side,u-ticks[side],ticks[side+1]-u]
 }
 function pos(s,h){
  const [i,a,b]=section(s),[x,y]=corners[i],[X,Y]=corners[(i+1)%4];
  const phi=(i-1)*Math.PI/2;
  const angle=phi+(a<halfArc?(a-halfArc)/64:b<halfArc?(halfArc-b)/64:0);
  const fraction=(a<=halfArc?0:b<=halfArc?1:(a-halfArc)/(a+b-2*halfArc));
  return [x+(X-x)*fraction+(44+h)*Math.cos(angle),y+(Y-y)*fraction+(44+h)*Math.sin(angle),angle+Math.PI/2]
 }
 function height(s){
  const [,a,b]=section(s);
  return 21+6*Math.cos(2*Math.PI*s/step)+9*Math.exp(-Math.pow(Math.min(a,b)/26,2))
 }
 function contour(offset){
  const p=new Path2D();
  for(let s=0;s<total;s++){
   const [x,y]=pos(s,height(s)+offset);
   if(s===0)p.moveTo(x,y);else p.lineTo(x,y)
  }
  p.closePath();return p
 }
 function sew(p,c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(p)}
 function petal(angle,r,b){
  at(0,0,angle*Math.PI/180,()=>{
   for(let k=-2;k<=2;k++){
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(k*.29*b,-.52*r,0,-r);
    ctx.strokeStyle=col;ctx.lineWidth=k===0?1.12:1.42;ctx.stroke()
   }
  })
 }
 try{
  set(layer);ctx.lineJoin='round';ctx.lineCap='round';
  const outline=contour(0);
  ctx.save();ctx.clip(outline);
  const net=new Path2D();
  for(const sign of [-1,1])for(let start=0;start<total;start+=11){
   for(let h=0;h<=38;h+=2){
    const [x,y]=pos(start+sign*h*.82,h);
    if(h===0)net.moveTo(x,y);else net.lineTo(x,y)
   }
  }
  ctx.globalAlpha=.89;sew(net,soft,1.06);
  for(let row=1;row<=5;row++)for(let s=(row%2)*5.5;s<total;s+=11){
   const h=row*5.5/.82;
   if(h<height(s)-2){const [x,y]=pos(s,h);oval(x,y,1,1,col)}
  }
  ctx.restore();
  sew(outline,col,2.05);sew(contour(-2.65),thread,1.05);
  for(let s=0;s<total;s+=step){
   for(const j of [-12,0,12]){
    const [x,y,a]=pos(s+j,height(s+j));
    at(x,y,a,()=>shape('M-1.9 0 C-4 -5 4 -5 1.9 0',null,col,1.52))
   }
   const corner=ticks.includes(s),[x,y,a]=pos(s,corner?17:12);
   at(x,y,a,()=>{
    if(corner){for(const angle of [0,90,180,270])petal(angle,13,10.8)}
    else{petal(-65,12,6);petal(65,12,6);petal(0,8,5.7)}
    oval(0,0,corner?2:1.6,corner?2:1.6,corner?'#7e805d':col,col,1.1)
   })
  }
  lace=layer
 }finally{ctx=target}
 ctx.drawImage(lace,0,0)
}

function paperBase(t){
 table(t);base=mk();set(base);ctx.drawImage(cloth,0,0);
 ctx.save();ctx.shadowBlur=27;ctx.shadowColor='#15160772';ctx.shadowOffsetY=14;rect(81,270,918,1380,44,paper);ctx.restore();
 laceBorder();
 rect(81,270,918,1380,44,'#eddfc0','#fbf1d8',5);
 rect(91,280,898,1360,38,null,'#bcaa8566',1.8);
 ctx.save();ctx.setLineDash([5,5]);rect(96,285,888,1350,35,null,'#bb9f6c',1.4);ctx.restore();
 let g=ctx.createLinearGradient(120,270,930,1650);g.addColorStop(0,'#f9f0d8');g.addColorStop(.38,'#fffcee');g.addColorStop(1,'#faefd6');
 rect(106,295,868,1330,31,g,'#c6ae80',2);
 rect(117,306,846,1308,26,null,'#aa8e56',1.9);
 ctx.save();ctx.beginPath();ctx.roundRect(85,275,910,1370,40);ctx.clip();grain(false);ctx.restore();
 // The four ornaments sit clear of the rule, with no connecting vines.
 for(const x of [162,W-162])for(const y of [351,H-351])flower(x,y,22,red);
 spaced('島嶼日常塔羅',540,397,51,9,ink);
 spaced('D A I L Y   T A R O T',540,454,18,1.7,'#77623e',latin,500);
 line(262,452,365,452,gold,1.5);line(715,452,818,452,gold,1.5);star(252,452,7,gold);star(828,452,7,gold);
 plaque(540,541);
 line(205,1435,500,1435,gold,1.3);line(580,1435,875,1435,gold,1.3);flower(540,1435,22,red);

 active=t;
}
function plaque(x,y){at(x,y,0,()=>{
 // Trace one contour. Each overlaid stroke leaves a parallel band, including at curved joins.
 const p=new Path2D('M-181 -31H-37C-22 -59 22 -59 37 -31H181Q201 -31 201 -11C225 -11 225 11 201 11Q201 31 181 31H37C22 59 -22 59 -37 31H-181Q-201 31 -201 11C-225 11 -225 -11 -201 -11Q-201 -31 -181 -31Z');
 const fill='#f9e9c8',outer=4,gap=6,inside=2.4;
 ctx.lineJoin='round';
 ctx.fillStyle=fill;ctx.fill(p);
 for(const [color,width] of [[ink,inside+2*(gap+outer)],[fill,inside+2*gap],[red,inside]]){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(p);
  if(color===ink)ctx.fill(p)
 }
 flower(-155,0,19);flower(155,0,19);spaced('今日指引',0,-1,42,6,ink,serif,600)
})}
function badge(x,y,s,r=37){oval(x,y,r,r,red);oval(x,y,r-5,r-5,null,'#f9e7bf',1.7);label(s,x,y+2,r*1.21,paper,latin,500)}
function question(s){
 const chars=Array.from(s),len=chars.length;
 if(len<13)return label(s,540,707,64,ink,serif,600,766);
 let best=Infinity,idx=0;
 for(let i=1;i<len;i++){
 let cost=Math.abs(len-2*i)+(i>len/2?0:.7);
 if(/需要|想要|可以|適合|自己/.test(chars[i-1]+chars[i]))cost+=6;
 if(/[，、？！。；]/.test(chars[i-1]))cost-=4;
 if('把給想留是讓從一兩第'.includes(chars[i-1]))cost+=5;
 if(chars[i-1]==='要'&&chars[i-2]!=='需')cost+=3;
 if('的嗎呢了吧'.includes(chars[i]))cost+=2;
 if(/[，。！？、」）》：；]/.test(chars[i])||/[（「《]/.test(chars[i-1]))cost+=50;
 if(cost<best){best=cost;idx=i}}
 let size=Math.min(61,Math.floor(779/Math.max(idx,len-idx)));
 [chars.slice(0,idx),chars.slice(idx)].forEach((a,i)=>label(a.join(''),540,706+(i-.5)*(size+18),size,ink,serif,600,775))
}
function pull(img,rev,w){ctx.drawImage(img,-w/2,-w*.75,w,w*1.5);if(rev){ctx.save();ctx.beginPath();const k=w/1024;ctx.roundRect(-399*k,-599*k,798*k,1198*k,71*k);ctx.clip();ctx.rotate(Math.PI);ctx.drawImage(img,-w/2,-w*.75,w,w*1.5);ctx.restore()}}
// Rasterise each settled face once at its final size and rotation. Reuse it for
// the canvas, PNG and video so the browser never resamples the artwork on hold.
const faces=[];
function settled(c,i,x,y){
 const rev=c.orientation==='逆位',img=c.img;
 if(faces[i]?.img!==img||faces[i].rev!==rev){
  const tile=mk(264,400),target=ctx;
  try{
   set(tile);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   at(132,200,(i-1)*.038,()=>pull(img,rev,245))
  }finally{ctx=target}
  faces[i]={tile,img,rev}
 }
 ctx.drawImage(faces[i].tile,x-132,y-200)
}
// Choose breaks at punctuation when the remaining lines still fit the column.
function textLines(s,max){
 const a=Array.from(s),n=a.length;
 const width=[0],scores=Array(n+1).fill(Infinity),after=[];
 for(const ch of a)width.push(width[width.length-1]+ctx.measureText(ch).width);
 scores[n]=0;
 for(let i=n-1;i>=0;i--){
  for(let j=i+1;j<=n;j++){
   const free=max-width[j]+width[i];
   if(free<-.01)break;
   const split=j<n&&(/[，。！：；、？）》」』…]/.test(a[j])||/[「（《『]/.test(a[j-1]));
   const punctuation=/[，。！：；、？）》」』]/.test(a[j-1]);
   const orphan=j===n&&i>0&&j-i<5;
   const score=scores[j]+36+(free/39)**2*(j===n ? .56 : 1)+(split?2000:0)+(orphan?80:0)+(punctuation?0:34);
   if(score<scores[i]){scores[i]=score;after[i]=j}
  }
 }
 const lines=[];
 for(let i=0;i<n;i=after[i])lines.push(a.slice(i,after[i]).join(''));
 return lines
}
function result(d,i){
 const c=d.cards[i];badge(322,755,letters[i],40);label(c.name,322,863,50,ink,serif,650,238);label(c.orientation,322,945,34,red,serif,600);
 line(243,1004,401,1004,gold,2);flower(322,1052,21,gold);
 at(671,864,0,()=>pull(c.img,c.orientation==='逆位',327));
 const s=c.answer||'等待匯入這張牌的解答',lead=s.match(/^[^。！？「」]{5,15}[。！？](?=.{20})/u)?.[0];
 let size=38,lines,heading=false;
 do{
  font(size,serif,500);
  const rest=lead?textLines(s.slice(lead.length),730):[];
  heading=rest.length>0&&rest.length<=4;
  lines=heading?[lead,...rest]:textLines(s,730);
  if(lines.length<=5||(size<=36&&lines.length<=6)||size<=30)break;
  size--
 }while(true);
 const gap=Math.min(57,249/Math.max(1,lines.length-1)),extra=heading?10:0;
 const top=1261-((lines.length-1)*gap+extra)/2;
 ctx.textAlign='left';ctx.textBaseline='middle';
 lines.forEach((l,j)=>{
  const first=heading&&j===0;
  font(first?41:size,serif,first?600:500);
  ctx.fillStyle=first?red:ink;ctx.fillText(l,175,top+j*gap+(j?extra:0),730)
 })
}
function signature(d,x,y,col){
 if(d.brand==='曜室')spaced('曜室',x,y,35,6,col,serif,600);
 else label('ff tarot',x,y,35,col,'Georgia','italic')
}
// Transparent renders from the four separate pieces of the Blender envelope.
// The postcard, including its date and signature, stays editable in the browser.
const layers={};
const ready=Promise.all(Object.entries(envelopeArt).map(async ([id,src])=>{
 const img=new Image();img.src=src;await img.decode();layers[id]=img;
}).concat(writing.decode().catch(()=>{}))).then(()=>true,()=>false);
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*u*(10+u*(6*u-15))};
let letter,letterKey;
function postcard(d){
 const key=d.brand+'|'+d.date;
 if(letterKey===key)return letter;
 const target=ctx;
 letter=mk(1239,801);set(letter);ctx.scale(1.5,1.5);ctx.translate(413,267);
 rect(-413,-267,826,534,12,paper);rect(-394,-248,788,496,7,null,gold,2);
 line(53,-198,53,196,'#bcae89',2);
 for(let j=0;j<3;j++)line(98,25+63*j,355,25+63*j,'#ad996c',1.5);
 rect(216,-209,134,149,3,'#d3dfd2',ink,3);flower(283,-137,46);
 at(174,-127,-.22,()=>{oval(0,0,85,85,null,red,4);oval(0,0,73,73,null,red,2);label('島 嶼',0,-26,28,red);label(d.date.replaceAll('-','.'),0,16,20,red,latin,500,122);star(0,47,9,red)});
 flower(-168,-125,43);spaced('今日指引',-168,-5,65,6);
 label('島嶼日常塔羅',-168,85,36);signature(d,-168,162,red);
 ctx.save();ctx.beginPath();ctx.rect(-413,-267,826,534);ctx.clip();seed=31;grain(false);ctx.restore();
 ctx=target;letterKey=key;return letter;
}
function shade(blur,x,y,col,paint){
 ctx.save();ctx.shadowColor=col;ctx.shadowBlur=blur;ctx.shadowOffsetX=x;ctx.shadowOffsetY=y;paint();ctx.restore()
}
function post(d,t){
 ctx.drawImage(cloth,0,0);laceBorder();
 rect(89,278,902,1364,38,null,'#ebd1a8',1.8);rect(96,285,888,1350,33,null,'#ebd1a899',1.3);
 note(0,376);for(const x of [294,786])star(x,377,10,'#f3ddb0');
 line(193,377,274,377,'#f3ddb0',1.5);line(806,377,887,377,'#f3ddb0',1.5);flower(540,1548,21,'#eddaae');
 const f=1+t*59,go=(a,b)=>smooth(a,b,f),open=go(15,68),slide=go(15,84),pull=go(61,107),skim=go(92,108);
 const lift=go(99,113),present=go(106,140),settle=go(127,146),drop=go(109,139);
 const height=(78*lift+159*present-198*settle),scale=1+height/5500;
 const angle=Math.PI*open,fold=Math.cos(angle),rise=Math.sin(angle);
 at(540,1002+228*slide-30*drop,-.046*(1-slide)+.042*drop,()=>{
  ctx.scale(.946,.946);
  shade(19,7,10,'#141e1b77',()=>ctx.drawImage(layers.backing,-448,-304,896,608));
  function flap(){
   const sealed=fold>=0;
   at(0,-277,0,()=>{
    const depth=Math.max(.009,Math.abs(fold));
    ctx.scale(1+.018*rise,depth);
    shade(4+rise*38,3+rise*24,4+rise*42,'#2b1d0e61',()=>ctx.drawImage(sealed?layers.flap:layers.inside,-448,sealed?-16:-384,896,400))
   });
   if(Math.abs(fold)<.09)line(-424,-277,424,-277,'#cda970',3);
  }
  function insert(){
   at(-18*skim+37*present,-566*pull+175*present-7*settle,-.021*skim-.096*present+.030*settle,()=>{
    ctx.scale(scale,scale);shade(5+height*.16,2+height*.17,3+height*.22,'#2b1d0e69',()=>ctx.drawImage(postcard(d),-392,-253.5,784,507))
   })
  }
  if(fold<0)flap();
  if(f<105)insert();
  shade(8,0,2,'#28180d40',()=>ctx.drawImage(layers.pocket,-448,-304,896,608));
  if(fold>=0)flap();
  if(f>=105)insert()
 })
}
// Keep the printed frame upright on reversed cards. Match the margins of the two source PNGs.
const printCache=new WeakMap();
function coating(img,back,rev){
 let cache=printCache.get(img);
 if(!cache){cache={};printCache.set(img,cache)}
 const id=back?'back':rev?'rev':'face';if(cache[id])return cache[id];
 const target=ctx,tile=mk(460,704);set(tile);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(back)ctx.drawImage(img,0,0,460,704);
 else at(230,352,0,()=>pull(img,rev,490));
 ctx=target;return cache[id]=tile
}
// The rotation is about the vertical axis of a 230 x 352 x 5.2 card.
// Project the changing near/far heights and the gold-and-ivory cut edge separately.
function turnCard(c,back,i,x,y,progress){
 const raw=progress-Math.sin(2*Math.PI*progress)/(2*Math.PI);
 const theta=Math.PI*raw+.245*Math.sin(2*Math.PI*raw);
 const cos=Math.cos(theta),s=Math.sin(theta),k=Math.abs(cos);
 const lift=37*s,dir=cos<0?-1:1;
 const tex=cos>=0?coating(back,true,false):coating(c.img,false,c.orientation==='逆位');
 const rot=(i-1)*.038-.090*s,thickness=5.2*s;
 at(x-6*Math.sin(2*theta),y-13*s,rot,()=>{
  const sx=1+lift/1200;
  ctx.scale(sx,sx);
  const half=115*k,side=half*dir;
  const h=u=>176/(1-u*dir*s/1580);
  const shadeWidth=4.8+220*k;
  shade(6+s*28,3+29*s,5+43*s,'#312007ac',()=>{
   ctx.save();ctx.fillStyle='rgba(66,39,10,.43)';ctx.beginPath();ctx.roundRect(-shadeWidth/2,-174,shadeWidth,348,Math.min(13,shadeWidth/2));ctx.fill();ctx.restore()
  });
  if(s>.001){
   const X=side+thickness*dir*.5,H=h(115*dir)-3;
   const foil=ctx.createLinearGradient(0,-H,0,H);
   for(const [t,v] of [[0,'#946038'],[.24,'#f1ce8d'],[.4,'#ffefc1'],[.7,'#be8d51'],[1,'#866037']])foil.addColorStop(t,v);
   rect(X-thickness/2-.75,-H,thickness+1.5,2*H,1,foil);
   line(X,-H+2,X,H-2,'#ffebc4',thickness*.36)
  }
  if(k<.002)return;
  // Sample strips of the printed surface at the projected height. Only the moving card needs subdivision.
  const strips=Math.ceil(1+28*s),step=tex.width/strips;
  for(let j=0;j<strips;j++){
   const u=-115+(j+.5)*230/strips,hh=h(u),w=230*k/strips,over=j===strips-1?0:Math.min(.65,w*.08);
   ctx.drawImage(tex,j*step,0,step,tex.height,-half+j*w,-hh,w+over,hh*2)
  }
 })
}
function clamp(t){return Math.min(1,Math.max(0,t))}
function ease(t){t=clamp(t);return t*t*(3-2*t)}
function draw(canvas,d,t=4.5,answer=-1){
 if(active!==d.theme)paperBase(d.theme);
 set(canvas);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(answer<0&&t<2.96){post(d,t);if(t<2.60){ctx.restore();return}ctx.globalAlpha=ease((t-2.60)/.36)}
 ctx.drawImage(base,0,0);signature(d,540,1560,ink);
 spaced(d.date.replaceAll('-',' . ')+'     /     No. '+d.issue,540,1502,28,1.5,'#6e6046',latin,500);
 if(answer>=0)result(d,answer);
 else{
 question(d.question||'今天想問些什麼？');
 const end=ease((t-revealed+.28)/.28);
 for(let i=0;i<3;i++){
 const arrive=ease((t-2.90-.17*i)/.53),flip=clamp((t-turn.start-i*turn.stagger)/turn.duration);
 if(!arrive)continue;const c=d.cards[i],x=540+(i-1)*265;
 ctx.save();ctx.globalAlpha*=arrive;
 const cy=i===1?1006:1020;
 if(flip>=1-1e-9)settled(c,i,x,cy);
 else if(flip<=0)at(x,cy+(1-arrive)*94,(i-1)*.038,()=>ctx.drawImage(coating(d.back,true,false),-115,-176,230,352));
 else turnCard(c,d.back,i,x,cy,flip);
 if(flip>.80&&c.orientation==='逆位'){ctx.save();ctx.globalAlpha*=ease((flip-.8)/.2);rect(x-43,1171,86,42,12,red);label('逆位',x,1192,28,paper,serif,600);ctx.restore()}
 badge(x,1272,letters[i],39);
 ctx.restore()
 }
 ctx.save();ctx.globalAlpha*=ease((t-3.14)/.55)*Math.abs(2*end-1);
 note(end<=.5?1:d.cards.every(c=>c.answer)?2:3,1373);ctx.restore()

 }
 ctx.restore()
}
function thumb(im,rev){const c=mk(258,387);set(c);at(129,193.5,0,()=>pull(im,rev,258));return c.toDataURL('image/png')}
return {draw,thumb,themes,mk,ready,prepareType}
})();
