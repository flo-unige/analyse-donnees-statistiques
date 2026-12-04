const data = [
  {p:"P01",x:142.0,r:654.6,y:914.2},{p:"P02",x:94.7,r:285.6,y:500.1},{p:"P03",x:122.1,r:451.5,y:587.9},{p:"P04",x:193.9,r:653.3,y:1052.0},{p:"P05",x:165.6,r:670.4,y:958.9},
  {p:"P06",x:162.8,r:393.8,y:742.9},{p:"P07",x:105.7,r:355.3,y:606.5},{p:"P08",x:179.4,r:546.3,y:827.7},{p:"P09",x:153.5,r:631.1,y:884.2},{p:"P10",x:151.1,r:696.5,y:853.2},
  {p:"P11",x:176.3,r:653.1,y:871.1},{p:"P12",x:102.9,r:357.3,y:469.1},{p:"P13",x:120.4,r:290.6,y:516.0},{p:"P14",x:92.5,r:436.4,y:659.0},{p:"P15",x:131.2,r:403.5,y:686.9},
  {p:"P16",x:141.2,r:376.7,y:809.0},{p:"P17",x:139.8,r:702.4,y:893.2},{p:"P18",x:89.1,r:349.5,y:455.8},{p:"P19",x:121.4,r:435.5,y:572.9},{p:"P20",x:148.8,r:631.3,y:770.6},
  {p:"P21",x:155.6,r:641.0,y:920.0},{p:"P22",x:138.8,r:324.0,y:651.7},{p:"P23",x:176.0,r:727.3,y:899.1},{p:"P24",x:108.6,r:316.2,y:657.9},{p:"P25",x:165.0,r:668.1,y:824.9},
  {p:"P26",x:159.8,r:591.2,y:809.7},{p:"P27",x:109.9,r:530.1,y:750.7},{p:"P28",x:105.6,r:475.6,y:669.6},{p:"P29",x:188.2,r:566.4,y:847.3},{p:"P30",x:148.7,r:532.9,y:678.9},
  {p:"P31",x:126.4,r:373.4,y:691.7},{p:"P32",x:128.0,r:601.2,y:601.3},{p:"P33",x:160.1,r:681.7,y:825.5},{p:"P34",x:172.8,r:527.5,y:682.5},{p:"P35",x:160.6,r:587.5,y:902.0},
  {p:"P36",x:151.4,r:645.9,y:943.0},{p:"P37",x:118.2,r:518.6,y:706.7},{p:"P38",x:150.4,r:498.7,y:694.7},{p:"P39",x:153.6,r:565.3,y:744.1},{p:"P40",x:150.9,r:421.5,y:710.0},
  {p:"P41",x:164.3,r:448.0,y:863.4},{p:"P42",x:110.3,r:608.7,y:666.8},{p:"P43",x:178.7,r:668.3,y:943.4},{p:"P44",x:141.3,r:454.9,y:576.6},{p:"P45",x:105.9,r:481.0,y:704.9},
  {p:"P46",x:83.5,r:332.7,y:461.4},{p:"P47",x:165.4,r:732.2,y:890.8},{p:"P48",x:180.9,r:656.7,y:953.3},{p:"P49",x:120.3,r:502.3,y:576.7},{p:"P50",x:110.5,r:375.6,y:631.7},
  {p:"P51",x:113.6,r:470.1,y:702.8},{p:"P52",x:103.6,r:508.4,y:569.2},{p:"P53",x:98.7,r:426.2,y:721.5},{p:"P54",x:162.6,r:535.8,y:767.1},{p:"P55",x:106.5,r:547.2,y:431.1},
  {p:"P56",x:123.2,r:516.6,y:675.3},{p:"P57",x:87.2,r:295.9,y:511.1},{p:"P58",x:165.9,r:558.1,y:716.8},{p:"P59",x:156.1,r:514.0,y:595.6},{p:"P60",x:195.9,r:699.3,y:846.3}
];

