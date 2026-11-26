document.documentElement.classList.add("js");

// Mobiles Menü
const menu = document.getElementById("mobileMenu");
const burger = document.getElementById("hamburger");
if (menu && burger) {
  const setOpen = (open) => {
    menu.classList.toggle("open", open);
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
}

// FAQ aufklappen
document.querySelectorAll(".faq-question").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".faq-item");
    const war = item.classList.contains("open");
    item.parentElement.querySelectorAll(".faq-item").forEach((i) => {
      i.classList.remove("open");
      const b = i.querySelector(".faq-question");
      if (b) b.setAttribute("aria-expanded", "false");
    });
    if (!war) {
      item.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
    }
  });
});

// Elemente beim Scrollen einblenden
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const obs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); }
    }),
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );
  reveals.forEach((el) => obs.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("visible"));
}

// Schatten unter der Navigation
const nav = document.getElementById("nav");
const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 50);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Videos erst nach Klick von YouTube laden (datenschutzfreundlich)
document.querySelectorAll(".video-start").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.video;
    const start = parseInt(btn.dataset.start || "0", 10);
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&start=${start}`;
    f.title = btn.getAttribute("aria-label") || "Video";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    f.allowFullscreen = true;
    btn.replaceWith(f);
  });
});
