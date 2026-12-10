document.querySelectorAll('.cap-chat').forEach(root=>{
 if(reduced.matches)return;
 const animations=[],duration=7990,omega=Math.sqrt(300-14.5**2);
 const spring=t=>1-Math.exp(-14.5*t)*(Math.cos(omega*t)+14.5/omega*Math.sin(omega*t));
 const track=(el,states,style)=>{
  const frames=[];
  for(let i=0;i<states.length;i++){
   const [time,value]=states[i];
   if(i&&value!==states[i-1][1]){const [start,from]=states[i-1];for(let n=1;n<=40;n++){const p=n/40,v=from+(value-from)*(n===40?1:spring((time-start)*p/1000));frames.push({offset:(start+(time-start)*p)/duration,...style(v)});}}
   else frames.push({offset:time/duration,...style(value)});
  }
  const animation=el.animate(frames,{duration,iterations:Infinity,easing:'linear'});animation.pause();animation.currentTime=0;animations.push(animation);
 };
 track(root.querySelector('.cap-chat-list'),[[0,382.58],[450,382.58],[1030,229.93],[2080,229.93],[2660,132.65],[4010,132.65],[4590,0],[7990,0]],v=>({transform:`translateY(${v}px)`}));
 for(const selector of ['.cap-chat-profile','.cap-chat-header','.cap-chat-first'])track(root.querySelector(selector),[[0,0],[450,0],[1030,1],[7990,1]],v=>({opacity:Math.max(0,Math.min(1,v)),transform:`translateY(${24*(1-v)}px) scale(${.96+.04*v})`}));
 track(root.querySelector('.cap-chat-second'),[[0,0],[2080,0],[2660,1],[7990,1]],v=>({opacity:Math.max(0,Math.min(1,v)),transform:`translateY(${79.37*(1-v)}px) scale(${.96+.04*v})`}));
 track(root.querySelector('.cap-chat-reply'),[[0,0],[4010,0],[4590,1],[7990,1]],v=>({opacity:Math.max(0,Math.min(1,v)),transform:`translateY(${44*(1-v)}px) scale(${.96+.04*v})`}));
 chatLoops.push({root,animations});
});