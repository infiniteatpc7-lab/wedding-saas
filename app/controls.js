export function controls() {
  const $ = (s) => document.querySelector(s);
  const song = $("#song");
  const sync = () => {
    $("#sound").setAttribute("aria-pressed", String(!song.paused));
    $("#sound").setAttribute(
      "aria-label",
      song.paused ? "Play music" : "Pause music",
    );
  };
  song.addEventListener("play", sync);
  song.addEventListener("pause", sync);
  sync();
  return () => {
    song.removeEventListener("play", sync);
    song.removeEventListener("pause", sync);
  };
}
