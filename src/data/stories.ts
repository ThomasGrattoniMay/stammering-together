import type { Screen } from "@/prototype/store";
import type { TranslatableText } from "./types";

export type PersonId = "maya" | "gwen" | "caio" | "ines" | "ren" | "neema" | "karim" | "lucia" | "jiwoo" | "deniz" | "putri";

/**
 * Fictional people. Each photograph hides the face, so that nobody real is shown as having a stammer or a story
 * that is not theirs. Replace a person with someone real only when they have agreed to the words, the
 * translation and the picture. Their short quotations are in src/messages/app/<locale>.json, under stories.quotes.
 */
export interface Person {
  id: PersonId;
  name: string;
  country: string;
  /** In the order the person would give them. The greeting and the story use the first. */
  languages: string[];
  greeting: string;
  story: TranslatableText;
  advice: TranslatableText;
  /** Labels that the app already has, such as space.education. */
  topics: string[];
  /** Where the story leads in the app, and that place's label. */
  next: { screen: Screen; label: string };
}

export const people: Person[] = [
  {
    id: "maya", name: "Maya", country: "IN", languages: ["hi", "en"], greeting: "नमस्ते",
    story: { lang: "hi", text: "यूनिवर्सिटी के पहले साल में मैं दरवाज़े के पास बैठती थी, कि कहीं कोई मेरा नाम न पूछ ले। फिर एक दोस्त ने मुझे एक ऑनलाइन समूह का लिंक भेजा। मैंने तीन हफ़्ते सिर्फ़ सुना, एक शब्द नहीं बोली, और किसी को बुरा नहीं लगा।", translations: { en: "In my first year at university I sat near the door, in case someone asked my name. Then a friend sent me a link to an online group. I listened for three weeks before I said a word, and nobody minded." } },
    advice: { lang: "hi", text: "आप जुड़कर चुप रह सकते हैं। वह भी जुड़ना ही है।", translations: { en: "You can join and stay quiet. That counts as joining." } },
    topics: ["space.education", "community.peers"], next: { screen: { screen: "community", view: "peers" }, label: "community.peers" },
  },
  {
    id: "gwen", name: "Gwen", country: "GB", languages: ["en"], greeting: "Hello",
    story: { lang: "en", text: "When I was at school nobody had a word for it, or not a kind one. I was fifty-eight when I first met another person who stammered, in a library in Swansea. We talked until they turned the lights off." },
    advice: { lang: "en", text: "Let people wait. They manage." },
    topics: ["space.everyday", "space.introductions"], next: { screen: { screen: "thread", id: "t-hello" }, label: "community.conversations" },
  },
  {
    id: "caio", name: "Caio", country: "BR", languages: ["pt"], greeting: "Olá",
    story: { lang: "pt", text: "Durante anos pedi ao baterista que apresentasse a banda. Uma noite ele ficou doente, e fui eu. Gaguejei em todos os nomes, e o público aplaudiu cada um deles.", translations: { en: "For years I asked the drummer to introduce the band. One night he was ill, so I did it. I stammered on every name, and the audience clapped for each one." } },
    advice: { lang: "pt", text: "Conte primeiro a uma pessoa em quem você confia. O resto fica mais leve.", translations: { en: "Tell one person you trust first. The rest gets lighter." } },
    topics: ["space.achievements", "category.social"], next: { screen: { screen: "discover", view: "events" }, label: "events.title" },
  },
  {
    id: "ines", name: "Inès", country: "FR", languages: ["fr", "en"], greeting: "Bonjour",
    story: { lang: "fr", text: "Le jour de la rentrée, je dis à la classe que je bégaie et que je finirai mes phrases. Presque chaque année, un enfant vient me voir après le cours, parce que lui aussi bégaie.", translations: { en: "On the first day of term I tell the class that I stammer and that I will finish my sentences. Most years a child comes to see me afterwards, because they stammer too." } },
    advice: { lang: "fr", text: "C’est vous qui décidez à qui le dire, et quand.", translations: { en: "You decide who to tell, and when." } },
    topics: ["topic.education", "space.advocacy"], next: { screen: { screen: "discover", view: "library" }, label: "library.title" },
  },
  {
    id: "ren", name: "Ren", country: "JP", languages: ["ja"], greeting: "こんにちは",
    story: { lang: "ja", text: "小さな写真の会を開いています。話すのはたいてい光のことです。文字で話す人も、声で話す人もいます。どちらも会話なのだと気づくまで、長い時間がかかりました。", translations: { en: "I run a small photography group, and mostly we talk about light. Some of us type and some of us speak. It took me a long time to see that both are conversation." } },
    advice: { lang: "ja", text: "今日の自分に合う話し方を選べばいいと思います。", translations: { en: "Choose the way of talking that suits you today." } },
    topics: ["supportType.peer", "space.everyday"], next: { screen: { screen: "community", view: "peers" }, label: "community.peers" },
  },
  {
    id: "neema", name: "Neema", country: "TZ", languages: ["sw", "en"], greeting: "Habari",
    story: { lang: "sw", text: "Hakukuwa na kikundi chochote katika mji wangu, kwa hiyo wanne wetu tulikutana chini ya mti karibu na chuo kikuu. Sasa tuko kumi na tisa, na tungependa kukutana na vikundi vya nchi nyingine.", translations: { en: "There was no group in my city, so four of us met under a tree near the university. Now there are nineteen of us, and we would like to meet groups in other countries." } },
    advice: { lang: "sw", text: "Anza na watu wachache, na andika tarehe ya mkutano ujao.", translations: { en: "Start with a few people, and write down the date of the next meeting." } },
    topics: ["supportType.peer", "space.international"], next: { screen: { screen: "discover", view: "organisations" }, label: "discover.organisations" },
  },
  {
    id: "karim", name: "Karim", country: "JO", languages: ["ar", "en"], greeting: "مرحبًا",
    story: { lang: "ar", text: "حين بدأ ابني يتلعثم تذكرت كل ما قيل لي وأنا طفل، وقررت أن يسمع كلامًا مختلفًا. الآن نلعب الشطرنج معًا، ويأخذ كل منا وقته.", translations: { en: "When my son began to stammer I remembered everything I was told as a child, and I decided he would hear something different. Now we play chess together, and we both take our time." } },
    advice: { lang: "ar", text: "الأطفال يلاحظون كيف تصغي إليهم.", translations: { en: "Children notice how you listen." } },
    topics: ["space.families", "topic.parents"], next: { screen: { screen: "thread", id: "t-son" }, label: "community.conversations" },
  },
  {
    id: "lucia", name: "Lucía", country: "AR", languages: ["es"], greeting: "Hola",
    story: { lang: "es", text: "En mi primer encuentro internacional pedí un café, pregunté una dirección y propuse un brindis, todo en un día y todo tartamudeando. Volví a casa con amistades en seis países.", translations: { en: "At my first international meeting I ordered a coffee, asked for directions and gave a toast, all in one day and all with my stammer. I came home with friends in six countries." } },
    advice: { lang: "es", text: "Ve una vez, aunque solo te quedes la primera hora.", translations: { en: "Go once, even if you only stay for the first hour." } },
    topics: ["category.conference", "space.international"], next: { screen: { screen: "discover", view: "events" }, label: "events.title" },
  },
  {
    id: "jiwoo", name: "Ji-woo", country: "KR", languages: ["ko", "en"], greeting: "안녕하세요",
    story: { lang: "ko", text: "전날 밤에 그 문장을 몇 번이나 고쳐 썼어요. 그 말이 합격에 도움이 되었는지는 모르겠어요. 하지만 말을 하고 나니 더는 신경 쓰지 않고 질문에 답할 수 있었어요.", translations: { en: "The night before, I rewrote that sentence many times. I do not know whether it helped me get the job. But once I had said it, I could stop thinking about it and answer the questions." } },
    advice: { lang: "ko", text: "자신만의 한 문장을 준비해 보세요.", translations: { en: "Prepare one sentence that is your own." } },
    topics: ["space.employment"], next: { screen: { screen: "event", id: "ev-interview" }, label: "events.title" },
  },
  {
    id: "deniz", name: "Deniz", country: "TR", languages: ["tr"], greeting: "Merhaba",
    story: { lang: "tr", text: "Atölyemde eskiden telefon çalınca açmazdım. Artık açıyorum. Bazen ilk saniyeler sessiz geçiyor, ama müşterilerim konuşanın ben olduğumu biliyor.", translations: { en: "In my workshop I used to let the phone ring. Now I answer it. Sometimes the first few seconds are silent, but my customers know it is me." } },
    advice: { lang: "tr", text: "Sessizlik de cümlenin bir parçası.", translations: { en: "Silence is part of the sentence too." } },
    topics: ["space.employment", "space.everyday"], next: { screen: { screen: "community", view: "peers" }, label: "community.peers" },
  },
  {
    id: "putri", name: "Putri", country: "ID", languages: ["id", "en"], greeting: "Halo",
    story: { lang: "id", text: "Informasinya ada, tetapi dalam bahasa lain dan tersebar di empat situs web. Seorang teman menerjemahkannya untuk saya sepanjang satu malam. Sekarang saya melakukan hal yang sama untuk orang lain.", translations: { en: "The information existed, but it was in another language and spread over four websites. A friend translated it for me in one long evening. Now I do the same for other people." } },
    advice: { lang: "id", text: "Mintalah seseorang untuk mencari bersama Anda.", translations: { en: "Ask somebody to search with you." } },
    topics: ["supportType.guidance", "space.international"], next: { screen: { screen: "support" }, label: "support.title" },
  },
];
export const personById = new Map(people.map((p) => [p.id as string, p]));
