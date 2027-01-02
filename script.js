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

  // Scroll story: the chapter and screenshot follow scroll position.
  const story = document.querySelector(".story");
  if (story) {
    const track = story.querySelector(".story-track");
    const chapters = [...story.querySelectorAll(".chapter")];
    const dots = [...story.querySelectorAll(".story-progress span")];
    let currentStep = -1;
    let ticking = false;

    const updateStory = () => {
      const rect = track.getBoundingClientRect();
      const range = track.offsetHeight - window.innerHeight;
      const progress = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
      story.style.setProperty("--p", progress.toFixed(4));

      const step = Math.min(chapters.length - 1, Math.floor(progress * chapters.length));
      if (step !== currentStep) {
        currentStep = step;
        chapters.forEach((chapter, index) => chapter.classList.toggle("is-active", index === step));
        dots.forEach((dot, index) => dot.classList.toggle("is-on", index <= step));
        story.dataset.step = String(step);
      }
      ticking = false;
    };

    const requestUpdate = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateStory);
      }
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    updateStory();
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
