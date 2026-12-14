import React, { useEffect, useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectCoverflow, Keyboard, A11y } from "swiper/modules";
import { wedding as w } from "./details";

export function Memories() {
  const photos =
    w.photos.length >= 5 && w.photos.length < 8
      ? [...w.photos, ...w.photos]
      : w.photos;
  const [slider, set] = useState(null);
  useEffect(() => {
    if (!slider) return;
    slider.autoplay.stop();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!slider.destroyed)
          entry.isIntersecting
            ? slider.autoplay.start()
            : slider.autoplay.stop();
      },
      { threshold: 0.35 },
    );
    observer.observe(slider.el);
    return () => observer.disconnect();
  }, [slider]);
  return (
    <section className="memories">
      <small>A glimpse of us</small>
      <h2>Our memories before we create more</h2>
      <Swiper
        modules={[Autoplay, EffectCoverflow, Keyboard, A11y]}
        onSwiper={set}
        keyboard={{ enabled: true }}
        effect="coverflow"
        coverflowEffect={{
          rotate: 10,
          stretch: 0,
          depth: 170,
          modifier: 1,
          slideShadows: false,
          scale: 0.88,
        }}
        slidesPerView="auto"
        spaceBetween={14}
        centeredSlides
        loop={w.photos.length >= 5}
        grabCursor
        slideToClickedSlide
        speed={620}
        autoplay={{
          delay: 4200,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
      >
        {photos.map((src, i) => (
          <SwiperSlide key={i}>
            <img
              src={src}
              alt={
                w.names.join(" and ") +
                " · memory " +
                ((i % w.photos.length) + 1)
              }
              loading="lazy"
            />
          </SwiperSlide>
        ))}
      </Swiper>
      <small>Swipe to explore</small>
    </section>
  );
}

export function EventCarousel({ EventCard }) {
  const [slider, setSlider] = useState(null);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const count = w.events.length;
  // Keep enough slides on both sides for Swiper to loop at desktop widths.
  const events = count > 1 ? [...w.events, ...w.events] : w.events;
  useEffect(() => {
    if (!slider || slider.destroyed || count < 2) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer,
      visible = false,
      dragging = false;
    const schedule = () => {
      clearTimeout(timer);
      if (
        !visible ||
        paused ||
        motion.matches ||
        document.hidden ||
        dragging ||
        slider.destroyed
      )
        return;
      timer = setTimeout(() => {
        if (!slider.destroyed && !slider.animating) slider.slideNext();
      }, 4300);
    };
    const start = () => {
      dragging = true;
      clearTimeout(timer);
    };
    const end = () => {
      dragging = false;
      schedule();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.3;
        schedule();
      },
      { threshold: [0, 0.3] },
    );
    observer.observe(slider.el);
    slider.on("touchStart", start);
    slider.on("touchEnd", end);
    slider.on("transitionEnd", schedule);
    slider.on("resize", schedule);
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", schedule);
      if (!slider.destroyed) {
        slider.off("touchStart", start);
        slider.off("touchEnd", end);
        slider.off("transitionEnd", schedule);
        slider.off("resize", schedule);
      }
    };
  }, [slider, paused, count]);
  return (
    <>
      <div className="rail">
        <Swiper
          modules={[Keyboard, A11y]}
          keyboard={{ enabled: true }}
          grabCursor
          speed={980}
          spaceBetween={18}
          breakpoints={{ 761: { spaceBetween: 32 } }}
          loop={count > 1}
          slidesPerView="auto"
          onSwiper={setSlider}
          onRealIndexChange={(s) => setIndex(s.realIndex % count)}
        >
          {events.map((event, i) => (
            <SwiperSlide key={i}>
              <EventCard index={i % count} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      <div className="function-controls">
        {w.events.map((event, i) => (
          <button
            key={event[1]}
            aria-label={"Show " + event[1]}
            aria-current={index === i ? "true" : undefined}
            onClick={() => {
              if (!slider || slider.animating || index === i) return;
              let delta = (i - index + count) % count;
              if (delta > count / 2) delta -= count;
              slider.slideToLoop(
                (slider.realIndex + delta + events.length) % events.length,
              );
            }}
          />
        ))}
        <button
          className="pause"
          aria-label={
            paused ? "Resume automatic scrolling" : "Pause automatic scrolling"
          }
          onClick={() => setPaused(!paused)}
        >
          {paused ? "▶" : "Ⅱ"}
        </button>
      </div>
    </>
  );
}
