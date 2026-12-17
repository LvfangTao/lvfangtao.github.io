const language = document.querySelector("#language");
const root = document.documentElement;
language.hidden = false;
language.addEventListener("click", () => {
  root.lang = root.lang === "en" ? "zh-Hans" : "en";
});

// All parts of a scene share one timeline, including the advance to the next scene.
const at = (x, y) => `translate(${x}px, ${y}px)`;

function animateScene(slide, onFinish) {
  const duration = Number(slide.dataset.duration) || 5000;
  const animations = [];
  const animate = (target, frames) => {
    const animation = target.animate(frames, { duration, fill: "both" });
    animations.push(animation);
    return animation;
  };
  const move = (selector, frames) => animate(slide.querySelector(selector), frames);
  const clock = animate(slide, [{ opacity: 0.4 }, { opacity: 1, offset: 0.05 }, { opacity: 1 }]);

  if (slide.dataset.scene === "play") {
    // Follow a parabola between platforms. Collect each gem at the apex.
    const heights = [0, -13, -27, -41];
    const jumps = [{ transform: at(0, 0) }];
    const inputs = [{ transform: at(0, 0) }];
    slide.querySelectorAll(".gem").forEach((gem, i) => {
      const start = 0.1 + i * 0.23;
      for (let sample = 0; sample <= 16; sample++) {
        const t = sample / 16;
        const y = heights[i] * (1 - t) + heights[i + 1] * t - 108 * t * (1 - t);
        jumps.push({ transform: at(44 * (i + t), y), offset: start + 0.18 * t });
      }
      inputs.push(
        { transform: at(0, 0), offset: start - 0.04 },
        { transform: at(0, -4), offset: start },
        { transform: at(0, 0), offset: start + 0.08 }
      );
      animate(gem, [{ opacity: 1 }, { opacity: 1, offset: start + 0.07 }, { opacity: 0, offset: start + 0.1 }, { opacity: 0 }]);
    });
    move(".runner", [...jumps, { transform: at(132, -41) }]);
    move(".gamepad", [...inputs, { transform: at(0, 0) }]);
    move(".level-clear", [{ opacity: 0 }, { opacity: 0, offset: 0.75 }, { opacity: 1, offset: 0.8 }, { opacity: 1 }]);
  } else if (slide.dataset.scene === "build") {
    // Drag the two assets out of the palette and drop them onto the island.
    const place = (selector, from, start, end) =>
      move(selector, [
        { transform: from },
        { transform: from, offset: start, easing: "ease-in-out" },
        { transform: "translate(0, 0) scale(1)", offset: end },
        { transform: "translate(0, 0) scale(1)" },
      ]);
    place(".place-tower", "translate(109px, -35px) scale(.41)", 0.12, 0.4);
    place(".place-tree", "translate(46px, -9px) scale(.54)", 0.6, 0.82);
    move(
      ".builder-cursor",
      [
        [0, 194, 63],
        [0.12, 226, 48],
        [0.4, 139, 65],
        [0.46, 139, 65],
        [0.6, 226, 75],
        [0.82, 180, 78],
        [0.87, 180, 78],
        [1, 190, 99],
      ].map(([offset, x, y]) => ({ offset, transform: at(x, y), easing: "ease-in-out" }))
    );
  } else if (slide.dataset.scene === "film") {
    // Trim the first clip, close the gap, then cut the monitor to the second shot as playback resumes.
    move(".playhead", [
      { transform: at(78, 0) },
      { transform: at(149, 0), offset: 0.28 },
      { transform: at(149, 0), offset: 0.61 },
      { transform: at(208, 0) },
    ]);
    move(".scissors", [
      { transform: at(111, 93), easing: "ease-in-out" },
      { transform: at(149, 104), offset: 0.28 },
      { transform: at(149, 104), offset: 0.4, easing: "ease-in-out" },
      { transform: at(149, 95), offset: 0.56 },
      { transform: at(149, 95) },
    ]);
    slide
      .querySelectorAll(".blade")
      .forEach((blade) =>
        animate(blade, [
          { transform: "rotate(42deg)" },
          { transform: "rotate(42deg)", offset: 0.28 },
          { transform: "rotate(4deg)", offset: 0.36 },
          { transform: "rotate(42deg)", offset: 0.47 },
          { transform: "rotate(42deg)" },
        ])
      );
    move(".trim-end", [{ opacity: 1 }, { opacity: 1, offset: 0.36 }, { opacity: 0, offset: 0.41 }, { opacity: 0 }]);
    move(".insert-clip", [
      { transform: at(31, 0) },
      { transform: at(31, 0), offset: 0.43, easing: "ease-in-out" },
      { transform: at(0, 0), offset: 0.6 },
      { transform: at(0, 0) },
    ]);
    move(".monitor-cut", [{ opacity: 0, easing: "steps(1, end)" }, { opacity: 1, offset: 0.61 }, { opacity: 1 }]);
  } else if (slide.dataset.scene === "sound") {
    // The playhead crosses each waveform peak as its firework opens.
    const peaks = slide.querySelectorAll(".sound-peak");
    move(".sound-head", { transform: [at(0, 0), at(130, 0)] });
    slide.querySelectorAll(".sound-burst").forEach((burst, i) => {
      const cue = (Number(peaks[i].getAttribute("x")) - 110) / 130;
      animate(burst, [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(0)", opacity: 0, offset: cue - 0.04 },
        { transform: "scale(.3)", opacity: 1, offset: cue, easing: "ease-out" },
        { transform: "scale(1)", opacity: 1, offset: cue + 0.17 },
        { transform: "scale(1.06)", opacity: 0.7 },
      ]);
      animate(peaks[i], [{ opacity: 0.18 }, { opacity: 0.18, offset: cue - 0.08 }, { opacity: 1, offset: cue }, { opacity: 1 }]);
    });
  } else if (slide.dataset.scene === "transcribe") {
    // Reveal each written note as the playhead reaches the matching attack.
    const scan = [{ transform: at(0, 0) }, { transform: at(0, 0), offset: 0.04 }, { transform: at(184, 0), offset: 0.92 }, { transform: at(184, 0) }];
    move(".score-playhead", scan);
    move(".score-mask", scan);
    slide.querySelectorAll(".score-note").forEach((note) => {
      const cue = 0.04 + (0.88 * (Number(note.dataset.x) - 55)) / 184;
      animate(note, [{ opacity: 0 }, { opacity: 0, offset: cue }, { opacity: 1, offset: cue + 0.035 }, { opacity: 1 }]);
    });
  } else if (slide.dataset.scene === "robot-use") {
    // The wrist starts 24 units to the left of the cup. The agent corrects
    // the offset before descending, then checks the placement after release.
    const poses = [
      [0, 161, 79],
      [0.2, 161, 79],
      [0.32, 185, 79],
      [0.4, 185, 79],
      [0.48, 185, 119],
      [0.52, 185, 119],
      [0.6, 185, 79],
      [0.63, 185, 79],
      [0.72, 146, 79],
      [0.78, 146, 113],
      [0.82, 146, 113],
      [0.9, 146, 79],
      [1, 146, 79],
    ];
    const samples = [];
    for (let i = 1; i < poses.length; i++) {
      const [t0, x0, y0] = poses[i - 1];
      const [t1, x1, y1] = poses[i];
      for (let step = i === 1 ? 0 : 1; step <= 8; step++) {
        const u = step / 8;
        const blend = u * u * (3 - 2 * u);
        const offset = t0 + u * (t1 - t0);
        const x = x0 + (x1 - x0) * blend;
        const y = y0 + (y1 - y0) * blend;
        const dx = 233 - x,
          dy = y - 44 - 103;
        const elbow = Math.acos((dx * dx + dy * dy - 67 ** 2 - 53 ** 2) / (2 * 67 * 53));
        const shoulder = Math.atan2(dy, dx) - Math.atan2(53 * Math.sin(elbow), 67 + 53 * Math.cos(elbow));
        const [cupX, cupY] = offset < 0.52 ? [185, 119] : offset > 0.78 ? [146, 113] : [x, y];
        samples.push({ offset, x, y, shoulder, elbow, cupX, cupY });
      }
    }
    // Use the same poses for the physical arm and its top-down camera feed.
    const track = (part, transform) =>
      move(
        part,
        samples.map((p) => ({ offset: p.offset, transform: transform(p) }))
      );
    track(".robot-shoulder", (p) => `rotate(${p.shoulder}rad)`);
    track(".robot-elbow", (p) => `rotate(${p.elbow}rad)`);
    track(".gripper", (p) => at(p.x, p.y));
    track(".grasp-target", (p) => at(p.cupX, p.cupY));
    track(".wrist-view", (p) => at(p.x, p.y - 44));
    track(".cup-view", (p) => at(p.cupX - p.x, 0) + ` scale(${1.36 - 0.009 * (p.cupY - p.y)})`);
    track(".pad-view", (p) => at(146 - p.x, 0));
    for (const [finger, gap] of [
      [".finger-left", -4],
      [".finger-right", 4],
    ]) {
      move(
        finger,
        poses.map(([offset]) => ({ offset, transform: at(offset >= 0.52 && offset <= 0.78 ? 0 : gap, 0) }))
      );
    }
    move(".wrist-view", [
      { opacity: 1 },
      { opacity: 1, offset: 0.37 },
      { opacity: 0, offset: 0.44 },
      { opacity: 0, offset: 0.83 },
      { opacity: 1, offset: 0.91 },
      { opacity: 1 },
    ]);
    move(".placement-ok", [{ opacity: 0 }, { opacity: 0, offset: 0.92 }, { opacity: 1, offset: 0.96 }, { opacity: 1 }]);

    const calls = [...slide.querySelectorAll(".arm-call")];
    const times = calls.map((call) => Number(call.dataset.start));
    calls.forEach((call, i) =>
      animate(
        call,
        times.map((offset, index) => ({
          offset,
          opacity: i === index ? 1 : 0,
          easing: "steps(1, end)",
        }))
      )
    );
    const pulse = (selector, starts, travel) =>
      move(
        selector,
        starts.flatMap((offset) => [
          { offset, transform: at(0, 0), opacity: 0 },
          { offset: offset + 0.015, transform: at(travel / 3, 0), opacity: 1 },
          { offset: offset + 0.045, transform: at(travel, 0), opacity: 0 },
        ])
      );
    pulse(".command-pulse", times, 29);
    pulse(".feedback-pulse", [0.09, 0.32, 0.55, 0.88], -26);
  }
  clock.onfinish = onFinish;
  return animations;
}