const root = document.getElementById("animation-root");
const mode = new URLSearchParams(window.location.search).get("animation") || "moindres-carres";
const SVG_NS = "http://www.w3.org/2000/svg";
const W = 820, H = 460, M = {top: 24, right: 28, bottom: 68, left: 82};
const xBar = data.reduce((s,d) => s+d.x, 0) / data.length;
const yBar = data.reduce((s,d) => s+d.y, 0) / data.length;

function el(name, attrs = {}, text = "") {
  const node = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([k,v]) => node.setAttribute(k, v));
  if (text) node.textContent = text;
  return node;
}

function scale(domainMin, domainMax, rangeMin, rangeMax) {
  return value => rangeMin + (value-domainMin) * (rangeMax-rangeMin) / (domainMax-domainMin);
}

function baseSvg(titleText, description, xLabel, yLabel, xDomain=[70,210], yDomain=[350,1100]) {
  const svg = el("svg", {viewBox:`0 0 ${W} ${H}`, role:"img", "aria-labelledby":"svg-title svg-desc"});
  svg.append(el("title", {id:"svg-title"}, titleText));
  svg.append(el("desc", {id:"svg-desc"}, description));
  const px = scale(xDomain[0], xDomain[1], M.left, W-M.right);
  const py = scale(yDomain[0], yDomain[1], H-M.bottom, M.top);
  const xTicks = [xDomain[0], ...Array.from({length:4}, (_,i)=>xDomain[0]+(i+1)*(xDomain[1]-xDomain[0])/5), xDomain[1]];
  const yTicks = [yDomain[0], ...Array.from({length:4}, (_,i)=>yDomain[0]+(i+1)*(yDomain[1]-yDomain[0])/5), yDomain[1]];
  yTicks.forEach(v => {
    svg.append(el("line", {x1:M.left, x2:W-M.right, y1:py(v), y2:py(v), class:"grid"}));
    svg.append(el("text", {x:M.left-10, y:py(v)+4, "text-anchor":"end", class:"tick-label"}, Math.round(v).toString()));
  });
  xTicks.forEach(v => {
    svg.append(el("line", {x1:px(v), x2:px(v), y1:M.top, y2:H-M.bottom, class:"grid"}));
    svg.append(el("text", {x:px(v), y:H-M.bottom+23, "text-anchor":"middle", class:"tick-label"}, Math.round(v).toString()));
  });
  svg.append(el("line", {x1:M.left, x2:W-M.right, y1:H-M.bottom, y2:H-M.bottom, class:"axis"}));
  svg.append(el("line", {x1:M.left, x2:M.left, y1:M.top, y2:H-M.bottom, class:"axis"}));
  svg.append(el("text", {x:(M.left+W-M.right)/2, y:H-18, "text-anchor":"middle", class:"axis-label"}, xLabel));
  const yl = el("text", {x:18, y:(M.top+H-M.bottom)/2, transform:`rotate(-90 18 ${(M.top+H-M.bottom)/2})`, "text-anchor":"middle", class:"axis-label"}, yLabel);
  svg.append(yl);
  return {svg, px, py};
}

function points(svg, px, py, className = () => "point") {
  data.forEach(d => {
    const c = el("circle", {cx:px(d.x), cy:py(d.y), r:4.5, class:className(d)});
    c.append(el("title", {}, `${d.p} : ${d.x} kg N/ha, ${d.y} kg CO₂e/ha`));
    svg.append(c);
  });
}

function line(svg, px, py, x1, x2, predict, className="fit-line") {
  svg.append(el("line", {x1:px(x1), y1:py(predict(x1)), x2:px(x2), y2:py(predict(x2)), class:className}));
}

function setPressed(selector, active) {
  document.querySelectorAll(selector).forEach(b => b.setAttribute("aria-pressed", b.dataset.value === active ? "true" : "false"));
}

