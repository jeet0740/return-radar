const fs = require('node:fs');
const zlib = require('node:zlib');
const path = require('node:path');
function crc(b) { let c=0xffffffff; for(const x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0; }
function chunk(name,data){const t=Buffer.from(name), n=Buffer.alloc(4), end=Buffer.alloc(4);n.writeUInt32BE(data.length);end.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([n,t,data,end]);}
function draw(size,scale){
 const raw=Buffer.alloc(size*(size*3+1));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 let X=(x-size/2)*1024/(size*scale),Y=(y-size/2)*1024/(size*scale),r=Math.hypot(X,Y);
 const line=Math.min(1,Math.max(0,(X-Y)/426));
 const white=Math.hypot(X-213*line,Y+213*line)<19||r<35||Math.hypot(X-213,Y+213)<34;
 const ring=[300,205,105].some(v=>Math.abs(r-v)<15);
 const col=white?[255,255,255]:ring?[146,155,255]:[23,36,63];
 const i=y*(size*3+1)+1+x*3;raw.set(col,i);
 }
 const h=Buffer.alloc(13);h.writeUInt32BE(size,0);h.writeUInt32BE(size,4);h[8]=8;h[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
const dir=path.join(__dirname,'..','assets');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'icon.png'),draw(1024,1));fs.writeFileSync(path.join(dir,'splash.png'),draw(1024,0.55));console.log('Generated ReturnRadar PNG assets.');
