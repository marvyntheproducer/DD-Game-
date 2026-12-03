const path=require('node:path');
const fs=require('node:fs/promises');
const {createReadStream}=require('node:fs');const {Readable}=require('node:stream');
const MIME={'.webm':'video/webm','.webp':'image/webp','.css':'text/css; charset=utf-8','.wasm':'application/wasm','.glb':'model/gltf-binary','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.ogg':'audio/ogg','.wav':'audio/wav','.mp3':'audio/mpeg','.png':'image/png','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8'};
function resolveAsset(root,address){
 const url=new URL(address);
 if(url.protocol!=='drift:'||url.host!=='game'||url.username||url.password)throw new Error('Invalid game origin');
 const name=decodeURIComponent(url.pathname);
 if(name.includes('\0')||name.includes('\\'))throw new Error('Invalid asset path');
 const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
 const relative=path.relative(root,file);
 if(!relative||relative.startsWith('..')||path.isAbsolute(relative)||!MIME[path.extname(file)])throw new Error('Invalid asset path');
 return file;
}
async function assetResponse(root,request){
 try{
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  const file=resolveAsset(root,request.url),stat=await fs.stat(file),headers={'Content-Type':MIME[path.extname(file)],'Content-Length':String(stat.size),'X-Content-Type-Options':'nosniff'};
  if(/\.(mp3|ogg|wav|webm)$/.test(file)){
   headers['Accept-Ranges']='bytes';let start=0,end=stat.size-1,status=200;
   const range=request.method==='GET'?(request.headers?.get?.('range')||request.headers?.range):null;
   if(range){const match=/^bytes=(\d*)-(\d*)$/.exec(range);if(!match||!match[1]&&!match[2])return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+stat.size}});
    if(!match[1])start=Math.max(0,stat.size-Number(match[2]));else start=Number(match[1]);if(match[1]&&match[2])end=Math.min(end,Number(match[2]));
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=stat.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+stat.size}});
    status=206;headers['Content-Range']='bytes '+start+'-'+end+'/'+stat.size;headers['Content-Length']=String(end-start+1);
   }
   return new Response(request.method==='HEAD'?null:Readable.toWeb(createReadStream(file,{start,end})),{status,headers});
  }
  const data=request.method==='HEAD'?null:await fs.readFile(file);return new Response(data,{headers});
 }catch{return new Response('Game file not found',{status:404});}
}
function safeBounds(raw={}){
 const finite=(v,def,min,max)=>Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):def;
 return {width:finite(raw.width,1280,960,3840),height:finite(raw.height,800,600,2160),maximized:raw.maximized===true};
}
module.exports={resolveAsset,assetResponse,safeBounds};
