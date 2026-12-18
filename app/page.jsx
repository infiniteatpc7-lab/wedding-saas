"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, MotionConfig } from "framer-motion";
import gsap from "gsap";
import { useWedding } from "./useWedding";
import { Celebrations } from "./Carousels";
import ScratchCard from "./ScratchCard";
import { Venue, Reply, Postcard } from "./Guest";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { controls } from "./controls";

const format = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
function Clock() {
  const w = useWedding();
  const date = Date.parse(w.date);
  const [t, set] = useState(null);
  useEffect(() => {
    const tick = () => set(Math.floor((date - Date.now()) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [date]);
  return (
    <div id="timer">
      {t !== null && t <= 0
        ? "Just married!"
        : [86400, 3600, 60, 1].map((n, i) => (
            <div key={n}>
              {String(Math.floor(t / n) % [Infinity, 24, 60, 60][i]).padStart(
                2,
                "0",
              )}
              <span>{["Days", "Hours", "Minutes", "Seconds"][i]}</span>
            </div>
          ))}
    </div>
  );
}
export default function Page() {
  const w = useWedding();
  const date = Date.parse(w.date);
  const [open, set] = useState(false);
  const timeline = useRef(null);
  useEffect(() => {
    if (!open) return;
    const resize = new ResizeObserver(() => ScrollTrigger.refresh());
    const gallery = document.querySelector(".functions");
    if (gallery) resize.observe(gallery);
    return () => resize.disconnect();
  }, [open]);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const clean = controls();
    const slow =
      navigator.connection?.saveData ||
      /2g/.test(navigator.connection?.effectiveType || "");
    const warm = () => {
      const video = document.querySelector(".intro video");
      if (!video || slow || window.filmStarted || window.filmDone) return;
      const poster = document.querySelector(".open-film img");
      const ready = () => {
        if (video.isConnected && !window.filmDone) video.preload = "auto";
      };
      if (poster.complete) ready();
      else poster.addEventListener("load", ready, { once: true });
    };
    warm();

    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const petals = gsap.timeline({ paused: true });
      if (!reduced) {
        gsap.utils.toArray(".petal").forEach((el, i) => {
          const depth = i % 3;
          if (innerWidth < 620 && i >= 9) return;
          petals.fromTo(
            el,
            { y: "-7vh", rotation: i * 19 },
            {
              y: "110vh",
              rotation: 240 + i * 37,
              rotationY: 500,
              duration: 14 - depth * 3 + Math.random() * 2,
              ease: "none",
              repeat: -1,
            },
            0,
          );
          petals.to(
            el,
            {
              x: (i % 2 ? -1 : 1) * (26 + depth * 22),
              duration: 2 + (i % 4),
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            },
            0,
          );
        });
        petals.seek(8);
        const reveal = (selector, props, trigger = selector) => {
          if (!document.querySelector(selector)) return;
          gsap.from(selector, {
            opacity: 0,
            y: 20,
            duration: 0.82,
            ease: "power2.out",
            ...props,
            scrollTrigger: { trigger, start: "top 94%", once: true },
          });
        };
        gsap.utils.toArray("section h2").forEach((el) => {
          const group = [
            el.previousElementSibling?.tagName === "SMALL"
              ? el.previousElementSibling
              : null,
            el,
            el.nextElementSibling?.tagName === "P"
              ? el.nextElementSibling
              : null,
          ].filter(Boolean);
          gsap.from(group, {
            opacity: 0,
            y: 16,
            duration: 0.72,
            stagger: 0.075,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 94%", once: true },
          });
        });
        reveal(".foil", { scale: 0.96, rotateX: 8, duration: 1 });

        reveal(".venue iframe", { scale: 0.96, duration: 1 });
        reveal(".reply form", { rotateX: 9, transformOrigin: "50% 0%" });

        if (innerWidth > 760 && document.querySelector("#save"))
          gsap.fromTo(
            "#save",
            { backgroundPosition: "50% 40%" },
            {
              backgroundPosition: "50% 60%",
              ease: "none",
              scrollTrigger: {
                trigger: "#save",
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
      }
      timeline.current = gsap
        .timeline({
          paused: true,
          onComplete: () => {
            document.body.style.overflow = "";
            set(true);
          },
        })
        .to(".mist", { backgroundColor: "#fff6e7", duration: 0.28 }, 0)
        .to(".intro", { opacity: 0, duration: 1.08, ease: "sine.inOut" }, 0.27)
        .fromTo(
          "header",
          { scale: 1.035 },
          { scale: 1, duration: 1.65, ease: "power2.out" },
          0.25,
        )
        .call(
          () => {
            if (!reduced) petals.play();
          },
          null,
          0.74,
        )
        .fromTo(
          ".invite > :not(#timer)",
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, stagger: 0.095, duration: 0.65 },
          0.71,
        );
      if (w.visible("countdown"))
        timeline.current.fromTo(
          "#timer > div",
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.07 },
          1.36,
        );
      if (w.visible("save"))
        timeline.current.fromTo(
          ".seam a",
          { opacity: 0 },
          { opacity: 1, duration: 0.45 },
          1.5,
        );
      const visibility = () => {
        if (!reduced && timeline.current?.time() >= 0.74)
          petals.paused(document.hidden);
      };
      document.addEventListener("visibilitychange", visibility);
      return () => document.removeEventListener("visibilitychange", visibility);
    });
    const show = () => {
      if (reduced) timeline.current.progress(1);
      else {
        if (window.fastReveal) {
          document
            .querySelector(".mist")
            ?.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: 135,
              fill: "forwards",
            });
          timeline.current.timeScale(2.6);
        }
        timeline.current.play();
      }
    };
    window.addEventListener("invitation:show", show);
    if (window.filmDone) show();
    return () => {
      window.removeEventListener("invitation:show", show);
      document.body.style.overflow = "";
      ctx.revert();
      clean();
    };
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <audio id="song" src={w.music} loop preload="metadata" />
      {!open && (
        <div className="intro">
          <video
            playsInline
            muted
            preload="metadata"
            poster={w.poster}
            src={w.intro}
          />
          <button className="open-film" aria-label="Open invitation with music">
            <img
              fetchPriority="high"
              src={w.poster}
              onError={(e) => {
                if (!e.currentTarget.src.endsWith(w.door))
                  e.currentTarget.src = w.door;
              }}
              alt="You are invited"
            />
            <span className="prompt">
              <span>Tap to open &#9835;</span>
              <span>Loading the film…</span>
            </span>
          </button>
          <div className="wishes" aria-hidden="true">
            <span className="ripple" />
            {Array.from({ length: 15 }, (_, i) => (
              <svg className="wish" key={i} viewBox="0 0 64 64">
                <defs>
                  <radialGradient id={"rose" + i} cx=".43" cy=".34" r=".65">
                    <stop stopColor="currentColor" stopOpacity=".42" />
                    <stop
                      offset=".58"
                      stopColor="currentColor"
                      stopOpacity=".85"
                    />
                    <stop offset=".86" stopColor="currentColor" />
                    <stop offset="1" stopColor="#ffcf92" />
                  </radialGradient>
                </defs>
                <path
                  d="M32 57C24 51 4 36 4 21C4 6 22 2 32 15C42 2 60 6 60 21C60 36 40 51 32 57Z"
                  fill={"url(#rose" + i + ")"}
                  stroke="#ffe0a0"
                  strokeWidth="1.7"
                />
                <path
                  d="M10 23Q11 12 21 13M36 17Q43 9 51 15"
                  fill="none"
                  stroke="#fff6df"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M34 51Q48 40 53 30"
                  stroke="#ffdca4"
                  strokeWidth="1.4"
                  fill="none"
                />
                <path
                  d="M48 3L50 10L56 12L50 14L48 21L46 14L40 12L46 10Z"
                  fill="#fff4ce"
                />
              </svg>
            ))}
          </div>
          <div className="mist" aria-hidden="true">
            <b />
            <b />
            <b />
          </div>
          <button className="skip">Skip &rsaquo;</button>
        </div>
      )}
      <div className="petals" aria-hidden>
        {Array.from({ length: 15 }, (_, i) => (
          <i
            key={i}
            className="petal"
            style={{ left: ((i * 37) % 101) + "%", width: 8 + (i % 10) }}
          />
        ))}
      </div>
      <div inert={!open}>
        <button id="sound" aria-label="Play music" aria-pressed="false">
          ♫
        </button>
        <header>
          <div className="invite">
            <small>{w.blessing}</small>
            <h1>{w.names[0]}</h1>
            <p>{w.parents[0]}</p>
            <i>&</i>
            <h1>{w.names[1]}</h1>
            <p>{w.parents[1]}</p>
            <div className="date">
              {w.welcome} {format(date)}
            </div>
            {w.visible("countdown") && <Clock />}
          </div>
        </header>
        {w.visible("save") && (
          <div className="seam">
            <a href="#save" aria-label="Scroll to save the date">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m5 9 7 7 7-7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        )}
        {w.visible("save") && <ScratchCard date={format(date)} />}
        <Celebrations open={open} />
        {w.visible("venue") && <Venue />}
        {w.visible("rsvp") && <Reply />}
        {w.visible("closing") && <Postcard date={format(date)} />}
      </div>
    </MotionConfig>
  );
}
