import type { Conversation, DiscussionThread, ForumSpaceId, Member, Notification } from "./types";

/** All members, discussions and messages are fictional. */
export const members: Member[] = [
  { id: "noor", name: "Noor A.", role: "peer", region: "Middle East", languages: ["ar", "en"], interests: ["University", "Poetry", "Family"], about: "Architecture student. I have been part of an online group for three years and enjoy talking with people who are just starting university.", offers: ["Text chat", "Video, camera optional"] },
  { id: "tom", name: "Tom W.", role: "member", region: "Northern Europe", languages: ["en"], interests: ["Running", "Teaching"] },
  { id: "luiza", name: "Luiza M.", role: "mentor", region: "South America", languages: ["pt", "es", "en"], interests: ["Employment", "Parenting", "Cooking"], about: "Nurse and mother of two. I trained as a mentor with my local group and mostly talk with people about work.", offers: ["Text chat", "Voice notes", "Video"] },
  { id: "kenji", name: "Kenji S.", role: "member", region: "East Asia", languages: ["ja", "en"], interests: ["Photography", "Cooking"] },
  { id: "wanjiru", name: "Wanjiru K.", role: "peer", region: "East Africa", languages: ["en", "sw"], interests: ["University", "Music", "Software"], about: "Final-year computer science student. Happy to talk about presentations, group projects or nothing in particular.", offers: ["Text chat", "Email"] },
  { id: "marie", name: "Marie D.", role: "member", region: "Western Europe", languages: ["fr"], interests: ["Parenting", "Theatre"] },
  { id: "arjun", name: "Arjun P.", role: "peer", region: "South Asia", languages: ["hi", "mr", "en"], interests: ["Employment", "Cricket", "Interviews"], about: "I have sat on both sides of the interview table. Ask me about first jobs, or about cricket.", offers: ["Text chat", "Video"] },
  { id: "priya-slt", name: "Dr Priya R.", role: "professional", region: "Northern Europe", languages: ["en", "hi"], interests: ["Research", "Training"] },
  { id: "nsn", name: "Northern Stammering Network", role: "charity", region: "Northern Europe", languages: ["en"], interests: [] },
  { id: "mod", name: "Elena (moderator)", role: "moderator", region: "Southern Europe", languages: ["es", "en"], interests: [] },
];
export const memberById = new Map(members.map((m) => [m.id, m]));

export const forumSpaces: ForumSpaceId[] = ["introductions", "everyday", "education", "employment", "relationships", "families", "achievements", "advocacy", "international", "research", "general"];

