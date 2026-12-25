'use strict';
// A single 30 fps AVC track. Store the samples in decode order and use their
// presentation timestamps for composition offsets on encoders with reordering.
const Media=(()=>{
 const u8=(...v)=>new Uint8Array(v),u16=n=>u8(n>>>8,n),u32=n=>u8(n>>>24,n>>>16,n>>>8,n);
 const ascii=s=>new TextEncoder().encode(s),zeros=n=>new Uint8Array(n);
 function join(...vs){let out=zeros(vs.reduce((n,v)=>n+v.length,0)),offset=0;for(let v of vs){out.set(v,offset);offset+=v.length}return out}
 const box=(t,...b)=>{let body=join(...b);return join(u32(8+body.length),ascii(t),body)};
 const full=(t,flag,...b)=>box(t,u32(flag),...b);
 function movie(frames,config){
 if(frames.length!==300||!config?.length||!frames[0].key)throw Error('此裝置輸出影格不完整，請改用 Chrome。');
 const ftyp=box('ftyp',ascii('isom'),u32(512),ascii('isomiso2avc1mp41'));
 const matrix=join(u32(65536),zeros(12),u32(65536),zeros(12),u32(0x40000000));
 const mvhd=full('mvhd',0,zeros(8),u32(30000),u32(300000),u32(65536),u16(256),zeros(10),matrix,zeros(24),u32(2));
 const tkhd=full('tkhd',7,zeros(8),u32(1),u32(0),u32(300000),zeros(16),matrix,u32(1080<<16),u32(1920<<16));
 const mdhd=full('mdhd',0,zeros(8),u32(30000),u32(300000),u16(0x55c4),u16(0));
 const hdlr=full('hdlr',0,zeros(4),ascii('vide'),zeros(12),ascii('VideoHandler\0'));
 const dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
 const avc=box('avc1',zeros(6),u16(1),zeros(16),u16(1080),u16(1920),u32(72<<16),u32(72<<16),zeros(4),u16(1),zeros(32),u16(24),u16(65535),box('avcC',config));
 const keys=frames.flatMap((s,i)=>s.key?[u32(i+1)]:[]);
 const delays=frames.map((s,i)=>1000*(Math.round(s.t*30/1000000)-i));
 const stbl=box('stbl',full('stsd',0,u32(1),avc),full('stts',0,u32(1),u32(300),u32(1000)),
 delays.some(n=>n!==0)?full('ctts',0x1000000,u32(300),...delays.map(d=>join(u32(1),u32(d)))):zeros(0),
 full('stss',0,u32(keys.length),...keys),full('stsc',0,u32(1),u32(1),u32(300),u32(1)),
 full('stsz',0,u32(0),u32(300),...frames.map(f=>u32(f.data.length))),full('stco',0,u32(1),u32(ftyp.length+8)));
 const mdia=box('mdia',mdhd,hdlr,box('minf',full('vmhd',1,zeros(8)),dinf,stbl));
 const moov=box('moov',mvhd,box('trak',tkhd,mdia)),data=frames.map(f=>f.data);
 return new Blob([ftyp,u32(data.reduce((n,f)=>n+f.length,8)),ascii('mdat'),...data,moov],{type:'video/mp4'})
 }
 const nap=ms=>new Promise(r=>setTimeout(r,ms));
 async function encode(d,update,signal){
 const c=Art.mk();
 const check=()=>{if(signal.aborted)throw Error('已取消')};
 let conf={codec:'avc1.420028',width:1080,height:1920,bitrate:8500000,framerate:30,latencyMode:'realtime',avc:{format:'avc'}};
 let support=window.VideoEncoder&&window.VideoFrame&&await VideoEncoder.isConfigSupported(conf).catch(()=>null);
 if(!support?.supported)return record(c,d,update,check);
 let data=[],desc,err;const enc=new VideoEncoder({output:(chunk,meta)=>{
 const v=zeros(chunk.byteLength);chunk.copyTo(v);
 if(meta?.decoderConfig?.description)desc=new Uint8Array(meta.decoderConfig.description);
 data.push({data:v,t:chunk.timestamp,key:chunk.type==='key'})
 },error:e=>{err=e}});
 try{
 enc.configure(conf);
 for(let i=0;i<300;i++){
 check();if(err)throw err;
 Art.draw(c,d,i/30);const t=Math.round(i*1000000/30);
 const frame=new VideoFrame(c,{timestamp:t,duration:Math.round((i+1)*1000000/30)-t});
 try{enc.encode(frame,{keyFrame:i%60===0})}finally{frame.close()}
 if(i%4===0){update(i/300);await nap(1)}
 const start=Date.now();
 while(enc.encodeQueueSize>3){check();if(err)throw err;if(Date.now()-start>20000)throw Error('編碼逾時');await nap(9)}
 }
 await enc.flush();check();if(err)throw err;return movie(data,desc)
 }finally{if(enc.state!=='closed')enc.close();c.width=c.height=1}
 }
 async function record(c,d,update,check){
 const type=['video/mp4;codecs=avc1.420028','video/mp4;codecs=avc1','video/mp4'].find(t=>window.MediaRecorder?.isTypeSupported(t));
 if(!type||!c.captureStream)throw Error('此瀏覽器沒有可用的 MP4 編碼器，請用新版 Chrome 或 Safari。PNG 圖片可單獨下載。');
 Art.draw(c,d,0);const stream=c.captureStream(30),chunks=[];
 try{
 const rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:8500000});let error;
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onerror=e=>{error=e.error||Error('錄影失敗')};
 const stop=new Promise(resolve=>rec.onstop=resolve);
 rec.start();let start=performance.now();
 try{while(true){check();if(error)throw error;const sec=(performance.now()-start)/1000;if(sec>=10)break;
 if(document.hidden)throw Error('請保持畫面開啟並重新輸出。');Art.draw(c,d,sec);update(sec/10);await nap(25)}
 }finally{if(rec.state!=='inactive')rec.stop()}
 await stop;check();if(error)throw error;
 const b=new Blob(chunks,{type:'video/mp4'});if(await b.slice(4,8).text()!=='ftyp')throw Error('瀏覽器未產生 MP4，請用 Chrome。');return b
 }finally{stream.getTracks().forEach(t=>t.stop());c.width=c.height=1}
 }
 function png(d,mode){
 const c=Art.mk();Art.draw(c,d,mode==='back'?4.5:9,Number.isInteger(mode)?mode:-1);
 return new Promise((res,rej)=>c.toBlob(b=>{c.width=c.height=1;b?res(b):rej(Error('圖片輸出失敗，請重新操作'))},'image/png'))
 }
 async function zip(files){
 const data=[],idx=[];let off=0,sz=0;
 function le16(n){return u8(n,n>>>8)}function le32(n){return u8(n,n>>>8,n>>>16,n>>>24)}
 for(const file of files){
 const b=new Uint8Array(await file.arrayBuffer()),n=ascii(file.name);let crc=-1;
 for(let v of b){crc^=v;for(let j=0;j<8;j++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}
 const common=join(le16(20),le16(2048),le16(0),le16(0),le16(33),le32(~crc),le32(b.length),le32(b.length),le16(n.length),le16(0));
 const header=join(le32(0x04034b50),common,n),entry=join(le32(0x02014b50),le16(20),common,zeros(10),le32(off),n);
 data.push(header,b);idx.push(entry);off+=header.length+b.length;sz+=entry.length
 }
 return new Blob([...data,...idx,join(le32(0x06054b50),zeros(4),le16(idx.length),le16(idx.length),le32(sz),le32(off),le16(0))],{type:'application/zip'})
 }
 return {encode,png,zip}
})();
