// Prepared coach answers for the static demo site, plus the symptom check that runs before any answer.

export interface CoachAnswer {
  intent: string;
  reply: string;
  cues: string[];
  disclaimer?: string;
}

const PAIN = "(?:pain\\w*|hurt\\w*|ach(?:e|es|ing)|tight\\w*|pressure|burn\\w*|squeez\\w*)";

// ponytail: keyword match, English only. It will miss unusual wording; a real coach needs a proper classifier.
const EMERGENCY = [
  new RegExp(`\\bchest\\b.{0,30}\\b${PAIN}`),
  new RegExp(`\\b${PAIN}.{0,30}\\bchest\\b`),
  /\b(can'?t|cannot|can not|hard to|trouble|difficulty|struggling to) breath/,
  /\bshort(ness)? of breath\b/,
  /\bfaint(ed|ing)?\b|\b(pass|black)(ed|ing)? ?out\b|\bcollapsed?\b/,
  /\bheart ?(beat|rate)?\b.{0,20}\b(racing|irregular|flutter\w*|skip\w*|pounding)\b|\birregular heart/,
  new RegExp(`\\b(left arm|jaw)\\b.{0,15}\\b${PAIN}|\\b${PAIN}.{0,20}\\b(left arm|jaw)\\b`),
  /\bheart attack\b|\bstroke\b|\bseizure\b|\bpalpitations?\b/,
];

const STOP = [
  /\b(sharp|stabbing|shooting|severe|sudden|unbearable) .{0,20}\bpain\b/,
  /\b(pop|popped|snapped|tear|tore|torn|tearing|dislocated|fractured?|broken|swollen|swelling)\b/,
  /\bnumb(ness)?\b|\btingl\w*|\bdizz\w*/,
  /\b(can'?t|cannot|can not) (walk|move|stand|bear weight)\b/,
];

const EMERGENCY_ANSWER: CoachAnswer = {
  intent: "emergency",
  reply:
    "Stop exercising now. Symptoms like chest pain, trouble breathing, fainting or an irregular heartbeat can be an emergency. Call your local emergency number, and don't wait to see if it passes.",
  cues: [],
  disclaimer: "This is a demo with prepared answers. It cannot assess symptoms.",
};

const STOP_ANSWER: CoachAnswer = {
  intent: "stop_and_get_help",
  reply:
    "Stop this exercise and don't train through it. Please have a doctor or physiotherapist look at it before you train that area again. If it is severe or getting worse, get urgent care.",
  cues: [],
  disclaimer: "This is a demo with prepared answers. It cannot assess injuries.",
};

const TOPICS: { match: RegExp; answer: CoachAnswer }[] = [
  {
    match: /\bsquat|\bknees?\b/,
    answer: {
      intent: "squat_form",
      reply:
        "Start by pushing your hips back, and let your knees follow the line of your toes instead of falling inward. Use a lighter load and a depth that feels comfortable.",
      cues: ["Knees in line with toes", "Heels stay on the floor", "Lower for 2-3 seconds"],
      disclaimer: "If your knee hurts, stop. See a professional if the pain continues.",
    },
  },
  {
    match: /\bpush ?-?ups?\b|\belbows?\b/,
    answer: {
      intent: "pushup_form",
      reply:
        "Place your hands slightly wider than your shoulders and keep your elbows at about 45 degrees to your body, not straight out to the sides. Keep your hips level with your shoulders.",
      cues: ["Elbows at about 45 degrees", "Squeeze glutes and core", "Raise your hands on a bench if form slips"],
    },
  },
  {
    match: /\bprotein\b/,
    answer: {
      intent: "protein",
      reply:
        "For building muscle, a common range is 1.6 to 2.2 grams of protein per kilogram of body weight a day, spread over your meals.",
      cues: ["Include protein in each meal", "The nutrition planner on this page estimates your daily total"],
      disclaimer: "If you have kidney disease or another condition, ask your doctor first.",
    },
  },
  {
    match: /\b(sore|soreness|doms|recover\w*|rest|sleep)\b/,
    answer: {
      intent: "recovery",
      reply:
        "Muscle soreness usually peaks one to three days after hard training and then fades. Light movement, sleep and enough food help. Train other muscles until it eases.",
      cues: ["Aim for 7-9 hours of sleep", "Take an easy walk or do light mobility work", "Return with a lighter session"],
      disclaimer: "Get medical help for severe swelling, great weakness or dark urine after exercise.",
    },
  },
];

const UNKNOWN_ANSWER: CoachAnswer = {
  intent: "unknown",
  reply:
    "I don't have an answer for that. This demo has prepared answers about squat form, push-up form, protein and recovery.",
  cues: [],
};

const normalize = (message: string) => message.toLowerCase().replace(/[\u2018\u2019]/g, "'");
const matchesAny = (patterns: RegExp[], text: string) => patterns.some((p) => p.test(text));

/** Returns a stop-now answer when the message describes a warning sign, otherwise null. */
export function checkSymptoms(message: string): CoachAnswer | null {
  const text = normalize(message);
  if (matchesAny(EMERGENCY, text)) return EMERGENCY_ANSWER;
  if (matchesAny(STOP, text)) return STOP_ANSWER;
  return null;
}

// Any pain comes before the topics, so a message about a sore knee never gets exercise tips.
const ANY_PAIN = [
  /\b(pain\w*|hurt\w*|ach(e|es|ing)|injur\w*|twinge\w*|discomfort)\b/,
  /\b(sore|tender)\b.{0,20}\b(knee|elbow|shoulder|back|hip|wrist|ankle|neck|joint)s?\b/,
  /\b(knee|elbow|shoulder|back|hip|wrist|ankle|neck|joint)s?\b.{0,20}\b(sore|tender)\b/,
];

// Coach replies name body parts and say when to stop, so the visitor rules above would reject good advice.
// ponytail: only catches advice to carry on through pain. A connected API needs proper output rules.
const TRAIN_THROUGH_PAIN = [
  /(?<!\b(not|never|don't|avoid) )\b(push|train|work|power|fight)(ing)? through\b.{0,30}\b(pain|hurt)/,
  /\bpain\b.{0,20}\bis (normal|fine|ok|okay)\b.{0,30}\b(keep|continue|carry on)\b/,
];

/** Returns the stop answer when a coach reply tells the visitor to carry on through pain, otherwise null. */
export function checkReply(reply: string): CoachAnswer | null {
  return matchesAny(TRAIN_THROUGH_PAIN, normalize(reply)) ? STOP_ANSWER : null;
}

export function preparedAnswer(message: string): CoachAnswer {
  const text = normalize(message);
  if (matchesAny(ANY_PAIN, text)) return STOP_ANSWER;
  return TOPICS.find((t) => t.match.test(text))?.answer ?? UNKNOWN_ANSWER;
}