function announceHeight() {
  const bodyStyle = getComputedStyle(document.body);
  const height = Math.ceil(root.getBoundingClientRect().height
    + parseFloat(bodyStyle.paddingTop) + parseFloat(bodyStyle.paddingBottom));
  parent.postMessage({type:"session6-height", height}, "*");
}

function renderOls() {
  root.classList.add("ols-animation");
  root.innerHTML = `
    <h2>Quelle droite décrit le mieux le nuage ?</h2>
    <p class="intro">Toutes les droites proposées passent par le centre du nuage : la somme des résidus est donc proche de zéro. Déplacez la pente et observez ce qui distingue réellement les droites.</p>
    <div class="controls">
      <div class="control"><label for="slope">Pente : <output id="slope-value">2,50</output></label><input id="slope" type="range" min="1" max="6" step="0.01" value="2.5"></div>
      <button type="button" class="candidate" data-value="2.5" aria-pressed="true">Droite A</button>
      <button type="button" class="candidate" data-value="5" aria-pressed="false">Droite B</button>
      <button type="button" class="candidate" data-value="3.83" aria-pressed="false">Minimum OLS</button>
    </div>
    <div class="metrics" aria-live="polite">
      <div class="metric"><span>Somme des résidus</span><strong id="sum-res">0</strong><span>kg CO₂e/ha</span></div>
      <div class="metric"><span>Somme des résidus au carré</span><strong id="sse">—</strong><span>(milliers d’unités²)</span></div>
      <div class="metric"><span>Ordonnée à l’origine</span><strong id="intercept">—</strong><span>kg CO₂e/ha</span></div>
    </div>
    <div class="plot-wrap" id="plot"></div>
    <div class="explanation" id="ols-explanation">La somme signée ne permet pas de départager ces droites : les résidus positifs et négatifs se compensent.</div>`;
  const slider = document.getElementById("slope");
  const draw = () => {
    const b1 = Number(slider.value), b0 = yBar-b1*xBar;
    document.getElementById("slope-value").textContent = b1.toLocaleString("fr-CH", {minimumFractionDigits:2, maximumFractionDigits:2});
    const {svg,px,py} = baseSvg("Résidus pour une droite réglable", "Nuage de 60 parcelles, droite réglable et segments verticaux représentant les résidus.", "Apport d’azote (kg N/ha)", "Émissions (kg CO₂e/ha)");
    data.forEach(d => svg.append(el("line", {x1:px(d.x), x2:px(d.x), y1:py(d.y), y2:py(b0+b1*d.x), class:"residual"})));
    line(svg,px,py,70,210,x=>b0+b1*x);
    points(svg,px,py);
    document.getElementById("plot").replaceChildren(svg);
    const residuals = data.map(d => d.y-(b0+b1*d.x));
    const sum = residuals.reduce((s,v)=>s+v,0);
    const sse = residuals.reduce((s,v)=>s+v*v,0);
    document.getElementById("sum-res").textContent = Math.abs(sum)<0.1 ? "≈ 0" : sum.toFixed(1);
    document.getElementById("sse").textContent = (sse/1000).toLocaleString("fr-CH", {maximumFractionDigits:1});
    document.getElementById("intercept").textContent = b0.toLocaleString("fr-CH", {maximumFractionDigits:1});
    const isOls = Math.abs(b1-3.834)<0.01;
    document.getElementById("ols-explanation").innerHTML = isOls
      ? `<strong>Minimum atteint.</strong> Parmi toutes ces droites, la droite OLS rend minimale la somme des carrés : environ 520,7 milliers d’unités².`
      : `Les écarts signés se compensent encore. En revanche, leur somme au carré change avec la droite : cherchez la valeur la plus petite.`;
    setPressed(".candidate", slider.value);
    announceHeight();
  };
  slider.addEventListener("input", () => { document.querySelectorAll(".candidate").forEach(b=>b.setAttribute("aria-pressed","false")); draw(); });
  document.querySelectorAll(".candidate").forEach(b => b.addEventListener("click", () => { slider.value=b.dataset.value; setPressed(".candidate", b.dataset.value); draw(); }));
  draw();
}

