(() => {
  const canvas=document.querySelector(".climate-canvas");
  const params=new URLSearchParams(location.search),embedded=params.has('embed'),demo=params.get('demo')==='climate';
  document.body.classList.toggle('is-embedded',embedded);
  let demoActive=!demo,demoTimers=[];
  const find=id=>canvas.querySelector('[data-node-id="'+id+'"]');
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const status=document.querySelector(".climate-announcement");
  let saved={};try{saved=JSON.parse(sessionStorage.getItem("rove-climate-controls")||"{}");}catch{}
  const state={temperature:23,fan:3,mode:0,on:true,...saved};
  if(demo)Object.assign(state,{temperature:23,fan:1,mode:0,on:false});
  let inView=true;
  function control(id,label,click) {
    const original=find(id);
    const button=document.createElement("button");
    for(const attr of original.attributes)button.setAttribute(attr.name,attr.value);
    button.type="button";
    button.setAttribute("aria-label",label);
    button.style.color="inherit";
    button.style.fontFamily="inherit";
    button.style.borderWidth=original.style.borderWidth || "0";
    while(original.firstChild)button.append(original.firstChild);
    original.replaceWith(button);
    button.addEventListener("click",click);
    return button;
  }
  const decrease=control("1109:9667","설정 온도 낮추기",()=>{
    state.temperature=Math.max(16,state.temperature-1);paint();
  });
  const increase=control("1109:9671","설정 온도 높이기",()=>{
    state.temperature=Math.min(30,state.temperature+1);paint();
  });
  const fanIds=["1109:9675","1109:9677","1109:9679","1109:9681","1109:9683"];
  const fanButtons=fanIds.map((id,i)=>control(id,"풍량 "+(i+1)+"단",()=>{
    state.fan=i+1;paint();
  }));
  const modeIds=["1109:9634","1109:9640","1109:9646"];
  const modeNames=["냉방","난방","송풍"];
  const modeButtons=modeIds.map((id,i)=>control(id,modeNames[i]+" 모드",()=>{
    state.mode=i;paint();
  }));
  const power=control("1109:9688","냉난방 전원",()=>{state.on=!state.on;paint();});
  power.setAttribute("role","switch");
  const knob=find("1109:9689");
  knob.style.pointerEvents="none";
  knob.style.transition="transform .22s ease";
  control("1109:9529","홈으로 돌아가기",()=>{location.href="./dashboard.html?v=ambient-38"+(embedded?'&embed=1':'');});

  const ribbons=[];
  let waveFrame=0,lastTime=0,phase=0,fanMotion=state.fan;
  function wave(time) {
    waveFrame=0;
    const dt=lastTime?Math.min((time-lastTime)/1000,.05):0;
    lastTime=time;
    fanMotion+=(state.fan-fanMotion)*(1-Math.exp(-dt*4));
    phase+=dt*(.65+fanMotion*.24);
    ribbons.forEach(({paths,points,height},index)=>{
      const d=points.map(({x,y},i)=>{
        const depth=Math.max(0,Math.min(1,y/height));
        const envelope=(1-Math.exp(-6*depth))/(1-Math.exp(-6));
        const offset=envelope*(3+fanMotion*3.2)*(
          Math.sin(depth*7.5-phase+index*.9)*.78+
          Math.sin(depth*12-phase*1.35+index*.7)*.22);
        return (i?"L":"M")+(x+offset).toFixed(2)+","+y.toFixed(2);
      }).join(" ")+" Z";
      paths.forEach(path=>path.setAttribute("d",d));
    });
    waveFrame=requestAnimationFrame(wave);
  }
  const paths=["1109:9691","1109:9692"].map((id,index)=>{
    const path=find(id);
    path.classList.add("airflow-path");
    const image=path.querySelector("img");
    const glow=image.cloneNode(true);
    glow.classList.add("airflow-glow");
    glow.style.animationDelay=(-index*1.8)+"s";
    glow.setAttribute("aria-hidden","true");
    path.append(glow);
    fetch(image.src).then(response=>{
      if(!response.ok)throw new Error("Airflow asset unavailable");
      return response.text();
    }).then(source=>{
      const svg=new DOMParser().parseFromString(source,"image/svg+xml").documentElement;
      svg.setAttribute("aria-hidden","true");
      svg.style.cssText=image.style.cssText;
      // Each copy retains its original gradient, with IDs scoped to this ribbon.
      svg.querySelectorAll("[id]").forEach(element=>{
        const old=element.id,next="airflow-"+index+"-"+old;
        svg.querySelectorAll("[fill]").forEach(node=>{
          if(node.getAttribute("fill")==="url(#"+old+")")node.setAttribute("fill","url(#"+next+")");
        });
        element.id=next;
      });
      image.replaceWith(svg);
      const outline=svg.querySelector("path");
      const length=outline.getTotalLength();
      const count=Math.ceil(length/5);
      const points=Array.from({length:count},(_,i)=>{
        const point=outline.getPointAtLength(length*i/count);
        return {x:point.x,y:point.y};
      });
      const glowSvg=svg.cloneNode(true);
      glowSvg.classList.add("airflow-glow");
      glowSvg.style.animationDelay=(-index*1.8)+"s";
      glow.replaceWith(glowSvg);
      ribbons.push({paths:[outline,glowSvg.querySelector("path")],points,height:svg.viewBox.baseVal.height});
    }).catch(error=>console.warn(error.message));
    return path;
  });
  function motion() {
    const active=state.on && demoActive && inView && !document.hidden && !reduced.matches;
    paths.flatMap(path=>path.getAnimations({subtree:true}))
      .filter(animation=>animation.animationName==="airflow-stream").forEach(animation=>{
      animation.updatePlaybackRate(.45+state.fan*.24);
      if(active)animation.play();else animation.pause();
    });
    if(active && !waveFrame){lastTime=0;waveFrame=requestAnimationFrame(wave);}
    if(!active && waveFrame){cancelAnimationFrame(waveFrame);waveFrame=0;lastTime=0;}
  }
  function paint(announce=true) {
    if(!demo)sessionStorage.setItem("rove-climate-controls",JSON.stringify(state));
    find("1109:9670").textContent=state.temperature+"°";
    find("1109:9674").textContent=state.fan+"단계";
    find("1109:9655").textContent=state.on?modeNames[state.mode]+" 중":"꺼짐";
    modeButtons.forEach((button,i)=>{
      button.style.backgroundColor=i===state.mode?"#fff6e0":"white";
      button.style.borderColor=i===state.mode?"#e0bd5a":"#e7e2d6";
      button.setAttribute("aria-pressed",String(i===state.mode));
    });
    fanButtons.forEach((button,i)=>{
      button.style.backgroundColor=i<state.fan?"#ffe08f":"#f0ece2";
      button.setAttribute("aria-pressed",String(i+1===state.fan));
      button.disabled=!state.on;
    });
    decrease.disabled=!state.on || state.temperature===16;
    increase.disabled=!state.on || state.temperature===30;
    power.setAttribute("aria-checked",String(state.on));
    power.style.backgroundColor=state.on?"#ffe08f":"#b4ae9e";
    knob.style.transform=state.on?"translateX(0)":"translateX(-31.36px)";
    canvas.classList.toggle("climate-off",!state.on);
    canvas.style.setProperty("--flow-amplitude",(1+state.fan*1.25)+"px");
    canvas.style.setProperty("--flow-opacity",String(.43+state.fan*.1));
    canvas.style.setProperty("--glow-opacity",String(.1+state.fan*.055));
    if(announce)status.textContent=state.on?modeNames[state.mode]+", 설정 온도 "+state.temperature+"도, 풍량 "+state.fan+"단계":"냉난방이 꺼졌습니다.";
    motion();
  }
  reduced.addEventListener("change",motion);
  document.addEventListener("visibilitychange",motion);
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;motion();}).observe(canvas);
  paint(false);
  if(demo){
    addEventListener('message',event=>{
      if(event.origin!==location.origin||event.source!==parent||event.data?.type!=='rove-demo')return;
      demoTimers.forEach(clearTimeout);demoTimers=[];
      demoActive=event.data.action==='restart';
      if(demoActive){
        Object.assign(state,{on:false,fan:1,mode:0});paint(false);
        demoTimers.push(setTimeout(()=>{state.on=true;paint(false);},650));
        demoTimers.push(setTimeout(()=>{state.fan=5;paint(false);},1550));
      }else motion();
    });
    parent.postMessage({type:'rove-ready',demo:'climate'},location.origin);
  }
})();
