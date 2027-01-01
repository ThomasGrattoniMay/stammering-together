import type { Country, RegionId } from "./types";

const c = (code: string, numeric: string, region: RegionId, lat: number, lng: number): Country => ({ code, numeric, region, lat, lng });

export const countries: Country[] = [
  c("BJ", "204", "africa", 9.5, 2.3), c("BF", "854", "africa", 12.3, -1.6), c("CM", "120", "africa", 5.7, 12.6),
  c("ML", "466", "africa", 17.3, -3.5), c("MR", "478", "africa", 20.3, -10.3), c("NG", "566", "africa", 9.4, 8.1),
  c("ZA", "710", "africa", -29, 25), c("TG", "768", "africa", 8.6, 0.9), c("UG", "800", "africa", 1.3, 32.4),
  c("ZM", "894", "africa", -13.4, 27.8), c("KE", "404", "africa", 0.5, 37.9), c("GH", "288", "africa", 7.9, -1.2), c("MA", "504", "africa", 31.8, -6.8),
  c("IR", "364", "asia", 32.5, 54.3), c("IL", "376", "asia", 31.4, 35), c("JP", "392", "asia", 36.2, 138.3),
  c("KG", "417", "asia", 41.4, 74.6), c("NP", "524", "asia", 28.3, 84), c("PK", "586", "asia", 30, 69.5),
  c("IN", "356", "asia", 22.5, 79.5), c("JO", "400", "asia", 31.3, 36.8), c("CN", "156", "asia", 35, 103.8),
  c("AT", "040", "europe", 47.6, 14.1), c("BE", "056", "europe", 50.6, 4.7), c("BG", "100", "europe", 42.7, 25.3),
  c("HR", "191", "europe", 45.2, 15.7), c("DK", "208", "europe", 56, 9.6), c("EE", "233", "europe", 58.7, 25.6),
  c("FI", "246", "europe", 63.2, 26.3), c("FR", "250", "europe", 46.6, 2.5), c("DE", "276", "europe", 51.1, 10.3),
  c("HU", "348", "europe", 47.1, 19.4), c("IS", "352", "europe", 64.9, -18.6), c("IE", "372", "europe", 53.2, -8.1),
  c("XK", "", "europe", 42.6, 20.9), c("LT", "440", "europe", 55.3, 23.9), c("LU", "442", "europe", 49.8, 6.1),
  c("NL", "528", "europe", 52.2, 5.5), c("NO", "578", "europe", 61.5, 9), c("PL", "616", "europe", 52.1, 19.4),
  c("ES", "724", "europe", 40.2, -3.6), c("SE", "752", "europe", 62, 15.5), c("CH", "756", "europe", 46.8, 8.2),
  c("GB", "826", "europe", 53.6, -1.8), c("PT", "620", "europe", 39.6, -8),
  c("CA", "124", "north-america", 56, -104), c("DO", "214", "north-america", 18.9, -70.5), c("US", "840", "north-america", 39.5, -98.4), c("MX", "484", "north-america", 23.9, -102.5),
  c("AU", "036", "oceania", -25.5, 134.4), c("NZ", "554", "oceania", -41.5, 172.8),
  c("AR", "032", "south-america", -35.4, -65.2), c("BR", "076", "south-america", -10.8, -53.1),
];

export const countryByCode = new Map(countries.map((x) => [x.code, x]));
export const countryByNumeric = new Map(countries.filter((x) => x.numeric).map((x) => [x.numeric, x]));
export const regions: RegionId[] = ["africa", "asia", "europe", "north-america", "south-america", "oceania"];
