'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),letters='ABC';
const canvas=$('#view'),modal=$('#modal'),content=$('#content'),play=$('#play'),time=$('#time');
const decks=DECK.names,themeList=Art.themes,images=new Map(),thumbs=new Map();
const dateNow=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date());
let state={date:dateNow(),issue:'001',question:'今天，有什麼想提醒自己？',cards:[14,17,9].map((i,j)=>({slot:letters[j],name:decks[i],orientation:'正位',answer:''}))};
let brand="ff tarot";
let theme=0,source=null,mode='back',frame=0,sec=4.5,prepared=null,serial=0,busy=false,release=null,toastTimer,stopper;
const count=str=>Array.from(str).length;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function btn(text,cls,fn){const b=el('button',cls,text);b.onclick=fn;return b}
function msg(s){clearTimeout(toastTimer);$('#toast').textContent=s;toastTimer=setTimeout(()=>$('#toast').textContent='',3500)}
function fail(s){let e=$('#fault');if(!e){e=el('div','err');e.id='fault';e.setAttribute('role','alert');content.append(e)}e.textContent=s}
function dialog(title){
 pause();if(release){URL.revokeObjectURL(release);release=null}
 content.replaceChildren();$('#dialogTitle').textContent=title;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function quit(){stopper?.abort();modal.close()}
$('#close').onclick=quit;modal.oncancel=()=>stopper?.abort();modal.onclose=()=>{if(release){URL.revokeObjectURL(release);release=null}content.replaceChildren()};
function single(v,max,label,empty=false){
 if(typeof v!=='string'||(!empty&&!v.trim())||/[\r\n\u0000-\u001f]/.test(v)||count(v)>max)throw Error(label+'須為一段'+(empty?'':'非空')+'文字，最多 '+max+' 字。');
 return v.trim()
}
function validate(raw){
 if(!raw||typeof raw!=='object')throw Error('請使用每日選題視窗產出的 JSON。');
 let {date,issue,question,cards}=raw;
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('請填有效日期，格式為 YYYY-MM-DD。');
 if(typeof issue!=='string'||!/^\d{1,4}$/.test(issue))throw Error('期數請填 1 到 4 位數字。');
 question=single(question,32,'選題');
 if(cards===undefined)cards=state.cards.map(c=>({...c,answer:''}));
 if(!Array.isArray(cards)||cards.length!==3)throw Error('配牌必須有 A、B、C 三組。');
 const ordered=Array.from(letters).map(slot=>{
 let c=cards.find(i=>i?.slot===slot);
 if(!c||!decks.includes(c.name))throw Error(slot+' 缺少牌名，或不是這套 22 張牌。');
 if(!['正位','逆位'].includes(c.orientation))throw Error(slot+' 請填正位或逆位。');
 return {slot,name:c.name,orientation:c.orientation,answer:single(c.answer===undefined?'':c.answer,100,slot+' 解答',true)}
 });
 if(new Set(ordered.map(c=>c.name)).size!==3)throw Error('三張牌不可重複，請檢查配牌。');
 return {date,issue,question,cards:ordered}
}
function readJSON(t){
 let raw;try{raw=JSON.parse(t.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))}catch{throw Error('讀不到 JSON，請從內容視窗複製完整的 { … } 或選擇 JSON 檔。')}
 return validate(raw)
}
function answerAt(j){
 let a=source?.cards[j],b=state.cards[j];
 return a&&a.name===b.name&&a.orientation===b.orientation&&state.question.trim()===source.question?a.answer:''
}
function current(){return {...state,cards:state.cards.map((c,i)=>({...c,answer:answerAt(i)}))}}
function status(){
 const n=state.cards.filter((_,i)=>answerAt(i)).length,wrong=state.cards.filter((c,i)=>source?.cards[i].answer&&!answerAt(i)).map(c=>c.slot);
 let error='';try{validate(current())}catch(e){error=e.message}
 $('#summary').textContent=n?'已配對 '+n+' / 3 組解答':'點牌可換牌，解答由檔案匯入';
 $('#count').textContent=count(state.question)+' / 32';$('#warn').textContent=error||(wrong.length?wrong.join('、')+' 的選題、牌或方向已更動，舊解答已停用。請還原或匯入新稿。':'');
 $('#out').disabled=!!error||!prepared;$('#slip').disabled=!!error;
 all('[data-mode]').slice(2).forEach((b,i)=>{b.disabled=!answerAt(i);b.setAttribute('aria-label','解答 '+letters[i]+(b.disabled?'，待匯入':''))});
 if(Number.isInteger(+mode)&&!answerAt(+mode))switchMode('back');
}
function loadImage(key){
 if(!images.has(key))images.set(key,new Promise((ok,no)=>{let img=new Image();img.onload=()=>ok(img);img.onerror=()=>no(Error('牌圖載入失敗，請重新開啟。'));img.src=key===-1?DECK.back:DECK.faces[key]}));
 return images.get(key)
}
function photo(img,index,rev){const k=index+':'+rev;if(!thumbs.has(k))thumbs.set(k,Art.thumb(img,rev));return thumbs.get(k)}
function render(){
 if(!prepared)return;const d=current();d.theme=theme;d.brand=brand;d.back=prepared[0];d.cards.forEach((c,i)=>c.img=prepared[i+1]);
 return d
}
function draw(){const d=render();if(!d)return;Art.draw(canvas,d,sec,Number.isInteger(+mode)?+mode:-1);
 canvas.setAttribute('aria-label',d.question+' '+(mode==='back'?'選牌':mode==='front'?'揭曉':mode==='film'?'播放中':letters[+mode]+' '+d.cards[+mode].name+' '+d.cards[+mode].answer))}
