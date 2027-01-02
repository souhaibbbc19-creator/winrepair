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

  // Scroll story (GSAP + ScrollTrigger). Desktop with motion allowed only.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const story = document.querySelector(".story");
  if (story && window.gsap && window.ScrollTrigger && !reduceMotion && window.innerWidth > 760) {
    gsap.registerPlugin(ScrollTrigger);

    const track = story.querySelector(".story-track");
    const chapters = gsap.utils.toArray(".chapter", story);
    const dots = gsap.utils.toArray(".story-progress span", story);
    const image = story.querySelector(".story-frame img");
    let currentStep = -1;

    const showChapter = (index) => {
      if (index === currentStep) return;
      currentStep = index;

      chapters.forEach((chapter, i) => chapter.classList.toggle("is-active", i === index));
      dots.forEach((dot, i) => dot.classList.toggle("is-on", i <= index));
      story.dataset.step = String(index);

      gsap.fromTo(
        chapters[index].querySelectorAll(".chapter-num, h2, p, .button"),
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "power3.out" }
      );
    };

    ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const index = Math.min(chapters.length - 1, Math.floor(self.progress * chapters.length));
        showChapter(index);
      }
    });

    // Screenshot drifts and settles as you scroll through the story.
    gsap.fromTo(
      image,
      { scale: 1.15, yPercent: -4 },
      {
        scale: 1,
        yPercent: 4,
        ease: "none",
        scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: true }
      }
    );

    showChapter(0);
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
