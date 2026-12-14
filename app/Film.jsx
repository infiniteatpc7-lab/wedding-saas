import React, { useEffect, useRef, useState } from "react";

// A poster owns the frame until the browser actually presents decoded video.
const activeCards = new Map();
function choosePlayers() {
  const limit = matchMedia("(max-width:767px)").matches
    ? 1
    : matchMedia("(max-width:1024px)").matches
      ? 2
      : 3;
  const ordered = [...activeCards.values()].sort((a, b) => b.area - a.area);
  ordered.forEach((entry, index) =>
    entry.toggle(entry.area > 0 && index < limit),
  );
}

export default function Film({ media }) {
  const ref = useRef(null),
    retry = useRef(null);
  const [action, setAction] = useState("");
  useEffect(() => {
    const v = ref.current;
    if (!v || !media.video) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = navigator.connection;
    let visible = false,
      playing = false,
      manual = false,
      disposed = false,
      releaseTimer,
      timeout,
      frame,
      seq = 0;
    const restricted = () =>
      motion.matches ||
      connection?.saveData ||
      /2g/.test(connection?.effectiveType || "");
    function reset() {
      seq++;
      clearTimeout(timeout);
      if (frame != null) v.cancelVideoFrameCallback?.(frame);
      playing = false;
      v.pause();
    }
    function fail() {
      if (disposed || !visible || !playing) return;
      reset();
      v.classList.remove("ready");
      setAction("Retry video");
    }
    function play() {
      if (disposed || playing || !visible || document.hidden) return;
      if (!manual && restricted()) {
        setAction("Play video");
        return;
      }
      setAction("");
      playing = true;
      const token = ++seq;
      if (!v.hasAttribute("src") || v.error) v.src = media.video;
      v.muted = true;
      function ready() {
        if (token !== seq || disposed) return;
        clearTimeout(timeout);
        v.classList.add("ready");
      }
      timeout = setTimeout(fail, 12000);
      if (v.requestVideoFrameCallback)
        frame = v.requestVideoFrameCallback(ready);
      v.play()
        .then(() => {
          if (token !== seq) return;
          if (!v.requestVideoFrameCallback)
            requestAnimationFrame(() => requestAnimationFrame(ready));
        })
        .catch(() => {
          if (token === seq) fail();
        });
    }
    function update() {
      clearTimeout(releaseTimer);
      if (visible && !document.hidden) {
        if (restricted() && !manual) reset();
        play();
      } else {
        reset();
        releaseTimer = setTimeout(() => {
          if (disposed || !v.hasAttribute("src")) return;
          v.classList.remove("ready");
          v.removeAttribute("src");
          v.load();
        }, 15000);
      }
    }
    retry.current = () => {
      manual = true;
      reset();
      play();
    };
    const entry = {
      area: 0,
      toggle(next) {
        if (next !== visible) {
          visible = next;
          update();
        }
      },
    };
    activeCards.set(v, entry);
    const observer = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        // Start just inside the viewport and avoid oscillating near the edge.
        entry.area =
          e.isIntersecting && e.intersectionRatio >= (visible ? 0.1 : 0.16)
            ? e.intersectionRatio
            : 0;
        choosePlayers();
      },
      {
        threshold: [
          0, 0.1, 0.16, 0.25, 0.35, 0.45, 0.5, 0.55, 0.65, 0.75, 0.85, 0.95, 1,
        ],
      },
    );
    observer.observe(v);
    // Fetch metadata only for nearby cards on fast connections. Active playback stays limited.
    const warm = new IntersectionObserver(
      ([item]) => {
        if (
          !item.isIntersecting ||
          restricted() ||
          document.hidden ||
          connection?.effectiveType === "3g" ||
          v.hasAttribute("src")
        )
          return;
        v.preload = "metadata";
        v.src = media.video;
        warm.unobserve(v);
      },
      { rootMargin: "160px 0px" },
    );
    warm.observe(v);
    function waiting() {
      if (playing) {
        clearTimeout(timeout);
        timeout = setTimeout(fail, 12000);
      }
    }
    function resume() {
      if (playing && v.classList.contains("ready")) clearTimeout(timeout);
    }
    v.addEventListener("waiting", waiting);
    v.addEventListener("playing", resume);
    v.addEventListener("error", fail);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    connection?.addEventListener?.("change", update);
    return () => {
      disposed = true;
      activeCards.delete(v);
      choosePlayers();
      reset();
      observer.disconnect();
      warm.disconnect();
      clearTimeout(releaseTimer);
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
      connection?.removeEventListener?.("change", update);
      v.removeEventListener("waiting", waiting);
      v.removeEventListener("playing", resume);
      v.removeEventListener("error", fail);
    };
  }, [media.video]);
  return (
    <>
      <img
        loading="lazy"
        decoding="async"
        alt=""
        width="720"
        height="1280"
        src={media.poster}
      />
      {media.video && (
        <video
          ref={ref}
          muted
          playsInline
          loop
          preload="none"
          aria-hidden="true"
        />
      )}
      {action && (
        <button className="film-action" onClick={() => retry.current?.()}>
          {action}
        </button>
      )}
    </>
  );
}
