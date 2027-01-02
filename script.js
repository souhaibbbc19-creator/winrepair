(() => {
  "use strict";

  const config = window.AUTOFIX_CONFIG || {};
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  const toast = document.getElementById("download-toast");
  const downloadNote = document.getElementById("download-note");
  let toastTimer;

  document.getElementById("year").textContent = String(new Date().getFullYear());

  if (menuButton && nav) {
    const closeMenu = () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    };

    menuButton.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    document.addEventListener("click", (event) => {
      if (nav.classList.contains("open") && !nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
  }

  // Keep the current section visible in the desktop navigation.
  const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
  const sectionLinks = new Map(navLinks.map((link) => [link.getAttribute("href").slice(1), link]));
  if ("IntersectionObserver" in window && sectionLinks.size) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.remove("active"));
        sectionLinks.get(entry.target.id)?.classList.add("active");
      });
    }, { rootMargin: "-28% 0px -62% 0px", threshold: 0 });
    sectionLinks.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  // Whole-story scene (GSAP + ScrollTrigger). Desktop with motion allowed only.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const story = document.querySelector(".story");

  if (story && window.gsap && window.ScrollTrigger && !reduceMotion && window.innerWidth > 760) {
    gsap.registerPlugin(ScrollTrigger);

    const track = story.querySelector(".story-track");
    const sticky = story.querySelector(".story-sticky");
    const copy = story.querySelector(".story-copy");
    const visual = story.querySelector(".story-visual");
    const img = story.querySelector(".story-frame img");
    const chapters = gsap.utils.toArray(".chapter", story);
    const dots = gsap.utils.toArray(".story-progress span", story);
    const n = chapters.length;

    // Screenshot position for each chapter (x, y, zoom).
    const pans = [
      { x: -6, y: 0, s: 1.12 },
      { x: 0, y: -3, s: 1.06 },
      { x: 5, y: 2, s: 1.1 },
      { x: 0, y: 0, s: 1.02 }
    ];

    // Starting state.
    gsap.set(chapters, { autoAlpha: 0, y: 60 });
    gsap.set(chapters[0], { autoAlpha: 1, y: 0 });
    gsap.set(img, { xPercent: pans[0].x, yPercent: pans[0].y, scale: pans[0].s });
    gsap.set(dots, { backgroundColor: "rgba(255,255,255,0.14)" });
    gsap.set(dots[0], { backgroundColor: "#ED1730" });

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: {
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 1
      }
    });

    // The whole stage drifts as one unit.
    tl.fromTo(copy, { y: 30 }, { y: -30, duration: n, ease: "none" }, 0);
    tl.fromTo(visual, { y: -30 }, { y: 30, duration: n, ease: "none" }, 0);
    tl.fromTo(story, { backgroundPosition: "0% 0%" }, { backgroundPosition: "100% 100%", duration: n, ease: "none" }, 0);

    // Each chapter hands off to the next, and the screenshot pans with it.
    for (let i = 1; i < n; i++) {
      const start = i - 0.6;
      tl.to(chapters[i - 1], { autoAlpha: 0, y: -60, duration: 0.6 }, start);
      tl.fromTo(chapters[i], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.6 }, start);
      tl.to(img, {
        xPercent: pans[i].x,
        yPercent: pans[i].y,
        scale: pans[i].s,
        duration: 0.9
      }, start);
      tl.to(dots[i], { backgroundColor: "#ED1730", duration: 0.3 }, start);
    }
  }

  // Native dialog keeps the full-size dashboard preview keyboard accessible.
  const screenshotDialog = document.getElementById("screenshot-dialog");
  const previewButtons = [
    ...document.querySelectorAll(".preview-trigger"),
    ...document.querySelectorAll("[data-open-preview]")
  ];
  const closePreview = document.querySelector(".dialog-close");
  previewButtons.forEach((button) => button.addEventListener("click", () => {
    if (screenshotDialog?.showModal) screenshotDialog.showModal();
  }));
  closePreview?.addEventListener("click", () => screenshotDialog?.close());
  screenshotDialog?.addEventListener("click", (event) => {
    if (event.target === screenshotDialog) screenshotDialog.close();
  });

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3800);
  }

  const downloadUrl = typeof config.DOWNLOAD_URL === "string" ? config.DOWNLOAD_URL.trim() : "";

  document.querySelectorAll(".download-link").forEach((link) => {
    if (downloadUrl) {
      link.href = downloadUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.href = "#download";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("The AutoFix installer link has not been added yet.");
        document.getElementById("download")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  });

  if (downloadNote && downloadUrl) {
    downloadNote.textContent = "Download the AutoFix package (.rar, 27 MB).";
  }

})();
