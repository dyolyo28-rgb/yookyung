(() => {
  const shell = document.querySelector(".new-showcase");
  const canvas = shell.querySelector(".new-canvas");
  const get = id => document.querySelector('[data-node-id="'+id+'"]');
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const overview=canvas.querySelector('.overview');
  const copy=get('1101:9470'),photos=get('1101:9483'),film=get('1087:7373');
  const copyShell=document.createElement('div'),photosShell=document.createElement('div');
  copyShell.className='service-copy-shell scroll-reveal';photosShell.className='service-photos-shell scroll-reveal';
  copy.classList.add('service-copy-native');photos.classList.add('service-photos-native');
  copyShell.append(copy);photosShell.append(photos);
  const filmScroll=document.createElement('section'),filmSticky=document.createElement('div');
  filmScroll.className='service-film-scroll';filmSticky.className='service-film-sticky';
  film.className='service-film-frame';film.removeAttribute('style');
  filmSticky.append(film);filmScroll.append(filmSticky);
  overview.className='service-overview-flow';overview.removeAttribute('style');
  overview.replaceChildren(copyShell,photosShell);shell.before(overview);
  document.querySelector('.project-footer').before(filmScroll);
  const contentBlocks=[...canvas.querySelectorAll('.showcase-block')];
  const targetLayouts={insights:{left:36.5,width:1847},solution:{left:46,width:1829},system:{left:37,width:1847}};
  const sectionModels=contentBlocks.map(block=>{
    const native=block.firstElementChild,nativeWidth=parseFloat(block.style.width),key=[...block.classList].find(c=>targetLayouts[c]),target=targetLayouts[key];
    const wrap=document.createElement('div');wrap.className='rove-section-native';wrap.style.cssText='position:relative;width:'+nativeWidth+'px;transform-origin:top left';
    block.replaceChildren(wrap);wrap.append(native);block.style.left=target.left+'px';block.style.width=target.width+'px';
    return{block,native,wrap,scale:target.width/nativeWidth};
  });

  function resize() {
    const scale = shell.clientWidth / 1920;
    canvas.style.transform = "scale("+scale+")";
    let contentHeight=0;for(const model of sectionModels){const height=model.wrap.offsetHeight*model.scale;model.wrap.style.transform='scale('+model.scale+')';model.block.style.height=height+'px';model.block.style.top=contentHeight+'px';contentHeight+=height+48;}
    canvas.style.height=contentHeight+'px';
    shell.style.height=contentHeight*scale+'px';
    const nativeScale=photosShell.clientWidth/1791;
    copy.style.transform='scale('+nativeScale+')';copyShell.style.height=copy.offsetHeight*nativeScale+'px';
    photos.style.transform='scale('+nativeScale+')';photosShell.style.height=photos.offsetHeight*nativeScale+'px';
  }
  const flowObserver=new ResizeObserver(resize);flowObserver.observe(shell);contentBlocks.forEach(block=>flowObserver.observe(block.firstElementChild));flowObserver.observe(copy);flowObserver.observe(photos);document.fonts.ready.then(resize);
  resize();

  const interiorVideo=document.createElement("video");
  Object.assign(interiorVideo,{src:"./assets/interior-zoom.mp4?v=silent-39",muted:true,loop:true,playsInline:true,preload:"metadata"});
  interiorVideo.style.cssText="width:100%;height:100%;object-fit:cover;display:block";
  get("1087:7373").append(interiorVideo);
  const videoObserver=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting && !reduced.matches)interiorVideo.play().catch(()=>{});
    else interiorVideo.pause();
  });
  videoObserver.observe(interiorVideo);

  function pause(ms, signal) {
    return new Promise(resolve => {
      const done = () => {clearTimeout(timer);signal.removeEventListener("abort",done);resolve();};
      const timer=setTimeout(done,ms);
      signal.addEventListener("abort",done,{once:true});
      if(signal.aborted)done();
    });
  }
  function repeatVisible(element, cycle, reset) {
    let controller;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) {
        controller?.abort();
        controller=null;
        if(!entry.isIntersecting || reduced.matches) {reset();continue;}
        controller=new AbortController();
        const signal=controller.signal;
        (async()=>{while(!signal.aborted)await cycle(signal);})();
      }
    },{threshold:.18});
    observer.observe(element);
    reduced.addEventListener("change",()=>{controller?.abort();reset();observer.unobserve(element);observer.observe(element);});
  }

  // Bubble parts retain their original Figma coordinates inside each message.
  const chat=get("1087:7355");
  const parts=[
    ["1087:7363","1087:7366"],
    ["1087:7362","1087:7364","1087:7365"],
    ["1087:7367","1087:7368","1087:7369","1087:7370"],
    ["1087:7356","1087:7359","1087:7360"]
  ];
  const messages=parts.map(ids=>{
    const message=document.createElement("div");
    message.style.cssText="position:absolute;inset:0;pointer-events:none";
    ids.forEach(id=>message.append(get(id)));
    chat.append(message);
    return message;
  });
  repeatVisible(chat,async signal=>{
    messages.forEach(message=>{message.getAnimations().forEach(animation=>animation.cancel());message.style.opacity="0";});
    await pause(450,signal);
    for(const message of messages) {
      if(signal.aborted)return;
      message.style.opacity="1";
      const animation=message.animate([{opacity:0,transform:"translateY(26px)"},{opacity:1,transform:"translateY(0)"}],{duration:650,easing:"cubic-bezier(.2,.7,.25,1)"});
      signal.addEventListener("abort",()=>animation.cancel(),{once:true});
      await pause(830,signal);
    }
    await pause(5200,signal);
  },()=>messages.forEach(message=>{message.getAnimations().forEach(animation=>animation.cancel());message.style.opacity="1";}));

  const typing=get("1087:7197");
  const textLines=[...get("1087:7198").querySelectorAll("p")];
  const characters=[];
  textLines.forEach((line,index)=>{
    const text=line.textContent.trim();
    line.textContent="";
    if(index===1)line.classList.add("type-line");
    for(const letter of text) {
      const span=document.createElement("span");
      span.className="typing-character";
      span.textContent=letter;
      line.append(span);
      characters.push(span);
    }
  });
  function showType() {
    characters.forEach(character=>character.classList.add("visible"));
    typing.classList.add("typing-complete");
  }
  repeatVisible(typing,async signal=>{
    typing.classList.remove("typing-complete");
    characters.forEach(character=>character.classList.remove("visible"));
    await pause(350,signal);
    for(const character of characters) {
      if(signal.aborted)return;
      character.classList.add("visible");
      await pause(character.textContent===" "?50:85,signal);
    }
    if(signal.aborted)return;
    typing.classList.add("typing-complete");
    await pause(4100,signal);
  },showType);

  const resource=get("1087:7200");
  const card=get("1087:7201");
  [["1087:7208","1087:7210",30.15],["1087:7209","1087:7211",335.57]].forEach(([percent,amount,left])=>{
    const row=document.createElement("div");
    row.className="resource-remaining";
    row.style.left=left+"px";
    row.append(get(percent),get(amount));
    card.append(row);
  });
  const gaugeDefinitions=[
    {x:52.21,number:"1087:7235",unit:"1087:7236",arcs:["1087:7237","1087:7238"],percent:"1087:7208",amount:"1087:7210",start:.66,end:.08,hours:17/.66,capacity:10,unitText:"kWh"},
    {x:356.66,number:"1087:7225",unit:"1087:7226",arcs:["1087:7227","1087:7228"],percent:"1087:7209",amount:"1087:7211",start:.16,end:.02,hours:2/.16,capacity:75,unitText:"L"}
  ];
  const svgNS="http://www.w3.org/2000/svg";
  const gauges=gaugeDefinitions.map(def=>{
    def.arcs.forEach(id=>get(id).style.display="none");
    get(def.number).style.display="none";
    get(def.unit).style.display="none";
    const svg=document.createElementNS(svgNS,"svg");
    svg.setAttribute("viewBox","0 0 196.4 196.4");
    svg.setAttribute("width","196.4");svg.setAttribute("height","196.4");
    svg.classList.add("live-gauge");
    svg.style.cssText="left:"+def.x+"px;top:209.79px;width:196.4px;height:196.4px";
    for(const cls of ["gauge-track","gauge-fill"]) {
      const circle=document.createElementNS(svgNS,"circle");
      for(const [key,value]of Object.entries({cx:98.2,cy:98.2,r:92,pathLength:100}))circle.setAttribute(key,value);
      circle.setAttribute("class",cls);
      svg.append(circle);
    }
    card.append(svg);
    const time=document.createElement("div");
    time.className="gauge-time";
    time.style.cssText="left:"+(def.x-10.386)+"px;top:246.8px;width:217.173px";
    const value=document.createElement("strong");
    const unit=document.createElement("span");unit.textContent="h";
    time.append(value,unit);card.append(time);
    return {def,svg,time,value,fill:svg.lastElementChild,percent:get(def.percent),amount:get(def.amount)};
  });
  const electricityIcon=get("1087:7239");
  const electricityImage=electricityIcon.querySelector("img");
  const iconFilterSvg=document.createElementNS(svgNS,"svg");
  iconFilterSvg.setAttribute("width","0");iconFilterSvg.setAttribute("height","0");
  iconFilterSvg.setAttribute("aria-hidden","true");
  iconFilterSvg.style.position="absolute";
  const filter=document.createElementNS(svgNS,"filter");
  filter.id="electricity-icon-color";
  filter.setAttribute("color-interpolation-filters","sRGB");
  const flood=document.createElementNS(svgNS,"feFlood");
  flood.setAttribute("flood-color","#ffe08f");
  const composite=document.createElementNS(svgNS,"feComposite");
  composite.setAttribute("in2","SourceAlpha");
  composite.setAttribute("operator","in");
  filter.append(flood,composite);iconFilterSvg.append(filter);canvas.append(iconFilterSvg);
  electricityImage.style.filter="url(#electricity-icon-color)";
  function textIfChanged(node,text){if(node.textContent!==text)node.textContent=text;}
  function setGauges(progress) {
    gauges.forEach(({def,svg,time,value,fill,percent,amount:amountNode})=>{
      const ratio=def.start+(def.end-def.start)*progress;
      const danger=ratio<=.2;
      const color=danger?"#ff7667":"#ffe08f";
      if(def.unitText==="kWh")flood.setAttribute("flood-color",color);
      const hours=ratio*def.hours;
      fill.style.strokeDasharray=(75*ratio)+" 100";
      svg.style.setProperty("--gauge-color",color);
      svg.firstElementChild.style.stroke=danger?"#442c28":"#514a38";
      time.style.setProperty("--gauge-color",danger?"#ff7667":"#fffcf4");
      textIfChanged(value,hours<1?hours.toFixed(1):String(Math.round(hours)));
      textIfChanged(percent,Math.round(ratio*100)+"%");
      percent.style.color=danger?"#d64330":"#29271f";
      const amount=ratio*def.capacity;
      textIfChanged(amountNode,(def.unitText==="kWh"?amount.toFixed(1):Math.round(amount))+" "+def.unitText);
    });
  }
  function ramp(from,to,duration,signal) {
    return new Promise(resolve=>{
      const started=performance.now();
      let frame;
      const finish=()=>{cancelAnimationFrame(frame);signal.removeEventListener("abort",finish);resolve();};
      signal.addEventListener("abort",finish,{once:true});
      function tick(now) {
        if(signal.aborted){finish();return;}
        const p=Math.min(1,(now-started)/duration);
        setGauges(from+(to-from)*p);
        if(p===1)finish();else frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    });
  }
  setGauges(0);
  repeatVisible(resource,async signal=>{
    await ramp(0,1,8500,signal);
    if(signal.aborted)return;
    await pause(2200,signal);
    if(signal.aborted)return;
    await ramp(1,0,1400,signal);
    await pause(1500,signal);
  },()=>setGauges(0));

  const carousel=get("1087:7247");
  const track=document.createElement("div");
  track.className="graphic-track";
  function slide(nodes,width) {
    const wrapper=document.createElement("div");wrapper.className="graphic-slide";wrapper.style.width=width+"px";
    const inner=document.createElement("div");inner.className="graphic-inner";
    nodes.forEach(node=>inner.append(node));
    wrapper.append(inner);return wrapper;
  }
  const sideNodes=[get("1087:7322"),get("1087:7328")];
  sideNodes.forEach((node,i)=>{node.style.left="0px";node.style.top=(i?128.692:0)+"px";});
  const side=slide(sideNodes,514.769);
  const lighting=slide([get("1087:7249")],575);
  lighting.firstElementChild.style.transform="translate(-180px,-150px)";
  const temperatureNode=get("1087:7295");
  temperatureNode.style.left="0px";temperatureNode.style.top="0px";
  const temperature=slide([temperatureNode],456);
  track.append(side,lighting,temperature);
  carousel.append(track);
  function centerGraphic() {
    const [first,current]=track.children;
    track.style.left=(442-parseFloat(first.style.width)-59-parseFloat(current.style.width)/2)+"px";
  }
  centerGraphic();
  repeatVisible(carousel,async signal=>{
    await pause(1700,signal);
    if(signal.aborted)return;
    const incoming=track.firstElementChild.cloneNode(true);
    incoming.setAttribute("aria-hidden","true");
    incoming.querySelectorAll("img").forEach(image=>{image.loading="eager";image.decoding="sync";});
    track.append(incoming);
    const current=track.children[1];
    const next=track.children[2];
    const distance=parseFloat(current.style.width)/2+59+parseFloat(next.style.width)/2;
    const animation=track.animate([
      {transform:"translateX(0)",offset:0,easing:"cubic-bezier(.2,.8,.25,1)"},
      {transform:"translateX("+(-distance-4)+"px)",offset:.76,easing:"cubic-bezier(.2,.65,.35,1)"},
      {transform:"translateX("+(-distance)+"px)",offset:1}
    ],{duration:900,fill:"forwards"});
    const cancel=()=>{animation.cancel();incoming.remove();};
    signal.addEventListener("abort",cancel,{once:true});
    await animation.finished.catch(()=>{});
    signal.removeEventListener("abort",cancel);
    if(signal.aborted)return;
    track.firstElementChild.remove();
    centerGraphic();
    animation.cancel();
  },()=>{track.getAnimations().forEach(animation=>animation.cancel());centerGraphic();});

  const headlinePanel=get("1087:7375");
  const initialConsonants=["ㄱ","ㄲ","ㄴ","ㄷ","ㄸ","ㄹ","ㅁ","ㅂ","ㅃ","ㅅ","ㅆ","ㅇ","ㅈ","ㅉ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
  function keystrokes(letter) {
    const code=letter.charCodeAt(0)-0xac00;
    if(code<0 || code>11171)return [letter];
    const onset=Math.floor(code/588);
    const vowel=Math.floor(code%588/28);
    const syllable=String.fromCharCode(0xac00+onset*588+vowel*28);
    return code%28?[initialConsonants[onset],syllable,letter]:[initialConsonants[onset],letter];
  }
  const headlineLines=[...headlinePanel.querySelectorAll("p")].map(line=>{
    const text=line.textContent.trim();
    line.textContent="";
    line.classList.add("solution-type-line");
    line.setAttribute("aria-label",text);
    return [...text].map(letter=>{
      const span=document.createElement("span");
      span.className="solution-type-character";
      span.setAttribute("aria-hidden","true");
      span.textContent=letter;
      line.append(span);
      return {span,letter};
    });
  });
  function resetHeadline() {
    headlineLines.flat().forEach(({span,letter})=>{
      span.textContent=letter;
      span.classList.remove("typing-caret");
      span.classList.add("is-written");
    });
  }
  repeatVisible(headlinePanel,async signal=>{
    headlineLines.flat().forEach(({span,letter})=>{
      span.textContent=letter;
      span.classList.remove("is-written","typing-caret");
    });
    await pause(300,signal);
    let cursor;
    for(const line of headlineLines) {
      for(const {span,letter} of line) {
        if(signal.aborted)return;
        cursor?.classList.remove("typing-caret");
        cursor=span;
        span.classList.add("is-written","typing-caret");
        for(const part of keystrokes(letter)) {
          if(signal.aborted)return;
          span.textContent=part;
          await pause(part===letter?(letter===" "?95:70):38,signal);
        }
      }
      await pause(280,signal);
    }
    await pause(4200,signal);
  },resetHeadline);
})();