function renderR2() {
  root.innerHTML = `
    <h2>Du modèle « moyenne » à la variation expliquée</h2>
    <p class="intro">Les carrés matérialisent les écarts au carré. Comparez une prédiction identique pour toutes les parcelles à la droite des moindres carrés.</p>
    <div class="controls">
      <button type="button" class="r2-mode" data-value="mean" aria-pressed="true">1. Prédire la moyenne</button>
      <button type="button" class="r2-mode" data-value="ols" aria-pressed="false">2. Utiliser la droite OLS</button>
    </div>
    <div class="plot-wrap" id="plot"></div>
    <div class="metrics" aria-live="polite">
      <div class="metric"><span>Variation totale</span><strong>1 292,8</strong><span>milliers d’unités²</span></div>
      <div class="metric"><span>Variation restant dans les résidus</span><strong id="remaining">1 292,8</strong><span>milliers d’unités²</span></div>
      <div class="metric"><span>R²</span><strong id="r2-value">0,000</strong><span>part expliquée</span></div>
    </div>
    <div id="bar-area"></div>
    <div class="explanation" id="r2-explanation">Avec la moyenne seule, toute la variation autour de la moyenne reste inexpliquée par l’azote.</div>`;
  let current="mean";
  const highlighted = new Set([1,3,8,14,18,23,31,36,43,50,54,59]);
  const draw = () => {
    const predict = current === "mean" ? () => yBar : x => 194.6904+3.834154*x;
    const {svg,px,py} = baseSvg("Carrés des écarts", "Des carrés représentent géométriquement les écarts au carré autour de la moyenne ou de la droite OLS.", "Apport d’azote (kg N/ha)", "Émissions (kg CO₂e/ha)");
    if (current === "mean") svg.append(el("line", {x1:M.left, x2:W-M.right, y1:py(yBar), y2:py(yBar), class:"mean-line"}));
    else line(svg,px,py,70,210,predict);
    data.forEach((d,i) => {
      svg.append(el("line", {x1:px(d.x), x2:px(d.x), y1:py(d.y), y2:py(predict(d.x)), class:"residual"}));
      if (highlighted.has(i)) {
        const side = Math.min(72, Math.abs(py(d.y)-py(predict(d.x))));
        const top = Math.min(py(d.y), py(predict(d.x)));
        const startX = Math.min(W-M.right-side, px(d.x)+5);
        svg.append(el("rect", {x:startX, y:top, width:side, height:side, class:"residual-square"}));
      }
    });
    points(svg,px,py);
    document.getElementById("plot").replaceChildren(svg);
    if (current === "mean") {
      document.getElementById("remaining").textContent="1 292,8";
      document.getElementById("r2-value").textContent="0,000";
      document.getElementById("bar-area").innerHTML="";
      document.getElementById("r2-explanation").textContent="Avec la moyenne seule, toute la variation autour de la moyenne reste inexpliquée par l’azote.";
    } else {
      document.getElementById("remaining").textContent="520,7";
      document.getElementById("r2-value").textContent="0,597";
      document.getElementById("bar-area").innerHTML=`<p><strong>Variation totale = variation expliquée + variation résiduelle</strong></p><div class="variation-bar" role="img" aria-label="59,7 pour cent de variation expliquée et 40,3 pour cent de variation résiduelle"><div class="variation-explained">59,7 % expliquée</div><div class="variation-residual">40,3 % résiduelle</div></div>`;
      document.getElementById("r2-explanation").innerHTML="La droite réduit la somme des carrés de 1 292,8 à 520,7 milliers d’unités². La réduction relative est <strong>R² = 0,597</strong>.";
    }
    setPressed(".r2-mode", current);
    announceHeight();
  };
  document.querySelectorAll(".r2-mode").forEach(b=>b.addEventListener("click",()=>{current=b.dataset.value; draw();}));
  draw();
}

