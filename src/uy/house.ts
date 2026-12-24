/**
 * "Uy quramiz" sahnasi (0.36.0): qurilish sohasidagi har tugatilgan mavzu uyga navbatdagi qismni qoʻshadi.
 * Rasm fayli yoʻq — hammasi SVG (kodda). n — tayyor qismlar soni (0–14), fresh — hozir "tushadigan" qism.
 */

/** Mavzular tartibi: haqiqiy qurilish ketma-ketligi (ekrandagi tartib; id va progress oʻzgarmaydi). */
export const STAGES = ['asboblar', 'olchov', 'qurilish', 'yogoch', 'tom', 'chizma', 'elektr', 'santexnika', 'isitish', 'elektr-montaj', 'boyoq-plitka', 'mijoz-uyi', 'ish-hisoboti', 'mijoz-maslahat'] as const
export const STAGE_COUNT = STAGES.length

/* prettier-ignore */
export function houseSvg(n: number, fresh = 0, label = ''): string {

const br: string[] = [];for(let y=0;y<11;y++)for(let x=-1;x<9;x++)br.push(`<rect x="${92+x*22+(y%2)*11}" y="${168+y*8}" width="20.5" height="6.6" fill="${['#c4593a','#b84f32','#cf6845'][(x*3+y*5+9)%3]}"/>`);
const win=(x: number,l: string)=>`<rect x="${x}" y="190" width="40" height="34" fill="#fff"/><rect x="${x+3}" y="193" width="15.5" height="28" fill="${l}"/><rect x="${x+21.5}" y="193" width="15.5" height="28" fill="${l}"/><rect x="${x-3}" y="223" width="46" height="4" fill="#dfe7ec"/>`;
const lit=n>=10?'#ffe08a':'#7fb9dd';
const man=(x: number,s: number,c: string,h: string)=>`<g transform="translate(${x},262) scale(${s})"><rect x="-6" y="-20" width="5" height="20" fill="#23415f"/><rect x="1" y="-20" width="5" height="20" fill="#23415f"/><rect x="-8" y="-42" width="16" height="25" rx="6" fill="${c}"/><circle cx="0" cy="-50" r="8" fill="#edbd97"/><path d="M-8-50a8 8 0 0 1 16 0q-8-5-16 0" fill="${h}"/></g>`;
const P=(p: number,s: string,hide?: number)=>`<g class="uy-pt ${n>=p&&!(hide&&n>=hide)?'':'off'} ${fresh===p?'new':''}">${s}</g>`;
return `<svg viewBox="0 0 360 310" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${label}">
<circle cx="292" cy="96" r="24" fill="#ffd65c"/>
<g class="uy-cl" fill="#fff"><ellipse cx="60" cy="86" rx="28" ry="9"/><ellipse cx="74" cy="78" rx="16" ry="11"/></g>
<g class="uy-cl" style="animation-delay:-24s" fill="#fff"><ellipse cx="60" cy="126" rx="22" ry="7"/><ellipse cx="50" cy="120" rx="12" ry="9"/></g>
<path d="M-80 236Q-10 176 70 222T220 208T360 214T460 200V310H-80Z" fill="#6fb2dd"/>
<g fill="#5a9fcb"><path d="M-20 262v-46l14-14 14 14v46zM14 262v-34h22v34zM300 262v-40l16-15 16 15v40zM336 262v-58l8-26 8 26v58z"/></g>
<path d="M-100 252Q80 240 180 250T460 246V320H-100Z" fill="#8dbb58"/><rect x="-100" y="262" width="560" height="60" fill="#d9b98a"/><rect x="-100" y="262" width="560" height="5" fill="#c4a06d"/>
<g class="${n<12?'':'uy-pt off'}"><rect x="318" y="40" width="8" height="222" fill="#f0a51d"/><path d="M318 50l8 14-8 14 8 14-8 14 8 14-8 14 8 14-8 14 8 14-8 14 8 14-8 14 8 14-8 14 8 14" stroke="#b87708" stroke-width="1.6" fill="none"/><rect x="150" y="44" width="200" height="7" fill="#f0a51d"/><rect x="334" y="50" width="18" height="15" fill="#6c7883"/><rect x="311" y="50" width="20" height="18" rx="2" fill="#0E3F73"/><path d="M322 26L170 45M322 26L346 45" stroke="#b87708" stroke-width="2"/><g class="uy-hk"><path d="M186 51v26" stroke="#2b3a48" stroke-width="1.6"/><path d="M186 77q6 4 1 9-6 2-6-4" stroke="#2b3a48" stroke-width="3" fill="none"/></g></g>
${n<3?'<path d="M92 262l6-30M268 262l-6-30M97 238H263" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" fill="none"/><path d="M96 256V172L180 96l84 76v84z" fill="#ffffff38" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6"/>':''}
${P(12,'<g><rect x="276" y="222" width="8" height="40" fill="#7b4a24"/><circle cx="280" cy="206" r="25" fill="#4f9a47"/><circle cx="268" cy="216" r="16" fill="#5fae55"/><path d="M160 262h40l16 48h-72z" fill="#e8e1d5"/><rect x="-100" y="262" width="236" height="60" fill="#7fb550"/><rect x="222" y="262" width="240" height="60" fill="#7fb550"/><path d="M136 262h24l-16 48h-30zM200 262h24l22 48h-30z" fill="#7fb550"/></g>')}
${P(9,'<g><rect x="222" y="92" width="18" height="46" fill="#9a4531"/><rect x="219" y="88" width="24" height="7" fill="#6d2d1f"/></g>')}
${P(2,'<rect x="84" y="253" width="192" height="12" rx="2" fill="#a7adb2"/><rect x="84" y="253" width="192" height="3" fill="#c5cacd"/>')}
${P(3,`<clipPath id="wl"><path d="M92 168h176v86H92z"/></clipPath><g clip-path="url(#wl)"><rect x="92" y="168" width="176" height="86" fill="#e3cdb7"/>${br.join('')}</g><rect x="104" y="190" width="40" height="34" fill="#4c2a20"/><rect x="216" y="190" width="40" height="34" fill="#4c2a20"/><rect x="164" y="198" width="32" height="56" fill="#4c2a20"/>`)}
${P(11,'<rect x="92" y="168" width="176" height="86" fill="#ffe2a0"/><rect x="92" y="240" width="176" height="14" fill="#e08a55"/><path d="M92 168L180 92l88 76z" fill="#ffe2a0"/>')}
${P(4,'<path d="M78 170h204M82 170L180 88l98 82M124 170v-34M152 170v-58M180 170V90M208 170v-58M236 170v-34M124 136h112" stroke="#d49a52" stroke-width="7" fill="none" stroke-linejoin="round"/>')}
${P(5,`<clipPath id="rf"><path d="M66 174L180 78l114 96-14 2L180 95 80 176z M180 95L264 166H96z"/></clipPath><g clip-path="url(#rf)">${n>=11?'<path d="M96 168L180 95l84 73z" fill="#ffe2a0"/>':'<path d="M96 168L180 95l84 73z" fill="#dcae72"/>'}</g><path d="M62 178L180 76l118 102-13 5L180 93 75 183z" fill="#a63a2c"/><path d="M180 76l118 102-7 3L180 84z" fill="#c24a37"/><circle cx="180" cy="134" r="11" fill="#fff"/><circle cx="180" cy="134" r="8" fill="${lit}"/>`)}
${P(6,`${win(104,lit)}${win(216,lit)}<rect x="162" y="196" width="36" height="58" fill="#fff"/><rect x="165" y="199" width="30" height="55" fill="#0E3F73"/><rect x="170" y="205" width="20" height="16" fill="${lit}"/><circle cx="190" cy="230" r="2.4" fill="#ffc93c"/>`)}
${P(7,'<rect x="22" y="150" width="6" height="112" fill="#74492a"/><rect x="10" y="158" width="30" height="5" fill="#74492a"/><path d="M12 158Q52 190 96 176M38 158Q70 184 96 180" stroke="#1f2e3c" stroke-width="1.6" fill="none"/><rect x="92" y="172" width="9" height="13" fill="#5d6b77"/><path d="M151 190h12" stroke="#1f2e3c" stroke-width="3"/><path d="M147 190h9l-2 8h-5z" fill="#ffc93c"/>')}
${P(8,'<path d="M273 176v78" stroke="#8fa3b1" stroke-width="6"/><path d="M273 254h10v5" stroke="#8fa3b1" stroke-width="5" fill="none"/><rect x="250" y="236" width="20" height="26" rx="4" fill="#2f77ad"/><rect x="250" y="242" width="20" height="3" fill="#1d5783"/><rect x="250" y="252" width="20" height="3" fill="#1d5783"/>')}
${P(9,'<rect x="104" y="238" width="32" height="24" rx="3" fill="#f3f6f8"/><circle cx="116" cy="250" r="8" fill="#5b6c7a"/><path d="M116 243v14M109 250h14" stroke="#c9d4dc" stroke-width="2"/><g fill="#fff" opacity=".85"><circle cx="232" cy="74" r="7"/><circle cx="240" cy="60" r="9"/></g>')}
${P(10,'<g transform="translate(212 96) rotate(41)"><rect width="58" height="7" y="-3" fill="#123a66"/><path d="M14-3v7M29-3v7M44-3v7" stroke="#7fb9dd" stroke-width="1.5"/></g>')}
<g class="${n>=3&&n<11?'':'uy-pt off'}" stroke="#8b97a1" stroke-width="3" fill="none"><path d="M86 262V160M74 262V160M286 262V160M298 262V160"/><path d="M70 222h20M70 188h20M282 222h20M282 188h20" stroke="#d49a52" stroke-width="6"/></g>
${P(1,'<g transform="translate(4 8)"><path d="M6 226h44l14 14h10q4 0 4 5v13H6z" fill="#EE6A3A"/><path d="M50 230l11 11H50z" fill="#bfe2f5"/><rect x="14" y="232" width="26" height="14" rx="2" fill="#fff"/><path d="M20 239h14M31 235v8" stroke="#0E3F73" stroke-width="3"/><circle cx="21" cy="259" r="8" fill="#25313b"/><circle cx="21" cy="259" r="3" fill="#c3ccd3"/><circle cx="62" cy="259" r="8" fill="#25313b"/><circle cx="62" cy="259" r="3" fill="#c3ccd3"/><path d="M4 222h48" stroke="#7a4a25" stroke-width="4"/></g>',12)}
${P(13,'<g fill="#fff">'+[...Array(9)].map((_,i)=>`<path d="M${-6+i*15} 292v-24l4-5 4 5v24z"/><path d="M${236+i*15} 292v-24l4-5 4 5v24z"/>`).join('')+'<rect x="-10" y="272" width="140" height="4"/><rect x="232" y="272" width="140" height="4"/></g><rect x="138" y="268" width="4" height="26" fill="#0E3F73"/><rect x="131" y="258" width="20" height="13" rx="4" fill="#ffc93c"/>')}
${P(14,`${man(150,.95,'#EE6A3A','#2b1b14')}${man(212,.9,'#7a4fb0','#5b2f17')}${man(231,.58,'#2f9a5b','#2b1b14')}<path d="M92 170Q136 190 180 172T268 170" stroke="#fff" stroke-width="1.5" fill="none"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${100+i*21} ${175+(i%4<2?3:-1)}h12l-6 12z" fill="${['#EE6A3A','#ffc93c','#0E3F73','#2f9a5b'][i%4]}"/>`).join('')}`)}
</svg>`}
