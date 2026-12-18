import React, { useEffect, useRef, useState } from "react";
import Film from "./Film";
import { useWedding } from "./useWedding";
function EventCard({ index }) {
  const w = useWedding();
  const ref = useRef(null);
  const [offset, title, time, desc] = w.events[index];
  useEffect(() => {
    const card = ref.current;
    if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    card.classList.add("awaiting");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        card.classList.replace("awaiting", "arrived");
        observer.disconnect();
      },
      { rootMargin: "0px 0px 0px 0px" },
    );
    observer.observe(card);
    return () => {
      observer.disconnect();
      card.classList.remove("awaiting");
    };
  }, []);
  return (
    <article ref={ref}>
      <Film media={w.films[index] || { poster: w.saveImage }} />
      <div>
        <h3>{title}</h3>
        <p>
          {new Date(Date.parse(w.date) - offset * 86400000).toLocaleDateString(
            "en-GB",
            {
              day: "numeric",
              month: "long",
              timeZone: "Asia/Kolkata",
            },
          )}
          <br />
          {time} onwards
        </p>
        <span>{desc}</span>
        <span>{w["place" + index] || w.venue}</span>
      </div>
    </article>
  );
}

export function Celebrations({ open }) {
  const w = useWedding();
  const [show, setShow] = useState(w.showFunctions);
  useEffect(() => {
    if (
      new URLSearchParams(window.location.search).get("preview") ===
      "ceremonies"
    )
      setShow(true);
  }, []);
  const [mobile, setMobile] = useState(true);
  const [library, setLibrary] = useState(null);
  useEffect(() => {
    const query = matchMedia("(max-width:767px)");
    const sync = () => setMobile(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!open) return;
    let mounted = true;
    // No carousel JS in the opening path. Native scrolling also works if its chunk fails.
    import("./Sliders")
      .then((mod) => {
        if (mounted) setLibrary(mod);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [open]);
  return (
    <>
      {w.visible("gallery") &&
        (library ? (
          <library.Memories />
        ) : (
          <section className="memories">
            <small>A glimpse of us</small>
            <h2>Our memories before we create more</h2>
            <div className="plain-gallery">
              {w.photos.map((src, i) => (
                <img
                  key={i}
                  loading="lazy"
                  src={src}
                  alt={"Memory " + (i + 1)}
                />
              ))}
            </div>
            <small>Swipe to explore</small>
          </section>
        ))}
      {show && w.visible("events") && (
        <section
          id="ceremonies"
          className="functions"
          aria-label="Wedding functions"
        >
          <small>The celebrations</small>
          <h2>Our wedding functions</h2>
          {mobile || !library ? (
            <div className="rail ceremony-list">
              {w.events.map((event, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <div className="ornament" aria-hidden="true">
                      ❦
                    </div>
                  )}
                  <EventCard index={i} />
                </React.Fragment>
              ))}
            </div>
          ) : (
            <library.EventCarousel EventCard={EventCard} />
          )}
        </section>
      )}
    </>
  );
}