const demo = document.querySelector(".demonstration");
if (demo && demo.animate) {
  const slides = demo.querySelectorAll("[data-scene]");
  const titles = demo.querySelectorAll(".scene-title");
  const dots = demo.querySelectorAll(".scene-dot");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reducedMotion.matches;
  let visible = !("IntersectionObserver" in window);
  let animations = [];

  function syncPlayback() {
    demo.querySelector(".scene-pause").hidden = paused;
    demo.querySelector(".scene-play").hidden = !paused;
    for (const animation of animations) {
      if (paused || !visible || document.hidden) animation.pause();
      else animation.play();
    }
  }

  function showScene(index) {
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === index);
      titles[i].hidden = i !== index;
      if (i === index) dots[i].setAttribute("aria-current", "true");
      else dots[i].removeAttribute("aria-current");
    });

    animations = animateScene(slides[index], () => showScene((index + 1) % slides.length));
    // Show the most informative frame when switching scenes with motion paused.
    if (paused) {
      const still = Number(slides[index].dataset.still ?? 0.9);
      animations.forEach((animation) => (animation.currentTime = animation.effect.getTiming().duration * still));
    }
    syncPlayback();
  }

  dots.forEach((dot, i) => dot.addEventListener("click", () => showScene(i)));
  demo.querySelector(".scene-toggle").addEventListener("click", () => {
    paused = !paused;
    syncPlayback();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      paused = true;
      syncPlayback();
    }
  });
  document.addEventListener("visibilitychange", syncPlayback);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }).observe(demo);
  }
  demo.querySelector(".scene-controls").hidden = false;
  showScene(0);
}
