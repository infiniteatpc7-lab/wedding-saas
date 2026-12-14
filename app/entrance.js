// Inlined by layout.jsx so a tap can start both media elements before hydration.
export function installEntrance() {
  if (window.inviteInstalled) return;
  window.inviteInstalled = true;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function burst(cover, event, prompt) {
    const rect = prompt.getBoundingClientRect();
    const x = event.detail ? event.clientX : rect.left + rect.width / 2;
    const y = event.detail ? event.clientY : rect.top + rect.height / 2;
    prompt.animate([{ scale: 1 }, { scale: 0.91 }, { scale: 1 }], {
      duration: 290,
    });
    // Three waves, each following a gently curving path up the screen.
    const width = cover.clientWidth, height = cover.clientHeight;
    const span = Math.min(width * .84, height * 1.22);
    const lanes = [2,1,3,0,4, 3,0,2,4,1, 1,4,0,3,2];
    cover.querySelectorAll(".wish").forEach((el,i)=>{
      const wave = Math.floor(i/5);
      const lane = lanes[i];
      const drift = Math.min(width*.06,44)*(i%2 ? 1 : -1);
      const center = width/2 + span*((lane-2)/5 + (Math.random()-.5)*.08);
      const size = [.93,.72,1.06,.8,.64][(i+wave)%5];
      const startX = wave===0 ? width/2 + (center-width/2)*.43 : center;
      const from = height + 34;
      const phase = i*1.7;
      const frames = Array.from({length:41},(_,j)=>{
        const t=j/40;
        const horizontal=startX+(center-startX)*(1-Math.pow(1-t,5)) + drift*Math.sin(t*8+phase);
        const vertical=from-(height+90)*t;
        const tilt=12*Math.sin(phase+t*7);
        const scale=size*(.62+.38*Math.min(1,t*6)+.045*Math.sin(t*12+phase));
        return {
          transform:'translate3d('+horizontal+'px,'+vertical+'px,0) rotate('+tilt+'deg) scale('+scale+')',
          opacity:Math.min(.96,t*13,(1-t)*5)
        };
      });
      el.animate(frames,{duration:2600+Math.random()*680,delay:wave*555+(i%5)*76});
    });
    cover.querySelector(".ripple").animate(
      [
        {
          transform: "translate(" + x + "px," + y + "px) scale(.15)",
          opacity: 0.95,
        },
        {
          transform: "translate(" + x + "px," + y + "px) scale(4)",
          opacity: 0,
        },
      ],
      { duration: 700, easing: "ease-out" },
    );
  }
  let finish, watchdog;
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const song = document.querySelector("#song");
    if (!song) return;
    if (button.id === "sound") {
      if (song.paused) song.play().catch(() => {});
      else song.pause();
      return;
    }
    const cover = button.closest(".intro");
    if (!cover || window.filmDone) return;
    const film = cover.querySelector("video");
    const fog = cover.querySelector(".mist");
    const prompt = cover.querySelector(".prompt");
    if (!finish)
      finish = (quick = false) => {
        if (window.filmDone) return;
        window.filmDone = true;
        window.fastReveal = quick;
        clearTimeout(watchdog);
        film.pause();
        window.dispatchEvent(new Event("invitation:show"));
      };
    if (button.matches(".skip")) return finish(true);
    if (window.filmStarted) return;
    window.filmStarted = true;
    song.play().catch(() => {});
    if (!reduced) burst(cover, event, prompt);
    const loading = setTimeout(() => {
      if (window.filmDone) return;
      prompt.firstElementChild.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 150,
        fill: "forwards",
      });
      prompt.lastElementChild.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 180,
        delay: 150,
        fill: "forwards",
      });
    }, 550);
    let visible = false;
    const showFrame = () => {
      if (visible || window.filmDone) return;
      visible = true;
      clearTimeout(loading);
      button.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduced ? 1 : 320,
        fill: "forwards",
      });
    };
    const guard = () => {
      clearTimeout(watchdog);
      watchdog = setTimeout(() => {
        if (!document.hidden) finish(true);
      }, 15000);
    };
    guard();
    film.muted = true;
    film.onended = () => finish();
    film.onerror = () => finish(true);
    film.onplaying = () => {
      clearTimeout(watchdog);
      if (!film.requestVideoFrameCallback)
        requestAnimationFrame(() => requestAnimationFrame(showFrame));
    };
    film.onwaiting = guard;
    if (film.requestVideoFrameCallback)
      film.requestVideoFrameCallback(showFrame);
    // Tie the veil to the media clock so it freezes with the last second if buffering.
    const veil = fog.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 1000,
      fill: "both",
    });
    veil.pause();
    function sync() {
      if (window.filmDone) {
        if (!window.fastReveal && !reduced) veil.currentTime = 1000;
        return;
      }
      if (!visible && film.readyState >= 2 && film.currentTime > 0.12)
        showFrame();
      if (!reduced && Number.isFinite(film.duration)) {
        const left = film.duration - film.currentTime;
        if (left < 1.05)
          veil.currentTime = Math.min(1000, Math.max(0, (1.05 - left) * 1000));
      }
      requestAnimationFrame(sync);
    }
    requestAnimationFrame(sync);
    film.play().catch(() => finish(true));
  });
}
