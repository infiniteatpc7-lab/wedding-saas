import { wedding } from "./details";
const events = [
  ["મહેંદી", "સવારે ૧૧ વાગ્યે", "લીલા અને ગુલાબી રંગે મહેંદીની મહેફિલ"],
  ["સંગીત સંધ્યા", "સાંજે ૭ વાગ્યે", "રાસ, ગરબા અને સંગીતની રમઝટ"],
  ["પીઠી", "સવારે ૧૦ વાગ્યે", "પીળા રંગે રંગાઈએ, હળદરની ખુશી મનાવીએ"],
  ["હસ્તમેળાપ", "સાંજે ૬ વાગ્યે", "મંગળ ફેરા અને ત્યારબાદ પ્રીતિભોજન"],
];
const media = (path) => "/" + path;
export function defaults(template) {
  const gu = template === "gu";
  const fields = {
    name1: gu ? "શ્રેયા" : wedding.names[0],
    name2: gu ? "મયંક" : wedding.names[1],
    parents1: gu
      ? "શ્રી રાજીવભાઈ અને સાન્યાબેન મલ્હોત્રાની સુપુત્રી"
      : wedding.parents[0],
    parents2: gu ? "શ્રી વિશેષભાઈ અને રાધિકાબેન અગ્રવાલના સુપુત્ર" : wedding.parents[1],
    date: wedding.date.slice(0, 16),
    venue: gu ? "ધ તાજ મહેલ પેલેસ" : wedding.venue,
    address: gu ? "અપોલો બંદર, કોલાબા, મુંબઈ" : wedding.address,
    city: gu ? "મુંબઈ" : wedding.city,
    ...(gu
      ? {
          family: "મલ્હોત્રા તથા અગ્રવાલ પરિવાર",
          blessing: "કુળદેવીના આશીર્વાદથી અમારા આંગણે",
          welcome: "લગ્નનો મંગળ અવસર આવ્યો છે.",
          poem1: "કંકુના પગલાં ને ફૂલોના હાર,",
          poem2: "આંગણે ઊતર્યો આનંદ અપાર.",
          poem4: "વહાલભર્યા આશીર્વાદ લાવજો.",
          thanks: "આપ સહકુટુંબ પધારી",
          closing: "નવદંપતીને આશીર્વાદ આપશોજી.",
        }
      : {
          blessing: "With the blessings of our families",
          welcome: "We’re getting married on",
          thanks: wedding.thanks,
        }),
  };
  wedding.events.forEach(([days, ...en], i) => {
    const [title, time, note] = gu ? events[i] : en;
    Object.assign(fields, {
      ["title" + i]: title,
      ["days" + i]: String(days),
      ["time" + i]: time,
      ["note" + i]: note,
      ["place" + i]: "",
    });
  });
  Object.assign(fields, {
    music: media(wedding.music),
    poster: gu ? "/guj/palace-intro.webp" : media(wedding.poster),
    intro: gu ? "/guj/palace-intro.mp4" : media(wedding.intro),
  });
  if (!gu)
    Object.assign(fields, {
      saveImage: media(wedding.saveImage),
      venueImage: media(wedding.venueImage),
    });
  const photos = gu
    ? ["walking", "dancing", "hands", "balcony"].map(
        (s) => "/guj/scene-" + s + ".jpg",
      )
    : wedding.photos.map(media);
  photos.forEach((p, i) => (fields["photo" + i] = p));
  return fields;
}
export function invitation(template, fields, slug) {
  const f = { ...defaults(template), ...fields };
  if (!f.date || isNaN(Date.parse(f.date))) f.date = wedding.date.slice(0, 16);
  return {
    ...wedding,
    ...f,
    visible: (key) => !f.hiddenSections?.includes(key),
    slug,
    names: [f.name1, f.name2],
    parents: [f.parents1, f.parents2],
    date: f.date + ":00+05:30",
    door: media(wedding.door),
    films: wedding.films.map((x) => ({
      video: media(x.video),
      poster: media(x.poster),
    })),
    photos: Array.from(
      { length: template === "gu" ? 4 : 5 },
      (_, i) => f["photo" + i],
    ),
    events: wedding.events.map((_, i) => [
      Math.min(999, Math.max(0, Number(f["days" + i]) || 0)),
      f["title" + i],
      f["time" + i],
      f["note" + i],
    ]),
  };
}
export const isMedia = (k) =>
  /^(music|intro|poster|saveImage|venueImage|photo\d)$/.test(k);

export const sections = {
  en: {
    rsvp: "RSVP form",
    countdown: "Countdown",
    save: "Save the date & scratch card",
    gallery: "Memories",
    events: "Wedding functions",
    venue: "Venue & map",
    closing: "Thank-you postcard",
  },
  gu: {
    rsvp: "RSVP form",
    invite: "Family invitation",
    events: "Wedding functions",
    gallery: "Memories",
    poem: "ટહુકો · Poem",
    countdown: "Countdown",
    closing: "Wishes & family sign-off",
  },
};
