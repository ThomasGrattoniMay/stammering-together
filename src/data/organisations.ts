import { siteConfig } from "@/config/site";
import { countries, countryByCode } from "./countries";
import type { Organisation } from "./types";

/* -------------------------------------------------------------------------
 * Real organisations, from public information checked in January 2027.
 * They have not been contacted, and being listed implies neither partnership
 * nor endorsement. Contact details come from the organisation itself: leave out
 * named people, home addresses, and details found only in old directories.
 * ---------------------------------------------------------------------- */

const isaSource = { label: "International Stuttering Association, member associations", url: "https://www.isastutter.org/who-we-are/member-associations" };

const named: Organisation[] = [
  {
    id: "stamma", name: "STAMMA (British Stammering Association)", status: "listed", type: "charity", country: "GB", city: "London", lat: 51.51023, lng: -0.12381, pin: "43 Bedford Street, London WC2E 9HA",
    summary: "UK charity and membership organisation representing people who stammer, active since 1978.",
    languages: ["en"], support: ["peer", "guidance", "employment", "family"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://stamma.org", source: { label: "stamma.org, contact us", url: "https://stamma.org/about-us/contact-us" },
    contact: { email: "hello@stamma.org", phone: "+44 20 8983 1003", helpline: "0808 802 0002", address: "Box 140, 43 Bedford Street, London WC2E 9HA" },
  },
  {
    id: "asc", name: "Action for Stammering Children", status: "listed", type: "charity", country: "GB", city: "London", lat: 51.5251, lng: -0.10926, pin: "Michael Palin Centre, 13-15 Pine Street, London EC1R 0JG",
    summary: "UK charity supporting children and young people who stammer, their families and the people who help them.",
    languages: ["en"], support: ["family", "guidance"], ages: ["children", "teens"], modes: ["online", "in-person"],
    website: "https://actionforstammeringchildren.org", source: { label: "Action for Stammering Children, support hub", url: "https://support.actionforstammeringchildren.org/hc/en-gb" },
    contact: { email: "support@stammeringchildren.org", phone: "+44 20 3960 5003", address: "Michael Palin Centre, 13-15 Pine Street, London EC1R 0JG" },
  },
  {
    id: "mpc", name: "Michael Palin Centre for Stammering", status: "listed", type: "clinical", country: "GB", city: "London", lat: 51.5251, lng: -0.10926, pin: "Michael Palin Centre, 13-15 Pine Street, London EC1R 0JG",
    summary: "NHS centre in London offering assessment and therapy for children, young people and adults, with training and research.",
    languages: ["en"], support: ["therapy", "family"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://michaelpalincentreforstammering.org", source: { label: "michaelpalincentreforstammering.org", url: "https://michaelpalincentreforstammering.org" },
    contact: { email: "mpc.admin@nhs.net", phone: "+44 20 3316 8100", address: "13-15 Pine Street, London EC1R 0JG", form: "https://michaelpalincentreforstammering.org/contact/" },
  },
  {
    id: "nsa", name: "National Stuttering Association", status: "listed", type: "self-help", country: "US", city: "New York", lat: 40.55971, lng: -74.16795, pin: "3261 Richmond Ave, Staten Island, NY 10312",
    summary: "US nonprofit supporting children and adults who stutter through local chapters, events, education and advocacy.",
    languages: ["en"], support: ["peer", "family", "guidance"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://westutter.org", source: { label: "westutter.org, contact us", url: "https://www.westutter.org/contact-us" },
    contact: { email: "info@westutter.org", phone: "+1 800 937 8888", address: "3261 Richmond Ave #119, Staten Island, NY 10312" },
  },
  {
    id: "sfa", name: "The Stuttering Foundation", status: "listed", type: "charity", country: "US", city: "Memphis", lat: 35.15, lng: -90.05,
    summary: "US nonprofit providing free online materials in several languages for people who stutter, families and professionals.",
    languages: ["en", "es"], support: ["guidance", "therapy", "family"], ages: ["children", "teens", "adults"], modes: ["online"],
    website: "https://www.stutteringhelp.org", source: { label: "stutteringhelp.org, contact us", url: "https://www.stutteringhelp.org/contact-us" },
    contact: { email: "info@stutteringhelp.org", helpline: "+1 800 992 9392", address: "P.O. Box 11749, Memphis, TN 38111-0749" },
  },
  {
    id: "csa", name: "Canadian Stuttering Association", status: "listed", type: "self-help", country: "CA", city: "Toronto", lat: 43.65, lng: -79.38,
    summary: "National nonprofit linking independent self-help groups across Canada and promoting public understanding.",
    languages: ["en"], support: ["peer", "family", "guidance"], ages: ["teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.stutter.ca", source: { label: "stutter.ca, contact", url: "https://stutter.ca/about-us/contact" },
    contact: { email: "csa-info@stutter.ca", phone: "+1 866 840 2905", address: "Toronto Dominion Centre, P.O. Box 1097, Toronto ON M5K 1P2" },
  },
  {
    id: "tisa", name: "The Indian Stammering Association", status: "listed", type: "self-help", country: "IN", city: "Dehradun", lat: 30.44, lng: 77.73,
    summary: "Volunteer-led self-help groups in many Indian cities, communication workshops and daily online meetings.",
    languages: ["hi", "en"], support: ["peer", "guidance"], ages: ["teens", "adults"], modes: ["online", "in-person"],
    website: "https://stammer.in", source: { label: "Wikipedia", url: "https://en.wikipedia.org/wiki/The_Indian_Stammering_Association" },
  },
  {
    id: "speakeasy-au", name: "Speak Easy Association of Australia", status: "listed", type: "self-help", country: "AU", lat: -25.5, lng: 134.4,
    summary: "Australian support association for people who stutter, listed by the Australian Stuttering Research Centre.",
    languages: ["en"], support: ["peer"], ages: ["adults"], modes: ["online", "in-person"],
    website: "https://speakeasy.org.au", source: { label: "Australian Stuttering Research Centre, UTS", url: "https://www.uts.edu.au/research/centres/australian-stuttering-research-centre/community-support-groups" },
  },
  {
    id: "isa", name: "International Stuttering Association", status: "listed", type: "umbrella", country: null,
    summary: "International body of national self-help associations, working towards a world that understands stuttering.",
    languages: ["en"], support: ["guidance", "peer"], ages: ["adults"], modes: ["online"],
    website: "https://www.isastutter.org", source: { label: "isastutter.org", url: "https://www.isastutter.org/who-we-are/introduction" },
  },
  {
    id: "stutter-social", name: "Stutter Social", status: "listed", type: "online", country: null,
    summary: "Free group video chats several times a week, hosted by people who stutter.",
    languages: ["en"], support: ["peer"], ages: ["adults"], modes: ["online"], website: "https://stuttersocial.com", source: { label: "stuttersocial.com", url: "https://stuttersocial.com" },
    contact: { email: "stuttersocial@gmail.com" },
  },
  {
    id: "stamily", name: "Stamily", status: "listed", type: "online", country: null,
    summary: "International community for people who stutter, which says it has members in 33 countries.",
    languages: ["en"], support: ["peer"], ages: ["adults"], modes: ["online"], website: "https://www.stamily.org", source: { label: "stamily.org", url: "https://www.stamily.org/contact" },
    contact: { email: "hello@stamily.org", form: "https://www.stamily.org/contact" },
  },
  {
    id: "ireland", name: "Irish Stammering Association", status: "listed", type: "charity", country: "IE", city: "Dublin", lat: 53.35098, lng: -6.27535, pin: "Carmichael House, 4-7 North Brunswick Street, Dublin 7",
    summary: "Charity providing information and support to people who stammer in Ireland.",
    languages: ["en"], support: ["peer", "guidance", "family"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.stammeringireland.ie", source: { label: "stammeringireland.ie", url: "https://www.stammeringireland.ie" },
    contact: { email: "info@stammeringireland.ie", phone: "+353 85 169 4317", address: "Carmichael House, 4-7 North Brunswick Street, Dublin 7, D07 RHA8" },
  },
  {
    id: "friends-us", name: "FRIENDS: The National Association of Young People Who Stutter", status: "listed", type: "charity", country: "US", city: "Langhorne", lat: 40.17, lng: -74.92, pin: "278 Shady Brook Drive, Langhorne, PA 19047",
    summary: "US nonprofit for children and teenagers who stutter and their families, with online groups, one-day events and a yearly convention.",
    languages: ["en"], support: ["peer", "family"], ages: ["children", "teens"], modes: ["online", "in-person"],
    website: "https://friendswhostutter.org", source: { label: "friendswhostutter.org", url: "https://friendswhostutter.org" },
    contact: { email: "friends@friendswhostutter.org", address: "278 Shady Brook Drive, Langhorne, PA 19047" },
  },
  {
    id: "say", name: "SAY: The Stuttering Association for the Young", status: "listed", type: "charity", country: "US", city: "New York", lat: 40.75617, lng: -73.99257, pin: "333 West 39th Street, New York, NY 10018",
    summary: "New York nonprofit supporting young people who stutter through creative arts, camps and speech therapy.",
    languages: ["en"], support: ["peer", "family", "therapy"], ages: ["children", "teens"], modes: ["online", "in-person"],
    website: "https://www.say.org", source: { label: "say.org", url: "https://www.say.org" },
    contact: { email: "info@say.org", phone: "+1 212 414 9696", address: "333 West 39th Street, Suite 404, New York, NY 10018" },
  },
  {
    id: "abc", name: "Association bégaiement communication", status: "listed", type: "charity", country: "CA", city: "Montréal", lat: 45.51865, lng: -73.56628, pin: "600 rue Sherbrooke Est, Montréal, QC H2L 1K1",
    summary: "Québec association offering support gatherings, online groups for adults who stutter and a podcast, in French.",
    languages: ["fr"], support: ["peer", "guidance"], ages: ["adults"], modes: ["online", "in-person"],
    website: "https://www.abcbegaiement.com", source: { label: "abcbegaiement.com", url: "https://www.abcbegaiement.com" },
    contact: { email: "info@abcbegaiement.com", phone: "+1 514 273 1427", address: "600 rue Sherbrooke Est, #301, Montréal, QC H2L 1K1" },
  },
  {
    id: "bvss", name: "Bundesvereinigung Stottern & Selbsthilfe", status: "listed", type: "self-help", country: "DE", city: "Köln", lat: 50.92814, lng: 6.93472, pin: "Zülpicher Straße 58, 50674 Köln",
    summary: "National German association founded by people who stutter, with information and advice for them and their families.",
    languages: ["de"], support: ["peer", "guidance", "family"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.bvss.de", source: { label: "bvss.de", url: "https://www.bvss.de" },
    contact: { email: "info@bvss.de", phone: "+49 221 139 1106", address: "Zülpicher Straße 58, 50674 Köln" },
  },
  {
    id: "apb", name: "Association Parole Bégaiement", status: "listed", type: "charity", country: "FR", city: "Paris", lat: 48.833, lng: 2.327,
    summary: "French association founded in 1992, bringing together people who stutter, therapists and researchers across France.",
    languages: ["fr"], support: ["peer", "guidance", "family"], ages: ["children", "teens", "adults"], modes: ["in-person", "online"],
    website: "https://www.begaiement.org", source: { label: "jeveuxaider.gouv.fr, French government volunteering service", url: "https://www.jeveuxaider.gouv.fr/organisations/8855-association-parole-begaiement" },
    contact: { email: "contact@begaiement.org", form: "https://www.begaiement.org/contact" },
  },
  {
    id: "ttm", name: "Fundación Española de la Tartamudez", status: "listed", type: "charity", country: "ES", city: "Barcelona", lat: 41.387, lng: 2.17,
    summary: "Spanish foundation working to improve the quality of life of people who stutter. In January 2027 its website said that email and phone support were paused.",
    languages: ["es"], support: ["peer", "guidance", "family"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://fundacionttm.org", source: { label: "fundacionttm.org/la-fundacion/contactar", url: "https://fundacionttm.org/la-fundacion/contactar/" },
    contact: { form: "https://fundacionttm.org/la-fundacion/contactar/" },
  },
  {
    id: "demosthenes", name: "Demosthenes", status: "listed", type: "self-help", country: "NL", city: "Nijkerk", lat: 52.221, lng: 5.485,
    summary: "Dutch association for children, young people and adults who stutter or clutter.",
    languages: ["nl"], support: ["peer", "family", "guidance"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.demosthenes.nl", source: { label: "demosthenes.nl", url: "https://www.demosthenes.nl" },
    contact: { email: "info@demosthenes.nl", phone: "+31 30 233 33 36", address: "Postbus 80, 3860 AB Nijkerk" },
  },
  {
    id: "stamningsforbundet", name: "Stamningsförbundet", status: "listed", type: "self-help", country: "SE", city: "Stockholm", lat: 59.34614, lng: 18.10327, pin: "Kampementsgatan 14, 115 38 Stockholm",
    summary: "Swedish association working to improve the situation of people who stutter, independent of politics and religion.",
    languages: ["sv"], support: ["peer", "guidance"], ages: ["teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.stamning.se", source: { label: "stamning.se", url: "https://www.stamning.se" },
    contact: { email: "kansliet@stamning.se", phone: "+46 727 13 31 65", address: "Kampementsgatan 14, 115 38 Stockholm" },
  },
  {
    id: "stolt", name: "Stolt: stamming og løpsk tale", status: "listed", type: "self-help", country: "NO", lat: 61.5, lng: 9,
    summary: "National Norwegian organisation for people who stutter or clutter and those close to them, formerly called NIFS.",
    languages: ["no"], support: ["peer", "guidance", "family"], ages: ["teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.stamming.no", source: { label: "stamming.no", url: "https://www.stamming.no" },
    contact: { email: "post@stamming.no" },
  },
  {
    id: "stammeforeningen", name: "Stammeforeningen", status: "listed", type: "self-help", country: "DK", city: "Taastrup", lat: 55.6469, lng: 12.26329, pin: "Blekinge Boulevard 2, 2630 Taastrup",
    summary: "Danish community for everyone who stammers, their families and professionals.",
    languages: ["da"], support: ["peer", "family", "guidance"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.stammeforeningen.dk", source: { label: "stammeforeningen.dk", url: "https://www.stammeforeningen.dk" },
    contact: { email: "kontakt@stammeforeningen.dk", phone: "+45 30 49 26 96", address: "Blekinge Boulevard 2, 2630 Taastrup" },
  },
  {
    id: "stamfelag", name: "Stamfélag Íslands", status: "listed", type: "self-help", country: "IS", city: "Reykjanesbær", lat: 64.0, lng: -22.56,
    summary: "Icelandic society that protects the interests of people who stammer and spreads knowledge about stammering.",
    languages: ["is"], support: ["peer", "guidance"], ages: ["teens", "adults"], modes: ["in-person"],
    website: "https://stam.is", source: { label: "stam.is/hafa-samband", url: "https://stam.is/hafa-samband/" },
    contact: { email: "stam@stam.is", address: "Pósthólf 234, 232 Reykjanesbær" },
  },
  {
    id: "kogelus", name: "Eesti Kogelejate Ühing", status: "listed", type: "self-help", country: "EE", city: "Tallinn", lat: 59.43376, lng: 24.73446, pin: "Toompuiestee 10, Tallinn 10137",
    summary: "Estonian association that supports people who stutter and stands up for their interests and rights.",
    languages: ["et"], support: ["peer", "guidance"], ages: ["teens", "adults"], modes: ["in-person"],
    website: "https://www.kogelus.ee", source: { label: "kogelus.ee", url: "https://www.kogelus.ee" },
    contact: { email: "kogelus@kogelus.ee", address: "Toompuiestee 10-220, Tallinn 10137" },
  },
  {
    id: "oesis", name: "Österreichische Selbsthilfe-Initiative Stottern (ÖSIS)", status: "listed", type: "self-help", country: "AT", city: "Innsbruck", lat: 47.26498, lng: 11.39981, pin: "Brixner Straße 3, 6020 Innsbruck",
    summary: "Austrian self-help initiative run by people who stutter, for open conversation about stuttering.",
    languages: ["de"], support: ["peer", "guidance"], ages: ["teens", "adults"], modes: ["in-person", "online"],
    website: "https://www.oesis.at", source: { label: "oesis.at", url: "https://www.oesis.at" },
    contact: { email: "oesis@stotternetz.at", phone: "+43 512 584869", address: "Brixner Straße 3, 6020 Innsbruck" },
  },
  {
    id: "versta", name: "VERSTA, Vereinigung für Stotternde und Angehörige", status: "listed", type: "self-help", country: "CH", lat: 46.8, lng: 8.2,
    summary: "Swiss association offering free advice, courses and public events for people who stutter and their families.",
    languages: ["de"], support: ["peer", "guidance", "family"], ages: ["children", "teens", "adults"], modes: ["in-person", "online"],
    website: "https://www.versta.ch", source: { label: "versta.ch", url: "https://www.versta.ch" },
    contact: { email: "info@versta.ch" },
  },
  {
    id: "genyukai", name: "Japan Stuttering Genyukai Association (全国言友会連絡協議会)", status: "listed", type: "self-help", country: "JP", city: "Tokyo", lat: 35.726, lng: 139.73, pin: "1-30-15 Minami-Otsuka, Toshima-ku, Tokyo 170-0005",
    summary: "Loose federation of Genyukai, the self-help groups for people who stutter found across Japan.",
    languages: ["ja"], support: ["peer"], ages: ["adults"], modes: ["in-person"],
    website: "https://www.zengenren.org", source: { label: "zengenren.org", url: "https://www.zengenren.org/" },
    contact: { email: "info@zengenren.org", address: "Tokyo Genyukai Kaikan 2F, 1-30-15 Minami-Otsuka, Toshima-ku, Tokyo 170-0005" },
  },
  {
    id: "ambi", name: "AMBI, Israeli Stuttering Association", status: "listed", type: "self-help", country: "IL", lat: 31.4, lng: 35,
    summary: "Israeli organisation of people who stutter, supporting them and their families and working with therapists, teachers and employers.",
    languages: ["he"], support: ["peer", "family", "guidance"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.ambi.org.il", source: { label: "ambi.org.il", url: "https://www.ambi.org.il" },
    contact: { phone: "+972 79 610 3000" },
  },
  {
    id: "abragagueira", name: "Associação Brasileira de Gagueira (Abra Gagueira)", status: "listed", type: "self-help", country: "BR", lat: -10.8, lng: -53.1,
    summary: "Brazilian nonprofit association for people who stutter.",
    languages: ["pt"], support: ["peer", "guidance"], ages: ["teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.abragagueira.org.br", source: { label: "abragagueira.org.br/contato", url: "https://www.abragagueira.org.br/contato" },
    contact: { form: "https://www.abragagueira.org.br/contato" },
  },
  {
    id: "ibf", name: "Instituto Brasileiro de Fluência", status: "listed", type: "charity", country: "BR", lat: -10.8, lng: -53.1,
    summary: "Brazilian institute for the study of speech fluency, including stuttering.",
    languages: ["pt"], support: ["guidance", "therapy"], ages: ["children", "teens", "adults"], modes: ["online"],
    website: "https://www.gagueira.org.br", source: { label: "gagueira.org.br", url: "https://www.gagueira.org.br" },
  },
  {
    id: "aat", name: "Asociación Argentina de Tartamudez", status: "listed", type: "charity", country: "AR", lat: -35.4, lng: -65.2,
    summary: "Argentine nonprofit bringing together people who stutter, parents and professionals for information and research.",
    languages: ["es"], support: ["guidance", "family"], ages: ["children", "teens", "adults"], modes: ["in-person"],
    website: "https://www.aat.org.ar", source: { label: "aat.org.ar", url: "https://www.aat.org.ar" },
  },
  {
    id: "start-nz", name: "Stuttering Treatment and Research Trust (START)", status: "listed", type: "clinical", country: "NZ", city: "Auckland", lat: -36.89, lng: 174.79,
    summary: "New Zealand charity supporting people who stutter through individual therapy, groups, courses and education.",
    languages: ["en"], support: ["therapy", "family", "education"], ages: ["children", "teens", "adults"], modes: ["in-person", "online"],
    website: "https://www.stuttering.co.nz", source: { label: "stuttering.co.nz", url: "https://www.stuttering.co.nz" },
    contact: { phone: "+64 9 579 6775" },
  },
  {
    id: "speakeasy-nz", name: "New Zealand Speak Easy Association", status: "listed", type: "self-help", country: "NZ", lat: -41.5, lng: 172.8,
    summary: "Self-help association in New Zealand, listed as a member by the International Stuttering Association.",
    languages: ["en"], support: ["peer"], ages: ["adults"], modes: [],
    source: { label: "International Stuttering Association, New Zealand", url: "https://www.isastutter.org/new-zealand" },
  },
  {
    id: "ajeb", name: "AJEB, Youth Action for Mutual Aid and the Fight against Stuttering", status: "listed", type: "charity", country: "TG", city: "Lomé", lat: 6.17, lng: 1.2,
    summary: "Youth association in Togo that runs volunteer projects on stuttering, education and health.",
    languages: ["fr"], support: ["peer", "education"], ages: ["teens", "adults"], modes: ["in-person"],
    website: "https://assoajeb.wordpress.com", source: { label: "assoajeb.wordpress.com", url: "https://assoajeb.wordpress.com/" },
    contact: { email: "ajebint@gmail.com", phone: "+228 22 54 80 01", address: "01 BP 4043, Lomé" },
  },
  {
    id: "san", name: "Stuttering Association of Nigeria", status: "listed", type: "self-help", country: "NG", lat: 9.4, lng: 8.1,
    summary: "Association sharing information about stuttering with people who stutter, families and therapists in Nigeria.",
    languages: ["en"], support: ["peer", "guidance"], ages: ["adults"], modes: [],
    source: { label: "International Stuttering Association, Nigeria", url: "https://www.isastutter.org/nigeria/" },
  },
  {
    id: "saf", name: "Stutter Awareness Foundation", status: "listed", type: "charity", country: "NG", lat: 9.4, lng: 8.1,
    summary: "Nigerian nonprofit working for acceptance of stuttering at school and at work, with peer networks for young people and adults.",
    languages: ["en"], support: ["peer", "education", "employment"], ages: ["teens", "adults"], modes: [],
    source: { label: "THISDAY, 14 May 2025", url: "https://www.thisdaylive.com/2025/05/14/new-hope-for-people-who-stutter-the-stutter-awareness-foundation-takes-the-spotlight" },
  },
  {
    id: "speakeasy-za", name: "Speakeasy Stuttering Association", status: "listed", type: "self-help", country: "ZA", lat: -29, lng: 25,
    summary: "South African support group for people who stutter, their families and friends.",
    languages: ["en"], support: ["peer", "family"], ages: ["adults"], modes: ["in-person"],
    source: { label: "Disability Connect, South Africa", url: "https://disabilityconnect.co.za/speakeasy-stuttering-association/" },
  },
];

/** Countries the ISA lists as having a member association. Those not named above get one entry each. */
const isaCountries = [
  "BJ", "BF", "CM", "ML", "MR", "NG", "ZA", "TG", "UG", "ZM", "IR", "IL", "JP", "KG", "NP", "PK", "AT", "BE", "BG", "HR", "DK", "EE", "FI", "FR", "DE",
  "HU", "IS", "IE", "XK", "LT", "LU", "NL", "NO", "PL", "ES", "SE", "CH", "CA", "DO", "US", "AU", "NZ", "AR", "BR", "GB",
];
const alreadyNamed = new Set(named.map((o) => o.country));

/** Member associations whose names the ISA publishes, without contact details that could be confirmed with the association itself. */
const isaNames: Record<string, { name: string; page: string; languages: string[] }> = {
  BJ: { name: "Association Espoir pour les Bègues", page: "benin", languages: ["fr"] },
  MR: { name: "Association Mauritanienne des Personnes Bègues", page: "mauritania", languages: ["fr", "ar"] },
  ML: { name: "Association Vaincre le Bégaiement", page: "mali", languages: ["fr"] },
  CM: { name: "Speak Clear Association of Cameroon", page: "cameroon/index.html", languages: ["en"] },
  ZM: { name: "Stuttering Association of Zambia", page: "zambia", languages: ["en"] },
  IR: { name: "Iranian Association Self-Help for Stutterers", page: "iran", languages: ["fa"] },
  KG: { name: "Kyrgyzstan Land of Trust", page: "kyrgyzstan", languages: [] },
  PK: { name: "Pakistan Stammering Hub", page: "pakistan", languages: ["ur", "en"] },
  BE: { name: "Belgian Stutter Association (BSV)", page: "belgium", languages: ["nl"] },
  BG: { name: "Bulgarian Stuttering Association", page: "category/members/europe/page/2", languages: ["bg"] },
  HR: { name: 'Hrvatska udruga za pomoć osobama koje mucaju "Hinko Freund"', page: "category/members/europe/page/2", languages: ["hr"] },
  FI: { name: "Association of Finnish Stutterers", page: "category/members/europe/page/2", languages: ["fi"] },
  HU: { name: "Demoszthenész", page: "category/members/europe/page/2", languages: ["hu"] },
  PL: { name: 'Ogólnopolskie Stowarzyszenie Osób Jąkających się "Ostoja"', page: "poland", languages: ["pl"] },
};

const englishNames = new Intl.DisplayNames(["en"], { type: "region" });

const isaMembers: Organisation[] = isaCountries.filter((code) => !alreadyNamed.has(code)).map((code) => {
  const country = countryByCode.get(code)!;
  const name = code === "XK" ? "Kosovo" : englishNames.of(code)!;
  const found = isaNames[code];
  if (found) return {
    id: `isa-${code.toLowerCase()}`, name: found.name, status: "listed", type: "self-help", country: code, lat: country.lat, lng: country.lng,
    summary: `Association of people who stutter in ${name}, listed as a member by the International Stuttering Association.`,
    languages: found.languages, support: ["peer"], ages: [], modes: [], source: { label: `International Stuttering Association, ${name}`, url: `https://www.isastutter.org/${found.page}` },
  };
  return {
    unnamed: true, id: `isa-${code.toLowerCase()}`, name: `ISA member association, ${name}`, status: "listed", type: "self-help", country: code, lat: country.lat, lng: country.lng,
    summary: `The International Stuttering Association lists a member association in ${name}. Details can be added once the association has reviewed them.`,
    languages: [], support: ["peer"], ages: [], modes: [], source: isaSource,
  };
});

/* -------------------------------------------------------------------------
 * Fictional organisations, used to show what a complete profile could look
 * like. None of these exist.
 * ---------------------------------------------------------------------- */

const illustrative: Organisation[] = [
  {
    id: "northern-lights", name: "Northern Stammering Network", status: "illustrative", type: "charity", country: "GB", city: "Leeds", lat: 53.8, lng: -1.55,
    summary: "Evening groups, family days and a friendly first conversation for anyone in the north of England.",
    mission: "We run small, regular gatherings where stammering is ordinary. Some members are having therapy, some have no interest in it, and both are welcome.",
    languages: ["en", "ur"], support: ["peer", "family", "guidance"], ages: ["children", "teens", "adults"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "atelier-parole", name: "Atelier Parole Libre", status: "illustrative", type: "self-help", country: "FR", city: "Lyon", lat: 45.76, lng: 4.84,
    summary: "Theatre, reading circles and weekly meetings for adults who stammer, in Lyon and online.",
    mission: "Our members choose what we do each season. Recently that has meant a staged reading, a walking group and a monthly evening for partners and friends.",
    languages: ["fr", "en"], support: ["peer", "employment"], ages: ["adults"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "casa-das-vozes", name: "Casa das Conversas", status: "illustrative", type: "charity", country: "BR", city: "Recife", lat: -8.05, lng: -34.9,
    summary: "Portuguese-language groups and school workshops across north-east Brazil, with most sessions online.",
    mission: "Distance should not decide who gets to belong. We bring teachers, parents and young people into the same conversation.",
    languages: ["pt", "es"], support: ["peer", "family", "education"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"], acceptsEnquiries: true,
  },
  {
    id: "nairobi-circle", name: "Nairobi Stammering Circle", status: "illustrative", type: "self-help", country: "KE", city: "Nairobi", lat: -1.29, lng: 36.82,
    summary: "Saturday meet-ups, a student network and a phone-friendly text group for people across East Africa.",
    mission: "Most of our members join by text first. We keep everything light on data so that a slow connection is never a reason to miss out.",
    languages: ["en", "sw"], support: ["peer", "education", "employment"], ages: ["teens", "adults"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "amman-majlis", name: "Majlis for People Who Stammer", status: "illustrative", type: "self-help", country: "JO", city: "Amman", lat: 31.95, lng: 35.93,
    summary: "An Arabic-language community for young adults and families, meeting monthly in Amman and weekly online.",
    mission: "We collect and share Arabic-language information, and host gatherings where families can ask questions freely.",
    languages: ["ar", "en"], support: ["peer", "family"], ages: ["teens", "adults"], modes: ["online", "in-person"], acceptsEnquiries: true,
  },
  {
    id: "pune-collective", name: "Pune Stammering Collective", status: "illustrative", type: "self-help", country: "IN", city: "Pune", lat: 18.52, lng: 73.86,
    summary: "Hindi, Marathi and English groups with a focus on first jobs, interviews and college life.",
    mission: "Our workshops are led by people who stammer. We work with employers on what good interviews look like, rather than asking candidates to change.",
    languages: ["hi", "mr", "en"], support: ["peer", "employment", "education"], ages: ["teens", "adults"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "osaka-table", name: "Osaka Kotoba Table", status: "illustrative", type: "self-help", country: "JP", city: "Osaka", lat: 34.69, lng: 135.5,
    summary: "A monthly shared meal and discussion for people who stammer, with a text-only online room.",
    mission: "Nobody has to introduce themselves aloud. You can write, speak, or simply eat.",
    languages: ["ja"], support: ["peer"], ages: ["adults"], modes: ["in-person", "online"], acceptsEnquiries: false,
  },
  {
    id: "sprechzeit", name: "Sprechzeit Familiennetz", status: "illustrative", type: "charity", country: "DE", city: "Hamburg", lat: 53.55, lng: 9.99,
    summary: "Weekend family camps and parent evenings for children who stammer, in German and Turkish.",
    mission: "Children set the pace. Parents meet each other, and siblings are always included.",
    languages: ["de", "tr"], support: ["family", "education", "therapy"], ages: ["children", "teens"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "puentes", name: "Red Puentes", status: "illustrative", type: "online", country: "MX", city: "Guadalajara", lat: 20.67, lng: -103.35,
    summary: "An online Spanish-language network linking peer supporters in Mexico, Central America and Spain.",
    mission: "We match people by what they have in common: a job, a course, being a new parent. Stammering is the starting point, not the whole conversation.",
    languages: ["es"], support: ["peer", "guidance", "employment"], ages: ["adults"], modes: ["online"], acceptsEnquiries: true,
  },
  {
    id: "southern-cross", name: "Southern Cross Stammering Trust", status: "illustrative", type: "charity", country: "NZ", city: "Wellington", lat: -41.29, lng: 174.78,
    summary: "Youth programmes and teacher training for schools in Aotearoa New Zealand and the Pacific.",
    mission: "We help schools make room for every way of speaking, from the morning roll to the final-year presentation.",
    languages: ["en", "mi"], support: ["education", "family", "peer"], ages: ["children", "teens"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "chengdu-tea", name: "Chengdu Teahouse Group", status: "illustrative", type: "self-help", country: "CN", city: "Chengdu", lat: 30.57, lng: 104.07,
    summary: "Informal Mandarin-language meet-ups in a teahouse, and a reading group that meets online.",
    mission: "We began as six friends. We still think the best meetings feel like an afternoon among friends.",
    languages: ["zh"], support: ["peer"], ages: ["adults"], modes: ["in-person", "online"], acceptsEnquiries: false,
  },
];

export const organisations: Organisation[] = [...illustrative, ...named, ...isaMembers].map((o) =>
  siteConfig.confirmedPartnerIds.includes(o.id) ? { ...o, status: "confirmed" as const } : o,
);

export const organisationById = new Map(organisations.map((o) => [o.id, o]));
export const organisationCountries = countries.filter((k) => organisations.some((o) => o.country === k.code));
export const organisationLanguages = [...new Set(organisations.flatMap((o) => o.languages))].sort();

/** Real organisations for the country directory. Made-up examples stay out of it, so nobody tries to call one. */
export const directory = organisations.filter((o) => o.status !== "illustrative");
/** Organisations with a page of their own. */
export const profiles = directory.filter((o) => !o.unnamed);
