// カードのイラスト（オリジナルのSVG）。class="pop/grow/draw" とdelay(--d)でアニメーションします。
// 絵の色は、アプリごとに js/config.js の APP.fig に書く（D=いちばん濃い色、TL=メイン、PK=差し色、GD=3つ目の色、L1・L2=うすい色）。
// 小さな文字には、読みやすい濃い色（TLt・PKt・GDt）を使う
const FIG=(()=>{
 const {D,TL,PK,GD,TLt,PKt,GDt,L1,L2}=APP.fig;
 const svg=(label,inner,h=170)=>`<svg class="fig-svg" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${inner}</svg>`;
 const tx=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${o}>${t}</text>`;
 const d=s=>`style="--d:${s}s"`;
 const person=(x,y,c,s=1,cls='pop',dl=0)=>`<g class="${cls}" ${d(dl)}><circle cx="${x}" cy="${y}" r="${11*s}" fill="${c}"/><rect x="${x-15*s}" y="${y+14*s}" width="${30*s}" height="${30*s}" rx="${13*s}" fill="${c}"/></g>`;
 return {
 slip:()=>svg('月給22万円から社会保険料・住民税・所得税が引かれ、手取りが約17.5万円になる図',
  tx(20,26,'額面 22万円','class="lb"')+
  `<rect class="grow" x="20" y="34" width="280" height="22" rx="11" fill="${TL}" opacity=".35"/>`+
  tx(20,86,'引かれたあと','class="lb"')+
  `<rect class="grow" ${d(.4)} x="20" y="94" width="220" height="22" rx="4" fill="${D}"/>`+
  `<rect class="grow" ${d(.8)} x="241" y="94" width="40" height="22" fill="${TL}"/>`+
  `<rect class="grow" ${d(1.1)} x="282" y="94" width="12" height="22" fill="${PK}"/>`+
  `<rect class="grow" ${d(1.3)} x="295" y="94" width="6" height="22" fill="${GD}"/>`+
  `<g class="pop" ${d(1.6)}>`+tx(20,142,'手取り 約17.5万円','class="big2"')+`</g>`+
  `<g class="pop" ${d(1.8)} text-anchor="end">`+tx(300,134,'社会保険料 3.2万','class="sm" fill="'+TLt+'"')+tx(300,150,'住民税 0.8万','class="sm" fill="'+PKt+'"')+tx(300,166,'所得税 0.5万','class="sm" fill="'+GDt+'"')+`</g>`,176),
 shaho:()=>{const it=[[60,TL,'健康保険','病院代3割'],[160,GD,'厚生年金','老後・障害'],[260,PK,'雇用保険','失業・育休']];
  return svg('社会保険料の中身：健康保険、厚生年金、雇用保険',it.map(([x,c,a,b],i)=>`<g class="pop" ${d(i*.25)}><circle cx="${x}" cy="62" r="40" fill="${c}" opacity=".18"/><circle cx="${x}" cy="62" r="28" fill="${c}"/>`+
  (i===0?`<path d="M${x-5} 48h10v9h9v10h-9v9h-10v-9h-9v-10h9z" fill="#fff"/>`:i===1?`<ellipse cx="${x}" cy="72" rx="13" ry="5" fill="#fff"/><ellipse cx="${x}" cy="64" rx="13" ry="5" fill="#fff" opacity=".85"/><ellipse cx="${x}" cy="56" rx="13" ry="5" fill="#fff" opacity=".7"/>`:`<path d="M${x-16} 64a16 16 0 0 1 32 0z" fill="#fff"/><path d="M${x} 64v12a4 4 0 0 1-8 0" stroke="#fff" stroke-width="3" fill="none"/>`)+
  tx(x,128,a,'text-anchor="middle" class="lb"')+tx(x,148,b,'text-anchor="middle" class="sm"')+`</g>`).join(''),160)},
 shotoku:()=>{let c='';for(let i=0;i<12;i++){const x=30+i*24;c+=`<g class="pop" ${d(i*.07)}><circle cx="${x}" cy="110" r="9" fill="${GD}"/><text x="${x}" y="114" text-anchor="middle" class="coin" style="fill:#15121f">税</text></g>`}
  return svg('毎月の給料から所得税が天引きされ、12月の年末調整で払いすぎが戻る図',c+tx(30,140,'1月','text-anchor="middle" class="sm"')+tx(294,140,'12月','text-anchor="middle" class="sm"')+
  `<path class="draw" ${d(1)} pathLength="1" d="M294 96C280 40 200 30 170 60" stroke="${PK}" stroke-width="3" fill="none" marker-end="url(#fa)"/>`+
  `<defs><marker id="fa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${PK}"/></marker></defs>`+
  `<g class="pop" ${d(1.6)}>`+tx(20,30,'毎月、概算で天引き','class="sm"')+tx(160,82,'年末調整で精算','text-anchor="end" class="lb" fill="'+PKt+'"')+`</g>`,150)},
 cal:()=>{let c='';const x0=64;
  for(let r=0;r<2;r++){c+=tx(8,58+r*44,r?'2年目':'1年目','class="lb"');
   for(let m=0;m<12;m++){const x=x0+m*21,y=42+r*44;let f=r?(m>=5?PK:L1):(m<3?'#e4e4e4':L1);
    c+=`<rect ${r&&m>=5?`class="pop" ${d(.5+(m-5)*.08)}`:''} x="${x}" y="${y}" width="19" height="24" rx="4" fill="${f}"/>`}}
  [1,4,6,12].forEach(m=>c+=tx(x0+(m-1)*21+9.5,34,m+'月','text-anchor="middle" class="sm"'));
  c+=`<g class="pop" ${d(1.2)}><path d="M${x0+5*21+9} 116v14" stroke="${PK}" stroke-width="2"/>`+tx(x0+5*21-2,146,'2年目の6月から住民税が引かれる','class="lb" fill="'+PKt+'" text-anchor="middle"')+`</g>`;
  c+=`<rect x="${x0}" y="156" width="12" height="12" rx="3" fill="#e4e4e4"/>`+tx(x0+18,166,'学生','class="sm"')+`<rect x="${x0+70}" y="156" width="12" height="12" rx="3" fill="${L1}"/>`+tx(x0+88,166,'住民税なし','class="sm"');
  return svg('住民税は2年目の6月から引かれ始めることを示すカレンダー',c,176)},
 steps:()=>{const it=[[280,L2,'年収',''],[180,TL,'所得','− 給与所得控除'],[120,D,'課税所得','− 所得控除'],[26,PK,'税金','× 税率']];
  return svg('年収から控除を差し引き、課税所得に税率をかけて税金が決まる図',it.map(([w,c,a,b],i)=>`<rect class="grow" ${d(i*.35)} x="20" y="${14+i*38}" width="${w}" height="28" rx="8" fill="${c}"/>`+
  `<g class="pop" ${d(i*.35+.2)}>`+(i===3?tx(54,33+i*38,a,'class="lb"'):tx(30,33+i*38,a,`class="lb" fill="${i===0?D:'#fff'}"`))+(b?tx(300,33+i*38,b,'text-anchor="end" class="sm"'):'')+`</g>`).join(''),166)},
 family:()=>svg('扶養控除の対象になる家族と、対象外の15歳以下の子',
  person(40,40,D,1,'pop',0)+tx(40,110,'あなた','text-anchor="middle" class="lb"')+
  person(100,40,TL,1,'pop',.2)+tx(100,110,'配偶者','text-anchor="middle" class="sm"')+
  person(160,48,TL,.8,'pop',.35)+tx(160,110,'16歳〜の子','text-anchor="middle" class="sm"')+
  person(222,40,TL,1,'pop',.5)+tx(222,110,'親','text-anchor="middle" class="sm"')+
  person(282,56,'#c9cfcf',.65,'pop',.7)+tx(282,110,'15歳以下','text-anchor="middle" class="sm"')+
  `<g class="pop" ${d(1)}><rect x="250" y="122" width="64" height="22" rx="11" fill="${PK}"/>`+tx(282,138,'対象外','text-anchor="middle" class="sm" fill="#3a1520"')+`</g>`+
  `<g class="pop" ${d(.9)}><path d="M70 130h170" stroke="${TL}" stroke-width="3" stroke-linecap="round"/>`+tx(155,154,'扶養控除の対象','text-anchor="middle" class="lb" fill="'+TLt+'"')+`</g>`,164),
 fork:()=>svg('退職した月によって、残りの住民税の払い方が変わる図',
  `<g class="pop"><circle cx="44" cy="85" r="32" fill="${D}"/>`+tx(44,91,'退職','text-anchor="middle" class="lb" fill="#fff"')+`</g>`+
  `<path class="draw" ${d(.3)} pathLength="1" d="M76 78C110 60 120 46 150 46" stroke="${PK}" stroke-width="3" fill="none"/>`+
  `<path class="draw" ${d(.5)} pathLength="1" d="M76 92C110 110 120 124 150 124" stroke="${TL}" stroke-width="3" fill="none"/>`+
  `<g class="pop" ${d(.8)}><rect x="150" y="18" width="162" height="56" rx="12" fill="${PK}" opacity=".2"/>`+tx(162,40,'1〜5月に退職','class="lb"')+tx(162,62,'最後の給料からまとめて','class="sm"')+`</g>`+
  `<g class="pop" ${d(1)}><rect x="150" y="96" width="162" height="56" rx="12" fill="${TL}" opacity=".2"/>`+tx(162,118,'6〜12月に退職','class="lb"')+tx(162,140,'まとめて or 納付書','class="sm"')+`</g>`,166),
 coin:()=>svg('3万円を寄付すると、返礼品が届き、2万8,000円が税金から差し引かれる図',
  `<defs><marker id="fb1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${PK}"/></marker><marker id="fb2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${TL}"/></marker></defs>`+
  person(40,60,D,1,'pop',0)+tx(40,130,'あなた','text-anchor="middle" class="lb"')+
  `<g class="pop" ${d(.1)}><rect x="204" y="14" width="110" height="46" rx="12" fill="${PK}" opacity=".2"/>`+tx(259,42,'寄付先','text-anchor="middle" class="lb"')+`</g>`+
  `<g class="pop" ${d(.1)}><rect x="204" y="104" width="110" height="46" rx="12" fill="${TL}" opacity=".2"/>`+tx(259,132,'所得税・住民税','text-anchor="middle" class="sm"')+`</g>`+
  `<path class="draw" ${d(.3)} pathLength="1" d="M66 54C120 30 160 28 200 32" stroke="${PK}" stroke-width="3" fill="none" marker-end="url(#fb1)"/>`+
  `<path class="draw" ${d(.8)} pathLength="1" d="M200 48C160 56 120 66 70 70" stroke="${PK}" stroke-width="2" stroke-dasharray="0" fill="none" marker-end="url(#fb1)"/>`+
  `<path class="draw" ${d(1.2)} pathLength="1" d="M200 126C150 126 110 110 70 96" stroke="${TL}" stroke-width="3" fill="none" marker-end="url(#fb2)"/>`+
  `<g class="pop" ${d(.5)}>`+tx(132,24,'寄付 3万円','text-anchor="middle" class="lb" fill="'+PKt+'"')+`</g>`+
  `<g class="pop" ${d(1)}>`+tx(150,76,'返礼品','text-anchor="middle" class="sm"')+`</g>`+
  `<g class="pop" ${d(1.4)}>`+tx(140,142,'2.8万円 差し引き','text-anchor="middle" class="lb" fill="'+TLt+'"')+`</g>`+
  `<g class="pop" ${d(1.8)}><rect x="6" y="140" width="80" height="22" rx="11" fill="${GD}"/>`+tx(46,156,'実質2,000円','text-anchor="middle" class="sm" fill="#2e2408"')+`</g>`,166),
 nenpyo:()=>{const ev=[['2006','発案','福井県知事が提案',GD],['2008','制度スタート','2007年の研究会を経て',D],['2015','利用が急増','上限拡大・ワンストップ特例',TL],['2019','返礼品ルール','3割以下・地場産品',PK],['2025〜','見直しが続く','ポイント禁止・経費の上限',D]];
  return svg('ふるさと納税の年表：2006年発案、2008年開始、2015年拡大、2019年返礼品ルール、2025年以降の見直し',
  `<path class="draw" pathLength="1" d="M34 18V222" stroke="${TL}" stroke-width="4" stroke-linecap="round" fill="none"/>`+
  ev.map(([y,a,b,c],i)=>`<g class="pop" ${d(.3+i*.25)}><circle cx="34" cy="${30+i*46}" r="10" fill="${c}"/>`+tx(56,35+i*46,y,'class="lb"')+tx(118,35+i*46,a,'class="lb"')+tx(118,54+i*46,b,'class="sm"')+`</g>`).join(''),250)}
 };
})();
