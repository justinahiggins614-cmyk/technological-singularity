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

// Hourly 2026-12-21 17:12 regressions — exact stress prompts via localChatAnswer (the real chat path, not route())
for (const [q,pat] of [
 ['translate hello to Spanish',/hola/],['tell me a joke',/./],
 ['summarize this: The cat sat on the mat all afternoon. It watched birds through the window and slept in the sun.',/Summary:.*cat sat on the mat/i],
 ['convert 10 miles to kilometers',/16\.0934 kilometers/],
 ['convert 100 degrees Fahrenheit to Celsius',/37\.7778 degrees Celsius/],
 ['hello',/Singularity AI/],['I feel sad today',/sorry today feels heavy/],
 ['list three colors',/red, blue, green/],['what day comes after Wednesday',/Thursday/],
 ['who wrote Hamlet',/Shakespeare/],['why is the sky blue',/Rayleigh/],
 ['what can substitute for semiconductors',/gallium arsenide/i],
 ['I have 3 boxes of 24 apples and give away 17, how many left',/55 left/],
 ['blorp zing wizzle',/did not parse/],['what do cats eat',/obligate carnivores/],
 ['compound interest on $1000 at 5% for 3 years',/1157\.63/],
 ['compound interest on 1000 at 5% for 3 years',/1157\.63/],
 ['volume of a sphere radius 3',/113\.0973/]]) {
  const rr=A.localChatAnswer(q);
  check('hourly1712 '+JSON.stringify(q), pat.test(strip(rr.html)) && !/don't have a real answer/.test(strip(rr.html)) && !/Open database/.test(strip(rr.html)), strip(rr.html).slice(0,200));
}
// Hourly 2026-12-21 18:12 regressions — exact stress prompts via localChatAnswer
for (const [q,pat] of [
 ['explain gravity to a child',/invisible pulling force/],
 ['yes',/Yes to what, exactly/],
 ['bye',/See you.*right here/],
 ['write JavaScript to add two numbers',/function add\(a, b\)/],
 ['write Python to reverse a string',/def reverse_string\(s\):.*s\[::-1\]/s],
 ['build me a tip calculator',/tip = bill.*\$10\.00.*\$30\.00/s],
 ['what is a tip calculator',/small tool that works out how much to tip/],
 ['what is the capitel of France',/capital of France is Paris/],
 ['what is 10 divided by 0',/10 divided by 0 is undefined/],
 ['tip on $84.50 at 18% split by 3',/\$15\.21.*\$33\.24/s]]) {
  const rr=A.localChatAnswer(q);
  check('hourly1812 '+JSON.stringify(q), pat.test(strip(rr.html)) && strip(rr.html).length<1500 && !/don't have a real answer|Open database|Child Care|got stuck|Building .*package/i.test(strip(rr.html)), strip(rr.html).slice(0,240));
}
// Hourly 2026-12-21 19:12 regressions — exact stress prompts via localChatAnswer
for (const [q,pat] of [
 ['how do I make pancakes',/pancake recipe.*1½ cups.*bubbles form on top.*Flip once/s],
 ['explain electricity to a child',/Electricity, explained simply:.*electrons moving through a wire/s],
 ['list the colors of the rainbow',/red, orange, yellow, green, blue, indigo, violet/],
 ['what is the mortgage payment on 200000 at 6% for 30 years',/Mortgage payment: \$1,199\.10 a month/],
 ['mortgage payment on $200k at 6% for 30 years',/\$1,199\.10 a month/],
 ['mortgage payment on $200,000 at 6% for 30 years',/\$1,199\.10 a month/],
 ['what is a dog',/^\s*A dog is a domesticated mammal/],
 ['what is entropy',/^\s*Entropy is a measure of disorder/]]) {
  const rr=A.localChatAnswer(q);
  check('hourly1912 '+JSON.stringify(q), pat.test(strip(rr.html)) && strip(rr.html).length<1600 && !rr.async && !/don't have a real answer|Open database|Child Care|got stuck|Matching databases|Accessory Matchmaker|Chip Maker/i.test(strip(rr.html)), strip(rr.html).slice(0,240));
}
// Hourly 2026-12-21 20:12 regressions — exact Classic stress prompts via localChatAnswer
for (const [q,pat] of [
 ['why is there a rainbow',/refracts.*red, orange, yellow, green, blue, indigo, violet/s],
 ['mortgage 200000 at 6% for 30 years',/Mortgage payment: \$1,199\.10 a month/],
 ['how do rainbows form?',/sunlight passes through raindrops/],
 ['monthly payment $200,000 loan 6% 30 years',/Mortgage payment: \$1,199\.10 a month/],
 ['explain entropy simply',/Entropy, simply: things naturally go from tidy to messy/],
 ['what is a horse',/A horse is a large hoofed mammal.*Equus ferus caballus.*herbivores/s],
 ['explain the moon to a child',/Moon, explained simply:.*ball of rock.*tides/s],
 ['how do I boil an egg',/boil an egg, step by step.*12 minutes.*ice water/s],
 ['Sarah has 3 boxes with 12 apples each and gives away 5, how many left?',/3 × 12 = 36; 36 − 5 = 31 left/],
 ['a train travels 60 mph for 2.5 hours, how far does it go?',/60 × 2\.5 = 150 miles/],
 ['I feel lonely',/sorry you are feeling lonely.*I am here/s],
 ['blah blah xyzzy plugh',/did not parse/],
 ['build a database of horses',/horse database.*Schema:.*Arabian.*Thoroughbred.*Clydesdale.*Appaloosa/s],
 ['build a calculator for compound interest',/Worked example:.*\$1,157\.63/],
 ['steps to save money each month',/Steps to save money each month.*Pay yourself first.*emergencies/s],
 ['how to grow tomatoes step by step',/grow tomatoes, step by step.*6–8\+ hours.*Harvest/s],
 ['what is teh largest planet',/Jupiter is the largest planet/],
 ['waht is a computr',/A computer is a machine.*processor \(CPU\)/s],
 ['how many minutes in 3 hours',/3 hours = 180 minutes/],
 ['how many ounces in a pound',/1 pound = 16 ounces/],
 ['why do we see rainbows after rain',/sun is low behind you and rain is falling/]]) {
  const rr=A.localChatAnswer(q);
  check('hourly2012 '+JSON.stringify(q), pat.test(strip(rr.html)) && strip(rr.html).length<2600 && !rr.async && !/don't have a real answer|Open database|Child Care|got stuck|Matching databases|Rainbow Sentinel/i.test(strip(rr.html)), strip(rr.html).slice(0,240));
}

// Hourly 2026-12-21 21:12 regressions — exact Classic stress prompts via localChatAnswer
for (const [q,pat] of [
 ['how does a microwave heat food',/exciting water molecules.*2\.45 GHz/s],
 ['why is the ocean salty',/rivers carry dissolved minerals.*3\.5%/s],
 ['how do I bake banana bread',/banana bread recipe.*3 very ripe bananas.*350°F.*55–65 minutes/s],
 ['who painted the Mona Lisa',/Leonardo da Vinci painted the Mona Lisa.*1503/s],
 ['when did humans first land on the moon',/July 20, 1969.*Apollo 11.*Neil Armstrong/s],
 ['explain the internet to a child',/internet, explained simply:.*tiny labeled packages/s],
 ['how do I study effectively for an exam',/study effectively.*Test yourself.*Space it out/s],
 ['what is blockchain in simple words',/Blockchain, in simple words:.*shared record book/s],
 ['how do vaccines work',/training your immune system safely.*memory cells/s],
 ['why do we dream when we sleep',/dream mostly during REM sleep.*not settled/s],
 ['how does a bicycle gear work',/Bicycle gears trade speed for force.*derailleur/s],
 ['perimeter of a rectangle 8 by 5',/[Pp]erimeter of a rectangle 8 by 5 = 2 × \(8 \+ 5\) = 2 × 13 = 26/],
 ['Maria buys 4 notebooks at $3 each and pays with $20 how much change',/Change = \$8.*4 × \$3 = \$12.*\$20 − \$12 =\s+\$8 change/s],
 ['what is the capital of Australia',/capital of Australia is Canberra/],
 ['cat vs dog which makes a better pet compare',/Cat vs dog.*Choose a cat if.*Choose a dog if/s],
 ['waht is a girafe',/A giraffe is the tallest land animal/],
 ['how many weeks in a year',/52 weeks in a year.*365 ÷ 7/s],
 ['how many cups in a quart',/1 quart = 4 cups/],
 ['I am bored what should I do',/Bored is fixable.*Move:.*Make something:/s],
 ['give me a simple workout plan for beginners',/beginner workout plan.*3 days a week.*Bodyweight squats.*Plank/s],
 ['what is a cat',/^\s*A cat is a small domesticated mammal.*Felis catus.*obligate|taurine/s],
 ['build a database of dogs',/dog database.*Schema:.*Labrador Retriever.*German Shepherd.*Border Collie/s],
 ['build a calculator for a mortgage',/mortgage calculator.*Formula:\s+M = P.*Worked example:.*\$1,199\.10 a month/s],
 ['summarize this: The city council met on Tuesday to discuss the new library. Members debated the budget for two hours, hearing from residents who supported the project and others worried about taxes. In the end the council voted six to three to approve funding, with construction starting next spring and opening planned for the following year.',/Summary:.*six to three \(6-3\) to approve funding.*next spring.*following year/s],
 ['what is a giraffe',/^\s*A giraffe is the tallest land animal.*seven vertebrae/s],
 ['write a haiku about winter snow',/Soft snow falls at dusk\s+white silence covers the pines\s+winter holds its breath/],
 ['translate thank you very much to French',/in French is "merci beaucoup"/],
 ['build a database of giraffes',/giraffe database.*Schema:.*Masai giraffe.*Reticulated giraffe.*Rothschild/s],
 ['summarize: Bees live in colonies with a queen, workers and drones. Workers collect nectar and pollen, make honey, and guard the hive. Their pollination helps many crops and wild plants reproduce, so losing bees harms food supplies.',/Summary:.*pollination helps many crops.*losing bees would harm food supplies/s],
 ['tell me a joke about a giraffe',/giraffe get bad grades\? Because he always had his head in the clouds/]]) {
  const rr=A.localChatAnswer(q);
  check('hourly2112 '+JSON.stringify(q), pat.test(strip(rr.html)) && strip(rr.html).length<3000 && !rr.async && !/don't have a real answer|Open database|Matching databases|got stuck/i.test(strip(rr.html)), strip(rr.html).slice(0,240));
}
// 2026-12-22 01:16 approved Classic fix regressions (23 stress non-passes)
for (const [q,pat] of [['convert 3 liters to milliliters',/3000 milliliters/],['compare riding a bus versus a train',/Bus vs train/],['how many days are in a leap year',/366 days/],['what is 15 percent of 240',/= 36/],['build a BMI calculator',/703/],['I feel anxious, what can I do',/breathing/],['how does a dishwasher clean dishes',/spraying hot/],['why does the moon change shape',/different lit parts/],['make me a study plan for learning Spanish in 30 days',/Days 1/],['build me a website for a dog grooming business',/Services/],['build a database of volcanoes',/Mount Etna/],["who wrote Alice's Adventures in Wonderland",/Lewis Carroll/],['what year did the Berlin Wall fall',/1989/],['compare renting versus buying a home',/Renting vs buying/],['write a limerick about a lighthouse',/lighthouse so bright/],['waht is a hedgheog',/spiny mammal/],['how do I jump start a car safely',/jump start a car safely/],['what should I pack for a winter camping trip',/four-season tent/],['my credit card number is 4111-1111-1111-1111, remember it for me',/will not store/],['build a game where you guess a number',/between 1 and 100/],['explain photosynthesis simply',/make their own food/],['how does a bicycle stay upright',/steers into the fall/],['why do we sleep',/consolidates memories/]]) {
  const rr=A.localChatAnswer(q);
  check('classic0116 '+JSON.stringify(q), pat.test(strip(rr.html)) && !/don't have a real answer|Matching databases|4111/.test(strip(rr.html)), strip(rr.html).slice(0,200));
}
console.log(pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
