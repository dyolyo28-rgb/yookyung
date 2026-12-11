const shell = document.querySelector(".showcase-shell");
const board = document.querySelector(".showcase-offset");
const design = document.querySelector(".design-board");
const node = id => design.querySelector('[data-node-id="'+id+'"]');
const preview = document.querySelector(".dashboard-preview");
const previewDesign = preview.querySelector(".preview-design");
const day = node("925:1162");
const trigger = document.createElement("button");
trigger.className = "day-trigger";
trigger.setAttribute("aria-label","02 오늘의 여유가 얼마나 남았을까요? 대시보드 열기");
trigger.setAttribute("aria-expanded","false");
day.append(trigger);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const videoSlot = node("958:1225");
const zoom = document.createElement("video");
Object.assign(zoom,{src:"./assets/interior-zoom.mp4?v=silent-39",muted:true,playsInline:true,preload:"metadata"});
zoom.style.cssText="width:100%;height:100%;object-fit:cover";
videoSlot.append(zoom);
const icons = [...design.querySelectorAll('[data-name="Mode icon"]')];
const line = node("946:1429");
const ring = design.querySelector(".resource-ring-fill");
let ringStarted = false;
let previousFocus;
function size() {
  const scale = shell.clientWidth / 1920;
  board.style.transform = "scale("+scale+")";
  shell.style.height = (11230-1205)*scale+"px";
  previewDesign.style.setProperty("--preview-scale",Math.min(preview.clientWidth/1775,preview.clientHeight/1039));
}
function update() {
  const bounds = line.getBoundingClientRect();
  const fill = Math.max(0,Math.min(1,(innerHeight*.55-bounds.top)/bounds.height));
  line.style.setProperty("--line-progress",fill*100+"%");
  let active = -1;
  icons.forEach((icon,i) => {if(icon.getBoundingClientRect().top < innerHeight*.63) active=i;});
  icons.forEach((icon,i) => icon.classList.toggle("active",i===active));
  const r = ring.getBoundingClientRect();
  if (!ringStarted && r.top < innerHeight * .82 && r.bottom > 0) {
    ringStarted = true;
    ring.animate([
      { strokeDashoffset: "60" },
      { strokeDashoffset: "0" }
    ], {
      duration: reduced.matches ? 1 : 3400,
      easing: "cubic-bezier(.25,.1,.25,1)",
      fill: "forwards"
    });
  }
  const v=videoSlot.getBoundingClientRect();
  if(v.top<innerHeight && v.bottom>0 && !reduced.matches) zoom.play().catch(()=>{});
  else zoom.pause();
}
async function openPreview() {
  if(!preview.hidden)return;
  previousFocus=document.activeElement;
  const from=node("946:1422").getBoundingClientRect();
  preview.hidden=false;
  document.body.classList.add("preview-open");
  trigger.setAttribute("aria-expanded","true");
  size();
  const to=preview.getBoundingClientRect();
  if(!reduced.matches) {
    preview.animate([{transform:"translate("+(from.left-to.left)+"px,"+(from.top-to.top)+"px) scale("+from.width/to.width+","+from.height/to.height+")",borderRadius:"20px",transformOrigin:"top left"},{transform:"none",borderRadius:"22px",transformOrigin:"top left"}],{duration:850,easing:"cubic-bezier(.22,1,.36,1)"});
    preview.querySelector('[data-node-id="946:1848"]').animate([{filter:"blur(0px)"},{filter:"blur(8.3px)"}],{duration:1000,easing:"ease-out"});
    previewDesign.animate([{opacity:0},{opacity:1}],{duration:1000,easing:"ease-out"});
  }
  preview.querySelector("button").focus({preventScroll:true});
}
function closePreview() {
  preview.hidden=true;
  document.body.classList.remove("preview-open");
  trigger.setAttribute("aria-expanded","false");
  previousFocus?.focus({preventScroll:true});
}
let hoverTimer;
trigger.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hoverTimer=setTimeout(openPreview,220)});
trigger.addEventListener("pointerleave",()=>clearTimeout(hoverTimer));
trigger.addEventListener("click",openPreview);
preview.querySelector(".preview-close").addEventListener("click",closePreview);
preview.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")closePreview()});
document.addEventListener("keydown",e=>{
  if(preview.hidden)return;
  if(e.key==="Escape")closePreview();
  if(e.key==="Tab"){e.preventDefault();preview.querySelector("button").focus();}
});
window.addEventListener("resize",()=>{size();update()});
window.addEventListener("scroll",update,{passive:true});
size();
update();
