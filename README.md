# StamConnect

A demonstration website for a proposed multilingual platform that connects stammering charities, people who stammer and their families around the world. It is made for conversations with charities that might become founding collaborators.

It is not a live service. No organisation has joined, nothing typed into it is sent anywhere, and the people, messages, events and figures in the demonstrations are fictional.

- [What needs your approval before you share it widely](docs/decisions.md)
- [What is real and what is simulated](#what-is-real-and-what-is-simulated)
- [Put it online](#put-it-online)

## Run it on a computer

You need Node.js 22 or later.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the finished site into `out/` |
| `npm start` | Serves `out/` |
| `npm run lint`, `npm run typecheck` | Code checks |
| `npm test` | Search, matching, date, data and translation tests |
| `npm run test:e2e` | Browser and accessibility tests, run after `npm run build` |

## Put it online

The site is plain files, with no server and no database.

**GitHub Pages (in use).** Every push to `main` publishes the site at https://thomasgrattonimay.github.io/stammering-together/. On a free GitHub plan the repository has to stay public. To stop publishing, add the repository variable `ENABLE_PAGES` with the value `false`.

**Vercel (alternative).** Import this repository at [vercel.com/new](https://vercel.com/new) and press Deploy. No settings are needed, and the repository can then be private. To use your own domain, add it under Settings > Domains and set `NEXT_PUBLIC_SITE_URL` to it.

## Settings

On GitHub Pages, add these under Settings > Secrets and variables > Actions > Variables, with the names `GOOGLE_MAPS_API_KEY`, `CONTACT_EMAIL`, `FORM_ENDPOINT` and `ALLOW_INDEXING`, then run the GitHub Pages workflow again. The address is set automatically. On Vercel, or in `.env.local` on your computer, use the full names below. They are all visible to visitors in the finished site, so never put a secret in them.

| Setting | Effect |
| --- | --- |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Switches every map to Google Maps |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Shows an email address on the contact page and beside the form |
| `NEXT_PUBLIC_FORM_ENDPOINT` | Sends the interest form, as JSON, to this address. Until it is set the form says that nothing was sent |
| `NEXT_PUBLIC_SITE_URL` | The public address, used for sharing previews and the sitemap |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `true` lets search engines list the site. Off by default |
| `NEXT_PUBLIC_BASE_PATH` | Only needed when the site lives in a folder of a domain |

### Google Maps

1. In [Google Cloud](https://console.cloud.google.com/google/maps-apis), create a project, add billing and enable **Maps JavaScript API**.
2. Create an API key. Under application restrictions choose **Websites** and add your site's address. Under API restrictions choose **Maps JavaScript API** only.
3. Put the key in `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` and redeploy. Set a daily quota and a budget alert so that costs cannot surprise you.

**Without a key** there are two maps to switch between. **Google Maps** is Google's own embeddable frame, which shows one place at a time. **OpenStreetMap** has every organisation on it. The pictures come from [OpenFreeMap](https://openfreemap.org), which is free and needs no key but gives no service guarantee. If it cannot be reached, bundled country outlines appear instead. **With a key**, every pin sits on Google's map and the switch disappears.

### Name, founder and partners

- **Name and founder:** `src/config/site.ts`. The name appears everywhere from this one place. The sharing image `public/og.png` has the name drawn into it, so replace that too.
- **Founder photograph:** put an approved picture in `public/` and set `founder.photo`, for example `"/founder.jpg"`.
- **Founder text and questions:** `src/content/en.ts`.
- **Colours:** the tokens at the top of `src/app/globals.css`.
- **Partners:** once an organisation has agreed in writing, add its id to `confirmedPartnerIds` in `src/config/site.ts`. Nobody is shown as participating before that.

### Words and languages

Website text is in `src/messages/site`, app text in `src/messages/app`, one file per language. Anything missing falls back to English. To add a language, add it to `src/i18n/locales.ts` and create both files. `npm test` reports missing or broken entries.

## What is real and what is simulated

| Real | Simulated |
| --- | --- |
| The website, in twenty-one languages (draft translations) | Members, conversations, messages and peer supporters |
| The map, and real organisations listed from public information with their source | Eleven fictional organisations with full sample profiles |
| Search, filters and calendar downloads | All events |
| Links to resources on their publishers' websites | Support matching and enquiries, which go nowhere |
| Form checking, and a copy of what you wrote | Form delivery, until an endpoint is set |
| | Every figure in the charity dashboard, and translations of posts |

Demonstration state is kept in memory and disappears when the tab closes. There are no analytics, cookies for tracking or accounts.

## How it is organised

```
src/app         pages
src/components  website sections
src/prototype   the phone app
src/dashboard   the charity dashboard (English only)
src/map         one map component over Google Maps or MapLibre
src/data        organisations, events, resources, sample community
src/messages    interface text
src/config      name, contact details, switches
tests           unit, browser and accessibility tests
```

The phone and the dashboard share one store (`src/prototype/store.ts`), which is why an event published in the dashboard appears in the phone.

## Look and pictures

- The table section ("Everyone keeps their own seat") is photographed from a 3D scene in `scripts/table/scene.py` and cut into layers in `public/table/`. To change a chair, an object or the light, edit that file and run `scripts/table/build.sh` (about 25 minutes). The scroll sequence is in `src/components/home/table-scene.ts`, the words and buttons in `model.tsx`.
- "Many voices" on the homepage and Stories in the app share `src/data/stories.ts`. To add a real person, get their written consent, then replace one of the sample people there, their quotation in each `src/messages/app/*.json`, and their photographs in `public/people/`.
- Colours live at the top of `src/app/globals.css`. A section takes its surface from one class: `night`, `cinema` and `emerald` are always dark, `day` is always ivory.
- The globe is drawn with three.js in `src/components/home/solid-globe.ts`. Browsers without 3D get the flat version in `flat-globe.ts`. Visitors who ask for less motion get a still globe they can turn by hand.
- Photographs are licensed, illustrative and labelled on the page. Credits are in `public/photos/CREDITS.md`.
- `scripts/stills.mjs` redraws the phone pictures in the events section and `scripts/share-image.mjs` the picture shown when the link is shared. Run them after changing the look.

## Organisations and their profiles

Everything about an organisation is in `src/data/organisations.ts`. The Global network page builds the country list from it, and every named organisation gets its own page at `/network/<id>/`.

- Contact details come only from what an organisation publishes about itself. Leave out named people and home addresses.
- **Logos:** once an organisation has agreed in writing, put the file in `public/logos/` and add `logo: "/logos/name.svg"` to its entry. Until then the page shows its initials.
- Check the details again at least twice a year.
