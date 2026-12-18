import React, { useRef, useState, useEffect } from "react";
import { useWedding } from "./useWedding";

export default function ScratchCard({ date }) {
  const w = useWedding();
  const foil = useRef(null),
    [done, reveal] = useState(false),
    [showHand, setShowHand] = useState(false);
  useEffect(() => {
    const c = foil.current;
    if (!c) return;
    const g = c.getContext("2d"),
      width = 900,
      height = 480;
    const gold = g.createLinearGradient(0, 0, width, height);
    ["#be8a24", "#ffeeb0", "#d4a235", "#fff4c3", "#bc8425"].forEach(
      (color, i) => gold.addColorStop(i / 4, color),
    );
    g.globalCompositeOperation = "source-over";
    g.fillStyle = gold;
    g.fillRect(0, 0, width, height);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = "rgba(255,255,240," + Math.random() * 0.55 + ")";
      g.beginPath();
      g.arc(
        Math.random() * width,
        Math.random() * height,
        Math.random() * 3,
        0,
        7,
      );
      g.fill();
    }
    g.fillStyle = "#76501d";
    g.textAlign = "center";
    g.font = "bold 34px Georgia";
    g.fillText("✧   Scratch here   ✧", 450, 250);
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = 115;
    g.lineCap = "round";
    // Measure coverage on a small copy instead of reading the full canvas on every move.
    const sample = document.createElement("canvas");
    sample.width = 90;
    sample.height = 48;
    const mask = sample.getContext("2d", { willReadFrequently: true });
    let prev,
      last = 0,
      handTimer,
      inView = false;
    const scheduleHand = () => {
      clearTimeout(handTimer);
      if (!inView) return;
      handTimer = setTimeout(() => setShowHand(true), 2200);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.4;
        if (inView) scheduleHand();
        else {
          clearTimeout(handTimer);
          setShowHand(false);
        }
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(c);
    function progress() {
      mask.clearRect(0, 0, 90, 48);
      mask.drawImage(c, 0, 0, 90, 48);
      const pixels = mask.getImageData(0, 0, 90, 48).data;
      let erased = 0;
      for (let i = 3; i < pixels.length; i += 4) erased += 1 - pixels[i] / 255;
      if (erased >= 0.45 * 90 * 48) reveal(true);
    }
    function draw(e) {
      if (!c.hasPointerCapture(e.pointerId)) return;
      const rect = c.getBoundingClientRect(),
        x = ((e.clientX - rect.left) * width) / rect.width,
        y = ((e.clientY - rect.top) * height) / rect.height;
      g.beginPath();
      g.moveTo(prev?.x ?? x + 0.1, prev?.y ?? y);
      g.lineTo(x, y);
      g.stroke();
      prev = { x, y };
      if (performance.now() - last > 90) {
        progress();
        last = performance.now();
      }
    }
    c.onpointerdown = (e) => {
      if (!e.isPrimary) return;
      clearTimeout(handTimer);
      setShowHand(false);
      prev = null;
      c.setPointerCapture(e.pointerId);
      draw(e);
    };
    c.onpointermove = draw;
    c.onlostpointercapture = () => {
      prev = null;
      progress();
      scheduleHand();
    };
    return () => {
      clearTimeout(handTimer);
      observer.disconnect();
      c.onpointerdown = c.onpointermove = c.onlostpointercapture = null;
    };
  }, []);
  return (
    <section
      id="save"
      style={{
        backgroundImage:
          "linear-gradient(90deg,#271007aa,transparent),url(" +
          w.saveImage +
          ")",
      }}
    >
      <div>
        <small>Save the date</small>
        <h2>{w.names.join(" & ")}</h2>
        <div className={"foil " + (done ? "revealed" : "")}>
          <div aria-hidden={!done}>
            <svg
              className="foil-floral tl"
              viewBox="0 0 80 80"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 62C12 34 34 12 62 12"
                stroke="#c89a4b"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M22 36C15 32 14 23 20 19C26 23 27 31 22 36Z"
                fill="#c89a4b"
                fillOpacity=".32"
              />
              <path
                d="M36 22C32 15 23 14 19 20C23 26 31 27 36 22Z"
                fill="#9e4356"
                fillOpacity=".26"
              />
              <circle cx="17" cy="17" r="3" fill="#c89a4b" fillOpacity=".45" />
            </svg>
            <svg
              className="foil-floral br"
              viewBox="0 0 80 80"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 62C12 34 34 12 62 12"
                stroke="#c89a4b"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M22 36C15 32 14 23 20 19C26 23 27 31 22 36Z"
                fill="#c89a4b"
                fillOpacity=".32"
              />
              <path
                d="M36 22C32 15 23 14 19 20C23 26 31 27 36 22Z"
                fill="#9e4356"
                fillOpacity=".26"
              />
              <circle cx="17" cy="17" r="3" fill="#c89a4b" fillOpacity=".45" />
            </svg>
            <small>Tying the knot on</small>
            <h3>{date.slice(0, -5)}</h3>
            <b>{date.slice(-4)}</b>
          </div>
          <canvas
            ref={foil}
            width="900"
            height="480"
            aria-label="Scratch to reveal the wedding date"
          />
          {!done && showHand && (
            <div className="scratch-hand" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 14a8 8 0 0 1-8 8" />
                <path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
                <path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1" />
                <path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10" />
                <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
              </svg>
            </div>
          )}
        </div>
        <div className="hint" aria-live="polite">
          {done ? (
            date
          ) : (
            <button onClick={() => reveal(true)}>
              Scratch the golden card or tap to reveal
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
