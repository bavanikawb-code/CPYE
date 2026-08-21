/* CPYE — shared site behaviour: navbar scroll state, mobile menu,
   active nav link, scroll-reveal animations. */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    initNavbarScroll();
    initMobileMenu();
    initActiveNavLink();
    initScrollReveal();
    initStatRings();
    initLightbox();
    initHomeSlideshow();
    initWhatsAppMessage();
  });

  function initWhatsAppMessage() {
    var message = encodeURIComponent("Hello CPYE, I would like to be a volunteer.");
    document.querySelectorAll(".whatsapp-float").forEach(function (link) {
      link.href = "https://wa.me/94758507463?text=" + message;
    });
  }

  /* Navbar gains a solid background + shadow after scrolling past the hero */
  function initNavbarScroll() {
    var navbar = document.querySelector(".navbar");
    if (!navbar) return;

    function update() {
      if (window.scrollY > 24) {
        navbar.classList.add("is-scrolled");
      } else {
        navbar.classList.remove("is-scrolled");
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* Hamburger toggles the mobile nav; closes on link click or outside click */
  function initMobileMenu() {
    var toggle = document.querySelector(".hamburger");
    var links = document.querySelector(".nav-links");
    if (!toggle || !links) return;

    function closeMenu() {
      toggle.classList.remove("is-open");
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
    }

    toggle.addEventListener("click", function () {
      var isOpen = links.classList.toggle("is-open");
      toggle.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      document.body.classList.toggle("menu-open", isOpen);
    });

    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (e) {
      if (!links.classList.contains("is-open")) return;
      if (links.contains(e.target) || toggle.contains(e.target)) return;
      closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1050) closeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* Highlights the nav link matching the current page */
  function initActiveNavLink() {
    var links = document.querySelectorAll(".nav-links a");
    var current = window.location.pathname.split("/").pop() || "index.html";

    links.forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href) return;
      var target = href.split("/").pop();
      if (target === current || (current === "" && target === "index.html")) {
        link.classList.add("active");
      }
    });
  }

  /* Fades/slides elements with .reveal into view as the user scrolls */
  function initScrollReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach(function (el) { observer.observe(el); });
  }

  /* Fills the conic-gradient "ring" behind each impact stat to its data-fill percentage */
  function initStatRings() {
    var rings = document.querySelectorAll(".stat-card .ring");
    rings.forEach(function (ring) {
      var fill = ring.getAttribute("data-fill") || "70";
      var color = getComputedStyle(document.documentElement).getPropertyValue("--color-secondary").trim() || "#E0912E";
      ring.style.background =
        "conic-gradient(" + color + " " + (fill * 3.6) + "deg, rgba(255,255,255,0.15) 0deg)";
    });
  }

  /* Home page photo slideshow: advances automatically and supports controls. */
  function initHomeSlideshow() {
    var slideshow = document.querySelector(".home-slideshow");
    if (!slideshow) return;

    var slides = Array.prototype.slice.call(slideshow.querySelectorAll(".slideshow-slide"));
    var dotsWrap = slideshow.querySelector(".slideshow-dots");
    var previous = slideshow.querySelector(".slideshow-prev");
    var next = slideshow.querySelector(".slideshow-next");
    var count = slideshow.querySelector(".slideshow-count strong");
    var progress = slideshow.querySelector(".slideshow-progress span");
    var active = 0;
    var timer;

    slides.forEach(function (_, index) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slideshow-dot";
      dot.setAttribute("aria-label", "Show photo " + (index + 1));
      dot.addEventListener("click", function () { show(index); restart(); });
      dotsWrap.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll(".slideshow-dot"));

    function show(index) {
      active = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) { slide.classList.toggle("is-active", i === active); });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === active);
        dot.setAttribute("aria-current", i === active ? "true" : "false");
      });
      if (count) count.textContent = String(active + 1).padStart(2, "0");
      if (progress) {
        progress.classList.remove("is-running");
        void progress.offsetWidth;
        progress.classList.add("is-running");
      }
    }
    function start() { timer = window.setInterval(function () { show(active + 1); }, 5000); }
    function restart() { window.clearInterval(timer); start(); }

    previous.addEventListener("click", function () { show(active - 1); restart(); });
    next.addEventListener("click", function () { show(active + 1); restart(); });
    slideshow.addEventListener("mouseenter", function () {
      window.clearInterval(timer);
      if (progress) progress.classList.remove("is-running");
    });
    slideshow.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  /* Photo gallery lightbox: click any image inside a .photo-grid to view it
     full-size, with caption and prev/next navigation within that project's
     own set of photos. */
  function initLightbox() {
    var grids = document.querySelectorAll(".photo-grid");
    if (!grids.length) return;

    var lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.innerHTML =
      '<button class="lightbox-close" aria-label="Close">&times;</button>' +
      '<button class="lightbox-nav prev" aria-label="Previous photo">&lsaquo;</button>' +
      '<button class="lightbox-nav next" aria-label="Next photo">&rsaquo;</button>' +
      '<div class="lightbox-inner"><img src="" alt=""><p class="lightbox-caption"></p></div>';
    document.body.appendChild(lightbox);

    var imgEl = lightbox.querySelector("img");
    var captionEl = lightbox.querySelector(".lightbox-caption");
    var closeBtn = lightbox.querySelector(".lightbox-close");
    var prevBtn = lightbox.querySelector(".lightbox-nav.prev");
    var nextBtn = lightbox.querySelector(".lightbox-nav.next");

    var activeSet = [];
    var currentIndex = 0;

    grids.forEach(function (grid) {
      var photos = Array.prototype.slice.call(grid.querySelectorAll("img"));
      photos.forEach(function (photo, i) {
        photo.addEventListener("click", function () {
          activeSet = photos;
          open(i);
        });
      });
    });

    function open(index) {
      currentIndex = index;
      var photo = activeSet[currentIndex];
      imgEl.src = photo.getAttribute("src");
      imgEl.alt = photo.getAttribute("alt") || "";
      captionEl.textContent = photo.getAttribute("alt") || "";
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function close() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    function step(delta) {
      currentIndex = (currentIndex + delta + activeSet.length) % activeSet.length;
      open(currentIndex);
    }

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function () { step(-1); });
    nextBtn.addEventListener("click", function () { step(1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  }
})();
