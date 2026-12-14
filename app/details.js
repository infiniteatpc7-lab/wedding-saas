export const wedding = {
  showFunctions: true,
  names: ["Mayank", "Shreya"],
  date: "2027-11-25T18:00:00+05:30",
  venue: "The Taj Mahal Palace",
  address: "Apollo Bunder, Colaba, Mumbai",
  music: "sunehra.mp3", // Optional local file, e.g. "song.mp3"
  city: "Mumbai",
  parents: [
    "Son of Vishesh & Radhika Agrawal",
    "Daughter of Rajiv & Sanya Malhotra",
  ],
  thanks:
    "From the first notes of the sangeet to our last round of the sacred fire, we’re grateful to have you beside us.",
  door: "invite-door.webp",
  poster: "intro-first.webp",
  intro: "intro-video.mp4",
  saveImage: "images/dance.webp",
  venueImage: "images/mumbai.webp",
  films: ["mehendi", "sangeet", "haldi", "wedding"].map((name) => ({
    poster:
      name === "sangeet"
        ? "images/sangeet-dance.webp"
        : "images/" + name + "-film.webp",
    video:
      name === "sangeet"
        ? "images/sangeet-dance.mp4"
        : "images/" + name + "-ambient.mp4",
  })),
  previousFilms: [0, 1, 2, 3].map((i) => ({
    poster: "images/story" + i + ".webp",
    video: "images/story" + i + ".mp4",
  })),
  photos: [
    "images/photo0.webp",
    "images/photo1.webp",
    "images/photo2.webp",
    "images/photo3.webp",
    "images/dance.webp",
  ], // Optional filenames, e.g. ["images/one.jpg", "images/two.jpg"]
  // Days before the wedding, ceremony, time, description
  events: [
    [3, "Mehendi", "11 AM", "Henna, music and a garden lunch"],
    [2, "Sangeet", "7 PM", "An evening on the dance floor"],
    [1, "Haldi", "10 AM", "Marigolds and a splash of yellow"],
    [0, "Wedding", "6 PM", "Join us for the pheras and dinner"],
  ],
};