function renderDiagnostics() {
  const states = {
    ok:{label:"Sans motif net", x:"Valeurs ajustées (kg CO₂e/ha)", y:"Résidus (kg CO₂e/ha)", text:"Un nuage sans structure marquée est compatible avec la linéarité et une variance à peu près constante.", make:i=>({x:470+i*18,y:[-22,18,-35,10,31,-12,25,-27,8,37,-18,15,-30,20,2,-14,29,-8,13,-24][i]})},
    curve:{label:"Courbure", x:"Valeurs ajustées (kg CO₂e/ha)", y:"Résidus (kg CO₂e/ha)", text:"La forme en U signale qu’une droite laisse une structure systématique : la relation moyenne n’est probablement pas linéaire.", make:i=>{const x=470+i*18; return {x,y:0.0022*(x-640)**2-42+[0,8,-6,5,-7,4][i%6]};}},
    fan:{label:"Éventail", x:"Valeurs ajustées (kg CO₂e/ha)", y:"Résidus (kg CO₂e/ha)", text:"La dispersion augmente avec le niveau ajusté : l’hypothèse de variance constante, ou homoscédasticité, est mise en doute.", make:i=>{const x=470+i*18,amp=10+(i/19)*75; return {x,y:(i%2?1:-1)*amp*(0.45+((i*7)%10)/18)};}},
    influence:{label:"Point influent", x:"Apport d’azote (kg N/ha)", y:"Émissions (kg CO₂e/ha)", text:"Le point éloigné horizontalement possède un fort levier et change fortement la pente. Il faut vérifier l’observation et comparer l’analyse avec et sans ce point.", influence:true},
    dependence:{label:"Dépendance", x:"Ordre d’observation", y:"Résidus", text:"Des séquences positives puis négatives peuvent révéler une dépendance temporelle, spatiale ou par groupe. L’indépendance se juge aussi grâce au plan d’échantillonnage.", dependence:true, make:i=>({x:i+1,y:55*Math.sin(i/3.2)+[8,-5,3,-7,6][i%5]})}
  };
  root.innerHTML = `
    <h2>Lire un graphique de diagnostic</h2>
    <p class="intro">Un diagnostic ne « prouve » pas qu’un modèle est correct. Il cherche surtout des motifs incompatibles avec l’histoire racontée par la droite.</p>
    <div class="controls">${Object.entries(states).map(([k,v])=>`<button type="button" class="diag-mode" data-value="${k}" aria-pressed="${k==='ok'}">${v.label}</button>`).join("")}</div>
    <div class="plot-wrap" id="plot"></div>
    <div class="explanation" id="diag-explanation"></div>`;
  let current="ok";
  const draw = () => {
    const s=states[current];
    if (s.influence) {
      const {svg,px,py}=baseSvg("Effet d’un point à fort levier", "Un nuage et deux droites montrent comment un point éloigné horizontalement modifie la pente.", s.x, s.y, [70,250], [350,1120]);
      points(svg,px,py);
      line(svg,px,py,70,210,x=>194.69+3.834*x,"simple-line");
      line(svg,px,py,70,250,x=>322+2.89*x,"fit-line");
      const q=el("circle",{cx:px(240),cy:py(520),r:7,class:"influential"}); q.append(el("title",{},"Point hypothétique à fort levier")); svg.append(q);
      document.getElementById("plot").replaceChildren(svg);
    } else {
      const xDomain=s.dependence?[0,21]:[450,830], yDomain=[-115,115];
      const {svg,px,py}=baseSvg(s.label, s.text, s.x, s.y, xDomain, yDomain);
      svg.append(el("line",{x1:M.left,x2:W-M.right,y1:py(0),y2:py(0),class:"zero-line"}));
      Array.from({length:20},(_,i)=>s.make(i)).forEach(d=>svg.append(el("circle",{cx:px(d.x),cy:py(d.y),r:5,class:"diagnostic-point"})));
      document.getElementById("plot").replaceChildren(svg);
    }
    document.getElementById("diag-explanation").innerHTML=`<strong>${s.label}.</strong> ${s.text}`;
    setPressed(".diag-mode", current);
    announceHeight();
  };
  document.querySelectorAll(".diag-mode").forEach(b=>b.addEventListener("click",()=>{current=b.dataset.value;draw();}));
  draw();
}

