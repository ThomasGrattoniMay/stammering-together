import { withBase } from "@/config/site";
import { localeInfo, locales } from "@/i18n/locales";

/** The bare address. Sends visitors to their browser's language if we have it, otherwise to English. */
export default function Root() {
  const script = `(function(){var s=${JSON.stringify(locales)},b=${JSON.stringify(withBase("/"))},l="en";(navigator.languages||[]).some(function(x){var c=x.slice(0,2).toLowerCase();if(s.indexOf(c)>-1){l=c;return true}});location.replace(b+l+"/")})()`;
  return (
    <main style={{ fontFamily: "system-ui", padding: "3rem" }}>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <ul>{locales.map((l) => <li key={l}><a href={withBase(`/${l}/`)} lang={localeInfo[l].tag}>{localeInfo[l].native}</a></li>)}</ul>
    </main>
  );
}
