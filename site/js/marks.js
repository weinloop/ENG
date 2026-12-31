const IRREG = {
  arise: ["arise", "arose", "arisen", "arising", "arises"],
  bend: ["bend", "bent", "bending", "bends"],
  bind: ["bind", "bound", "binding", "binds"],
  come: ["come", "came", "coming", "comes"],
  do: ["do", "did", "done", "doing", "does"],
  fall: ["fall", "fell", "fallen", "falling", "falls"],
  find: ["find", "found", "finding", "finds"],
  fling: ["fling", "flung", "flinging", "flings"],
  get: ["get", "got", "gotten", "getting", "gets"],
  give: ["give", "gave", "given", "giving", "gives"],
  go: ["go", "went", "gone", "going", "goes"],
  hang: ["hang", "hung", "hanged", "hanging", "hangs"],
  hold: ["hold", "held", "holding", "holds"],
  keep: ["keep", "kept", "keeping", "keeps"],
  lay: ["lay", "laid", "laying", "lays"],
  make: ["make", "made", "making", "makes"],
  rise: ["rise", "rose", "risen", "rising", "rises"],
  say: ["say", "said", "saying", "says"],
  shrink: ["shrink", "shrank", "shrunk", "shrinking", "shrinks"],
  spin: ["spin", "spun", "spinning", "spins"],
  stand: ["stand", "stood", "standing", "stands"],
  take: ["take", "took", "taken", "taking", "takes"],
  withdraw: ["withdraw", "withdrew", "withdrawn", "withdrawing", "withdraws"],
  undertake: ["undertake", "undertook", "undertaken", "undertaking", "undertakes"],
  bet: ["bet", "betting", "bets"],
  forecast: ["forecast", "forecasts", "forecasted", "forecasting"],
  pant: ["pant", "pants", "panted", "panting"],
  notify: ["notify", "notified", "notifies", "notifying"],
};

