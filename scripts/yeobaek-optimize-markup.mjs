import fs from 'node:fs/promises';
export async function optimizeMarkup(html,manifestPath='assets/yeobaek/optimized/manifest.json'){
 let manifest;try{manifest=JSON.parse(await fs.readFile(manifestPath,'utf8'));}catch(e){if(e.code==='ENOENT')return html;throw e;}
 return html.replace(/<(img|video)\b[^>]*>/g,(tag,type)=>{
  const match=tag.match(/\bsrc="\.\/media\/([^"]+)"/);if(!match||!manifest.assets[match[1]])return tag;
  const name=match[1],asset=manifest.assets[name],url='./optimized/'+asset.file;
  tag=tag.replace(/\s(?:loading|fetchpriority|preload|autoplay)(?:="[^"]*")?(?=\s|>)/g,'');
  tag=tag.replace(/\bsrc="[^"]*"/,'data-asset-original="'+name+'" '+(type==='video'&&name==='Organza_perfume_no_logo.mp4'?'src':'data-media-src')+'="'+url+'"');
  if(type==='img')tag=tag.replace(/>$/,' loading="lazy">');
  else tag=tag.replace(/>$/,' preload="'+(name==='Organza_perfume_no_logo.mp4'?'auto':'none')+'"'+(name==='Organza_perfume_no_logo.mp4'?' autoplay fetchpriority="high"':'')+' poster="./optimized/'+asset.poster+'">');
  return tag;
 });
}
export function restoreOriginalMarkup(html){
 return html.replace(/<(img|video)\b[^>]*>/g,(tag,type)=>{
  const match=tag.match(/\bdata-asset-original="([^"]+)"/);if(!match)return tag;
  tag=tag.replace(/\s(?:src|data-media-src|data-media-loaded|data-asset-original|poster|loading|fetchpriority|preload|autoplay)(?:="[^"]*")?(?=\s|>)/g,'');
  return tag.replace(/>$/,' src="./media/'+match[1]+'"'+(type==='video'?' autoplay preload="metadata"':'')+'>');
 });
}
