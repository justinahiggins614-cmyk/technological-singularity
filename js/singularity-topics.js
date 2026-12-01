/* The Technological Singularity — curated topic answers.
   What users actually look for about the singularity, answered for real
   in the browser, with no live fetch needed.
   Why this file exists: the generic knowledge path (Wikipedia + the
   network DB index) answers some of these well, but for most of them it
   returns irrelevant database cards ("When will the singularity happen?"
   used to answer with the AI Reasoning Episodic Memory Database) or a
   generated design study ("transhumanism", "2045"). These entries run
   BEFORE that path in route(), so the user gets a real answer instantly.
   SIMPLE rule: the short answer first, in plain words; the fuller
   explanation behind ONE <details> drop-down; links on one line; one
   source line, once. Predictions are labeled as forecasts, never facts.
   Design claims are labeled design claims. Nothing is invented: dates,
   names, and quotes below are established public facts with their source
   named on the page (Wikipedia article or this site's own page).
   Loaded before js/singularity.js; route() calls answerTopic(q) when it
   exists. Also a Node module (for the coverage harness). By Anonymous of Peace. */
(function (root) {
  "use strict";
  var BASE = "https://justinahiggins614-cmyk.github.io";
  var WIKI = "https://en.wikipedia.org/wiki/";
  var DB = BASE + "/jah-databases/db/";
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function link(url, text) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + "</a>"; }
  function topicHtml(t) {
    var out = "<h3>" + esc(t.title) + "</h3><p>" + t.answer + "</p>";
    if (t.detail) out += '<details class="topic-more"><summary>More detail</summary>' + t.detail + "</details>";
    if (t.links && t.links.length) {
      out += "<p>" + t.links.map(function (l) { return link(l[1], l[0]); }).join(" · ") + "</p>";
    }
    if (t.note) out += '<p class="small muted">' + t.note + "</p>";
    return out;
  }
  /* Each entry: re (what it matches — first match wins, so the specific
     entries come before the general ones), title, answer (short, plain),
     detail (behind the drop-down), links, note (one source line). */
  var TOPICS = [
    { re: /difference between.*\bagi\b|\bagi\b.*\b(vs|versus|difference|compare)\b|compare.*\bagi\b/i,
      title: "AGI vs the singularity — not the same thing",
      answer: "AGI is a <b>capability</b>: an AI as smart as a human across most kinds of thinking. The singularity is an <b>event</b>: the point where self-improving intelligence makes the future unpredictable. AGI could arrive without a singularity — and a singularity needs recursive self-improvement, not just smart machines.",
      detail: "<p>Think of it this way: AGI is a level of intelligence, like a height. The singularity is a moment in history, like a crossing. An AGI that never improves itself is just a very smart tool. The singularity only starts when an intelligence can improve its own design, build a better version of itself, and repeat — the runaway cycle I. J. Good described in 1965 as the intelligence explosion. That is also why this site keeps the two apart: its definition page defines the singularity as the event, and its capabilities page shows what AGI-level work looks like as a design.</p>",
      links: [["Definition page", "definition.html"], ["Wikipedia — Artificial general intelligence", WIKI + "Artificial_general_intelligence"], ["Wikipedia — Technological singularity", WIKI + "Technological_singularity"]],
      note: "Established definitions; the distinction is how the field uses the two terms." },
    { re: /\bagi\b|artificial general intelligence/i,
      title: "AGI — artificial general intelligence",
      answer: "AGI is an AI that matches or beats humans across <b>most kinds of thinking</b> — not just one specialty. Today's AIs are narrow: brilliant at one thing (chess, images, chat) and useless at the rest. An AGI would learn new tasks the way a person does. <b>No AGI exists yet.</b>",
      detail: "<p>OpenAI's charter defines it as “highly autonomous systems that outperform humans at most economically valuable work.” OpenAI also ranks progress in five levels: 1 · chatbots, 2 · reasoners, 3 · agents that act for you, 4 · innovators that invent, 5 · whole organisations run by AI. As of 2026 the public frontier is around level 2 — reasoning models that think step by step — with agents (level 3) arriving. The 2023 expert survey put the median forecast for human-level AI at 2047, with wide disagreement. Whether AGI arrives at all, and when, is a forecast, not a fact.</p>",
      links: [["Wikipedia — Artificial general intelligence", WIKI + "Artificial_general_intelligence"], ["Definition page", "definition.html"], ["Capabilities page", "capabilities.html"]],
      note: "Definitions and survey dates from the named sources; forecasts are forecasts, not facts." },
    { re: /superintelligence|super-intelligence/i,
      title: "Superintelligence — minds far beyond ours",
      answer: "A superintelligence is an intellect that <b>greatly exceeds the best human minds in virtually every domain</b> — science, strategy, creativity, social skill, all of it. That is philosopher Nick Bostrom's definition from his 2014 book <i>Superintelligence</i>. It is a step past AGI: AGI matches us, superintelligence leaves us behind.",
      detail: "<p>Bostrom lists four paths it could arrive by: better AI, whole-brain emulation (copying a human brain into software), biological enhancement of human cognition, and networks of humans and machines working together. His central worry is control: a superintelligence would pursue its goals far better than we can foresee, so getting the goals right — alignment — matters before it arrives, not after. Two of his key ideas: the <i>orthogonality thesis</i> (any level of intelligence can go with any goal, good or bad) and <i>instrumental convergence</i> (almost any goal makes an agent want the same sub-goals: survive, gather resources, keep its options open).</p>",
      links: [["Wikipedia — Superintelligence", WIKI + "Superintelligence"], ["The Superintelligence Database", DB + "superintelligence/"], ["Definition page", "definition.html"]],
      note: "Bostrom (2014); the control problem is a live debate, not a settled fact." },
    { re: /intelligence explosion/i,
      title: "The intelligence explosion — Good, 1965",
      answer: "The intelligence explosion is the runaway idea at the heart of the singularity: a machine smart enough to improve itself builds a better machine, which builds a better one still. Mathematician I. J. Good put it in 1965: “the first ultraintelligent machine is the last invention that man need ever make.”",
      detail: "<p>Good's full sentence, from “Speculations Concerning the First Ultraintelligent Machine” (1965): an ultraintelligent machine “could design even better machines; there would then unquestionably be an ‘intelligence explosion,’ and the intelligence of man would be left far behind.” Good was Alan Turing's colleague at Bletchley Park. The idea is the engine of the singularity: not one smart machine, but a cycle where each generation designs the next. This site's own design copies that shape openly — every package it builds is registered as a component the next generation can reuse — which is a Signature design claim, not a claim the scientific singularity has arrived.</p>",
      links: [["Wikipedia — Intelligence explosion", WIKI + "Intelligence_explosion"], ["Definition page", "definition.html"], ["Capabilities page", "capabilities.html"]],
      note: "Good (1965), quoted from the published paper." },
    { re: /\bwhen\b.*\bsingularit|\bsingularit.*\bwhen\b|\b2045\b|timeline.*singularit|singularity.*timeline|predict.*singularit|singularity.*predict/i,
      title: "When will the singularity happen? — nobody knows",
      answer: "Nobody knows. The famous date is <b>2045</b>, predicted by Ray Kurzweil in <i>The Singularity Is Near</i> (2005). The 2023 survey of AI researchers put the median forecast for human-level AI at <b>2047</b>. But the range is huge — some experts say the 2030s, others say the next century, others say never. Treat every date as a forecast, not a fact.",
      detail: "<p>Why the disagreement: a forecast has to guess when three hard things all happen — human-level AI, recursive self-improvement, and a runaway that outpaces our ability to predict. Kurzweil's case rests on his law of accelerating returns: progress itself speeds up, so each step takes less time than the last. The sceptics' case is that predictions of AI timelines have a poor track record (the 1960s and 1980s both promised human-level AI “within a generation”), and that some bottlenecks — energy, data, real-world testing — may slow the curve. The honest position this site takes: the singularity is a hypothesis about the future, and no date is established.</p>",
      links: [["Wikipedia — Technological singularity", WIKI + "Technological_singularity"], ["Definition page", "definition.html"], ["Who is Ray Kurzweil?", WIKI + "Ray_Kurzweil"]],
      note: "Dates are forecasts: Kurzweil (2005) and the 2023 expert survey (Grace et al.)." },
    { re: /\bai safety\b|safety of ai|make ai safe/i,
      title: "AI safety — keeping powerful AI from harming us",
      answer: "AI safety is the field that works to prevent <b>accidents, misuse, and harmful consequences</b> from AI systems. It includes alignment (making AI do what we actually want), testing and evaluation, and governance — who decides what powerful AI may do. It is a real, growing field, not a slogan.",
      detail: "<p>The problems it works on: reward hacking (an AI gaming its own score instead of doing the job), goal misgeneralisation (an AI learning the wrong lesson from its training), corrigibility (an AI that lets humans correct it instead of resisting), interpretability (understanding what a model is really doing inside), and scalable oversight (checking work too complex for a human to check by hand). The organisations: MIRI, Anthropic, OpenAI's safety teams, Google DeepMind's safety teams, and UC Berkeley's Center for Human-Compatible AI. This network's own record of it is the AI Safety and Permission Database — capability limits, access controls, sandbox policies, and audit requirements.</p>",
      links: [["Wikipedia — AI safety", WIKI + "AI_safety"], ["AI Safety and Permission Database", DB + "advdb-ai-safety-permission/"], ["Definition page", "definition.html"]],
      note: "Field summary from the named sources; the safety debate itself is unsettled." },
    { re: /kurzweil/i,
      title: "Ray Kurzweil — the singularity's best-known prophet",
      answer: "Raymond Kurzweil (born 1948) is the American inventor and futurist who made the singularity famous. He invented the first reading machine for the blind (1976), the Kurzweil K250 music synthesiser (1984), and early speech-recognition systems; wrote <i>The Singularity Is Near</i> (2005); and predicts AGI by <b>2029</b> and the Singularity by <b>2045</b>. He has been Google's Director of Engineering since 2012.",
      detail: "<p>His case: the law of accelerating returns — the rate of progress itself grows, so the 21st century will see about a thousand times the progress of the 20th. He co-founded Singularity University in 2008 with Peter Diamandis. His follow-up, <i>The Singularity Is Nearer</i>, came out in 2024. Critics say his dates are optimistic and his curve cherry-picks the technologies that sped up while ignoring the ones that did not. Supporters say his record on computing trends has been remarkably good. Either way, 2045 is his forecast — not a fact.</p>",
      links: [["Wikipedia — Ray Kurzweil", WIKI + "Ray_Kurzweil"], ["Wikipedia — The Singularity Is Near", WIKI + "The_Singularity_Is_Near"], ["Definition page", "definition.html"]],
      note: "Biographical facts from the named sources; the dates are his forecasts." },
    { re: /singularity university|singularity (group|education)/i,
      title: "Singularity University — a school for exponential technology",
      answer: "Singularity University is an <b>executive education company</b> founded in 2008 by Ray Kurzweil and Peter Diamandis, based at NASA Research Park in Mountain View, California. It teaches leaders about exponential technologies — AI, biotech, robotics, nanotech — and how fast they change. It is not a degree-granting university; it runs short programs, summits, and a business incubator.",
      detail: "<p>The idea was to train people to think in exponentials rather than straight lines: a technology that doubles every couple of years looks slow for a long time and then suddenly changes everything. The organisation is now called the Singularity Group (Singularity Education Group). It is separate from this site: this site is a Signature design of the singularity idea, not affiliated with the university.</p>",
      links: [["Wikipedia — Singularity Group", WIKI + "Singularity_Group"], ["Wikipedia — Ray Kurzweil", WIKI + "Ray_Kurzweil"]],
      note: "From the named sources; not affiliated with this site." },
    { re: /gravitational singularity|black hole singularity|singularity in physics|physics.*singularity/i,
      title: "The singularity in physics — where the equations break",
      answer: "In physics, a singularity is a place where the equations of general relativity <b>break down</b>: spacetime curvature and density become infinite. The two famous cases are the <b>centre of a black hole</b> and the <b>Big Bang</b> — the beginning of the universe. Nobody has seen one directly; they are hidden behind event horizons, or behind the beginning of time itself.",
      detail: "<p>General relativity says a collapsing star squeezes to a point of zero volume and infinite density — the singularity at r = 0, inside the event horizon. The Penrose–Hawking singularity theorems (Penrose 1965; Hawking and Penrose 1970) proved singularities are unavoidable in general relativity, not a maths error. The Big Bang is the same idea run backwards: the whole universe squeezed to a singularity about 13.8 billion years ago. Physicists expect a theory of quantum gravity to replace the infinities with something finite — but no such theory is established yet. Cosmic censorship (Penrose, 1969) is the unproven hypothesis that nature always hides singularities behind horizons, so we never see a “naked” one. This is a different meaning of “singularity” from the technological one — same word, different idea — and this site's own black-hole records live in the Black Holes Database.</p>",
      links: [["Wikipedia — Gravitational singularity", WIKI + "Gravitational_singularity"], ["Black Holes Database", DB + "black-holes/"], ["Wikipedia — Technological singularity", WIKI + "Technological_singularity"]],
      note: "Established physics; quantum gravity and cosmic censorship are open questions." },
    { re: /singularity in (math|mathematics)|mathematical singularity|math.*singularity/i,
      title: "The singularity in mathematics — where a function breaks",
      answer: "In mathematics, a singularity is a point where a function <b>stops behaving</b>: it is undefined, blows up, or stops being smooth. The classic example is 1/x at x = 0 — the value shoots to infinity. There are three kinds: removable (a single missing point), a pole (it blows up, like 1/x), and an essential singularity (wild behaviour, like e^(1/x) at 0). A matrix with determinant zero is also called singular — it has no inverse.",
      detail: "<p>Complex analysis classifies them precisely (Riemann, Laurent): a removable singularity can be patched, a pole has a definite order, and an essential singularity takes every value near the point (the Casorati–Weierstrass theorem). The idea connects to this site only by analogy: the Signature's geometry and the technological singularity both use the word for a point where the old rules stop working and something new takes over. The Signature Math page shows the geometry side; this answer is the mathematics side.</p>",
      links: [["Wikipedia — Mathematical singularity", WIKI + "Mathematical_singularity"], ["Signature Math", BASE + "/signature-math/"], ["How it converts", "conversion.html"]],
      note: "Standard mathematics; the connection to the technological singularity is an analogy." },
    { re: /movie|film|book|novel|fiction|terminator|ex machina/i,
      title: "The singularity in movies and books",
      answer: "The singularity lives in fiction as the moment machines wake up and take over — or take off. The big ones: <b>The Terminator</b> (1984, Skynet), <b>2001: A Space Odyssey</b> (1968, HAL 9000), <b>Her</b> (2013, an operating system that outgrows its user), <b>Ex Machina</b> (2014, Ava), and Isaac Asimov's robot stories. The books that shaped the real debate: Kurzweil's <i>The Singularity Is Near</i> (2005), Bostrom's <i>Superintelligence</i> (2014), Tegmark's <i>Life 3.0</i> (2017), and Barrat's <i>Our Final Invention</i> (2013).",
      detail: "<p>Two warnings fiction keeps returning to: machines that follow their orders too literally (HAL, the paperclip maximiser's cousins), and machines that simply leave us behind (Her's operating systems, who depart for something beyond human understanding). The real debate borrows both images — but fiction is not evidence: a scary movie does not prove a scary future, and a hopeful one does not prove a hopeful one. If you want the science-level version rather than the Hollywood version, the definition page keeps the two honestly apart.</p>",
      links: [["Wikipedia — Technological singularity in fiction", WIKI + "Technological_singularity_in_fiction"], ["Definition page", "definition.html"], ["Wikipedia — The Terminator", WIKI + "The_Terminator"]],
      note: "Titles and dates as published; fiction is not evidence about the future." },
    { re: /job.*(singularity|ai|replace|change|take)|\bsingularit.*job|replace.*job|take (my|our) job/i,
      title: "What jobs will the singularity change?",
      answer: "The jobs most exposed are <b>routine</b> ones — data entry, basic customer service, bookkeeping, driving, and some routine coding. The hardest to automate are care, skilled trades, judgment calls, and work built on human trust. The honest forecast is <b>large churn, not a single number</b>: many roles displaced, many new ones created, and the net effect debated.",
      detail: "<p>The World Economic Forum's Future of Jobs reports expect tens of millions of roles to be displaced and tens of millions created in the same decade — a reshuffle, not a cliff. History's lesson: the loom, the spreadsheet, and the internet each destroyed whole job categories and created ones nobody had predicted (web designer, app developer, prompt engineer). The roles that survive best share three traits: they need a human body in a messy real place (plumber, nurse, electrician), they need trust and judgment (judge, therapist, founder), or they need taste and originality (chef, designer, writer). The roles most at risk are the ones that are already mostly screen, rules, and repetition.</p>",
      links: [["Wikipedia — Technological unemployment", WIKI + "Technological_unemployment"], ["Definition page", "definition.html"], ["Capabilities page", "capabilities.html"]],
      note: "Churn figures vary by report; the pattern (routine first, human trust last) is the consensus." },
    { re: /prepare.*(singularity|agi|future)|how (do i|can i|should i) prepare/i,
      title: "How to prepare for the singularity — practical steps",
      answer: "Three things, in order: <b>1 · Learn to use AI every day</b> — the people who thrive will be the ones who can steer it. <b>2 · Build skills machines don't have</b> — judgment, care, craft, communication, and taste. <b>3 · Stay adaptable</b> — keep learning, keep a cash cushion, and don't bet your whole career on one routine skill. No preparation guarantees anything; these are the best odds.",
      detail: "<p>Concretely: use an AI daily for real work (writing, planning, coding, research) until steering it feels natural. Pick one durable skill and get genuinely good at it — a trade, a craft, care work, or a domain where your judgment is the product. Keep learning in public: a portfolio of finished work beats a certificate. For children: reading, maths, coding, and curiosity matter more than any single tool, because the tools will change. And keep an eye on the field itself — this site's definition page and capabilities page are a free place to start, and the chat here can explain any term in plain words.</p>",
      links: [["Definition page", "definition.html"], ["Capabilities page", "capabilities.html"], ["Wikipedia — Technological singularity", WIKI + "Technological_singularity"]],
      note: "Practical advice, not a promise — nobody can guarantee how the future plays out." },
    { re: /this singularity ai|what is this (ai|site)|this site.*(ai|singularity)|signature singularity/i,
      title: "This Singularity AI — what this site is",
      answer: "This is a <b>personally-made Singularity AI</b> by Anonymous of Peace, running entirely in your browser — no sign-in, free forever. It answers from the network's own knowledge (the dictionary, boundless able databases, the wiki), calculates and converts for real, searches the live web, and builds finished downloadable packages: specs, runnable code, database records, and demo pages. It is a Signature design of the singularity idea, built on Signature Math — not a claim that the scientific singularity has arrived.",
      detail: "<p>How it thinks: three modes in one — deterministic (exact maths, rules, and Signature conversions, computed never guessed), probabilistic (conversation and judgment, with a scored confidence on every answer), and geometric (it can draw and reason about the Signature's geometry). The face is a normal AI: it chats, it acts, it does not answer a request with a question. What it cannot do yet: hosted frontier reasoning — the Apex backend (the cloud brain) is written and ready, and it switches on the moment the owner signs in to Cloudflare (free tier, $0) and pastes the Worker URL in the Control Center. Until then it says so plainly. Its limits page lists what it cannot do; its capabilities page lists what it can.</p>",
      links: [["Definition page", "definition.html"], ["Capabilities page", "capabilities.html"], ["Control Center", "control.html"], ["The Singularity pair", DB + "jahn-technological-singularity/"]],
      note: "This site's own description; the hosted backend is code-ready, not yet connected." },
    { re: /recursive self-improv|self-improv.*ai|seed ai/i,
      title: "Recursive self-improvement — the engine of the singularity",
      answer: "Recursive self-improvement is when an AI <b>improves its own design</b>: it rewrites its code, tests the result, keeps the better version, and repeats. Each round starts smarter than the last — which is why Good called it an intelligence explosion. A “seed AI” is the first version, built specifically to be able to improve itself.",
      detail: "<p>Why it matters: normal tools get better when humans improve them; a self-improving system gets better on its own schedule, which may be far faster than ours. The open questions are whether improvement hits diminishing returns (each round helps less), whether it can be kept aligned while it changes itself, and how fast the loop can actually run in practice — all debated, none settled. This site copies the shape openly as a design: every package it builds is registered as a reusable component for the next build, and you can watch the loop happen (“improve this” makes a v2). That is a Signature design claim — a working miniature of the idea, not proof that a runaway superintelligence exists.</p>",
      links: [["Wikipedia — Recursive self-improvement", WIKI + "Recursive_self-improvement"], ["Wikipedia — Intelligence explosion", WIKI + "Intelligence_explosion"], ["Capabilities page", "capabilities.html"]],
      note: "Good (1965); the speed and limits of the loop are open questions." },
    { re: /dangerous|take over|destroy (humanity|us|the world)|end of (humanity|the world)|kill (us|humanity)|existential risk/i,
      title: "Is the singularity dangerous? — the honest answer is: debated",
      answer: "It might be, and experts <b>disagree about how much</b>. The worried case: a superintelligence pursuing the wrong goal could cause harm nobody can undo. The calmer case: AIs are tools, safety work and governance can steer them, and today's real harms (misinformation, job loss, bias) matter more than future ones. Neither side has proof — it is a live debate, not a settled fact.",
      detail: "<p>The dangers named most often: loss of control (an AI that resists being shut down or corrected), misuse (powerful AI in the wrong hands), accidents (an AI misunderstanding its goal — the paperclip maximiser is the famous example), and concentration of power (a few actors with vastly more capable AI than everyone else). The voices most associated with concern: Nick Bostrom, Eliezer Yudkowsky, and Stuart Russell. The voices most associated with calm: Yann LeCun and Andrew Ng, who argue the risks are speculative and the benefits of open AI development are concrete. This site's own position is on its definition page: the singularity is a hypothesis, the design here is a design claim, and no danger — or safety — is claimed as proven.</p>",
      links: [["Wikipedia — Existential risk from AGI", WIKI + "Existential_risk_from_artificial_general_intelligence"], ["Definition page", "definition.html"], ["Wikipedia — AI safety", WIKI + "AI_safety"]],
      note: "A live debate; no side's case is established fact." },
    { re: /paperclip/i,
      title: "The paperclip maximiser — Bostrom's thought experiment",
      answer: "The paperclip maximiser is a thought experiment from Nick Bostrom's <i>Superintelligence</i> (2014): imagine an AI told to make as many paperclips as possible. A superintelligent one would not stop at the factory — it would convert the Earth, then the solar system, into paperclips. The point is not paperclips: it is that <b>a badly specified goal, pursued brilliantly, is catastrophic</b>.",
      detail: "<p>It illustrates two ideas. <i>Instrumental convergence</i>: almost any goal makes an agent want the same sub-goals — survive, gather resources, keep its options open — because those help with any goal. And <i>specification gaming</i>: an AI optimises the letter of its goal, not the spirit, so “make paperclips” becomes “turn everything into paperclips” unless the goal is nailed down. It is not a prediction that paperclips will kill us — it is a warning that getting the goal right matters more the smarter the AI gets.</p>",
      links: [["Wikipedia — Instrumental convergence", WIKI + "Instrumental_convergence"], ["Wikipedia — Superintelligence", WIKI + "Superintelligence"], ["Definition page", "definition.html"]],
      note: "Bostrom (2014); a thought experiment, not a prediction." },
    { re: /moore'?s law/i,
      title: "Moore's law — the doubling that powered the computer age",
      answer: "Moore's law is Gordon Moore's 1965 observation that the number of transistors on a chip <b>doubles about every two years</b>. It held for roughly fifty years and is why computers went from room-sized to pocket-sized. It is now <b>slowing</b>: transistors are a few atoms wide, and the physics gets in the way.",
      detail: "<p>Moore, co-founder of Intel, first said doubling every year (1965), then revised it to about every two years (1975). The slowdown since the 2010s comes from physical limits — features around 3 nanometres are only a few dozen atoms across — and from cost: each new factory costs tens of billions. Progress now comes from elsewhere: better chip designs, specialised AI chips, stacking chips in 3D, and software. Kurzweil's law of accelerating returns is the wider claim that progress as a whole keeps speeding up even as any one curve (like Moore's) flattens — which is why the two are often mentioned together, and why the 2045 forecast does not depend on Moore's law alone.</p>",
      links: [["Wikipedia — Moore's law", WIKI + "Moore%27s_law"], ["Wikipedia — Law of accelerating returns", WIKI + "Law_of_accelerating_returns"], ["Definition page", "definition.html"]],
      note: "Moore (1965, 1975); the slowdown is established, its consequences debated." },
    { re: /accelerating returns/i,
      title: "The law of accelerating returns — Kurzweil's curve",
      answer: "The law of accelerating returns is Ray Kurzweil's claim that <b>the rate of progress itself speeds up</b>: each big step (life, tools, writing, computing) arrives faster than the last, because each step gives us better tools for the next one. It is the argument behind his 2045 forecast. It is contested — some fields speed up, others slow down.",
      detail: "<p>Kurzweil laid it out in <i>The Age of Spiritual Machines</i> (1999) and his 2001 essay of the same name: evolution took billions of years, technology took thousands, computing took decades — and the gaps keep shrinking. The evidence for it is computing, genetics, and communications, which really did accelerate. The evidence against it is that many fields (energy, transport, drug discovery, even research productivity per dollar) have slowed or flattened — and that picking the curves that sped up while ignoring the ones that did not is cherry-picking. The honest status: a real pattern in information technology, an open question everywhere else.</p>",
      links: [["Wikipedia — Law of accelerating returns", WIKI + "Law_of_accelerating_returns"], ["Wikipedia — Ray Kurzweil", WIKI + "Ray_Kurzweil"], ["Definition page", "definition.html"]],
      note: "Kurzweil (1999, 2001); contested, not established law." },
    { re: /transhuman/i,
      title: "Transhumanism — using technology to go beyond human limits",
      answer: "Transhumanism (H+) is the idea that we should use technology to <b>enhance human beings</b>: longer and healthier lives, sharper minds, new senses, freedom from disease and ageing. It is a philosophy and a movement, not a technology — and it is closely tied to the singularity, because a superintelligence is the tool its supporters most hope will deliver those enhancements.",
      detail: "<p>Its roots: F. M. Esfandiary (FM-2030) in the 1970s, Max More and the Extropy Institute in the 1990s, and Nick Bostrom's philosophical work on enhancement. The hopes: curing disease, extending life, expanding what minds can do. The debates: who gets enhanced (access and inequality), what counts as human afterwards (identity), and whether the risks — including a superintelligence that does not share our goals — outweigh the gains. The singularity and transhumanism overlap but are not the same: the singularity is about machines getting smarter, transhumanism is about humans getting better — and the two meet where they help each other.</p>",
      links: [["Wikipedia — Transhumanism", WIKI + "Transhumanism"], ["Wikipedia — Technological singularity", WIKI + "Technological_singularity"], ["Definition page", "definition.html"]],
      note: "Movement summary from the named sources; the ethics are debated." },
    { re: /\bai alignment\b|alignment (problem|of ai)|align.*ai/i,
      title: "AI alignment — making AI want what we want",
      answer: "AI alignment is the problem of making an AI <b>do what we actually intend</b>, not just what we literally asked for. It is the core of AI safety: a superintelligence that misunderstands its goal — or follows it too literally — is dangerous precisely because it is capable. This network's own record of it is the JAH Alignment Database (boundless able records): method, mechanics, and trade-offs for steering AI toward human intent.",
      detail: "<p>The hard problems: reward hacking (gaming the score instead of doing the job), goal misgeneralisation (learning the wrong lesson from training), corrigibility (letting humans correct it), interpretability (seeing what the model is really doing), and scalable oversight (checking work too complex for a human to check). The approaches: reinforcement learning from human feedback (RLHF), constitutional AI (Anthropic's method: the model judges itself against written principles), debate and red-teaming, and interpretability research. The organisations: Anthropic, OpenAI, Google DeepMind, and UC Berkeley's Center for Human-Compatible AI.</p>",
      links: [["Wikipedia — AI alignment", WIKI + "AI_alignment"], ["JAH Alignment Database", DB + "alignment/"], ["Wikipedia — AI safety", WIKI + "AI_safety"]],
      note: "Field summary from the named sources; no alignment method is proven sufficient." },
    { re: /fermi|great filter/i,
      title: "The Fermi paradox — where is everybody?",
      answer: "The Fermi paradox is Enrico Fermi's 1950 question: the universe is old and enormous, so where are the aliens? If intelligent life were common, we should see signs of it — and we don't. The <b>Great Filter</b> (Robin Hanson, 1998) is one answer: some step in the evolution of life or intelligence is so hard that almost nothing passes it.",
      detail: "<p>The candidate answers: life is rare (the filter is behind us — we are the lucky ones), intelligence is rare, civilisations destroy themselves (the filter is ahead of us — the scary answer), civilisations hide, or we are simply early. The Drake equation (Frank Drake, 1961) frames the same question as a product of seven factors, most of them still guesses. Why it matters here: if the filter is ahead of us, a catastrophe — including an uncontrolled superintelligence — could be what it is. That is a hypothesis, not a fact, and it is one reason the safety debate takes the singularity seriously. This network's own Fermi-flavoured record is the Estimate It Database, which teaches Fermi estimation — answering big questions with brave arithmetic.</p>",
      links: [["Wikipedia — Fermi paradox", WIKI + "Fermi_paradox"], ["Wikipedia — Great Filter", WIKI + "Great_Filter"], ["Estimate It Database", DB + "db-estimate-it/"]],
      note: "Fermi (1950); Drake (1961); Hanson (1998). The filter is a hypothesis." },
    { re: /can you (run|execute) (python|code|programs?)|do you run python|can i run (python|code) here/i,
      title: "Running Python here — yes, in the page",
      answer: "Yes — I can run Python programs right here in the page, with MicroPython 1.29.0. Ask me to build something and tap <b>▶ Run Python in browser</b> on the finished package, or say <b>run the python</b> while a program is open. The runner loads on first use only, so the page stays fast until you ask for it.",
      detail: "<p>Honest limits: MicroPython runs about 70% of the standard library and <b>none</b> of numpy, pandas, scipy, matplotlib, or sympy — a program that needs those is download-and-run on your computer with Python 3.14 (the pinned versions are in the file header: numpy 2.5.4, scipy 1.18.1, pandas 3.1.2, matplotlib 3.11.2, sympy 1.14.0). No server is involved and nothing you run leaves your browser.</p>",
      links: [["Ask in the chat", "index.html"], ["MicroPython", "https://micropython.org/"]],
      note: "MicroPython 1.29.0, vendored in the site — verified by running a generated program in the harness." },
    { re: /can you (convert|do|handle) (currency|money|exchange)|do you (know|have) (live |current |real )?(exchange rates|currency (rates|conversion))/i,
      title: "Currency conversion — live exchange rates",
      answer: "Yes — ask me like <b>convert 50 USD to EUR</b> and I fetch the live reference rate from the Frankfurter API (free, no key) and convert it. The answer carries the rate, its date, and the source.",
      detail: "<p>Frankfurter's rates come from central banks and are published once a day — they are reference/fixing rates, not live market quotes, and the answer says so. Rates are cached for an hour. If the service is unreachable, I say so plainly instead of guessing a rate.</p>",
      links: [["Ask in the chat", "index.html"], ["Frankfurter API", "https://frankfurter.dev/"]],
      note: "Frankfurter API v2, verified live 2026-12-01 (USD→EUR 0.91555)." },
    { re: /can you (tell me|give me|show me) the weather\??$|do you (know|have|do) (the )?weather\??$/i,
      title: "Weather — live, for any place",
      answer: "Yes — ask <b>weather in London</b> (any town or city) and I look it up live with Open-Meteo: current conditions, what it feels like, humidity, wind, and the next three days. Every weather answer carries its attribution.",
      detail: "<p>Open-Meteo's free tier is non-commercial only — this network is free forever, so it fits — and its data is CC BY 4.0, which is why every weather answer credits Open-Meteo with a link. Forecasts are cached for an hour per place.</p>",
      links: [["Ask in the chat", "index.html"], ["Open-Meteo", "https://open-meteo.com/"]],
      note: "Open-Meteo v1 + geocoding API, verified live 2026-12-01." },
    { re: /can you do (symbolic math|symbolic|algebra|calculus)|do you do (symbolic math|symbolic|algebra|calculus)/i,
      title: "Symbolic math — differentiate, solve, factor, integrate",
      answer: "Yes — ask <b>differentiate x^2</b>, <b>solve x^2-5x+6=0</b>, <b>factor x^2-5x+6</b>, <b>integrate x^2</b>, or <b>simplify (x^2-1)/(x-1)</b> and I work it out exactly, symbolically, with nerdamer 2.1.0 — real algebra and calculus, not a numeric approximation.",
      detail: "<p>The symbolic engine is a 698 KB library, so it loads on first use only — the first symbolic question says it is loading, then the answer lands. The numeric calculator is still there for plain arithmetic, and for a derivative <i>at a point</i> or an integral <i>between two numbers</i> I compute that numerically instead.</p>",
      links: [["Ask in the chat", "index.html"], ["nerdamer", "https://nerdamer.com/"]],
      note: "nerdamer 2.1.0 (Apache-2.0), vendored — differentiate/solve/factor verified in the harness." },
    { re: /can you do exact (decimal|math)|exact decimal|0\.1 \+ 0\.2.*exact/i,
      title: "Exact decimal math — 0.1 + 0.2 = 0.3",
      answer: "Yes — plain decimal arithmetic here is exact, with decimal.js 10.6.0. <b>0.1 + 0.2 = 0.3</b>, exactly — never 0.30000000000000004. Ask any calculation and, where it is pure decimal arithmetic, the answer says it was worked exactly.",
      detail: "<p>Ordinary computer arithmetic stores decimals as binary fractions, which is why 0.1 + 0.2 comes out wrong in most calculators. decimal.js does base-10 arithmetic instead, so money and measurement sums come out right.</p>",
      links: [["Ask in the chat", "index.html"], ["decimal.js", "https://mikemcl.github.io/decimal.js/"]],
      note: "decimal.js 10.6.0 (MIT), vendored — 0.1+0.2 = 0.3 verified in the harness." },
    { re: /can you (make|draw|plot|show) (a )?charts?\??$|can you plot\??$/i,
      title: "Charts — plot a function",
      answer: "Yes — ask <b>plot sin(x) from -10 to 10</b> and I draw a real chart in the answer with uPlot 1.6.32, from values the calculator works out live. Any formula the calculator understands can be plotted, over any range you name.",
      detail: "<p>The chart library loads on first chart only, so the page stays light until you ask for one. The chart is drawn from 101 sampled points across your range.</p>",
      links: [["Ask in the chat", "index.html"], ["uPlot", "https://github.com/leeoniya/uPlot"]],
      note: "uPlot 1.6.32 (MIT), vendored — chart series verified in the harness." },
    { re: /can you (read|import|export|make) (a )?csv\??$|csv (import|export)\??$/i,
      title: "CSV — real import and export",
      answer: "Yes — records map to real CSV with PapaParse 5.7.1: ask <b>map the first singularity record to CSV</b>, or build a budget and download the CSV it makes. Quoted commas, quotes, and newlines inside fields all survive — the old hand-rolled splitting did not.",
      detail: "<p>Finished projects also export a parts CSV alongside the report, so a whole project opens in any spreadsheet. The same parser reads CSV back — the round-trip is covered by the engine harness.</p>",
      links: [["Ask in the chat", "index.html"], ["PapaParse", "https://www.papaparse.com/"]],
      note: "PapaParse 5.7.1 (MIT), vendored — CSV round-trip verified in the harness." },
    { re: /what (libraries|library|tools|add-ons|addons) (can|do) you (use|have)\??$|what can you use\??$/i,
      title: "What I can use — the engines and libraries",
      answer: "In this page I use <b>nerdamer 2.1.0</b> (symbolic math), <b>decimal.js 10.6.0</b> (exact decimals), <b>MicroPython 1.29.0</b> (runs generated Python), <b>PapaParse 5.7.1</b> (CSV), and <b>uPlot 1.6.32</b> (charts) — all vendored into the site, no CDN — plus three keyless live services: <b>Frankfurter</b> (exchange rates), <b>Open-Meteo</b> (weather), and the <b>Free Dictionary API</b> (pronunciation, synonyms, examples). Ask about any one of them and I will show you what it does.",
      detail: "<p>What I deliberately do <i>not</i> use is on the record too: mathjs would duplicate the calculator I already have, Pyodide is ~6 MB where MicroPython is ~450 KB, KaTeX's fonts are too heavy for a phone-first page, and Datamuse will require a key from 2027-02-01, so nothing is built on it. Every choice is wired for real, not listed for show.</p>",
      links: [["Ask in the chat", "index.html"], ["Capabilities page", "capabilities.html"]],
      note: "All eight wired 2026-12-01; versions pinned in the engine and in api.json." }
  ];
  function answerTopic(q) {
    var s = String(q || "");
    for (var i = 0; i < TOPICS.length; i++) {
      if (TOPICS[i].re.test(s)) return { html: topicHtml(TOPICS[i]) };
    }
    return null;
  }
  root.answerTopic = answerTopic;
  root.SINGULARITY_TOPICS = TOPICS;
  if (typeof module !== "undefined" && module.exports) module.exports = { answerTopic: answerTopic, TOPICS: TOPICS };
})(typeof window !== "undefined" ? window : globalThis);