const PHRASES = {
  "be on good terms with someone": String.raw`\b(?:be|was|were|is|are|been)\s+on good terms with\b`,
  "come upon": String.raw`\b(?:come|came|comes|coming)\s+upon\b`,
  "bring about": String.raw`\b(?:bring|brings|bringing|brought)\s+about\b`,
  "set on someone": String.raw`\b(?:set|sets|setting)\s+on\s+(?:someone|him|her|them|me|you|a|the)\b`,
  "get somewhere": String.raw`\b(?:get|got|gets|getting)\s+somewhere\b`,
  "set something back": String.raw`\b(?:set|sets|setting)\s+(?:\w+\s+){0,3}back\b`,
  "come to nothing": String.raw`\b(?:come|came|comes|coming)\s+to nothing\b`,
  "say to oneself": String.raw`\b(?:say|says|said|saying)\s+to\s+(?:oneself|himself|herself|myself|yourself)\b`,
  "look round": String.raw`\b(?:look|looks|looked|looking)\s+round\b`,
  "stand by someone": String.raw`\b(?:stand|stands|stood|standing)\s+by\s+(?:someone|him|her|them|me|you|his|the)\b`,
  "rise to the occasion": String.raw`\b(?:rise|rises|rose|rising|risen)\s+to the occasion\b`,
  "make up for": String.raw`\b(?:make|makes|made|making)\s+up for\b`,
  "make up with someone": String.raw`\b(?:make|makes|made|making)\s+up with\b`,
  "hold one's ground": String.raw`\b(?:hold|holds|held|holding)\s+(?:one's|his|her|their|my|your)\s+ground\b`,
  "make the most of": String.raw`\b(?:make|makes|made|making)\s+the most of\b`,
  "fall back on": String.raw`\b(?:fall|falls|fell|falling|fallen)\s+back on\b`,
  "find fault with": String.raw`\b(?:find|finds|found|finding)\s+fault with\b`,
  "get over": String.raw`\b(?:get|gets|got|getting)\s+over\b`,
  "bring back": String.raw`\b(?:bring|brings|bringing|brought)\s+back\b`,
  "take someone out": String.raw`\b(?:take|takes|took|taking|taken)\s+(?:someone|him|her|them|you|\w+)\s+out\b`,
  "stand by something": String.raw`\b(?:stand|stands|stood|standing)\s+by\s+(?:something|the|a|his|her|that|this)\b`,
  "hand something down": String.raw`\b(?:hand|hands|handed|handing)\s+(?:\w+\s+){0,3}down\b`,
  "check in": String.raw`\b(?:check|checks|checked|checking)\s+in\b`,
  "look one's best": String.raw`\b(?:look|looks|looked|looking)\s+(?:one's|his|her|their|my|your|its)\s+best\b`,
  "come over someone": String.raw`\b(?:come|comes|came|coming)\s+over\s+(?:someone|him|her|them|me|you)\b`,
  "single out": String.raw`\b(?:single|singles|singled|singling)\s+(?:\w+\s+){0,2}out\b`,
  "come up": String.raw`\b(?:come|comes|came|coming)\s+up\b`,
  "hold on": String.raw`\b(?:hold|holds|held|holding)\s+on\b`,
  "get down to business": String.raw`\b(?:get|gets|got|getting)\s+down to business\b`,
  "go round": String.raw`\b(?:go|goes|went|going|gone)\s+round\b`,
  "hang on": String.raw`\b(?:hang|hangs|hung|hanging)\s+on\b`,
  "go on about something": String.raw`\b(?:go|goes|went|going)\s+on about\b`,
  "keep away": String.raw`\b(?:keep|keeps|kept|keeping)\s+(?:\w+\s+){0,2}away\b`,
  "do away with": String.raw`\b(?:do|does|did|doing|done)\s+away with\b`,
  "cast someone aside": String.raw`\b(?:cast|casts|casting)\s+(?:\w+\s+){0,2}aside\b`,
  "lay bare": String.raw`\b(?:lay|lays|laid|laying)\s+bare\b`,
  "take stock of": String.raw`\b(?:take|takes|took|taking|taken)\s+stock of\b`,
  "give something off": String.raw`\b(?:give|gives|gave|giving|given)\s+off\b`,
  "take something off": String.raw`\b(?:take|takes|took|taking|taken)\s+(?:\w+\s+){0,3}off\b`,
  "make something out": String.raw`\b(?:make|makes|made|making)\s+(?:\w+\s+){0,3}out\b`,
  "cut across": String.raw`\b(?:cut|cuts|cutting)\s+across\b`,
  "get nowhere": String.raw`\b(?:get|gets|got|getting)\s+nowhere\b`,
  "orientate oneself": String.raw`\b(?:orientate|orientates|orientated|orientating)\s+(?:oneself|himself|herself|myself|yourself)\b`,
  "to one's face": String.raw`\bto\s+(?:one's|his|her|their|my|your)\s+face\b`,
  "at its best": String.raw`\bat its best\b`,
  "on no account": String.raw`\bon no account\b`,
  "as for": String.raw`\bas for\b`,
  "on the air": String.raw`\bon the air\b`,
  "in one": String.raw`\bin one\b`,
  "on time": String.raw`\bon time\b`,
  "hard and fast": String.raw`\bhard and fast\b`,
  "come on": String.raw`\b(?:come|comes|came|coming)\s+on\b`,
  "set in": String.raw`\b(?:set|sets|setting)\s+in\b`,
  "in time": String.raw`\bin time\b`,
  "set out": String.raw`\b(?:set|sets|setting)\s+out\b`,
  "in no time": String.raw`\bin no time\b`,
  "come across": String.raw`\b(?:come|comes|came|coming)\s+across\b`,
  "go back": String.raw`\b(?:go|goes|went|going|gone)\s+back\b`,
  "go into": String.raw`\b(?:go|goes|went|going|gone)\s+into\b`,
  "go by": String.raw`\b(?:go|goes|went|going|gone)\s+by\b`,
  "go through": String.raw`\b(?:go|goes|went|going|gone)\s+through\b`,
  "go with": String.raw`\b(?:go|goes|went|going|gone)\s+with\b`,
  "get round": String.raw`\b(?:get|gets|got|getting)\s+round\b`,
  "get through": String.raw`\b(?:get|gets|got|getting)\s+through\b`,
  "get away": String.raw`\b(?:get|gets|got|getting)\s+away\b`,
  "get off": String.raw`\b(?:get|gets|got|getting)\s+off\b`,
  "get on": String.raw`\b(?:get|gets|got|getting)\s+on\b`,
  "get at": String.raw`\b(?:get|gets|got|getting)\s+at\b`,
  "keep off": String.raw`\b(?:keep|keeps|kept|keeping)\s+off\b`,
  "check out": String.raw`\b(?:check|checks|checked|checking)\s+out\b`,
  "cast off": String.raw`\b(?:cast|casts|casting)\s+off\b`,
  "set off": String.raw`\b(?:set|sets|setting)\s+off\b`,
  "clear out": String.raw`\b(?:clear|clears|cleared|clearing)\s+out\b`,
  "pull over": String.raw`\b(?:pull|pulls|pulled|pulling)\s+over\b`,
  "look for": String.raw`\b(?:look|looks|looked|looking)\s+for\b`,
  "look out for": String.raw`\b(?:look|looks|looked|looking)\s+out for\b`,
  "leave for": String.raw`\b(?:leave|leaves|left|leaving)\s+for\b`,
  "leave behind": String.raw`\b(?:leave|leaves|left|leaving)\s+(?:\w+\s+){0,3}behind\b`,
  "come along": String.raw`\b(?:come|comes|came|coming)\s+along\b`,
  "stick around": String.raw`\b(?:stick|sticks|stuck|sticking)\s+around\b`,
  "take off": String.raw`\b(?:take|takes|took|taken|taking)\s+off\b`,
  "end up": String.raw`\b(?:end|ends|ended|ending)\s+up\b`,
  "break away": String.raw`\b(?:break|breaks|broke|broken|breaking)\s+away\b`,
  "give way": String.raw`\b(?:give|gives|gave|given|giving)\s+way\b`,
  "pass by": String.raw`\b(?:pass|passes|passed|passing)\s+by\b`,
  "pick up": String.raw`\b(?:pick|picks|picked|picking)\s+(?:\w+\s+){0,2}up\b`,
  "settle in": String.raw`\b(?:settle|settles|settled|settling)\s+(?:\w+\s+){0,2}in\b`,
  "stand in line": String.raw`\b(?:stand|stands|stood|standing)\s+in line\b`,
  "later on": String.raw`\blater on\b`,
  "at full tilt": String.raw`\bat full tilt\b`,
  "on board": String.raw`\bon board\b`,
  "all set": String.raw`\ball set\b`,
  "find one's bearings": String.raw`\b(?:find|finds|found|finding)\s+(?:one's|his|her|their|my|your)\s+bearings\b`,
  "lose one's bearings": String.raw`\b(?:lose|loses|lost|losing)\s+(?:one's|his|her|their|my|your)\s+bearings\b`,
};

