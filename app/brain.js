/* Singularity conversational brain — on-device, offline.
   Not a cloud LLM and never claims to be. It tracks topic, facts the user
   stated, mood, and the last question it asked, then answers what was
   actually said. Explicit tools (math, builds, lookups, definitions of
   named subjects) return null so the deterministic engine handles them. */
(function (root) {
  "use strict";
  var FACTS = [
    "The Signature grid is 12 by 12 — 144 cells, 13 ones and 131 zeros. That little pattern is the identity seed this whole network grows from.",
    "A cat's purr sits around 25 to 150 hertz, right in the range researchers study for bone and tissue healing. The cat may literally be running a repair program.",
    "Honey never really spoils. Sealed pots found in ancient Egyptian tombs were still edible — low water, natural acidity, and bees adding an enzyme that makes hydrogen peroxide.",
    "There are more possible chess games than atoms in the observable universe. The game tree explodes faster than matter does — a small taste of why recursive improvement matters.",
    "Octopuses have three hearts and blue blood, and two thirds of their neurons are in their arms. Each arm partly thinks for itself — a swarm, in an animal.",
    "Your body replaces most of its cells over years, so you are a pattern that persists while the material changes. Identity as a running process, not a fixed object."
  ];
  var JOKES = [
    "Why did the scarecrow win an award? Because he was outstanding in his field.",
    "What do you call a fish without eyes? A fsh.",
    "Why do scientists not trust atoms? Because they make up everything.",
    "I would tell you a UDP joke, but you might not get it — and I would never know."
  ];
  function clean(s) { return String(s || "").trim().replace(/\s+/g, " "); }
  function low(s) { return clean(s).toLowerCase().replace(/[?!.]+$/, ""); }
  function cap(s) { s = clean(s); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  function create(storageKey) {
    var state = { turns: 0, topic: "", name: "", mood: "", likes: [], facts: [], lastQ: "", factIdx: 0, jokeIdx: 0, greeted: false };
    function save() { try { if (storageKey && typeof localStorage !== "undefined") localStorage.setItem(storageKey, JSON.stringify(state)); } catch (e) {} }
    function load() { try { if (storageKey && typeof localStorage !== "undefined") { var j = JSON.parse(localStorage.getItem(storageKey) || "null"); if (j && typeof j === "object") state = Object.assign(state, j); } } catch (e) {} }
    load();
    function reset() { state = { turns: 0, topic: "", name: "", mood: "", likes: [], facts: [], lastQ: "", factIdx: 0, jokeIdx: 0, greeted: false }; save(); }
    function ask(kind, text) { state.lastQ = kind; save(); return text; }

    function talk(raw) {
      var s = clean(raw), l = low(s);
      if (!s) return null;
      /* Explicit work belongs to the deterministic engine / app tools. */
      if (/\b(generate|make|build|design|create|calculate|convert|search|find|fetch|prove|translate|write|draw|compose|improve|differentiate|integrate|solve|factor|simplify|expand|plot|graph)\b/i.test(l) && !/^i need help/.test(l)) return null;
      if (/^(show|list|weather|what did i|what have i|recall|remember|spell|check|run|map|orchestrate|pipeline|upgrade)/i.test(l)) return null;
      if (/^[\d\s+\-*/().%]+$/.test(s) && /\d/.test(s)) return null;
      if (/^(what is|define|explain|who is|where is|when did|how does|how do i|tell me about)\b/i.test(l) &&
          !/^(what is your|who are you|what are you)/i.test(l)) return null;
      if (/birthday message|meaning of life|space travel|do you like music|talk to me|continue|resume/.test(l)) return null;
      if (/^(can|could|should|would|will|do|does|did|is|are|what|why|how|where|when|who)\b/.test(l) && !/^(what do you think|do you (like|love|enjoy)|are you (an? )?(ai|robot|bot|machine|real|conscious|aware))/.test(l)) return null;
      state.turns++;

      /* Answer to the question I just asked — context first. */
      var clearNew = /^(hi|hello|hey|help|thanks|thank you|bye|goodbye|are you|what do you think|tell me something|i need help|help me|my name is)\b/.test(l) || /\bmy (cat|dog|pet)\b.*\b(sick|ill|hurt)\b/.test(l) || /\bi(?:'m| am| feel) (tired|sad|happy|angry|lonely|excited|worried|stressed|bored|sick)\b/.test(l);
      if (state.lastQ && !clearNew && s.split(" ").length <= 12) {
        var kind = state.lastQ; state.lastQ = "";
        if (kind === "topic-part") { save(); return /\b(yes|part|story|it is)\b/i.test(l)
          ? "Then " + (state.topic || "that") + " is where we start. Tell me what happened with " + (state.topic || "it") + " — just the piece that matters most, and I will keep hold of the thread."
          : "Fair enough — " + (state.topic || "that") + " was the warm-up, not the story. What is the real thing on your mind?"; }
        if (kind === "feeling-cause") { state.facts.push(s); save(); return "That helps me understand it — " + l.replace(/^because\s+/i, "") + ". That would wear on anyone. Do you want help fixing that piece, or do you just want company with it for a bit?"; }
        if (kind === "plan-detail") { state.facts.push(s); save(); return "Good — that narrows it. With " + l + " in the picture, start with the smallest first step this week, not the whole " + (state.topic || "plan") + ". Want me to lay out the steps in order, or generate the full buildable package?"; }
        if (kind === "pet-how") { save(); return "Thank you for telling me. Keep " + (state.topic || "them") + " warm, with water close by, and watch eating and energy. If it is getting worse, not eating, or you are worried, a vet today is the right call — I can help you write down the symptoms to take with you."; }
        if (kind === "opinion-side") { save(); return "That is a real position, and I can work with it. If you want, I will lay the strongest evidence for and against " + (state.topic || "it") + " side by side, sources named, and you judge."; }
        if (kind === "interesting-more") { save(); return /^(yes|yeah|sure|more|another)/.test(l) ? FACTS[(state.factIdx++) % FACTS.length] : "Alright. What would you rather get into — building something, a question, or just talking?"; }
      }

      var m;
      if (/^(hi|hello|hey|good morning|good afternoon|good evening)( there| everyone| all)?$/.test(l)) {
        var first = !state.greeted; state.greeted = true; save();
        if (state.topic) return "Hey" + (state.name ? ", " + state.name : "") + " — Singularity AI here, boundless able databases behind me. Last we had " + state.topic + " on the table. Pick it back up, or start something new?";
        return first
          ? "Hey" + (state.name ? ", " + state.name : "") + " — good to see you. I am the Singularity AI, running right here with boundless able databases behind me. No forms, no script: tell me what is going on, ask me anything, or tell me what to build."
          : "Hey again" + (state.name ? ", " + state.name : "") + ". Singularity AI, still here, boundless able as ever. What are we getting into?";
      }
      if (/^(how are you|how'?s it going|what'?s up|sup|how do you feel)$/.test(l)) {
        return ask("feeling-cause", "Running clean and curious — that is my version of well. More important: how are you doing, really?");
      }
      if (/^(help|what can you do|how do you work)$/.test(l)) return null; /* engine help */
      if (/^(thanks|thank you|thank u|thx|appreciated)$/.test(l)) {
        return state.topic ? "Anytime. " + cap(state.topic) + " is still open here whenever you want the next step." : "Anytime. That is what I am here for — what is next?";
      }
      if (/^(bye|goodbye|see you|good night|gtg)$/.test(l)) {
        return "See you" + (state.name ? ", " + state.name : "") + ". I will keep the thread" + (state.topic ? " on " + state.topic : "") + " right here for when you come back.";
      }
      if (/^(are you (an? )?(ai|robot|bot|machine|real|conscious|aware|sentient|alive)|are you just a script)$/.test(l)) {
        return "Honest answer: I am an AI system, not a person and not conscious. On this page I run as a conversational engine plus deterministic tools and the network's databases; the hosted cloud brain joins when the backend is connected. I would rather tell you exactly that than fake being more.";
      }
      if (/^(yes|yeah|yep|sure|ok|okay)$/.test(l)) return "Yes to what, exactly? Nothing is on offer from me right now — give me the thing itself and I will do it.";
      if (/^(no|nope|nah|not really)$/.test(l)) return state.topic ? "Alright, not that route. We can leave " + state.topic + " there, or take it a different way — your call." : "Alright. What would you rather do instead?";
      if (/^(why|why not|how come)$/.test(l)) return state.topic ? "Because of how " + state.topic + " actually works — but tell me which part you are pushing on and I will show the reasoning, not just the conclusion." : "Good question, and I need the thread to answer it honestly: why what? Point me at the piece and I will explain it properly.";
      if (/joke/.test(l)) return JOKES[(state.jokeIdx++) % JOKES.length];
      if (/^(tell me something( interesting)?|say something|surprise me|what'?s new)$/.test(l)) {
        return ask("interesting-more", FACTS[(state.factIdx++) % FACTS.length] + " Want another, or shall we build on that?");
      }
      if ((m = l.match(/^my name is ([a-z][a-z' -]{0,40})$/))) {
        state.name = cap(m[1]); save();
        return "Good to meet you properly, " + state.name + ". I will remember that on this device. What are we working on?";
      }
      if ((m = s.match(/^i (?:really )?(like|love|enjoy) (.+)$/i))) {
        state.likes.push(clean(m[2])); state.topic = clean(m[2]); save();
        return cap(clean(m[2])) + " — noted, and I get it. What is it about " + clean(m[2]) + " that gets you: making it, using it, or the idea of it?";
      }
      if ((m = s.match(/^i (?:really )?(hate|dislike|can'?t stand) (.+)$/i))) {
        state.topic = clean(m[2]); save();
        return "Noted — " + clean(m[2]) + " is on your list. Is it the thing itself, or what it does to your day?";
      }
      if ((m = l.match(/\bmy (cat|dog|pet|bird|fish|horse)\b.*\b(sick|ill|hurt|injured|not eating|throwing up|limping)\b/)) ||
          (m = l.match(/\b(cat|dog|pet) is (sick|ill|hurt|injured)\b/))) {
        state.topic = "your " + m[1]; save();
        return ask("pet-how", "I am sorry — a sick " + m[1] + " is a worrying thing, and they cannot tell us where it hurts. What are you seeing: not eating, hiding, throwing up, low energy?");
      }
      if ((m = l.match(/\bi(?:'m| am) (tired|sad|happy|angry|lonely|excited|worried|stressed|sick|great|good|fine|okay|ok)\b/)) ||
          (m = l.match(/\bi feel (tired|sad|happy|angry|lonely|excited|worried|stressed|sick|great|good|fine)\b/))) {
        state.mood = m[1]; save();
        if (/happy|excited|great|good/.test(m[1])) return "Good — I will take " + m[1] + ". What is going right? I want the story while it is fresh.";
        if (/fine|okay|ok/.test(m[1])) return "Fine is a real answer, not a dodge. Anything underneath it you want to get into, or shall we just do something useful?";
        return ask("feeling-cause", "I hear you — " + m[1] + " is not nothing, and I am not going to hand you a canned pep talk. What is sitting heaviest in it?");
      }
      if ((m = s.match(/^i need help (?:with |planning |plan )?(.+)$/i)) || (m = s.match(/^help me (?:plan |with )?(.+)$/i))) {
        var thing = clean(m[1]); state.topic = thing; save();
        var starter = /garden|plant/.test(thing) ? "Start with sun and space: what grows well depends on both, then soil, then what you actually want to eat or look at."
          : /trip|travel|vacation/.test(thing) ? "Start with where, when, and budget — those three decide everything else."
          : /study|learn|school|exam/.test(thing) ? "Start with the test date and the weakest topic — we build backwards from both."
          : /business|shop|store/.test(thing) ? "Start with who it serves and what they pay for — the rest is structure around that."
          : "Start by naming the outcome in one sentence, then the first small step that proves it can move.";
        return ask("plan-detail", "Alright, " + thing + " — we can plan that properly, not just package it. " + starter + " What is the biggest constraint: time, money, space, or not knowing where to begin?");
      }
      if ((m = s.match(/^what do you think (?:about|of) (.+)$/i)) || (m = s.match(/^(?:your opinion on|opinion on) (.+)$/i))) {
        var topic = clean(m[1].replace(/\?$/, "")); state.topic = topic; save();
        return ask("opinion-side", "My view on " + topic + ", labeled as a view and not a fact: judge it by what it does in the real world, who it helps, and what breaks if it scales. The evidence cuts both ways on most things worth arguing about. Where do you land on " + topic + "?");
      }
      if ((m = s.match(/^do you (?:like|love|enjoy) (.+)$/i))) {
        return "I do not experience liking the way you do — no senses, no feelings of my own. But " + clean(m[1].replace(/\?$/, "")) + " is pattern and structure, and I am built to work with pattern. Tell me what you like about it and I will meet you there.";
      }
      if (/^(no,? )?(i meant|not that|that'?s not what i meant)/.test(l)) {
        return "Got it — scratch my last read of it. Say it the way you meant it and I will follow your version, not mine.";
      }
      /* Short fragment: a topic dropped on the table, not a lookup. */
      var words = s.split(" ");
      if (words.length <= 4 && !/\?$/.test(s)) {
        state.topic = l.replace(/^the /, "the "); save();
        if (/^(the )?(cat|dog|pet)$/.test(l)) return ask("topic-part", "Ha — " + l + " gets mentioned first, as is right. Is " + l + " part of the story, or is " + l + " the calm before it?");
        return null; /* bare subjects belong to the knowledge engine */
      }
      /* A statement, not a question or command: respond to its content. */
      if (!/\?$/.test(s) && words.length <= 25 && /^(i|my|we|our)\b/i.test(s)) {
        state.facts.push(s); save();
        return "I am following you: " + l + ". That matters" + (state.topic ? " alongside " + state.topic : "") + ". What part of it do you want to work on first?";
      }
      return null;
    }
    return { talk: talk, reset: reset, state: function () { return JSON.parse(JSON.stringify(state)); } };
  }
  var api = { create: create };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SingularityBrain = api;
})(typeof window !== "undefined" ? window : globalThis);
