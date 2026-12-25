// Gera as cenas ilustradas PROVISÓRIAS usadas enquanto não há fotos oficiais.
// Rodar: npm run cenas. Para usar fotos reais, veja docs/COMO-ATUALIZAR.md.
import sharp from "sharp";
import path from "node:path";

const DESTINO = path.resolve(import.meta.dirname, "../src/midia");
const escurecer = (hex, f) =>
  "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, "0")).join("");

let id = 0;
/** Pessoa de costas. Medidas proporcionais à altura `h`; `x` é o eixo e `y` o chão. Luz vem da direita. */
function pessoa({ x, y, h, pele, cabelo, estilo = "curto", roupa, baixo, saia, bracos = [], largura = 1, manga = "curta", passo = 0 }) {
  const u = (n) => n * h;
  const n = ++id;
  const om = 0.118 * largura;
  const yo = y - u(0.815), yq = y - u(0.47);
  const grad = (nome, cor) => `<linearGradient id="${nome}${n}" x1="0" x2="1"><stop offset="0" stop-color="${escurecer(cor, 0.72)}"/><stop offset=".55" stop-color="${cor}"/><stop offset="1" stop-color="${escurecer(cor, 1.14)}"/></linearGradient>`;
  let s = `<defs>${grad("r", roupa)}${grad("b", baixo ?? saia)}${grad("c", cabelo)}</defs>`;
  // pernas
  if (saia) {
    s += [-1, 1].map((l) => `<path d="M${x + l * u(0.035)} ${y - u(0.2)}L${x + l * u(0.035) + u(passo) * l} ${y - u(0.01)}" stroke="${escurecer(pele, 0.85)}" stroke-width="${u(0.036)}" stroke-linecap="round"/>`).join("");
    s += `<path d="M${x - u(0.08)} ${yq - u(0.04)}C${x - u(0.13)} ${y - u(0.3)} ${x - u(0.15)} ${y - u(0.2)} ${x - u(0.155)} ${y - u(0.13)}Q${x} ${y - u(0.095)} ${x + u(0.155)} ${y - u(0.13)}C${x + u(0.15)} ${y - u(0.2)} ${x + u(0.13)} ${y - u(0.3)} ${x + u(0.08)} ${yq - u(0.04)}Z" fill="url(#b${n})"/>`;
  } else {
    s += [-1, 1].map((l) => `<path d="M${x + l * u(0.045)} ${yq - u(0.02)}Q${x + l * u(0.055)} ${y - u(0.25)} ${x + l * u(0.05 + passo)} ${y - u(0.02)}" stroke="${l < 0 ? escurecer(baixo, 0.8) : baixo}" stroke-width="${u(0.088)}" stroke-linecap="round" fill="none"/>`).join("");
  }
  // pescoço
  s += `<rect x="${x - u(0.03)}" y="${y - u(0.875)}" width="${u(0.06)}" height="${u(0.08)}" rx="${u(0.02)}" fill="${escurecer(pele, 0.82)}"/>`;
  // tronco
  s += `<path d="M${x - u(0.035)} ${yo - u(0.018)}C${x - u(om * 0.7)} ${yo - u(0.008)} ${x - u(om)} ${yo + u(0.012)} ${x - u(om)} ${yo + u(0.06)}C${x - u(om * 0.86)} ${yo + u(0.16)} ${x - u(om * 0.8)} ${yo + u(0.22)} ${x - u(om * 0.86)} ${yq + u(0.02)}Q${x} ${yq + u(0.045)} ${x + u(om * 0.86)} ${yq + u(0.02)}C${x + u(om * 0.8)} ${yo + u(0.22)} ${x + u(om * 0.86)} ${yo + u(0.16)} ${x + u(om)} ${yo + u(0.06)}C${x + u(om)} ${yo + u(0.012)} ${x + u(om * 0.7)} ${yo - u(0.008)} ${x + u(0.035)} ${yo - u(0.018)}Q${x} ${yo + u(0.004)} ${x - u(0.035)} ${yo - u(0.018)}Z" fill="url(#r${n})"/>`;
  // dobras da roupa
  s += `<path d="M${x} ${yo + u(0.07)}Q${x - u(0.012)} ${yo + u(0.2)} ${x + u(0.004)} ${yq - u(0.02)}M${x - u(om * 0.5)} ${yq - u(0.05)}Q${x - u(0.02)} ${yq - u(0.02)} ${x + u(0.02)} ${yq - u(0.035)}" stroke="${escurecer(roupa, 0.72)}" stroke-width="${u(0.007)}" fill="none" opacity=".55" stroke-linecap="round"/>`;
  // braços: [lado, cotovelo, mão] em frações da altura a partir do ombro
  for (const [lado, cx, cy, mx, my] of bracos) {
    const ox = x + lado * u(om - 0.03), oy = yo + u(0.035);
    const c = [ox + u(cx), oy + u(cy)], m = [ox + u(mx), oy + u(my)];
    const tom = lado < 0 ? 0.8 : 1.06;
    const cor = escurecer(roupa, tom), corPele = escurecer(pele, tom);
    const longo = manga === "longa";
    s += `<path d="M${ox} ${oy}L${c}L${m}" stroke="${longo ? cor : corPele}" stroke-width="${u(longo ? 0.052 : 0.042)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    s += `<ellipse cx="${m[0]}" cy="${m[1]}" rx="${u(0.024)}" ry="${u(0.028)}" fill="${corPele}"/>`;
    if (!longo) s += `<path d="M${ox} ${oy}L${ox + (c[0] - ox) * 0.62} ${oy + (c[1] - oy) * 0.62}" stroke="${cor}" stroke-width="${u(0.062)}" stroke-linecap="round"/>`;
  }
  // cabeça
  const cyc = y - u(0.925), rx = u(0.052), ry = u(0.066);
  s += [-1, 1].map((l) => `<ellipse cx="${x + l * rx}" cy="${cyc + u(0.008)}" rx="${u(0.01)}" ry="${u(0.017)}" fill="${escurecer(pele, l < 0 ? 0.8 : 1.05)}"/>`).join("");
  s += `<ellipse cx="${x}" cy="${cyc}" rx="${rx}" ry="${ry}" fill="${pele}"/>`;
  const f = `fill="url(#c${n})"`;
  if (estilo === "crespo") s += `<path ${f} d="M${x - u(0.085)} ${cyc + u(0.03)}C${x - u(0.12)} ${cyc - u(0.07)} ${x - u(0.05)} ${cyc - u(0.115)} ${x} ${cyc - u(0.11)}C${x + u(0.055)} ${cyc - u(0.115)} ${x + u(0.115)} ${cyc - u(0.06)} ${x + u(0.085)} ${cyc + u(0.03)}C${x + u(0.06)} ${cyc + u(0.075)} ${x - u(0.06)} ${cyc + u(0.075)} ${x - u(0.085)} ${cyc + u(0.03)}Z"/>`;
  else if (estilo === "longo") s += `<path ${f} d="M${x - u(0.06)} ${cyc}C${x - u(0.065)} ${cyc - u(0.095)} ${x + u(0.065)} ${cyc - u(0.095)} ${x + u(0.06)} ${cyc}C${x + u(0.07)} ${cyc + u(0.09)} ${x + u(0.085)} ${cyc + u(0.17)} ${x + u(0.055)} ${cyc + u(0.225)}Q${x} ${cyc + u(0.25)} ${x - u(0.055)} ${cyc + u(0.225)}C${x - u(0.085)} ${cyc + u(0.17)} ${x - u(0.07)} ${cyc + u(0.09)} ${x - u(0.06)} ${cyc}Z"/>`;
  else {
    s += `<path ${f} d="M${x - u(0.056)} ${cyc + u(0.006)}C${x - u(0.066)} ${cyc - u(0.092)} ${x + u(0.066)} ${cyc - u(0.092)} ${x + u(0.056)} ${cyc + u(0.006)}C${x + u(0.05)} ${cyc + u(0.05)} ${x + u(0.03)} ${cyc + u(0.052)} ${x} ${cyc + u(0.05)}C${x - u(0.03)} ${cyc + u(0.052)} ${x - u(0.05)} ${cyc + u(0.05)} ${x - u(0.056)} ${cyc + u(0.006)}Z"/>`;
    if (estilo === "coque") s += `<ellipse ${f} cx="${x}" cy="${cyc - u(0.055)}" rx="${u(0.034)}" ry="${u(0.03)}"/>`;
  }
  return s;
}

const grao = (forca) => `<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 0 0 0 -.25"/></filter><rect width="100%" height="100%" filter="url(#g)" opacity="${forca}"/>`;
const svg = (w, h, corpo) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${corpo}</svg>`);

// 1. Grupo abraçado de costas, fim de tarde, serra ao fundo (cor)
function comunidade() {
  const W = 1760, H = 800;
  let s = `<defs><linearGradient id="ceu" x2="0" y2="1"><stop stop-color="#cfe0e6"/><stop offset=".55" stop-color="#f6e6cd"/><stop offset="1" stop-color="#f4cf9f"/></linearGradient><radialGradient id="sol" cx=".8" cy=".42" r=".5"><stop stop-color="#fff6dd"/><stop offset="1" stop-color="#fff6dd" stop-opacity="0"/></radialGradient><filter id="d"><feGaussianBlur stdDeviation="7"/></filter></defs>
  <rect width="${W}" height="${H}" fill="url(#ceu)"/><rect width="${W}" height="${H}" fill="url(#sol)"/>
  <path d="M-60 430L0 430C180 330 300 300 430 360C560 250 640 240 760 350C900 420 1010 330 1130 380C1290 420 1420 350 1760 410H1820V860H-60Z" fill="#b9bfae"/><path d="M-60 520L0 520C260 430 420 480 640 460C900 440 1120 520 1360 470C1520 450 1640 480 1760 470H1820V860H-60Z" fill="#8d9c7c"/><path d="M-60 610Q880 540 1820 600V860H-60Z" fill="#6f8158"/><g filter="url(#d)"><path d="M-60 430L0 430C180 330 300 300 430 360C560 250 640 240 760 350C900 420 1010 330 1130 380C1290 420 1420 350 1760 410H1820V860H-60Z" fill="#b9bfae"/><path d="M-60 520L0 520C260 430 420 480 640 460C900 440 1120 520 1360 470C1520 450 1640 480 1760 470H1820V860H-60Z" fill="#8d9c7c"/><path d="M-60 610Q880 540 1820 600V860H-60Z" fill="#6f8158"/></g>`;
  const y = 1290, base = { y };
  const abr = [[-1, -0.1, 0.045, -0.215, 0.0], [1, 0.1, 0.045, 0.215, 0.0]];
  const g = [
    { x: 215, h: 1000, pele: "#8a5a3c", cabelo: "#2a211d", roupa: "#d9a441", baixo: "#38424f" },
    { x: 470, h: 1060, pele: "#c98f69", cabelo: "#43291c", estilo: "longo", roupa: "#f2ebdd", baixo: "#53677d" },
    { x: 735, h: 1120, pele: "#5f3b27", cabelo: "#17110f", roupa: "#f26a12", baixo: "#2f3844", largura: 1.12 },
    { x: 1000, h: 960, pele: "#e0ae8a", cabelo: "#cfc9c0", estilo: "coque", roupa: "#7d93a0", baixo: "#544a44" },
    { x: 1250, h: 1050, pele: "#74492f", cabelo: "#1d1512", estilo: "crespo", roupa: "#54694a", baixo: "#39424c" },
    { x: 1510, h: 1000, pele: "#d6a17c", cabelo: "#6b4a30", roupa: "#e8d9c1", baixo: "#3b4653" },
  ];
  s += g.map((p, i) => pessoa({ ...base, ...p, manga: i % 2 ? "longa" : "curta", bracos: i % 2 ? abr : [] })).join("");
  return [svg(W, H, s + grao(0.16)), W, H];
}

// 2. Abraço de perto (preto e branco)
function abraco() {
  const W = 1760, H = 800;
  let s = `<defs><linearGradient id="f" x2="1" y2=".3"><stop stop-color="#e9e7e3"/><stop offset=".6" stop-color="#c9c6c1"/><stop offset="1" stop-color="#a3a09b"/></linearGradient><filter id="d"><feGaussianBlur stdDeviation="16"/></filter><filter id="d2"><feGaussianBlur stdDeviation="1.6"/></filter>
  <linearGradient id="ca" x2="1" y2=".25"><stop stop-color="#f7f5f1"/><stop offset=".6" stop-color="#dcd9d3"/><stop offset="1" stop-color="#a9a6a0"/></linearGradient>
  <linearGradient id="su" x2="1"><stop stop-color="#4b4845"/><stop offset="1" stop-color="#262422"/></linearGradient>
  <linearGradient id="pe" x2="0" y2="1"><stop stop-color="#a49c94"/><stop offset="1" stop-color="#766f69"/></linearGradient>
  <linearGradient id="ha" x2="1" y2=".6"><stop stop-color="#5a5652"/><stop offset="1" stop-color="#1b1918"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#f)"/><g filter="url(#d)" opacity=".5">`;
  [[640, 760], [1560, 860], [1690, 780], [800, 700]].forEach(([x, h], i) => (s += pessoa({ x, y: 1010, h, pele: "#8d8781", cabelo: "#5c5753", roupa: ["#8f8b86", "#77736f", "#a5a19b", "#a9a6a1"][i], baixo: "#6d6965", estilo: i % 2 ? "longo" : "curto" })));
  s += `</g><g filter="url(#d2)">
  <path d="M1210 800C1200 620 1230 430 1330 380C1440 350 1540 420 1570 540C1600 640 1600 720 1605 800Z" fill="url(#su)"/>
  <path d="M1235 395C1265 330 1330 300 1370 330L1400 420L1260 450Z" fill="#6f6863"/>
  <path d="M1222 262C1232 168 1330 128 1400 180C1462 226 1462 330 1420 384C1376 426 1290 420 1252 380C1226 350 1216 310 1222 262Z" fill="url(#ha)"/>
  <path d="M860 800C858 640 868 500 930 440C980 395 1060 386 1130 392C1230 400 1300 440 1322 540C1340 630 1335 720 1338 800Z" fill="url(#ca)"/>
  <path d="M1040 400C1036 360 1040 330 1046 310L1160 312C1158 350 1164 376 1180 398C1140 424 1080 424 1040 400Z" fill="#8b837c"/>
  <path d="M1012 232C1004 132 1072 84 1140 98C1206 112 1232 172 1220 250C1212 318 1180 356 1118 356C1056 354 1018 310 1012 232Z" fill="#978f87"/>
  <path d="M1008 236C992 118 1066 66 1142 80C1220 96 1244 168 1226 244C1218 290 1200 318 1180 330C1130 344 1070 340 1040 318C1020 296 1012 270 1008 236Z" fill="#2c2a28"/>
  <path d="M1090 470C1078 580 1090 690 1100 800M1240 700C1200 740 1170 770 1160 800M905 640C930 690 940 740 940 800" stroke="#aaa69f" stroke-width="7" fill="none" stroke-linecap="round" opacity=".65"/>
  <path d="M1345 470C1270 500 1190 520 1085 512" stroke="#3a3734" stroke-width="92" stroke-linecap="round" fill="none"/>
  <path d="M1096 512C1050 508 1010 500 985 492" stroke="url(#pe)" stroke-width="66" stroke-linecap="round" fill="none"/>
  <path d="M1000 470L926 452M990 490L908 484M992 508L914 514M1002 524L934 540" stroke="#968e86" stroke-width="21" stroke-linecap="round"/>
  <path d="M1375 690C1290 700 1200 690 1105 660" stroke="#2f2c2a" stroke-width="92" stroke-linecap="round" fill="none"/>
  <path d="M1112 662C1070 648 1040 636 1015 626" stroke="#857d76" stroke-width="66" stroke-linecap="round" fill="none"/>
  <path d="M1030 606L962 572M1018 622L940 602M1016 640L940 632M1024 656L960 660" stroke="#8b837b" stroke-width="21" stroke-linecap="round"/>
  </g>`;
  return [svg(W, H, s + grao(0.26)), W, H];
}

// 3. Gerações de mãos dadas no campo. A criança no ombro ultrapassa a moldura.
const PH = 1240, PCORTE = 385;
function familia(parte) {
  const d = (p) => pessoa(p);
  const chao = 1050;
  const pai = { x: 640, y: chao, h: 640, pele: "#6b4329", cabelo: "#1c1412", roupa: "#f1e8d6", baixo: "#3a4654", largura: 1.1, manga: "longa", passo: 0.02, bracos: [[-1, -0.07, -0.02, -0.035, -0.105], [1, 0.07, -0.02, 0.035, -0.105]] };
  const grupoPai =
    d(pai) +
    // criança sentada nos ombros
    `<path d="M598 540Q590 600 604 652M682 540Q690 600 676 652" stroke="#7a4e32" stroke-width="27" stroke-linecap="round" fill="none"/>` +
    d({ x: 640, y: 742, h: 440, pele: "#7a4e32", cabelo: "#241814", estilo: "crespo", roupa: "#ff6a00", baixo: "#ff6a00", bracos: [[-1, -0.13, -0.09, -0.2, -0.24], [1, 0.13, -0.09, 0.2, -0.24]] }).replace(/<path d="M[^"]*" stroke="[^"]*" stroke-width="38\.72"[^>]*>/g, "");

  if (parte === "recorte") return grupoPai;
  const mao = 0.33;
  return (
    d({ x: 390, y: chao + 6, h: 560, pele: "#c08a66", cabelo: "#3a241a", estilo: "longo", roupa: "#7f97a3", saia: "#efe3cf", passo: 0.01, bracos: [[-1, -0.05, 0.16, -0.11, mao], [1, 0.04, 0.16, 0.05, mao]] }) +
    d({ x: 235, y: chao + 14, h: 360, pele: "#b67f5b", cabelo: "#3a241a", estilo: "coque", roupa: "#e0b04a", saia: "#e0b04a", passo: 0.02, bracos: [[-1, -0.07, 0.13, -0.14, 0.25], [1, 0.1, 0.04, 0.2, -0.05]] }) +
    grupoPai +
    d({ x: 1420, y: chao - 8, h: 540, pele: "#e2b594", cabelo: "#ddd8d0", estilo: "coque", roupa: "#f07a2a", saia: "#5a5f63", bracos: [[-1, -0.05, 0.15, -0.08, 0.3], [1, 0.05, 0.16, 0.1, mao]] }) +
    d({ x: 1600, y: chao - 4, h: 590, pele: "#d5a382", cabelo: "#c9c5be", roupa: "#5d7355", baixo: "#8c7a62", manga: "longa", bracos: [[-1, -0.045, 0.16, -0.075, 0.33], [1, 0.05, 0.17, 0.09, mao]] }) +
    d({ x: 1780, y: chao + 4, h: 575, pele: "#54331f", cabelo: "#15100e", estilo: "crespo", roupa: "#ecdcc0", baixo: "#2f3a48", passo: 0.015, bracos: [[-1, -0.05, 0.16, -0.08, mao], [1, 0.05, 0.16, 0.06, 0.31]] })
  );
}
function campo() {
  const W = 2640;
  let s = `<defs><linearGradient id="gr" x2="0" y2="1"><stop stop-color="#9fb06a"/><stop offset=".5" stop-color="#7d9a4d"/><stop offset="1" stop-color="#54752f"/></linearGradient><linearGradient id="cc" x2="0" y2="1"><stop stop-color="#dfe9e6"/><stop offset="1" stop-color="#f3ead2"/></linearGradient><filter id="d"><feGaussianBlur stdDeviation="8"/></filter><filter id="mato" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035 .22" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .3  0 0 0 0 .1  0 1.5 0 0 -.62"/></filter></defs>
  <rect width="${W}" height="${PH}" fill="url(#cc)"/>
  <path d="M-60 640H0C300 560 520 600 800 570C1200 540 1400 620 1800 570C2200 530 2400 580 2640 560H2700V1300H-60Z" fill="#b3bf98"/><path d="M-60 730Q600 660 1300 700T2700 660V1300H-60Z" fill="url(#gr)"/><g filter="url(#d)"><path d="M-60 640H0C300 560 520 600 800 570C1200 540 1400 620 1800 570C2200 530 2400 580 2640 560H2700V1300H-60Z" fill="#b3bf98"/><path d="M-60 730Q600 660 1300 700T2700 660V1300H-60Z" fill="url(#gr)"/></g>
  <svg y="700" width="${W}" height="540"><rect width="100%" height="100%" filter="url(#mato)" opacity=".75"/></svg>`;
  for (const [x, w] of [[235, 80], [390, 120], [640, 150], [1420, 120], [1600, 130], [1780, 125]]) s += `<ellipse cx="${x - w * 0.9}" cy="1062" rx="${w * 1.5}" ry="15" fill="#33491d" opacity=".42" filter="url(#d)"/>`;
  return svg(W, PH, s + familia() + grao(0.15));
}

const salvar = (nome, buf, corte) => {
  let i = sharp(buf);
  if (corte) i = i.extract(corte);
  return i.webp({ quality: 88 }).toFile(path.join(DESTINO, nome));
};
const [c] = comunidade(), [a] = abraco();
await salvar("provisoria-comunidade.webp", c);
await sharp(a).grayscale().webp({ quality: 88 }).toFile(path.join(DESTINO, "provisoria-encontro.webp"));
await salvar("provisoria-geracoes.webp", campo(), { left: 0, top: PCORTE, width: 2640, height: PH - PCORTE });
await salvar("provisoria-geracoes-recorte.webp", svg(2640, PH, familia("recorte")));
console.log("Cenas provisórias geradas em src/midia");
