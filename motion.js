// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The bee follows the dotted line and each place opens when it lands
  const fly = $("fly"), long = fly.getTotalLength(), bee = $("bee"), hex = [...document.querySelectorAll(".hex")], stop = [0, 0, 0, 0];
  hex.forEach((h, i) => { let best = 1e9; for (let l = 0; l <= long; l += 6) { const a = fly.getPointAtLength(l), q = Math.hypot(a.x - h.dataset.x, a.y - h.dataset.y); if (q < best) { best = q; stop[i] = l; } } });
  function scene(p) {
    const l = part(p, 0, 0.07) * stop[0] + part(p, 0.2, 0.31) * (stop[1] - stop[0]) + part(p, 0.46, 0.57) * (stop[2] - stop[1]) + part(p, 0.72, 0.83) * (stop[3] - stop[2]), a = fly.getPointAtLength(l), b = fly.getPointAtLength(Math.min(long, l + 5));
    bee.setAttribute("transform", `translate(${a.x} ${a.y - 96 + Math.sin(p * 90) * 7}) scale(${b.x < a.x - 0.5 ? 1 : -1} 1) rotate(${Math.sin(p * 90) * 7})`);
    hex.forEach((h, i) => { const s = part(l, stop[i] - 90, stop[i] - 5); h.setAttribute("transform", `translate(${h.dataset.x} ${h.dataset.y}) scale(${0.35 + s * 0.65})`); h.style.opacity = 0.25 + s * 0.75; });
  }
  const AT = [0, 0.27, 0.53, 0.79]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
