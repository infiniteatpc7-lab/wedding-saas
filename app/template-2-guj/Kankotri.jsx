"use client";
import { useState, useRef, useEffect } from "react";
import { useWedding, reply } from "../useWedding";

const digits = (n) => String(n).replace(/\d/g, (d) => "૦૧૨૩૪૫૬૭૮૯"[d]);
const formatDate = (when, i) =>
  new Intl.DateTimeFormat("gu-IN-u-nu-gujr", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(+when - i * 86400000));

function MapLink({ place }) {
  const w = useWedding("gu");
  return (
    <a
      className="gMap"
      target="_blank"
      rel="noopener noreferrer"
      href={
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(place || w.venue + ", " + w.address)
      }
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path d="M12 22S4 15 4 10a8 8 0 1 1 16 0c0 5-8 12-8 12Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
      નકશા પર જુઓ
    </a>
  );
}
function Bloom() {
  return (
    <div aria-hidden="true" className="gBloom">
      ❦
    </div>
  );
}
function Clock() {
  const w = useWedding("gu");
  const when = Date.parse(w.date);
  const [left, set] = useState(null);
  useEffect(() => {
    function tick() {
      set(Math.max(0, Math.floor((+when - Date.now()) / 1000)));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [when]);
  return (
    <>
      <h2>
        {left !== 0 && "શુભ ઘડીને હવે બાકી છે"}
        <strong>શુભ લગ્નોત્સવ</strong>
      </h2>
      <img className="gRule" src="/guj/title-rule.webp" alt="" />
      {left > 0 && (
        <div className="gClock">
          {["દિવસ", "કલાક", "મિનિટ", "સેકન્ડ"].map((label, i) => (
            <div key={label}>
              <strong>
                {digits(
                  String(
                    Math.floor(left / [86400, 3600, 60, 1][i]) %
                      [Infinity, 24, 60, 60][i],
                  ).padStart(2, "0"),
                )}
              </strong>
              {label}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
function Reply() {
  const w = useWedding("gu");
  const [yes, set] = useState(true);
  async function send(e) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    if (w.preview) return alert("Preview only");
    if (w.slug)
      return alert(
        (await reply(w.slug, d, yes))
          ? "આભાર! તમારો જવાબ મળ્યો છે."
          : "ફરી પ્રયાસ કરો.",
      );
    const message = [
      w.name1 + " અને " + w.name2 + "ના લગ્ન",
      d.get("name"),
      d.get("phone"),
      yes
        ? "અમે જરૂર પધારીશું. કુલ સભ્યો " + digits(d.get("count"))
        : "ક્ષમા કરશો, આવી શકીશું નહીં.",
      d.get("note"),
    ]
      .filter(Boolean)
      .join("\n");
    window.open(
      "https://wa.me/?text=" + encodeURIComponent(message),
      "_blank",
      "noopener,noreferrer",
    );
  }
  return (
    <div className="gBlock gReply gReveal">
      <h2>આપ પધારશો ને?</h2>
      <p>આપની હાજરી એ જ અમારો આનંદ</p>
      <Bloom />
      <form onSubmit={send}>
        <label>
          આપનું શુભ નામ
          <input
            name="name"
            autoComplete="name"
            required
            pattern={String.raw`.*\S.*`}
            maxLength={80}
          />
        </label>
        <label>
          મોબાઇલ નંબર
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            required
            pattern={String.raw`\+?[0-9 ]{8,18}`}
          />
        </label>
        <div className="gChoices">
          {["જરૂર પધારીશું", "ક્ષમા કરશો"].map((v, i) => (
            <button
              key={v}
              type="button"
              aria-pressed={yes === (i === 0)}
              onClick={() => set(i === 0)}
            >
              {v}
            </button>
          ))}
        </div>
        {yes && (
          <label>
            કુલ કેટલા સભ્યો પધારશે?
            <input
              name="count"
              type="number"
              inputMode="numeric"
              required
              min="1"
              defaultValue="1"
            />
          </label>
        )}
        <label>
          નવદંપતી માટે શુભ સંદેશ
          <textarea name="note" rows={3} maxLength={500} />
        </label>
        <button className="gBtn">
          {w.slug ? "જવાબ મોકલો" : "વૉટ્સઍપ પર જવાબ લખો ↗"}
        </button>
        <p>
          {w.slug
            ? "જવાબ બદલવા એ જ મોબાઇલ નંબર વાપરો."
            : "વૉટ્સઍપમાં યજમાનને પસંદ કરી સંદેશ મોકલો."}
        </p>
      </form>
    </div>
  );
}
export default function Kankotri() {
  const w = useWedding("gu");
  const date = (i) => formatDate(Date.parse(w.date), i),
    events = w.events.map((e) => e.slice(1));
  const [phase, setPhase] = useState("closed"),
    [music, setMusic] = useState(false),
    [wish, setWish] = useState(0);
  const schedule = useRef(null);
  const audio = useRef(null),
    hero = useRef(null),
    film = useRef(null);
  useEffect(() => {
    if (phase !== "open" || !("IntersectionObserver" in window)) return;
    // Observe the stationary stage so a folded panel never changes its own trigger.
    const grid = schedule.current;
    if (!grid) return;
    const stages = Array.from(grid.children);
    const fans = new IntersectionObserver(
      (entries) => {
        for (const {
          target,
          intersectionRatio: ratio,
          rootBounds,
        } of entries) {
          // A small gap between triggers prevents flicker on slow scroll reversals.
          const shortScreen =
            rootBounds && rootBounds.height < target.offsetHeight * 0.4;
          if (ratio >= (shortScreen ? 0.08 : 0.2))
            target.classList.add("gOpened");
          else if (ratio <= 0.04) target.classList.remove("gOpened");
        }
      },
      { threshold: [0, 0.04, 0.08, 0.2] },
    );
    grid.dataset.motion = "hinge";
    stages.forEach((stage) => fans.observe(stage));
    return () => {
      fans.disconnect();
      delete grid.dataset.motion;
    };
  }, [phase, w.hiddenSections?.includes("events")]);

  function play() {
    audio.current.play().catch(() => setMusic(false));
  }
  function enter(skip) {
    if (skip) {
      setPhase("open");
      return;
    }
    if (phase !== "closed") return;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      film.current.play().catch(() => setPhase("open"));
    if (!skip) play();
    window.scrollTo({ top: 0, behavior: "instant" });
    setPhase(
      skip || matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "open"
        : "opening",
    );
  }
  useEffect(() => {
    if (phase === "mist") {
      const id = setTimeout(() => setPhase("open"), 1500);
      return () => clearTimeout(id);
    }
    if (phase === "opening") {
      // Only abandon a stalled film. Slow startup should not cut off the reveal.
      const video = film.current;
      let timer;
      const restart = () => {
        clearTimeout(timer);
        timer = setTimeout(() => setPhase("mist"), 12000);
      };
      restart();
      video.addEventListener("timeupdate", restart);
      return () => {
        clearTimeout(timer);
        video.removeEventListener("timeupdate", restart);
      };
    }
    if (phase !== "open") return;
    hero.current.focus({ preventScroll: true });
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    )
      return;
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.animate(
            [
              { opacity: 0, transform: "translateY(24px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 760, easing: "ease-out" },
          );
          observer.unobserve(entry.target);
        }
      }),
    );
    document
      .querySelectorAll(".guj .gReveal")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [phase]);
  return (
    <main lang="gu" className="guj">
      <audio
        ref={audio}
        src={w.music}
        loop
        preload="none"
        onPlay={() => setMusic(true)}
        onPause={() => setMusic(false)}
      />
      {phase !== "open" && (
        <div className={"gCover " + phase}>
          <button className="gSeal" onClick={() => enter(false)}>
            <img src={w.poster} alt="" fetchPriority="high" />
            <span className="gBtn">મહોર પર સ્પર્શ કરો</span>
            <video
              ref={film}
              muted
              playsInline
              preload="metadata"
              src={w.intro}
              poster={w.poster}
              onPlaying={(e) => e.currentTarget.classList.add("visible")}
              onEnded={() => setPhase("mist")}
            />
          </button>
          <button className="gSkip" onClick={() => enter(true)}>
            છોડો
          </button>
        </div>
      )}
      <div inert={phase !== "open"}>
        <button
          className="gMusic"
          aria-label={music ? "સંગીત બંધ કરો" : "સંગીત ચાલુ કરો"}
          aria-pressed={music}
          onClick={() => (music ? audio.current.pause() : play())}
        >
          {music ? "♫" : "♪"}
        </button>
        <div className="gHero" tabIndex={-1} ref={hero}>
          <Lights />
          <div>॥ શ્રી ગણેશાય નમઃ ॥</div>
          <h1>
            <small>ચિ.</small> {w.name1} <em>અને</em> <small>ચિ.</small>{" "}
            {w.name2}
          </h1>
          <div>{date(0)}</div>
          {w.visible("events") && (
            <a className="gBtn" href="#mangal">
              મંગલ પ્રસંગો જુઓ ↓
            </a>
          )}
        </div>
        {w.visible("invite") && (
          <div className="gBlock gReveal gInvite">
            <img
              className="gJhumar"
              alt=""
              src="/guj/Ornate-Pink-and-Gold-Jhumar.webp"
            />
            <div className="gPaper">
              <h2>॥ શુભ વિવાહ ॥</h2>
              <p>
                {w.blessing}
                <br />
                {w.welcome}
              </p>
              <Bloom />
              <h3>
                <small>ચિ.</small> {w.name1}
              </h3>
              {w.parents1}
              <strong className="gAnd">અને</strong>
              <h3>
                <small>ચિ.</small> {w.name2}
              </h3>
              {w.parents2}
              <Bloom />
              <b>
                {date(0)} <span className="gTime">{events[3][1]}</span>
              </b>
              <p>
                {w.venue}
                <br />
                {w.address}
              </p>
              <MapLink />
            </div>
          </div>
        )}
        {w.visible("events") && (
          <div className="gBlock gSchedule" id="mangal">
            <Ornaments />
            <h2>મંગલ પ્રસંગો</h2>
            <p>દરેક પ્રસંગે આપ સહપરિવાર પધારશો</p>
            <Bloom />
            <div className="gGrid" ref={schedule}>
              {events.map(([name, time, note], i) => (
                <div className="gStage" key={name}>
                  <div className="gCard">
                    <img
                      loading="lazy"
                      src={
                        "/guj/event-" +
                        ["mehendi", "sangeet", "haldi", "shaadi"][i] +
                        ".webp"
                      }
                      alt=""
                    />
                    <div>
                      <h3>{name}</h3>
                      <b>{date(w.events[i][0])}</b>
                      <span className="gTime">{time}</span>
                      <strong>
                        {w["place" + i] ||
                          (w.venue === "ધ તાજ મહેલ પેલેસ"
                            ? "તાજ મહેલ પેલેસ, " + w.city
                            : w.venue)}
                      </strong>
                      <p>{note}</p>
                      <MapLink place={w["place" + i]} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {w.visible("gallery") && <Album />}
        {w.visible("poem") && (
          <div className="gBlock gPoem gReveal">
            <h2>॥ ટહુકો ॥</h2>
            <p>
              {w.poem1}
              <br />
              {w.poem2}
              <br />
              {w.name1} ને {w.name2}ના લગ્ને આવજો,
              <br />
              {w.poem4}
            </p>
            <Bloom />
          </div>
        )}
        {w.visible("rsvp") && <Reply />}
        {(w.visible("closing") || w.visible("countdown")) && (
          <div className="gBlock gNight">
            <Lights />
            {w.visible("countdown") && <Clock />}
            {w.visible("closing") && (
              <>
                <Bloom />
                <p>
                  {w.thanks}
                  <br />
                  {w.closing}
                </p>
                <button className="gBtn" onClick={() => setWish((x) => x + 1)}>
                  શુભેચ્છાનું ફાનસ ઉડાડો
                </button>
                <div role="status">{wish > 0 && "આપની શુભેચ્છા માટે આભાર!"}</div>
                {wish > 0 && (
                  <div className="gSky" key={wish} aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <i
                        key={i}
                        style={{
                          left: 12 + i * 19 + "%",
                          animationDelay: i * 0.32 + "s",
                        }}
                      />
                    ))}
                  </div>
                )}
                <p>
                  સ્નેહાધીન
                  <br />
                  <b>{w.family}</b>
                </p>
                {date(0)} · {w.city}
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function Lights() {
  return (
    <div className="gLights" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <img
          key={i}
          src="/guj/lantern.webp"
          alt=""
          style={{
            left: [8, 15, 19, 31, 43, 55, 67, 75, 80, 91][i] + "%",
            animationDelay: -(2 + ((i * 7) % 15)) + "s",
            width: 22 + (i % 4) * 7,
          }}
        />
      ))}
    </div>
  );
}
const scenes = ["walking", "dancing", "hands", "balcony"];
function Album() {
  const w = useWedding("gu");
  const [index, select] = useState(0),
    dialog = useRef(null),
    start = useRef(0);
  function move(n) {
    select((i) => (i + n + scenes.length) % scenes.length);
  }
  const src = w.photos[index];
  const arrows = (
    <>
      {[-1, 1].map((n) => (
        <button
          className="gArrow"
          key={n}
          aria-label={n < 0 ? "પાછલો ફોટો" : "આગલો ફોટો"}
          onClick={() => move(n)}
        >
          {n < 0 ? "‹" : "›"}
        </button>
      ))}
    </>
  );
  return (
    <div
      className="gBlock gAlbum gReveal"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const d = start.current - e.changedTouches[0].clientX;
        if (Math.abs(d) > 50) move(Math.sign(d));
      }}
    >
      <h2>યાદગાર પળો</h2>
      <p>નવી યાદો રચીએ તે પહેલાંની અમારી યાદો</p>
      <Bloom />
      <div className="gFrame">
        <button
          className="gPortrait"
          aria-label="ફોટો પૂર્ણ સ્ક્રીન પર જુઓ"
          onClick={() => dialog.current.showModal()}
        >
          <img key={src} src={src} loading="lazy" alt="" />
        </button>
        {arrows}
      </div>
      <div className="gDots">
        {scenes.map((item, i) => (
          <button
            key={item}
            aria-label={"તસવીર " + digits(i + 1)}
            aria-pressed={index === i}
            onClick={() => select(i)}
          />
        ))}
      </div>
      <div className="gThumbs">
        {scenes.map((scene, i) => (
          <button
            aria-pressed={i === index}
            aria-label={"ફોટો " + digits(i + 1)}
            onClick={() => select(i)}
            key={scene}
          >
            <img src={w.photos[i]} loading="lazy" alt="" />
          </button>
        ))}
      </div>
      <dialog ref={dialog} aria-label="યાદગાર પળો">
        <button
          className="gClose"
          aria-label="બંધ કરો"
          onClick={() => dialog.current.close()}
        >
          ×
        </button>
        <img src={src} alt="યાદગાર પળો" />
        {arrows}
      </dialog>
    </div>
  );
}

function Ornaments() {
  const positions = [
    // Artwork, edge, desktop top/width/inset, then phone top/width/inset.
    ["nazar", "right", 12, 80, "2%", 13, 58, -14],
    ["nazar", "right", 28, 80, "2%", 30, 58, -12],
    ["nazar", "left", 88, 80, "2%", 88, 58, -12],
    ["chandelier", "left", 46, 150, "1%", 48, 92, -24],
    ["chandelier", "right", 44, 150, "1%", 46, 92, -24],
    ["peacock", "left", 30, 180, "1%", 34, 104, -38],
    ["camel", "left", 64, 170, "1%", 66, 110, -26],
    ["horse", "right", 76, 170, "1%", 78, 110, -30],
  ];
  return (
    <div className="gOrnaments" aria-hidden="true">
      {positions.map(
        ([art, edge, top, size, inset, phoneTop, phoneSize, phoneInset], i) => (
          <img
            key={top}
            alt=""
            src={"/guj/decor-" + art + ".webp"}
            loading="lazy"
            className={i < 5 ? "gHanging" : "gAnimal"}
            style={{
              "--top": top + "%",
              "--width": size + "px",
              ["--" + edge]: inset,
              "--phone-top": phoneTop + "%",
              "--phone-width": phoneSize + "px",
              ["--phone-" + edge]: phoneInset + "px",
              animationDelay: -i * 0.7 + "s",
            }}
          />
        ),
      )}
    </div>
  );
}
