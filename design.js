'use strict';
const Art=(()=>{
const W=1080,H=1920,paper='#fff9e9',ink='#203f42',red='#984637',gold='#ab864e';
const themes=[['老宅松綠','#415f53'],['海岸藍','#36566a'],['茶花紅','#853e43'],['稻穗金','#ac8c58'],['山嵐紫','#655974'],['深夜墨','#263740']];
const letters='ABC', colors=themes.map(t=>t[1]);
const serif='"Songti TC","Noto Serif TC","Noto Serif CJK TC",serif', sans='"PingFang TC","Noto Sans TC",sans-serif';
const mk=(w=W,h=H)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
let cloth,base,active=-1,ctx,seed=81;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const set=(c)=>ctx=c.getContext('2d',{alpha:true});
function shape(d,fill,stroke,w=1){const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p)}}
function rect(x,y,w,h,r,fill,line,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=lw;ctx.stroke()}}
function line(x,y,X,Y,color=ink,width=2){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
function oval(x,y,rx,ry,fill,stroke,w=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function at(x,y,r,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);fn();ctx.restore()}
function font(px,fam=serif,weight=600){ctx.font=weight+' '+px+'px '+fam}
function label(str,x,y,px,style=ink,fam=serif,weight=600,width=999){font(px,fam,weight);ctx.fillStyle=style;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,x,y,width)}
function spaced(s,x,y,size,gap,col=ink,f=serif,weight=600){font(size,f,weight);let a=Array.from(s),w=a.map(c=>ctx.measureText(c).width);let left=x-(w.reduce((s,n)=>s+n,0)+gap*(w.length-1))/2;a.forEach((c,i)=>{label(c,left+w[i]/2,y,size,col,f,weight);left+=w[i]+gap})}
function flower(x,y,r,col=ink){at(x,y,0,()=>{ctx.scale(r/32,r/32);for(let i=0;i<4;i++){shape('M0 0Q-15 -15 0 -31Q15 -15 0 0Z',null,col,2.6);ctx.rotate(Math.PI/2)}oval(0,0,4,4,red)})}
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
function crochet(x,y,angle,n,step){
 at(x,y,angle,()=>{for(let i=0;i<n;i++){
  at((i+.5)*step,0,0,()=>{ctx.scale(step/74,1);
   for(let j=0;j<3;j++)shape('M-38 0 Q-37 -34 0 -41 Q37 -34 38 0',null,j==1?'#cdbd99':'#faefd3',j==0?7:j==1?4:2);
   for(let k=-4;k<=4;k++){at(k*7,-34+Math.abs(k)**2*1.38,k*.19,()=>{oval(0,-5,3.5,7,null,'#f9edd4',2.6)})}
   for(let k=0;k<5;k++)at(0,1,(k-2)*.54,()=>{oval(0,-16,4.4,14,null,'#f5e6c7',2.8);oval(0,-16,1,11,'#f3e7cd')});
   oval(0,-1,6,6,'#f6ebd2');
  })
 }})
}
function paperBase(t){
 table(t);base=mk();set(base);ctx.drawImage(cloth,0,0);
 ctx.save();ctx.shadowBlur=27;ctx.shadowColor='#15160772';ctx.shadowOffsetY=14;rect(81,270,918,1380,44,paper);ctx.restore();
 crochet(96,279,0,12,74);crochet(984,1641,Math.PI,12,74);
 crochet(989,285,Math.PI/2,18,75);crochet(91,1635,-Math.PI/2,18,75);
 for(let [x,y,r] of [[100,290,-.8],[980,290,.8],[100,1630,-2.35],[980,1630,2.35]])crochet(x-37*Math.cos(r),y-37*Math.sin(r),r,1,74);
 rect(81,270,918,1380,44,'#eddfc0','#fbf1d8',5);
 rect(91,280,898,1360,38,null,'#bcaa8566',1.8);
 ctx.save();ctx.setLineDash([5,5]);rect(96,285,888,1350,35,null,'#bb9f6c',1.4);ctx.restore();
 let g=ctx.createLinearGradient(120,270,930,1650);g.addColorStop(0,'#f9f0d8');g.addColorStop(.38,'#fffcee');g.addColorStop(1,'#faefd6');
 rect(106,295,868,1330,31,g,'#c6ae80',2);
 rect(117,306,846,1308,26,null,'#aa8e56',1.9);
 ctx.save();ctx.beginPath();ctx.roundRect(85,275,910,1370,40);ctx.clip();grain(false);ctx.restore();
 for(const [x,y,rot] of [[160,350,0],[920,350,1],[920,1570,2],[160,1570,3]])at(x,y,rot*Math.PI/2,()=>{
  shape('M-43 62 Q-32 18 -7 11 Q9 6 10 -7 Q18 -32 62 -44 M-42 40 Q-22 28 -13 41 M40 -44 Q28 -22 41 -13',null,gold,2);
  flower(0,0,21,gold);star(30,30,7,red)
 });
 spaced('島嶼日常塔羅',540,397,51,9,ink);
 spaced('D A I L Y   T A R O T',540,454,18,1.7,'#77623e','Georgia',500);
 line(262,452,365,452,gold,1.5);line(715,452,818,452,gold,1.5);star(252,452,7,gold);star(828,452,7,gold);
 plaque(540,541);
 line(205,1435,500,1435,gold,1.3);line(580,1435,875,1435,gold,1.3);flower(540,1435,22,red);

 active=t;
}
function plaque(x,y){at(x,y,0,()=>{
 const p='M-186 -36H-42Q-30 -61 0 -61Q30 -61 42 -36H186Q211 -36 211 -15C236 -13 236 13 211 15Q211 36 186 36H42Q30 61 0 61Q-30 61 -42 36H-186Q-211 36 -211 15C-236 13 -236 -13 -211 -15Q-211 -36 -186 -36Z';
 shape(p,'#f9e9c8',ink,5);ctx.save();ctx.scale(.96,.86);shape(p,null,red,1.8);ctx.restore();
 flower(-157,0,25);flower(157,0,25);spaced('今日指引',0,0,43,6,ink,serif,600)
})}
function badge(x,y,s,r=37){oval(x,y,r,r,red);oval(x,y,r-5,r-5,null,'#f9e7bf',1.7);label(s,x,y+2,r*1.21,paper,'Georgia',500)}
function question(s){
 const chars=Array.from(s),len=chars.length;
 if(len<13)return label(s,540,707,64,ink,serif,600,766);
 let best=Infinity,idx=0;
 for(let i=1;i<len;i++){
 let cost=Math.abs(len-2*i)+(i>len/2?0:.7);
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
function textLines(s,max){
 let a=[],l='';for(let c of s){
  if(l&&ctx.measureText(l+c).width>max){
   if(/[，。！：；、？）》」…]/.test(c))l+=c,c='';
   if(/[「（《]/.test(l.slice(-1)))c=l.slice(-1)+c,l=l.slice(0,-1);
   a.push(l);l=''
  }l+=c
 }if(l)a.push(l);return a
}
function result(d,i){
 const c=d.cards[i];badge(322,755,letters[i],40);label(c.name,322,863,50,ink,serif,650,238);label(c.orientation,322,945,34,red,sans,500);
 line(243,1004,401,1004,gold,2);flower(322,1052,21,gold);
 at(671,864,0,()=>pull(c.img,c.orientation==='逆位',327));
 const s=c.answer||'等待匯入這張牌的解答';let size=38,a;
 do{font(size--,sans,400);a=textLines(s,702)}while(a.length>6&&size>28);
 let gap=Math.min(57,298/a.length);
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=ink;
 a.forEach((l,j)=>ctx.fillText(l,176,1261+(j-(a.length-1)*.5)*gap,737))
}
function signature(d,x,y,col){
 if(d.brand==='曜室')spaced('曜室',x,y,35,6,col,serif,600);
 else label('ff tarot',x,y,35,col,'Georgia','italic')
}
function post(d,t){
 ctx.drawImage(cloth,0,0);ctx.globalAlpha=1-ease((t-1.15)/.40);at(540,940-52*ease((t-1.15)/.4),-.045+.045*ease(t/1.35),()=>{
 ctx.save();ctx.shadowColor='#132a2177';ctx.shadowBlur=32;ctx.shadowOffsetY=22;
 rect(-413,-267,826,534,12,paper);ctx.restore();rect(-394,-248,788,496,7,null,gold,2);
 line(53,-198,53,196,'#bcae89',2);
 for(let j=0;j<3;j++)line(98,25+63*j,355,25+63*j,'#ad996c',1.5);
 rect(216,-209,134,149,3,'#d3dfd2',ink,3);flower(283,-137,46);
 at(174,-127,-.22,()=>{oval(0,0,85,85,null,red,4);oval(0,0,73,73,null,red,2);label('島 嶼',0,-26,28,red);label(d.date.replaceAll('-','.'),0,16,20,red,'Georgia',500,122);star(0,47,9,red)});
 flower(-168,-125,43);spaced('今日指引',-168,-5,65,6);
 label('島嶼日常塔羅',-168,85,36);signature(d,-168,162,red);
 ctx.save();ctx.beginPath();ctx.rect(-413,-267,826,534);ctx.clip();seed=31;grain(false);ctx.restore()
 });spaced('給今天的你',540,1375,42,7,paper)
}
function clamp(t){return Math.min(1,Math.max(0,t))}
function ease(t){t=clamp(t);return t*t*(3-2*t)}
function draw(canvas,d,t=4.5,answer=-1){
 if(active!==d.theme)paperBase(d.theme);
 set(canvas);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(answer<0&&t<1.9){post(d,t);if(t<1.55){ctx.restore();return}ctx.globalAlpha=ease((t-1.55)/.35)}
 ctx.drawImage(base,0,0);signature(d,540,1560,ink);
 spaced(d.date.replaceAll('-',' . ')+'     /     No. '+d.issue,540,1502,28,1.5,'#6e6046','Georgia',500);
 if(answer>=0)result(d,answer);
 else{
 question(d.question||'今天想問些什麼？');
 const end=ease((t-7.9)/.36);
 for(let i=0;i<3;i++){
 const arrive=ease((t-1.95-.21*i)/.64),flip=ease((t-6.4-i*.38)/.66);
 if(!arrive)continue;const c=d.cards[i],x=540+(i-1)*265;
 ctx.save();ctx.globalAlpha*=arrive;
 at(x,1020+(i===1?-14:0)+(1-arrive)*94,(i-1)*.038,()=>{
 const swing=Math.cos(flip*Math.PI);ctx.scale(Math.max(.006,Math.abs(swing)),1+.034*Math.sin(flip*Math.PI));
 pull(swing>0?d.back:c.img,swing<0&&c.orientation==='逆位',245)
 });
 if(flip>0.93&&c.orientation==='逆位'){rect(x-40,1175,80,38,12,red);label('逆位',x,1195,25,paper,sans,500)}
 badge(x,1272,letters[i],39);
 ctx.restore()
 }
 ctx.save();ctx.globalAlpha*=ease((t-2.35)/.6)*Math.abs(2*end-1);spaced(end>.5?(d.cards.every(c=>c.answer)?'往後看，讀你的指引':'哪一張牌吸引了你？'):'憑第一直覺，選一張牌',540,1382,37,4,ink,serif,600);ctx.restore()
 }
 ctx.restore()
}
function thumb(im,rev){const c=mk(258,387);set(c);at(129,193.5,0,()=>pull(im,rev,258));return c.toDataURL('image/png')}
return {draw,thumb,themes,mk}
})();
