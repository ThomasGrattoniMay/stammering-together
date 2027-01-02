import type { LongFormContent } from "./types";

export const en: LongFormContent = {
  founder: {
    paragraphs: [
      "This initiative began with a simple question: why should the support available to someone who stammers depend on where they live?",
      "Through my experiences of stammering advocacy, I have seen the importance of community, accessible information and the work of dedicated organisations.",
      "My ambition is to create a platform that brings those organisations together, helping more people discover support, access opportunities and connect with others around the world.",
    ],
    facts: [
      { label: "2021", text: "Selected as a Rise Global Winner for a project on unequal access to stammering support.", href: "https://www.risefortheworld.org/winners/thomas-pierre-grattoni-may/" },
      { label: "Advocacy", text: "Longstanding involvement in stammering advocacy, including work with Action for Stammering Children and initiatives on awareness and research." },
      { label: "Study", text: "Academic background in physics and research related to artificial intelligence." },
    ],
    note: "No organisation named here operates or endorses the platform.",
  },
  faq: [
    { question: "Is this replacing existing stammering charities?", answer: "No. Charities already hold the knowledge, the relationships and the trust. The platform is meant to help people find that work. Each organisation keeps its own name, website, services and community.", decided: true },
    { question: "Is the application available now?", answer: "Not yet. This website shows how the platform could work. The phone, the dashboard and everything in them run on fictional data inside your browser.", decided: true },
    { question: "How can our charity take part?", answer: "Start with a conversation. Use the expression-of-interest form to tell us what matters to your organisation. Nothing is agreed until both sides have agreed it in writing.", decided: true },
    { question: "Who owns the platform?", answer: "This has not been decided. At the moment it is an independent initiative led by its founder. Ownership and governance are among the first questions we would like founding collaborators to help shape.", decided: false },
    { question: "Will charities keep control of their resources?", answer: "Yes, that is a founding principle. The library links to the original on your own website. You would choose what is listed, and could change or remove it.", decided: true },
    { question: "How will support enquiries be managed?", answer: "The proposal is that a person chooses one organisation, sees exactly what would be shared, and gives explicit consent before anything is sent. Organisations could accept, decline or ask for more information. Response times and responsibilities still need to be agreed.", decided: false },
    { question: "How will safeguarding be addressed?", answer: "Before any community feature goes live it would need safeguarding policies, moderation, trained peer supporters, age assurance and escalation procedures, all reviewed by specialists. None of this has been built or independently approved yet.", decided: false },
    { question: "Is the platform intended for children?", answer: "Information and events for children and families are part of the vision. Whether under-18s could hold accounts has not been decided. Unrestricted messaging between adults and children would not be allowed.", decided: false },
    { question: "Will it be multilingual?", answer: "Yes. This demonstration already works in thirty languages, including right-to-left Arabic, Persian and Urdu. The translations are drafts and need review by people who speak each language, ideally people who stammer.", decided: true },
    { question: "How will information be kept up to date?", answer: "Participating organisations would manage their own listings. Listings from public information would show their source and the date they were checked. The process for removing out-of-date entries is still to be designed.", decided: false },
    { question: "Will taking part involve a cost?", answer: "No financial model has been decided, and expressing interest commits you to nothing.", decided: false },
    { question: "How will personal information be protected?", answer: "The design collects as little as possible, asks before sharing anything and never shows a precise location. A live service would need a full data protection assessment, including under UK GDPR. This demonstration does not track you.", decided: false },
  ],
  scenarios: [
    { who: "A parent", title: "A question at the school gate", text: "A four-year-old has started to stammer. Their parent finds a plain guide in French, reads how other families talk about it at home, and saves a family morning two streets away.", screen: "thread-son" },
    { who: "A student", title: "Two weeks before the first seminar", text: "A school leaver looks for someone who has just been through it. They filter peer supporters by language and ask to connect with a final-year student. They agree to type, not call.", screen: "peers" },
    { who: "An adult at work", title: "An interview on Thursday", text: "Someone applying for a new job joins an online workshop run from Pune, with captions on, and keeps the written exercise afterwards.", screen: "interview" },
    { who: "Someone far from a group", title: "No meeting for 400 miles", text: "With nothing nearby, a person in a rural area searches by language instead of distance, and finds an online group that meets in theirs.", screen: "events" },
    { who: "A charity", title: "Seven people, then a few more", text: "A small organisation adds its monthly evening once. It appears to people who speak that language, in their own time zone, with the charity’s name on it.", screen: "first-evening" },
  ],
};
