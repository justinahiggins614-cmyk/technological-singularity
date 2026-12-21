import { createRequire } from "module";
const require = createRequire(import.meta.url);
const A = require("../js/singularity.js");
let pass=0, fail=0;
const check=(n,c,x)=>{ if(c){pass++;console.log("PASS "+n);} else {fail++;console.log("FAIL "+n+" :: "+x);} };
check("spell databse->database", A.normalizeSpelling("what is a databse")==="what is a database", A.normalizeSpelling("what is a databse"));
const strip=h=>String(h||"").replace(/<[^>]+>/g," ");
let r=A.answerChat("Triangles times circle");
check("answerChat triangles real math, no dead-end", /339/.test(strip(r.html)) && !/don't have a real answer/.test(strip(r.html)), strip(r.html).slice(0,200));
r=A.answerChat("write me a poem about my dog");
check("answerChat poem written", /poem about/i.test(strip(r.html)), strip(r.html).slice(0,200));
r=A.localChatAnswer("Triangles times circle");
check("localChatAnswer triangles unified", /Triangle area/.test(strip(r.html)), strip(r.html).slice(0,200));
await new Promise(res=>{ const k=A.answerKnowledge("what is a databse",{}); k.async(o=>{ check("databse answers database not album", /database is an organized/i.test(strip(o.html)) && !/album/i.test(strip(o.html)), strip(o.html).slice(0,200)); res(); }); });
for (const [q,pat] of [['circle radius 5 area',/78\.54/],['square root of 144',/= 12/],['what is 15% of 240',/= 36/],['hypotenuse of 3 and 4',/= 5/],['average of 4 8 15 16',/10\.75/],['prime numbers under 20',/2, 3, 5, 7/],['bye',/right here/],['no thanks',/right here/],['asdf qwerty',/did not parse/],['',/I am here/]]) {
  const rr=A.route(q); check('stress '+JSON.stringify(q), pat.test(strip(rr.html)) && !/don't have a real answer/.test(strip(rr.html)), strip(rr.html).slice(0,160));
}
for (const [q,pat] of [['circumference of a circle diameter 10',/diameter 10.*31\.42/],['perimeter of a rectangle 4 by 7',/Rectangle perimeter.*= 22/]]) {
  const rr=A.route(q); check('cluster '+JSON.stringify(q), pat.test(strip(rr.html)) && !/Triangle times circle/.test(strip(rr.html)) && !/62\.83/.test(strip(rr.html)), strip(rr.html).slice(0,200));
}
check('stress input cap', String(A.route('x'.repeat(100000)).html).length < 6000, '');

// Builder #2 hourly 2026-12-21 15:12 regressions
for (const [q,pat] of [['999999999*999999999',/999999998000000001/],['compound interest on 1000 at 5% for 3 years',/1157\.63/],['volume of a sphere radius 3',/113\.0973/],['volume of a sphere diameter 6',/radius 3.*113\.0973/]]) {
  const rr=A.route(q); check('builder2 '+JSON.stringify(q), pat.test(strip(rr.html)) && !/999999998000000000(?![0-9])/.test(strip(rr.html)), strip(rr.html).slice(0,200));
}
{ const rr=A.route('my landlord wont return my deposit');
  check('builder2 landlord brief help + ELF route', /in writing/.test(strip(rr.html)) && /signature-case-advocate\/v2\//.test(rr.html) && /not legal advice/.test(strip(rr.html)), strip(rr.html).slice(0,240)); }
console.log(pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