const EXTRAS = {
  christian: ["christian", "christians"],
  fahrenheit: ["fahrenheit"],
  bacterium: ["bacterium", "bacteria"],
  corps: ["corps"],
  series: ["series"],
  pants: ["pants"],
  focus: ["focus", "focused", "focuses", "focusing"],
  harbor: ["harbor", "harbors", "harbour", "harbours"],
  memento: ["memento", "mementos"],
  laden: ["laden"],
};

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function inflections(word) {
  const forms = new Set([word, ...(IRREG[word] || []), ...(EXTRAS[word] || [])]);
  forms.add(`${word}s`);
  forms.add(`${word}es`);
  forms.add(`${word}ed`);
  forms.add(`${word}d`);
  forms.add(`${word}ing`);
  if (word.endsWith("e")) {
    forms.add(`${word}d`);
    forms.add(`${word.slice(0, -1)}ing`);
  }
  if (word.endsWith("y") && word.length > 1 && !"aeiou".includes(word.at(-2))) {
    forms.add(`${word.slice(0, -1)}ies`);
    forms.add(`${word.slice(0, -1)}ied`);
  }
  if (
    word.length >= 3 &&
    !"aeiouwxy".includes(word.at(-1)) &&
    "aeiou".includes(word.at(-2)) &&
    !"aeiou".includes(word.at(-3))
  ) {
    forms.add(`${word}${word.at(-1)}ed`);
    forms.add(`${word}${word.at(-1)}ing`);
  }
  return [...forms];
}

function patternFor(item) {
  const word = String(item.word || "").toLowerCase();
  if (word === "situate") return /\b(?:situate|situates|situating)\b/gi;
  if (PHRASES[word]) return new RegExp(PHRASES[word], "gi");
  if (word.includes(" ") || word.includes("'")) {
    return new RegExp(`\\b${escapeRegExp(word)}\\b`, "gi");
  }
  const forms = inflections(word).sort((left, right) => right.length - left.length);
  return new RegExp(`\\b(?:${forms.map(escapeRegExp).join("|")})\\b`, "gi");
}

export function findStoryMatches(text, words) {
  const source = String(text || "");
  const candidates = [];
  for (const item of words || []) {
    const pattern = patternFor(item);
    for (const match of source.matchAll(pattern)) {
      candidates.push({
        id: item.id,
        start: match.index,
        end: match.index + match[0].length,
        length: match[0].length,
      });
    }
  }
  candidates.sort((left, right) => left.start - right.start || right.length - left.length);
  const chosen = [];
  let cursor = 0;
  for (const candidate of candidates) {
    if (candidate.start < cursor) continue;
    chosen.push({ id: candidate.id, start: candidate.start, end: candidate.end });
    cursor = candidate.end;
  }
  return chosen;
}
