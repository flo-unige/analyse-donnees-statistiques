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
    <h2>Which line best describes the data?</h2>
    <p class="intro">All these lines pass through the centre of the scatterplot, so their residuals sum to approximately zero. Adjust the slope and see what really sets the lines apart.</p>
    <div class="controls">
      <div class="control"><label for="slope">Slope: <output id="slope-value">2.50</output></label><input id="slope" type="range" min="1" max="6" step="0.01" value="2.5"></div>
      <button type="button" class="candidate" data-value="2.5" aria-pressed="true">Line A</button>
      <button type="button" class="candidate" data-value="5" aria-pressed="false">Line B</button>
      <button type="button" class="candidate" data-value="3.83" aria-pressed="false">OLS minimum</button>
    </div>
    <div class="metrics" aria-live="polite">
      <div class="metric"><span>Sum of residuals</span><strong id="sum-res">0</strong><span>kg CO₂e/ha</span></div>
      <div class="metric"><span>Sum of squared residuals</span><strong id="sse">—</strong><span>(thousands of squared units)</span></div>
      <div class="metric"><span>Intercept</span><strong id="intercept">—</strong><span>kg CO₂e/ha</span></div>
    </div>
    <div class="plot-wrap" id="plot"></div>
    <div class="explanation" id="ols-explanation">The sum of the signed residuals cannot distinguish between these lines: positive and negative residuals cancel out.</div>`;
  const slider = document.getElementById("slope");
  const draw = () => {
    const b1 = Number(slider.value), b0 = yBar-b1*xBar;
    document.getElementById("slope-value").textContent = b1.toLocaleString("en-GB", {minimumFractionDigits:2, maximumFractionDigits:2});
    const {svg,px,py} = baseSvg("Residuals for an adjustable line", "A scatterplot of 60 plots with an adjustable line and vertical segments showing the residuals.", "Nitrogen input (kg N/ha)", "Emissions (kg CO₂e/ha)");
    data.forEach(d => svg.append(el("line", {x1:px(d.x), x2:px(d.x), y1:py(d.y), y2:py(b0+b1*d.x), class:"residual"})));
    line(svg,px,py,70,210,x=>b0+b1*x);
    points(svg,px,py);
    document.getElementById("plot").replaceChildren(svg);
    const residuals = data.map(d => d.y-(b0+b1*d.x));
    const sum = residuals.reduce((s,v)=>s+v,0);
    const sse = residuals.reduce((s,v)=>s+v*v,0);
    document.getElementById("sum-res").textContent = Math.abs(sum)<0.1 ? "≈ 0" : sum.toFixed(1);
    document.getElementById("sse").textContent = (sse/1000).toLocaleString("en-GB", {maximumFractionDigits:1});
    document.getElementById("intercept").textContent = b0.toLocaleString("en-GB", {maximumFractionDigits:1});
    const isOls = Math.abs(b1-3.834)<0.01;
    document.getElementById("ols-explanation").innerHTML = isOls
      ? `<strong>Minimum reached.</strong> Of all these lines, the OLS line has the smallest sum of squared residuals: about 520.7 thousand squared units.`
      : `The signed residuals still cancel out. Their sum of squares, however, changes with the line: try to find the lowest value.`;
    setPressed(".candidate", slider.value);
    announceHeight();
  };
  slider.addEventListener("input", () => { document.querySelectorAll(".candidate").forEach(b=>b.setAttribute("aria-pressed","false")); draw(); });
  document.querySelectorAll(".candidate").forEach(b => b.addEventListener("click", () => { slider.value=b.dataset.value; setPressed(".candidate", b.dataset.value); draw(); }));
  draw();
}

renderOls();
window.addEventListener("message", event => {
  if (event.data && event.data.type === "session6-measure") announceHeight();
});
new ResizeObserver(announceHeight).observe(document.body);
window.addEventListener("load", announceHeight);