function renderConfounding() {
  root.innerHTML = `
    <h2>Relation simple ou relation conditionnelle ?</h2>
    <p class="intro">Les parcelles les plus arrosées reçoivent aussi, dans ce jeu fictif, davantage d’azote. Choisissez un niveau de précipitations et comparez la pente brute à la pente conditionnelle.</p>
    <div class="legend" aria-label="Légende des précipitations"><span><i class="swatch low"></i> moins de 420 mm</span><span><i class="swatch mid"></i> 420 à 599 mm</span><span><i class="swatch high"></i> 600 mm ou plus</span></div>
    <div class="controls"><div class="control"><label for="rain">Précipitations maintenues constantes : <output id="rain-value">500</output> mm</label><input id="rain" type="range" min="300" max="720" step="10" value="500"></div></div>
    <div class="plot-wrap" id="plot"></div>
    <div class="metrics">
      <div class="metric"><span>Régression simple</span><strong>+38,3</strong><span>kg CO₂e/ha pour +10 kg N/ha</span></div>
      <div class="metric"><span>Régression multiple</span><strong>+24,4</strong><span>à précipitations identiques</span></div>
      <div class="metric"><span>R²</span><strong>0,597 → 0,692</strong><span>sans devenir une preuve causale</span></div>
    </div>
    <div class="explanation" id="conf-explanation"></div>`;
  const slider=document.getElementById("rain");
  const draw=()=>{
    const rain=Number(slider.value);
    document.getElementById("rain-value").textContent=rain.toLocaleString("fr-CH");
    const {svg,px,py}=baseSvg("Pente simple et pente conditionnelle", "Les points sont colorés selon les précipitations. Une droite simple et une droite à précipitations fixées ont des pentes différentes.", "Apport d’azote (kg N/ha)", "Émissions (kg CO₂e/ha)");
    line(svg,px,py,70,210,x=>194.6904+3.834154*x,"simple-line");
    line(svg,px,py,70,210,x=>134.9457+2.442356*x+0.488369*rain,"fit-line");
    points(svg,px,py,d=>`point ${d.r<420?'rain-low':d.r<600?'rain-mid':'rain-high'}`);
    svg.append(el("text",{x:px(201),y:py(194.6904+3.834154*201)-10,"text-anchor":"end",class:"tick-label"},"pente simple"));
    svg.append(el("text",{x:px(201),y:py(134.9457+2.442356*201+0.488369*rain)+18,"text-anchor":"end",class:"tick-label"},"pente conditionnelle"));
    document.getElementById("plot").replaceChildren(svg);
    document.getElementById("conf-explanation").innerHTML=`À <strong>${rain} mm</strong> de précipitations, le modèle multiple compare des parcelles situées sur la même droite. Déplacer le curseur change le niveau de la droite, pas l’interprétation de sa pente : <strong>+2,44 kg CO₂e/ha par kg N/ha</strong>.`;
    announceHeight();
  };
  slider.addEventListener("input",draw);
  draw();
}

if (mode === "r2") renderR2();
else if (mode === "diagnostics") renderDiagnostics();
else if (mode === "confusion") renderConfounding();
else renderOls();

window.addEventListener("message", event => {
  if (event.data && event.data.type === "session6-measure") announceHeight();
});
new ResizeObserver(announceHeight).observe(document.body);
window.addEventListener("load", announceHeight);
