(() => {
  const canvas=document.querySelector('.prototype-canvas');
  const screen=document.body.dataset.screen;
  const params=new URLSearchParams(location.search),embedded=params.has('embed'),demo=params.get('demo');
  document.body.classList.toggle('is-embedded',embedded);
  const find=id=>canvas.querySelector('[data-node-id="'+id+'"]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let saved={};try{saved=JSON.parse(sessionStorage.getItem('rove-living-controls')||'{}');}catch{}
  const state={central:87,bedroom:68,centralOn:true,bedroomOn:true,centralColor:1,bedroomColor:1,...saved};
  const save=()=>sessionStorage.setItem('rove-living-controls',JSON.stringify(state));
  function publishLighting(){
    if(embedded)parent.postMessage({type:'rove-lighting-state',central:state.central,bedroom:state.bedroom,centralOn:state.centralOn,bedroomOn:state.bedroomOn},location.origin);
  }
  addEventListener('message',event=>{
    if(event.origin===location.origin&&event.source===parent&&event.data?.type==='rove-lighting-request')publishLighting();
  });
  const synchronize=paint=>addEventListener('storage',event=>{if(event.storageArea!==sessionStorage||event.key!=='rove-living-controls'||!event.newValue)return;try{Object.assign(state,JSON.parse(event.newValue));paint();}catch{}});
  function button(id,label,action){
    const original=find(id);if(!original)return;
    const control=document.createElement('button');
    for(const attr of original.attributes)control.setAttribute(attr.name,attr.value);
    control.type='button';control.setAttribute('aria-label',label);
    control.style.borderWidth=original.style.borderWidth||'0';
    if(!original.style.backgroundColor)control.style.backgroundColor='transparent';
    while(original.firstChild)control.append(original.firstChild);
    original.replaceWith(control);control.addEventListener('click',action);return control;
  }
  function link(id,label,url){return button(id,label,()=>{const target=new URL(url,location.href);target.searchParams.set('v','ambient-38');if(embedded)target.searchParams.set('embed','1');location.href=target.href;});}
  function arrow(id,icon,label,url){
    const control=link(id,label,url);if(!control)return;
    const image=find(icon);if(image)control.append(image);
    if(image){image.style.left='50%';image.style.top='50%';image.style.transform='translate(-50%,-50%)';}
    control.classList.add('arrow-control');
  }
  function slider(trackId,fillId,knobId,label,key,onChange){
    const track=find(trackId);find(fillId).style.display='none';find(knobId).style.display='none';
    const input=document.createElement('input');input.type='range';input.min='0';input.max='100';input.step='1';input.className='brightness-range';input.setAttribute('aria-label',label);
    track.append(input);
    input.addEventListener('input',()=>{state[typeof key==='function'?key():key]=Number(input.value);save();onChange();});
    return input;
  }
  const applyRange=(input,key)=>{input.value=state[key];input.style.setProperty('--brightness',state[key]+'%');input.setAttribute('aria-valuetext',state[key]+'%');};
  function recolor(image,id){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    svg.setAttribute('width','0');svg.setAttribute('height','0');svg.setAttribute('aria-hidden','true');svg.style.position='absolute';
    const filter=document.createElementNS(ns,'filter');filter.id=id;filter.setAttribute('color-interpolation-filters','sRGB');
    const flood=document.createElementNS(ns,'feFlood');flood.setAttribute('flood-color','#ffe08f');
    const composite=document.createElementNS(ns,'feComposite');composite.setAttribute('in2','SourceAlpha');composite.setAttribute('operator','in');
    filter.append(flood,composite);svg.append(filter);canvas.append(svg);image.style.filter='url(#'+id+')';return flood;
  }
  let resourcePaint=()=>{};
  if(screen==='home'){
    arrow('903:721','903:719','자원 상세 보기','./resources.html');
    arrow('903:849','903:847','조명 상세 보기','./lighting.html');
    arrow('903:817','903:815','실내 온도 상세 보기','./climate.html');
    link('903:898','홈','./dashboard.html');link('903:900','자원','./resources.html');
    const central=slider('903:854','903:855','903:856','중앙 조명 밝기','central',paintLights);
    const bedroom=slider('903:867','903:868','903:869','침실 조명 밝기','bedroom',paintLights);
    function paintLights(){
      applyRange(central,'central');applyRange(bedroom,'bedroom');
      find('903:857').querySelector('p').textContent=state.central+'%';find('903:870').querySelector('p').textContent=state.bedroom+'%';
      central.disabled=!state.centralOn;bedroom.disabled=!state.bedroomOn;
      publishLighting();
    }
    paintLights();
    synchronize(paintLights);
    let climate={};try{climate=JSON.parse(sessionStorage.getItem('rove-climate-controls')||'{}');}catch{}
    if(!climate.temperature){climate={temperature:26,fan:3,mode:0,on:true};sessionStorage.setItem('rove-climate-controls',JSON.stringify(climate));}
    if(climate.temperature)find('903:820').querySelector('p').textContent=climate.temperature+'°';
    const card=find('903:717'),ns='http://www.w3.org/2000/svg';
    const divider=find('903:729'),line=divider.querySelector('img');
    divider.replaceChildren(line);divider.style.display='block';line.style.cssText+=';position:absolute;left:0;top:0;transform:rotate(90deg);transform-origin:0 0';
    const defs=[{x:49.62,number:'903:751',unit:'903:752',arcs:['903:753','903:754'],percent:'903:724',amount:'903:726',start:.66,end:.08,hours:17/.66,capacity:10,unitText:'kWh',icon:'903:755'},
      {x:339.42,number:'903:741',unit:'903:742',arcs:['903:743','903:744'],percent:'903:725',amount:'903:727',start:.16,end:.02,hours:2/.16,capacity:75,unitText:'L',icon:'903:745'}];
    const gauges=defs.map((def,i)=>{
      def.arcs.forEach(id=>find(id).style.display='none');find(def.number).style.display='none';find(def.unit).style.display='none';
      const reading=document.createElement('div');reading.className='resource-reading';reading.style.cssText='left:'+(i?318.93:28.66)+'px;top:118.33px';reading.append(find(def.percent),find(def.amount));card.append(reading);
      const svg=document.createElementNS(ns,'svg');svg.classList.add('dashboard-gauge');svg.setAttribute('viewBox','0 0 186.661 186.661');svg.setAttribute('width','186.661');svg.setAttribute('height','186.661');svg.style.cssText='left:'+def.x+'px;top:199.38px';
      for(const cls of ['gauge-base','gauge-progress']){const circle=document.createElementNS(ns,'circle');for(const [k,v]of Object.entries({cx:93.3305,cy:93.3305,r:88.4,pathLength:100}))circle.setAttribute(k,v);circle.setAttribute('class',cls);svg.append(circle);}
      card.append(svg);
      const value=document.createElement('div');value.className='gauge-value';value.style.cssText='left:'+(i?329.1:39.75)+'px;top:244.21px;width:206.404px';
      const number=document.createElement('strong'),unit=document.createElement('span');unit.textContent='h';value.append(number,unit);card.append(value);
      const flood=recolor(find(def.icon).querySelector('img'),'dashboard-icon-'+i);
      return {def,svg,number,value,flood,percent:find(def.percent),amount:find(def.amount)};
    });
    resourcePaint=p=>gauges.forEach(({def,svg,number,value,flood,percent,amount})=>{
      const ratio=def.start+(def.end-def.start)*p,danger=ratio<=.2,color=danger?'#ff7667':'#ffe08f',hours=ratio*def.hours;
      svg.lastElementChild.style.stroke=color;svg.lastElementChild.style.strokeDasharray=(ratio*75)+' 100';svg.firstElementChild.style.stroke=danger?'#442c28':'#514a38';
      value.style.color=danger?'#ff7667':'#fffcf4';value.style.setProperty('--unit-color',danger?'#ff7667':'#c8c1b0');number.textContent=hours<1?hours.toFixed(1):Math.round(hours);
      flood.setAttribute('flood-color',color);percent.textContent=Math.round(ratio*100)+'%';percent.style.color=danger?'#d64330':'#29271f';
      amount.textContent=(def.unitText==='kWh'?(ratio*def.capacity).toFixed(1):Math.round(ratio*def.capacity))+' '+def.unitText;
    });
  }
  if(screen==='light'){
    link('903:923','홈으로 돌아가기','./dashboard.html');
    let selected='central';const colors=['#fffdf7','#ffe08f','#b6edef'];
    const regions=['central','bedroom'];
    const selectors=['903:961','903:967'].map((id,i)=>button(id,i?'침실 조명 선택':'중앙 조명 선택',()=>{selected=regions[i];paint();}));
    const mapButtons=['903:1014','903:1017'].map((id,i)=>button(id,i?'차량 침실 조명 선택':'차량 중앙 조명 선택',()=>{selected=regions[i];paint();}));
    const power=button('903:1008','선택한 조명 전원',()=>{state[selected+'On']=!state[selected+'On'];save();paint();});power.setAttribute('role','switch');
    find('903:1009').style.pointerEvents='none';
    const colorButtons=['903:1000','903:1001','903:1002'].map((id,i)=>button(id,['화이트','웜','쿨'][i]+' 조명',()=>{state[selected+'Color']=i;save();paint();}));
    const range=slider('903:1003','903:1004','903:1005','선택한 조명 밝기',()=>selected,paint);
    function paint(){
      const on=state[selected+'On'];
      selectors.forEach((button,i)=>{button.classList.add('light-region');button.style.backgroundColor=regions[i]===selected?'#fff6e0':'#fff';button.style.borderColor=regions[i]===selected?'#e0bd5a':'#e7e2d6';button.setAttribute('aria-pressed',String(regions[i]===selected));});
      mapButtons.forEach((button,i)=>{button.style.backgroundColor=regions[i]===selected?'#ffe08f':'#fff';button.setAttribute('aria-pressed',String(regions[i]===selected));});
      find('903:966').textContent=state.central+'%';find('903:977').textContent=state.bedroom+'%';find('903:996').textContent=state[selected]+'%';find('903:1010').textContent=selected==='central'?'중앙 조명':'침실 조명';
      applyRange(range,selected);range.disabled=!on;range.style.setProperty('--light-color',colors[state[selected+'Color']]);
      power.style.backgroundColor=on?'#ffe08f':'#b4ae9e';power.setAttribute('aria-checked',String(on));find('903:1009').style.transform=on?'translateX(0)':'translateX(-28px)';
      colorButtons.forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===state[selected+'Color']));button.style.outline=i===state[selected+'Color']?'2px solid #ac913d':'none';button.style.borderRadius='50%';});
      find('903:1006').style.left=colorButtons[state[selected+'Color']].style.left;find('903:1006').style.marginLeft='15.5px';
      publishLighting();
    }
    paint();
    synchronize(paint);
  }
  if(screen==='resource'){
    [...find('965:1671').children].forEach((bar,index)=>bar.style.setProperty('--bar-delay',(120+index*55)+'ms'));
    ['965:1698','965:1704','965:1710','965:1716'].forEach((id,index)=>find(id).style.setProperty('--bar-delay',(300+index*90)+'ms'));
    link('965:1579','홈으로 돌아가기','./dashboard.html');link('965:1581','자원','./resources.html');
    const row=document.createElement('div');row.className='resource-summary';row.append(find('965:1595'),find('965:1596'));find('965:1587').append(row);
    const flood=recolor(find('965:1598').querySelector('img'),'resource-power-icon');
    resourcePaint=p=>{const ratio=.66+(.08-.66)*p,danger=ratio<=.2;find('965:1600').textContent=Math.round(ratio*100)+'%';find('965:1595').querySelector('p').textContent=Math.round(ratio*(17/.66));find('965:1587').style.backgroundColor=danger?'#442c28':'#2e2a20';flood.setAttribute('flood-color',danger?'#ff7667':'#ffe08f');};
  }
  let epoch=Number(sessionStorage.getItem('rove-resource-epoch'));
  if(!epoch){epoch=Date.now();sessionStorage.setItem('rove-resource-epoch',String(epoch));}
  let frame=0;
  function animate(){
    if(screen!=='home'&&screen!=='resource')return;
    const t=(Date.now()-epoch)%13600;
    const progress=t<8500?t/8500:t<10700?1:t<12100?1-(t-10700)/1400:0;
    resourcePaint(reduced.matches?0:progress);
    if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(animate);
  }
  document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);if(!document.hidden&&demo!=='resource')animate();});
  reduced.addEventListener('change',()=>{cancelAnimationFrame(frame);if(demo!=='resource')animate();});
  if(demo==='resource'){
    resourcePaint(0);
    const names=['resource-bar-rise','resource-share-grow','resource-chart-label'];
    function demoMotion(action){canvas.getAnimations({subtree:true}).filter(a=>names.includes(a.animationName)).forEach(a=>{
      if(action==='restart'){a.currentTime=0;a.play();}else a.pause();
    });}
    demoMotion('pause');
    addEventListener('message',event=>{if(event.origin===location.origin&&event.source===parent&&event.data?.type==='rove-demo')demoMotion(event.data.action);});
    parent.postMessage({type:'rove-ready',demo},location.origin);
  }else animate();
})();
