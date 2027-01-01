export interface LongFormContent {
  founder: { paragraphs: string[]; facts: { label: string; text: string; href?: string }[]; note: string };
  faq: { question: string; answer: string; decided: boolean }[];
  scenarios: { who: string; title: string; text: string; screen: string }[];
}
