/* Données fictives du cours : aucune donnée n'est modifiée par les interactions. */
(() => {
  'use strict';
  const data = [["P01",142,654.6,914.2],["P02",94.7,285.6,500.1],["P03",122.1,451.5,587.9],["P04",193.9,653.3,1052],["P05",165.6,670.4,958.9],["P06",162.8,393.8,742.9],["P07",105.7,355.3,606.5],["P08",179.4,546.3,827.7],["P09",153.5,631.1,884.2],["P10",151.1,696.5,853.2],["P11",176.3,653.1,871.1],["P12",102.9,357.3,469.1],["P13",120.4,290.6,516],["P14",92.5,436.4,659],["P15",131.2,403.5,686.9],["P16",141.2,376.7,809],["P17",139.8,702.4,893.2],["P18",89.1,349.5,455.8],["P19",121.4,435.5,572.9],["P20",148.8,631.3,770.6],["P21",155.6,641,920],["P22",138.8,324,651.7],["P23",176,727.3,899.1],["P24",108.6,316.2,657.9],["P25",165,668.1,824.9],["P26",159.8,591.2,809.7],["P27",109.9,530.1,750.7],["P28",105.6,475.6,669.6],["P29",188.2,566.4,847.3],["P30",148.7,532.9,678.9],["P31",126.4,373.4,691.7],["P32",128,601.2,601.3],["P33",160.1,681.7,825.5],["P34",172.8,527.5,682.5],["P35",160.6,587.5,902],["P36",151.4,645.9,943],["P37",118.2,518.6,706.7],["P38",150.4,498.7,694.7],["P39",153.6,565.3,744.1],["P40",150.9,421.5,710],["P41",164.3,448,863.4],["P42",110.3,608.7,666.8],["P43",178.7,668.3,943.4],["P44",141.3,454.9,576.6],["P45",105.9,481,704.9],["P46",83.5,332.7,461.4],["P47",165.4,732.2,890.8],["P48",180.9,656.7,953.3],["P49",120.3,502.3,576.7],["P50",110.5,375.6,631.7],["P51",113.6,470.1,702.8],["P52",103.6,508.4,569.2],["P53",98.7,426.2,721.5],["P54",162.6,535.8,767.1],["P55",106.5,547.2,431.1],["P56",123.2,516.6,675.3],["P57",87.2,295.9,511.1],["P58",165.9,558.1,716.8],["P59",156.1,514,595.6],["P60",195.9,699.3,846.3]];
  const beta = [134.9457306951674, 2.4423557558808744, 0.48836876476517505];
  const predict = (x, rain) => beta[0] + beta[1] * x + beta[2] * rain;
  const canvas = document.getElementById('regression');
  const main = document.querySelector('main');
  const ctx = canvas.getContext('2d');
  const rain = document.getElementById('rain');
  const residuals = document.getElementById('residuals');
  const azimuth = document.getElementById('azimuth');
  const elevation = document.getElementById('elevation');
  const note = document.getElementById('view-note');
  const pointInfo = document.getElementById('point-info');
  const buttons = [...document.querySelectorAll('[data-view]')];
  const english = document.documentElement.lang === 'en';
  const t = (fr, en) => english ? en : fr;
  const fontFamily = getComputedStyle(document.body).fontFamily;
  const format = (x, digits=1) => x.toLocaleString(english ? 'en-GB' : 'fr-FR', {minimumFractionDigits:digits,maximumFractionDigits:digits});
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const wrapAngle = a => ((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let mode='2d', yaw=0, tilt=0, planeAlpha=0, frame=0, width=800, height=425, projected=[];
  let drag=null, hovered=null;
  let announcedHeight=0;
  let orientation3d=[-45*Math.PI/180,35*Math.PI/180];
  const bounds = {x:[80,200], rain:[250,750], y:[400,1100]};
  const colors={ink:'#24313a',wine:'#772f3a',blue:'#286481',grid:'#e8e1e4',axis:'#98858c'};
  const color = (r, alpha=1) => {
    const t=clamp((r-285.6)/(732.2-285.6),0,1);
    return `rgba(${Math.round(40+122*t)},${Math.round(100-32*t)},${Math.round(129-50*t)},${alpha})`;
  };

  // L'enveloppe convexe limite le plan aux combinaisons de prédicteurs observées.
  function convexHull(points){
    const sorted=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    const lower=[],upper=[];
    for(const p of sorted){while(lower.length>=2&&cross(lower.at(-2),lower.at(-1),p)<=0)lower.pop();lower.push(p);}
    for(let i=sorted.length-1;i>=0;i--){const p=sorted[i];while(upper.length>=2&&cross(upper.at(-2),upper.at(-1),p)<=0)upper.pop();upper.push(p);}
    lower.pop();upper.pop();return lower.concat(upper);
  }
  const hull=convexHull(data.map(d=>[d[1],d[2]]));
  function sliceRange(r){
    const xs=[];
    for(let i=0;i<hull.length;i++){
      const a=hull[i],b=hull[(i+1)%hull.length];
      if((a[1]<=r&&b[1]>=r)||(b[1]<=r&&a[1]>=r)){
        if(a[1]===b[1])xs.push(a[0],b[0]);
        else xs.push(a[0]+(r-a[1])*(b[0]-a[0])/(b[1]-a[1]));
      }
    }
    return xs.length?[Math.min(...xs),Math.max(...xs)]:null;
  }
  function coordinates(x,r,y){
    const aspect=clamp((width-(width<500?94:144))/(height-100),.85,2.5);
    const a=(x-140)/60*aspect,b=(r-500)/250*Math.max(1,aspect*.6),c=(y-750)/350;
    const depth=Math.sin(yaw)*a+Math.cos(yaw)*b;
    return [Math.cos(yaw)*a-Math.sin(yaw)*b,Math.cos(tilt)*c+Math.sin(tilt)*depth,Math.cos(tilt)*depth-Math.sin(tilt)*c];
  }
  let scale=1,cx=0,cy=0;
  function project(x,r,y){const q=coordinates(x,r,y);return [cx+scale*q[0],cy-scale*q[1],q[2]];}
  function geometry(){
    const corners=[];
    for(const x of bounds.x)for(const r of bounds.rain)for(const y of bounds.y)corners.push(coordinates(x,r,y));
    const xs=corners.map(q=>q[0]),ys=corners.map(q=>q[1]);
    const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
    const side=width<500?47:72,top=38,bottom=62;
    scale=Math.min((width-2*side)/(xmax-xmin),(height-top-bottom)/(ymax-ymin));
    cx=width/2-scale*(xmin+xmax)/2;cy=(height+top-bottom)/2+scale*(ymin+ymax)/2;
  }
  function line(a,b,stroke,lineWidth=1,dash=[]){
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  }
  function text(label,x,y,align='center',size=12,fill=colors.ink){
    ctx.font=`${size}px ${fontFamily}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=fill;ctx.fillText(label,x,y);
  }
  function badge(lines,x,y){
    const fs=width<500?11:12;
    ctx.font=`${fs}px ${fontFamily}`;
    const bw=Math.max(...lines.map(s=>ctx.measureText(s).width))+10,bh=lines.length*15+4;
    x=clamp(x,bw/2+2,width-bw/2-2);y=clamp(y,bh/2+2,height-bh/2-2);
    ctx.fillStyle='rgba(255,255,255,.93)';ctx.fillRect(x-bw/2,y-bh/2,bw,bh);
    lines.forEach((s,i)=>text(s,x,y+(i-(lines.length-1)/2)*15,'center',fs));
  }
  // Les axes et les observations subissent la même rotation, y compris pendant le passage 2D–3D.
  function drawAxes(){
    const origin=project(80,250,400),endX=project(200,250,400),endR=project(80,750,400),endY=project(80,250,1100);
    for(const y of [400,600,800,1000]){
      ctx.globalAlpha=1-.7*planeAlpha;
      line(project(80,250,y),project(200,250,y),colors.grid);
    }
    ctx.globalAlpha=1;
    for(const q of [endX,endY])line(origin,q,colors.axis,1.2);
    const fs=width<500?10.5:11;
    for(const x of [80,120,160,200]){const q=project(x,250,400);line(q,[q[0],q[1]+4],colors.axis);text(String(x),q[0]+2,q[1]+13,'center',fs);}
    for(const y of [400,600,800,1000]){const q=project(80,250,y);line(q,[q[0]-4,q[1]],colors.axis);text(String(y),q[0]-8,q[1],'right',fs);}
    const midX=project(140,250,400);
    badge([t('Azote','Nitrogen'),'(kg N/ha)'],midX[0],midX[1]+39);
    badge([t('Émissions','Emissions'),'(kg CO₂e/ha)'],endY[0]+25,endY[1]-23);
    const rainOpacity=planeAlpha*clamp(Math.hypot(endR[0]-origin[0],endR[1]-origin[1])/65,0,1);
    if(rainOpacity>.001){
      ctx.globalAlpha=rainOpacity;
      line(origin,endR,colors.axis,1.2);
      for(const r of [500,750]){const q=project(80,r,400);line(q,[q[0]-4,q[1]],colors.axis);text(String(r),q[0]-8,q[1]-3,'right',fs);}
      badge([t('Pluie','Rainfall'),'(mm)'],endR[0]+29,endR[1]-15);
      ctx.globalAlpha=1;
    }
  }
  function drawPlane(){
    if(planeAlpha<.001)return;
    const pts=hull.map(p=>project(p[0],p[1],predict(p[0],p[1])));
    ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
    ctx.fillStyle=`rgba(40,100,129,${.115*planeAlpha})`;ctx.fill();ctx.strokeStyle=`rgba(40,100,129,${.3*planeAlpha})`;ctx.lineWidth=1;ctx.stroke();
    for(const r of [300,350,400,450,500,550,600,650,700]){
      const range=sliceRange(r);if(!range)continue;
      line(project(range[0],r,predict(range[0],r)),project(range[1],r,predict(range[1],r)),`rgba(40,100,129,${.18*planeAlpha})`);
    }
  }
  function conditionalLine(r,selected=false){
    const range=sliceRange(r);if(!range)return;
    const a=project(range[0],r,predict(range[0],r)),b=project(range[1],r,predict(range[1],r));
    line(a,b,selected?colors.wine:color(r,.65),selected?3:1.5,selected?[]:[5,4]);
    if(mode==='2d'&&!frame&&!selected){
      text(`${r} mm`,b[0]-2,b[1]-10,'right',width<500?10.5:12,color(r));
    }
  }
  function render(){
    geometry();ctx.clearRect(0,0,width,height);ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);
    drawAxes();drawPlane();for(const r of [350,500,650])conditionalLine(r);conditionalLine(Number(rain.value),true);
    if(planeAlpha>0&&residuals.checked){
      for(const d of data)line(project(d[1],d[2],d[3]),project(d[1],d[2],predict(d[1],d[2])),color(d[2],.38*planeAlpha),1);
    }
    projected=data.map(d=>({data:d,p:project(d[1],d[2],d[3])})).sort((a,b)=>a.p[2]-b.p[2]);
    for(const q of projected){
      ctx.beginPath();ctx.arc(q.p[0],q.p[1],hovered===q.data[0]?6:4,0,2*Math.PI);ctx.fillStyle=color(q.data[2],.88);ctx.fill();
      ctx.lineWidth=hovered===q.data[0]?2:1;ctx.strokeStyle=hovered===q.data[0]?colors.wine:'#fff';ctx.stroke();
    }
  }
  function updateEquation(){
    document.getElementById('rain-value').textContent=`${rain.value} mm`;
    document.getElementById('slice-equation').textContent=english
      ? `At ${rain.value} mm: fitted emissions = ${format(beta[0]+beta[2]*Number(rain.value),1)} + ${format(beta[1],2)} × nitrogen.`
      : `À ${rain.value} mm : émissions ajustées = ${format(beta[0]+beta[2]*Number(rain.value),1)} + ${format(beta[1],2)} × azote.`;
  }
  function viewState(){
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.view===mode));
    const is3d=mode==='3d';residuals.disabled=!is3d;azimuth.disabled=!is3d;elevation.disabled=!is3d;
    document.getElementById('orientation').hidden=!is3d;
    canvas.style.cursor=is3d?'grab':'default';canvas.style.touchAction=is3d?'none':'auto';
    if(mode==='2d')note.textContent=t('En 2D, la pluie est représentée par la couleur. Les droites correspondent à des quantités de pluie fixées, pas à des groupes de parcelles.', 'In 2D, colour represents rainfall. Each line corresponds to a fixed amount of rainfall, rather than a group of plots.');
    if(mode==='3d')note.textContent=t('Faites tourner le graphique avec la souris ou les deux curseurs. La droite choisie est une coupe du plan : pour une même pluie, l’association avec l’azote garde la même pente.', 'Rotate the graph with your mouse or the two sliders. The selected line is a slice through the plane: at any fixed rainfall level, the association with nitrogen has the same slope.');
    announceHeight();
  }
  function updateOrientation(){
    azimuth.value=Math.round(yaw*180/Math.PI);elevation.value=Math.round(tilt*180/Math.PI);
    document.getElementById('azimuth-value').textContent=`${azimuth.value}°`;
    document.getElementById('elevation-value').textContent=`${elevation.value}°`;
  }
  function changeView(target){
    if(target===mode)return;
    cancelAnimationFrame(frame);frame=0;mode=target;pointInfo.hidden=true;hovered=null;
    drag=null;
    const dest=target==='2d'?[0,0,0]:[...orientation3d,1];
    const start=[yaw,tilt,planeAlpha];viewState();
    const turn=[wrapAngle(dest[0]-start[0]),wrapAngle(dest[1]-start[1])];
    const finish=()=>{
      [yaw,tilt,planeAlpha]=dest;frame=0;
      // Un changement de vue interrompu ne remplace pas l'orientation 3D choisie.
      if(target==='3d')orientation3d=[wrapAngle(yaw),wrapAngle(tilt)];
      updateOrientation();render();
    };
    if(reducedMotion.matches){finish();return;}
    const t0=performance.now();
    const step=()=>{
      // Employer la même horloge : la timeline RAF d'une iframe hors écran peut être décalée.
      const t=clamp((performance.now()-t0)/1200,0,1),s=t*t*(3-2*t);
      yaw=wrapAngle(start[0]+turn[0]*s);tilt=wrapAngle(start[1]+turn[1]*s);planeAlpha=start[2]+(dest[2]-start[2])*s;
      updateOrientation();render();if(t<1)frame=requestAnimationFrame(step);else finish();
    };
    frame=requestAnimationFrame(step);
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;
    const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);render();
    announceHeight();
  }
  function announceHeight(){
    const bodyStyle=getComputedStyle(document.body);
    const height=Math.ceil(main.getBoundingClientRect().height
      + parseFloat(bodyStyle.paddingTop) + parseFloat(bodyStyle.paddingBottom));
    if(parent!==window&&height!==announcedHeight){
      announcedHeight=height;
      parent.postMessage({type:'session06-animation-height',height},location.origin);
    }
  }
  buttons.forEach(b=>b.addEventListener('click',()=>changeView(b.dataset.view)));
  rain.addEventListener('input',()=>{updateEquation();render();});
  residuals.addEventListener('change',render);
  for(const input of [azimuth,elevation])input.addEventListener('input',()=>{cancelAnimationFrame(frame);frame=0;planeAlpha=1;yaw=Number(azimuth.value)*Math.PI/180;tilt=Number(elevation.value)*Math.PI/180;orientation3d=[yaw,tilt];updateOrientation();render();});
  canvas.addEventListener('pointerdown',e=>{
    if(mode!=='3d')return;cancelAnimationFrame(frame);frame=0;planeAlpha=1;
    drag={x:e.clientX,y:e.clientY,yaw,tilt};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';pointInfo.hidden=true;
  });
  canvas.addEventListener('pointermove',e=>{
    const rect=canvas.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;
    if(drag){yaw=wrapAngle(drag.yaw+(e.clientX-drag.x)*.006);tilt=wrapAngle(drag.tilt-(e.clientY-drag.y)*.006);orientation3d=[yaw,tilt];updateOrientation();hovered=null;render();return;}
    let best=null,dist=13;
    for(const p of projected){const d=Math.hypot(p.p[0]-px,p.p[1]-py);if(d<dist){best=p;dist=d;}}
    hovered=best?best.data[0]:null;pointInfo.hidden=!best;
    if(best){const d=best.data;pointInfo.textContent=english
      ? `${d[0]} · nitrogen: ${format(d[1])} kg N/ha · rainfall: ${format(d[2])} mm · emissions: ${format(d[3])} kg CO₂e/ha`
      : `${d[0]} · azote : ${format(d[1])} kg N/ha · pluie : ${format(d[2])} mm · émissions : ${format(d[3])} kg CO₂e/ha`;
      pointInfo.style.left=`${clamp(px+12,4,width-pointInfo.offsetWidth-4)}px`;pointInfo.style.top=`${clamp(py+12,4,height-pointInfo.offsetHeight-4)}px`;}
    render();
  });
  for(const event of ['pointerup','pointercancel'])canvas.addEventListener(event,()=>{drag=null;canvas.style.cursor=mode==='3d'?'grab':'default';});
  canvas.addEventListener('pointerleave',()=>{if(!drag){hovered=null;pointInfo.hidden=true;render();}});
  new ResizeObserver(resize).observe(canvas.parentElement);
  new ResizeObserver(announceHeight).observe(main);
  window.addEventListener('load',announceHeight);
  document.fonts.ready.then(resize);
  updateEquation();viewState();resize();
  // Données accessibles aux contrôles de cohérence, sans modifier l'état du modèle.
  window.session06Regression={data,beta,hull,predict,sliceRange,get state(){return {mode,yaw,tilt,rain:Number(rain.value),residuals:residuals.checked};}};
})();
