import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const event=JSON.parse(await fs.readFile(process.env.GITHUB_EVENT_PATH,'utf8'));
const payload=JSON.parse(event.inputs.payload);
const destination='assets/yeobaek/media';await fs.mkdir(destination,{recursive:true});
const mask=value=>console.log('::add-mask::'+String(value).replaceAll('%','%25').replaceAll('\r','%0D').replaceAll('\n','%0A'));
for(const item of payload.assets){mask(item.url);if(!/^https:\/\/(www\.figma\.com\/api\/mcp\/asset\/|cdn\.jsdelivr\.net\/)/.test(item.url))throw Error('Unsupported asset host');if(!/^[\w.-]+$/.test(item.name))throw Error('Invalid asset basename');const out=path.join(destination,item.name);const r=spawnSync('curl',['-f','-L','--retry','3','--max-time','180','-sS','-o',out,item.url],{encoding:'utf8'});if(r.status!==0)throw Error('Original asset download failed: '+item.name);if((await fs.stat(out)).size===0)throw Error('Empty asset '+item.name);}
for(const transfer of payload.transfers){mask(transfer.download_url);if(transfer.completion_token)mask(transfer.completion_token);for(const v of Object.values(transfer.headers||{}))mask(v);const r=spawnSync('python3',['scripts/yeobaek-library/library_file_transfer.py','materialize',path.resolve(destination,transfer.file_name)],{input:JSON.stringify(transfer),encoding:'utf8'});if(r.status!==0)throw Error('Media transfer failed: '+transfer.file_name+' '+r.stderr);const stat=await fs.stat(path.join(destination,transfer.file_name));if(stat.size!==transfer.size_bytes)throw Error('Media byte count mismatch');console.log('ORIGINAL_VIDEO '+transfer.file_name+' '+stat.size);}
console.log('ORIGINAL_ASSETS '+payload.assets.length);