function clock(){
 time.value=sec;$('#seconds').textContent=String(Math.floor(sec)).padStart(2,'0')+' / 10';
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
}
function pause(){cancelAnimationFrame(frame);frame=0;play.setAttribute('aria-label','播放影片');play.querySelector('use').setAttribute('href','#start')}
function switchMode(k){pause();mode=k;sec=k==='front'?9.5:k==='back'?4.5:0;draw();clock()}
all('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
time.oninput=()=>{pause();sec=+time.value;mode='film';draw();clock()};
play.onclick=()=>{
 if(frame){pause();return}
 if(!prepared)return;
 if(mode!=='film'||sec>=9.99)sec=0;mode='film';const start=performance.now()-sec*1000;
 play.setAttribute('aria-label','暫停影片');play.querySelector('use').setAttribute('href','#pause');
 function step(now){sec=Math.max(0,Math.min(10,(now-start)/1000));draw();clock();if(sec>=10){pause();mode='front';clock()}else frame=requestAnimationFrame(step)}
 frame=requestAnimationFrame(step)
};
let retryType=false;
async function refresh(){
 pause();let id=++serial;prepared=null;$('#loading').hidden=false;status();
 try{
 retryType=false;
 const preview=$('.preview'),statusBox=$('#loading');
 preview.setAttribute('aria-label','放大限動預覽');
 statusBox.textContent='正在載入繁中宋體…';
 const loaded=Art.prepareType ? await Art.prepareType() : true;
 if(id!==serial)return;
 if(!loaded){
  retryType=true;statusBox.textContent='宋體載入失敗。點這裡重試，已填的內容會保留。';
  preview.setAttribute('aria-label','重新載入繁中宋體');
  return
 }
 statusBox.textContent='準備牌面中…';
 if(Art.ready && !await Art.ready)throw Error('信封圖案載入失敗，請重新整理。');
 const a=await Promise.all([-1,...state.cards.map(c=>decks.indexOf(c.name))].map(loadImage));
 if(id!==serial)return;prepared=a;$('#loading').hidden=true;
 $('#slots').replaceChildren();
 state.cards.forEach((c,i)=>{
 let rev=c.orientation==='逆位',k=decks.indexOf(c.name);
 let slot=el('div','slot'),b=btn('','face',()=>picker(i));b.setAttribute('aria-label',c.slot+' '+c.name+'，點選換牌');
 let img=el('img');img.alt='';img.src=photo(a[i+1],k,rev);let title=el('strong');title.append(el('b','',c.slot),document.createTextNode(c.name));b.append(img,title);
 let turn=btn('','turn',()=>{c.orientation=rev?'正位':'逆位';mode='front';sec=9;refresh().then(()=>all('.turn')[i]?.focus({preventScroll:true}))});
 turn.innerHTML='<svg><use href="#swap"/></svg>';turn.append(document.createTextNode(c.orientation));turn.setAttribute('aria-label',c.slot+' '+c.orientation+'，切換正逆位');turn.setAttribute('aria-pressed',String(rev));slot.append(b,turn);$('#slots').append(slot)
 });status();draw();clock()
 }catch(e){$('#loading').textContent=e.message}
}
function picker(i){
 dialog('選擇 '+letters[i]+' 的牌面');content.append(el('p','','共 22 張，已選給其他位置的牌會標出。'));
 const g=el('div','grid');content.append(g);
 decks.forEach((name,j)=>{
 const used=state.cards.findIndex(c=>c.name===name);let b=btn('','',()=>{state.cards[i].name=name;mode='front';sec=9;modal.close();refresh().then(()=>all('.face')[i]?.focus({preventScroll:true}))});
 const img=el('img');img.alt='';img.src=DECK.faces[j];b.append(img,el('span','',name));b.setAttribute('aria-pressed',String(used===i));if(used>=0&&used!==i){b.disabled=true;b.append(el('small','',letters[used]+' 已選'))}g.append(b)
 })
}
function populate(){for(const [k,s]of [['date','date'],['issue','issue'],['q','question']])$('#'+k).value=state[s];refresh()}
for(const [k,s]of [['date','date'],['issue','issue'],['q','question']])$('#'+k).oninput=e=>{pause();state[s]=e.target.value;if(mode==='film'||Number.isInteger(+mode))switchMode('back');status();draw()};
$('#random').onclick=()=>{
 let pool=decks.slice();state.cards.forEach(c=>{c.name=pool.splice(Math.floor(Math.random()*pool.length),1)[0]});mode='front';sec=9;refresh()
};
function paint(){all('#themes button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===theme)));$('#themeName').textContent=themeList[theme][0]}
themeList.forEach(([n,v],i)=>{let b=btn('','',()=>{theme=i;paint();draw()});b.setAttribute('aria-label',n);b.title=n;b.style.setProperty('--c',v);b.append(el('i'));$('#themes').append(b)});
function area(label){let field=el('textarea');field.setAttribute('aria-label',label);field.placeholder=label;field.rows=6;field.spellcheck=false;return field}
function save(f){
 const link=document.createElement('a');const url=URL.createObjectURL(f);link.href=url;link.download=f.name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),45000)
}
async function copy(field,b){
 try{await navigator.clipboard.writeText(field.value);b.textContent='已複製'}catch{field.focus();field.select();b.textContent='已選取，請複製'}
}
function inspect(d,hasCards){
 dialog('確認匯入內容');content.append(el('p','',d.date+'  ·  No. '+d.issue),el('h3','',d.question));
 if(!hasCards)content.append(el('p','','只有題目，將保留目前配牌並清空舊解答。'));
 for(let c of d.cards){let line=el('div','item'),desc=el('div');desc.append(el('strong','',c.name+'・'+c.orientation),el('p','',c.answer||'尚無解答'));line.append(el('b','',c.slot),desc);content.append(line)}
 let a=el('div','buttons');a.append(btn('重新選擇','',importForm),btn('套用這一期','primary',()=>{source=d;state={...d,cards:d.cards.map(c=>({...c}))};mode='back';sec=4.5;populate();modal.close();msg('已匯入第 '+d.issue+' 期')}));content.append(a)
}
function importForm(){
 dialog('匯入每日內容');
 const t=area('也可直接貼上完整 JSON 內容'),f=el('input');f.type='file';f.accept='.json,.txt,application/json,text/plain';f.hidden=true;
 content.append(el('p','','選擇每日內容視窗提供的 JSON 檔，或貼上文字。資料只留在這次開啟的頁面，重整後清除。'),f,btn('從檔案選取','wide',()=>f.click()),t);
 function check(){try{let d=readJSON(t.value);inspect(d,/"cards"\s*:/.test(t.value))}catch(e){fail(e.message)}}
 f.onchange=async()=>{let file=f.files[0];if(!file)return;if(file.size>64000)return fail('請選擇小於 64 KB 的每日內容檔。');try{t.value=await file.text();if(t.isConnected)check()}catch{fail('無法讀取檔案，請改用貼上文字。')}};
 content.append(btn('檢查內容','primary wide',check))
}
$('#load').onclick=importForm;
$('#slip').onclick=()=>{
 dialog('配牌單');const d=validate(current()),t=area('配牌單內容');t.value=JSON.stringify(d,null,2);t.readOnly=true;
 content.append(el('p','','複製給每日選題視窗，請它依這三張牌寫答案。已配對的解答也會保留，方便存檔。'),t);
 let a=el('div','buttons'),b=btn('複製配牌單','primary',()=>copy(t,b));a.append(btn('儲存 JSON','',()=>save(new File([t.value],d.date+'-'+d.issue+'.json',{type:'application/json'}))),b);content.append(a)
};
$('#help').onclick=()=>{dialog('製作今日限動');for(const [title,desc] of [
 ['選擇品牌署名','切換 FF Tarot 或曜室，同步更新明信片、影片和圖片。配牌單僅保存每日文字與牌，不綁定品牌。'],
 ['已有題目與解答','按「匯入」選檔或貼上 JSON，核對後套用。換牌、切換正逆位或改題目，對應舊答案會停用。'],
 ['先選牌再寫解答','填好日期、期數、題目，點三張牌換牌或隨機抽牌。點「配牌單」把內容交給每日選題視窗。'],
 ['預覽及分享',(Art.ready?'按播放鍵看拆信、選牌與翻牌。':'播放鍵從明信片開始。')+'先分享選牌圖或短片，再依序分享 A、B、C 解答圖。影片是 10 秒無聲 MP4。'],
 ['調整日期和期數','點「今日選題」旁的日期或 No. 後的數字就能修改。期數可填 1 到 4 位數字，改完可直接預覽。'],
 ['保留這一期','關閉或重新整理前，請用配牌單儲存內容。手機可從瀏覽器分享選單把製作室加入主畫面。']])content.append(el('h3','',title),el('p','',desc));
 content.append(btn('了解','wide primary',quit))
};
function prefix(d){return d.date+'-'+d.issue+'-'+(d.brand==='曜室'?'曜室':'ff-tarot')+'-'}
function picture(d,key){
 const label=Number.isInteger(key)?letters[key]+'-'+d.cards[key].name+'-'+d.cards[key].orientation:key==='back'?'選牌':'揭曉';
 return Media.png(d,key).then(b=>new File([b],prefix(d)+label+'.png',{type:b.type}))
}
function shareable(files){try{return !!navigator.share&&navigator.canShare?.({files})}catch{return false}}
function result(files){
 dialog(files.length>1?'四張限動已備妥':'限動已備妥');
 const share=shareable(files);let media=el(files[0].type==='video/mp4'?'video':'img','sample');
 media.src=release=URL.createObjectURL(files[0]);if(media.tagName==='VIDEO'){media.controls=true;media.playsInline=true;media.muted=true}else media.alt='限動匯出預覽';
 content.append(media,el('p','result',files.length>1?'選牌圖 ＋ A、B、C 三張解答圖':files[0].name));
 let row=el('div','buttons');
 const dl=btn(files.length===1?'下載檔案':'下載 ZIP',share?'':'primary',async()=>{try{dl.disabled=true;save(files.length===1?files[0]:new File([await Media.zip(files)],prefix({...state,brand})+'限動.zip',{type:'application/zip'}))}catch{fail('儲存失敗，請分別下載。')}finally{dl.disabled=false}});
 row.append(dl);
 if(share)row.append(btn('儲存或分享','primary',async()=>{try{await navigator.share({files})}catch(e){if(e.name!=='AbortError')fail('無法分享，請改用下載檔案。')}}));
 content.append(row,btn('返回匯出清單','wide plain',exportsMenu))
}
async function make(key){
 if(busy){fail('上一個檔案正在結束，請稍候再試。');return}busy=true;stopper=new AbortController();const ctl=stopper;
 const d=render();dialog(key==='mp4'?'製作影片中':'製作圖片中');
 const bar=el('progress');bar.max=1;bar.value=0;content.append(el('p','','請保持頁面開啟。完成後可以先預覽，再選擇下載或分享。'),bar,btn('取消','plain wide',quit));
 try{
 let files=[];
 if(key==='mp4'){const b=await Media.encode(d,n=>bar.value=n,ctl.signal);files=[new File([b],prefix(d)+'選牌短片.mp4',{type:b.type})]}
 else{let list=key==='all'?['back',0,1,2]:[key];for(const k of list){if(ctl.signal.aborted)return;files.push(await picture(d,k));bar.value=files.length/list.length}}
 if(!ctl.signal.aborted)result(files)
 }catch(e){if(!ctl.signal.aborted){dialog('沒有完成匯出');content.append(el('p','err',e.message||'瀏覽器無法匯出，請試用新版 Chrome。'),btn('返回','wide',exportsMenu))}}
 finally{busy=false;stopper=null}
}
function exportsMenu(){
 dialog('匯出限動');let d=current();let full=d.cards.every(c=>c.answer);
 content.append(el('p','',brand+'  ·  '+d.date+'  ·  No. '+d.issue+'  ·  1080 × 1920'));
 function offer(title,detail,k){let b=btn('','choice',()=>make(k));let a=el('span','',title);a.append(el('small','',detail));b.append(a,el('span','','→'));content.append(b)}
 offer('翻牌短片',Art.ready?'10 秒 · 無聲 MP4 · 拆信與立體翻牌':'10 秒 · 無聲 MP4 · 明信片開場','mp4');
 offer('選牌圖','三張牌背 · PNG','back');offer('揭曉封面','三張牌面與正逆位 · PNG','front');
 content.append(el('h3','','解答圖'));
 const row=el('div','gridout');d.cards.forEach((c,i)=>{let b=btn(c.slot+' '+c.name,'',()=>make(i));b.disabled=!c.answer;row.append(b)});content.append(row);
 if(full)content.append(btn('一次匯出選牌圖＋三張解答','wide primary',()=>make('all')));
 else content.append(el('p','hint','缺少或已不符合配牌的解答無法匯出。請匯入對應的內容檔。'))
}
$('#out').onclick=exportsMenu;
function magnify(){
 if(retryType){refresh();return}
 if(!prepared)return;dialog('放大預覽');
 const copy=Art.mk();copy.className='large';copy.setAttribute('aria-label',canvas.getAttribute('aria-label'));copy.getContext('2d').drawImage(canvas,0,0);content.append(copy)
}
$('.preview').onclick=magnify;
$('.preview').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();magnify()}};
function setBrand(name){
 brand=name==='曜室'?'曜室':'ff tarot';
 for(const b of all('[data-brand]'))b.setAttribute('aria-pressed',String(b.dataset.brand===brand));
 $('#byline').textContent=brand;
 $('#byline').classList.toggle('yao',brand==='曜室');
 draw()
}
for(const b of all('[data-brand]'))b.onclick=()=>setBrand(b.dataset.brand);
paint();populate();
