import fs from 'node:fs/promises';
const file='assets/chak/runtime.js';let s=await fs.readFile(file,'utf8');
if(!s.includes('r.querySelectorAll("[data-cap-src]")'))s=s.replace('e.append(r)})})','e.append(r),r.querySelectorAll("[data-cap-src]").forEach(i=>q.add(i))})})');
s=s.replace('const o=t.getBoundingClientRect();c&&o.bottom>e-900','const o=(t.closest(".cap-stage")||t).getBoundingClientRect();c&&o.bottom>e-900');
s=s.replace('for(const t of r)t.src=t.dataset.capSrc','for(const t of r)t.loading="eager",t.src=t.dataset.capSrc');
if(!s.includes('r.querySelectorAll("[data-cap-src]")')||!s.includes('t.closest(".cap-stage")||t'))throw Error('Repeated card image loading patch failed');await fs.writeFile(file,s);console.log('REPEATED_CARD_IMAGES_READY');
for(const name of ['detail.html','content.html']){const file='assets/chak/'+name;let h=await fs.readFile(file,'utf8');h=h.replace(/data-gif-data-cap-src="([^\"]+)" src="data:image\/gif;base64,[^\"]+" src="([^\"]+)"/g,'data-gif-src="$1" data-cap-src="$2" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="');await fs.writeFile(file,h);}