export const threads: DiscussionThread[] = [
  {
    id: "t-phone", space: "employment", authorId: "tom", hoursAgo: 3,
    title: { lang: "en", text: "Telling a new team, or not telling them" },
    body: { lang: "en", text: "I start a new job on Monday. Last time I told everyone on day one, and the time before I said nothing for a year. Both were fine and both were odd. What do other people do?", translations: { fr: "Je commence un nouvel emploi lundi. La dernière fois, je l'ai dit à tout le monde le premier jour ; la fois d'avant, je n'ai rien dit pendant un an. Les deux se sont bien passés, et les deux étaient étranges. Et vous, que faites-vous ?", es: "Empiezo un trabajo nuevo el lunes. La última vez se lo conté a todos el primer día, y la anterior no dije nada en un año. Las dos cosas estuvieron bien y las dos fueron raras. ¿Qué hacéis vosotros?" } },
    replies: [
      { id: "r1", authorId: "arjun", hoursAgo: 2, body: { lang: "en", text: "I put one line in my hello email: I stammer, so give me a second. Then it is done and I can forget about it." } },
      { id: "r2", authorId: "luiza", hoursAgo: 2, body: { lang: "pt", text: "Eu conto só para quem trabalha perto de mim. O resto descobre quando me ouve, e tudo bem.", translations: { en: "I only tell the people I work closely with. Everyone else finds out when they hear me, and that is fine.", fr: "Je le dis seulement aux collègues proches. Les autres le découvrent en m'écoutant, et c'est très bien." } } },
      { id: "r3", authorId: "kenji", hoursAgo: 1, body: { lang: "en", text: "I still do not say anything. I do not think there is a right answer here." } },
    ],
  },
  {
    id: "t-son", space: "families", authorId: "marie", hoursAgo: 7,
    title: { lang: "fr", text: "Mon fils de quatre ans commence à bégayer", translations: { en: "My four-year-old son has started to stammer" } },
    body: { lang: "fr", text: "Cela fait deux mois. Lui n'a pas l'air gêné, c'est surtout moi qui me pose des questions. Comment en avez-vous parlé à la maison ?", translations: { en: "It has been two months. He does not seem bothered; I am the one with all the questions. How did you talk about it at home?", es: "Han pasado dos meses. Él no parece preocupado; soy yo quien se hace preguntas. ¿Cómo lo hablasteis en casa?" } },
    replies: [
      { id: "r1", authorId: "nsn", hoursAgo: 6, body: { lang: "en", text: "You are welcome here, Marie. A speech and language therapist can tell you what is available where you live, and our family mornings are open to parents who just want to listen.", translations: { fr: "Vous êtes la bienvenue, Marie. Un ou une orthophoniste pourra vous dire ce qui existe près de chez vous, et nos matinées familiales sont ouvertes aux parents qui veulent simplement écouter." } } },
      { id: "r2", authorId: "luiza", hoursAgo: 4, body: { lang: "en", text: "We simply used the word, the same way we would say someone has curly hair. It helped me more than it helped my daughter." } },
    ],
  },
  {
    id: "t-poem", space: "achievements", authorId: "noor", hoursAgo: 20,
    title: { lang: "ar", text: "قرأت قصيدتي أمام الجمهور", translations: { en: "I read my poem to an audience" } },
    body: { lang: "ar", text: "تلعثمت في السطر الأول وفي السطر الأخير، وانتظر الجميع. كانت أمسية جميلة.", translations: { en: "I stammered on the first line and on the last one, and everybody waited. It was a lovely evening.", fr: "J'ai bégayé sur le premier vers et sur le dernier, et tout le monde a attendu. C'était une belle soirée." } },
    replies: [{ id: "r1", authorId: "wanjiru", hoursAgo: 18, body: { lang: "en", text: "Everybody waited. I love that sentence. Would you share the poem?" } }],
  },
  {
    id: "t-seminar", space: "education", authorId: "wanjiru", hoursAgo: 26,
    title: { lang: "en", text: "Seminars where you are marked for speaking" },
    body: { lang: "en", text: "Ten per cent of the grade is participation. My tutor agreed to count written comments before class. Has anyone arranged something different?" },
    replies: [
      { id: "r1", authorId: "priya-slt", hoursAgo: 22, body: { lang: "en", text: "Many universities handle this through the disability or student support office. It is worth asking what they have agreed before." } },
      { id: "r2", authorId: "tom", hoursAgo: 21, body: { lang: "en", text: "I asked to go second rather than first. Tiny change, much better term." } },
    ],
  },
  {
    id: "t-therapy", space: "everyday", authorId: "kenji", hoursAgo: 49,
    title: { lang: "en", text: "Therapy, no therapy, somewhere in between" },
    body: { lang: "en", text: "I stopped therapy last year and feel good about it. A friend started this year and feels good about that too. I would like a thread where both are ordinary." },
    replies: [{ id: "r1", authorId: "mod", hoursAgo: 47, body: { lang: "en", text: "They are both ordinary here. A reminder that we share our own experience and do not tell others what to choose." } }],
  },
  {
    id: "t-film", space: "advocacy", authorId: "arjun", hoursAgo: 70,
    title: { lang: "hi", text: "फ़िल्मों में हकलाहट", translations: { en: "Stammering in films" } },
    body: { lang: "hi", text: "क्या आपने कोई ऐसी फ़िल्म देखी है जिसमें हकलाने वाला किरदार मज़ाक न हो? सूची बनाते हैं।", translations: { en: "Have you seen a film where a character who stammers is not the joke? Let us make a list.", fr: "Avez-vous vu un film où un personnage qui bégaie n'est pas l'objet de la blague ? Faisons une liste." } },
    replies: [],
  },
  {
    id: "t-hello", space: "introductions", authorId: "luiza", hoursAgo: 90,
    title: { lang: "en", text: "Say hello in your own language" },
    body: { lang: "en", text: "Olá from Recife. I am a nurse, I cook too much and I stammer. Who is here?" },
    replies: [
      { id: "r1", authorId: "kenji", hoursAgo: 88, body: { lang: "ja", text: "大阪からこんにちは。写真が好きです。", translations: { en: "Hello from Osaka. I like photography.", fr: "Bonjour d'Osaka. J'aime la photographie." } } },
      { id: "r2", authorId: "noor", hoursAgo: 80, body: { lang: "ar", text: "مرحبا من عمّان!", translations: { en: "Hello from Amman!", fr: "Bonjour d'Amman !" } } },
    ],
  },
];
export const threadById = new Map(threads.map((t) => [t.id, t]));

export const conversations: Conversation[] = [
  { id: "c-wanjiru", memberId: "wanjiru", messages: [
    { id: "m1", from: "wanjiru", time: "09:12", body: { lang: "en", text: "Hi! Thanks for accepting. You mentioned you start university in the autumn?" } },
    { id: "m2", from: "me", time: "09:20", body: { lang: "en", text: "Yes, and I am mostly nervous about seminars." } },
    { id: "m3", from: "wanjiru", time: "09:24", body: { lang: "en", text: "I was too. We can talk it through whenever you like. Typing is fine, there is no need to call." } },
  ] },
  { id: "c-luiza", memberId: "luiza", messages: [
    { id: "m1", from: "luiza", time: "18:02", body: { lang: "pt", text: "Oi! Vi sua pergunta sobre entrevistas. Quer conversar esta semana?", translations: { en: "Hi! I saw your question about interviews. Would you like to talk this week?", fr: "Salut ! J'ai vu ta question sur les entretiens. Tu veux qu'on en parle cette semaine ?", es: "¡Hola! Vi tu pregunta sobre las entrevistas. ¿Quieres que hablemos esta semana?" } } },
  ] },
  { id: "c-noor", memberId: "noor", request: true, messages: [
    { id: "m1", from: "noor", time: "11:40", body: { lang: "en", text: "Hello, we are both in the introductions thread. I would be glad to compare notes on studying away from home." } },
  ] },
];
export const conversationById = new Map(conversations.map((c) => [c.id, c]));

export const initialNotifications: Notification[] = [
  { id: "n1", kind: "request", text: "Noor A. would like to send you a message", target: { screen: "conversation", id: "c-noor" }, hoursAgo: 1 },
  { id: "n2", kind: "event", text: "First-time evening is in two days", target: { screen: "event", id: "ev-first-evening" }, hoursAgo: 5 },
  { id: "n3", kind: "reply", text: "New reply in “Telling a new team, or not telling them”", target: { screen: "thread", id: "t-phone" }, hoursAgo: 9 },
  { id: "n4", kind: "resource", text: "Pune Stammering Collective added a guide", target: { screen: "resource", id: "r-adjustments" }, hoursAgo: 30 },
];
