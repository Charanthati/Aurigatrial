(function () {
  const heroStage = document.getElementById("hero-stage");
  const heroShimmer = document.getElementById("hero-shimmer");
  const heroSection = document.getElementById("top");
  const heroMedia = document.getElementById("hero-media-shell");
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const form = document.getElementById("contact-form");
  const formNote = document.getElementById("form-note");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let heroActive = true;
  let sceneReady = false;
  let renderer;
  let scene;
  let camera;
  let villaGroup;
  let dustPoints;
  let animationFrame = 0;

  function initPage() {
    initHeader();
    initLenis();
    initHeroScene();
    initHeroFade();
    initCarousel();
    initRevealCards();
    initCounters();
    initForm();
  }

  function initHeader() {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 20);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      siteNav.style.display = expanded ? "none" : "grid";
      document.body.classList.toggle("menu-open", !expanded);
    });

    siteNav.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth < 768) {
          navToggle.setAttribute("aria-expanded", "false");
          siteNav.style.display = "none";
          document.body.classList.remove("menu-open");
        }
      });
    });

    const desktopMedia = window.matchMedia("(min-width: 768px)");
    const syncDesktopNav = (event) => {
      if (event.matches) {
        siteNav.style.display = "";
        document.body.classList.remove("menu-open");
        navToggle.setAttribute("aria-expanded", "false");
      } else {
        siteNav.style.display = "none";
      }
    };

    syncDesktopNav(desktopMedia);
    desktopMedia.addEventListener("change", syncDesktopNav);
  }

  function initLenis() {
    if (reduceMotion || typeof window.Lenis !== "function") return;

    const lenis = new window.Lenis({
      smoothWheel: true,
      lerp: 0.08,
      wheelMultiplier: 0.9,
    });

    function raf(time) {
      lenis.raf(time);
      animationFrame = window.requestAnimationFrame(raf);
    }

    animationFrame = window.requestAnimationFrame(raf);
  }

  function initHeroScene() {
    const observer = new IntersectionObserver(
      ([entry]) => {
        heroActive = entry.isIntersecting;
      },
      { threshold: 0.12 }
    );

    observer.observe(heroSection);

    const scheduleScene = () => {
      const mountScene = () => {
        buildThreeScene();
        sceneReady = true;
        heroShimmer.style.opacity = "0";
      };

      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(mountScene, { timeout: 1200 });
      } else {
        window.setTimeout(mountScene, 700);
      }
    };

    if (document.readyState === "complete") {
      scheduleScene();
    } else {
      window.addEventListener("load", scheduleScene, { once: true });
    }
  }

  function buildThreeScene() {
    if (!heroStage || typeof THREE === "undefined") return;

    scene = new THREE.Scene();
    scene.background = new THREE.Color("#09110d");
    scene.fog = new THREE.Fog("#09110d", 10, 24);

    camera = new THREE.PerspectiveCamera(
      38,
      heroStage.clientWidth / Math.max(heroStage.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(7.5, 4.8, 8);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(heroStage.clientWidth, heroStage.clientHeight);
    heroStage.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight("#f5f0e8", 1.3);
    const key = new THREE.DirectionalLight("#dbc88f", 1.8);
    key.position.set(8, 10, 6);
    const fill = new THREE.DirectionalLight("#88a18f", 0.6);
    fill.position.set(-6, 4, -6);
    scene.add(ambient, key, fill);

    villaGroup = new THREE.Group();
    villaGroup.position.set(0, -1.55, 0);
    scene.add(villaGroup);

    const materials = {
      base: new THREE.MeshStandardMaterial({ color: "#153021", roughness: 0.94 }),
      slab: new THREE.MeshStandardMaterial({ color: "#e8decf", roughness: 0.88 }),
      wall: new THREE.MeshStandardMaterial({ color: "#efe6d7", roughness: 0.84 }),
      accent: new THREE.MeshStandardMaterial({ color: "#dcc9a0", roughness: 0.82 }),
      gold: new THREE.MeshStandardMaterial({ color: "#c9a84c", roughness: 0.6, metalness: 0.18 }),
      darkGlass: new THREE.MeshStandardMaterial({ color: "#10291d", roughness: 0.22, metalness: 0.16 }),
      greenGlass: new THREE.MeshStandardMaterial({ color: "#243e33", roughness: 0.24, metalness: 0.16 }),
    };

    addMesh(villaGroup, new THREE.CylinderGeometry(5.2, 6.5, 0.55, 36), materials.base, [0, 0, 0]);
    addMesh(villaGroup, new THREE.BoxGeometry(4.6, 0.3, 3.9), materials.slab, [0, 0.45, 0]);
    addMesh(villaGroup, new THREE.BoxGeometry(3.8, 1.3, 2.9), materials.wall, [0, 1.3, 0.35]);
    addMesh(villaGroup, new THREE.BoxGeometry(1.25, 0.7, 1.3), materials.accent, [1.25, 2.15, 0.3]);
    addMesh(villaGroup, new THREE.BoxGeometry(1.5, 1.05, 1.55), materials.wall, [-1.45, 1.95, -0.2]);
    addMesh(villaGroup, new THREE.BoxGeometry(3.1, 1.05, 0.26), materials.gold, [-0.2, 0.95, 1.75]);
    addMesh(villaGroup, new THREE.BoxGeometry(0.65, 0.95, 0.22), materials.darkGlass, [-1.25, 0.5, 1.74]);
    addMesh(villaGroup, new THREE.BoxGeometry(1.8, 0.95, 0.22), materials.greenGlass, [0.15, 0.5, 1.74]);
    addMesh(villaGroup, new THREE.BoxGeometry(0.2, 1.45, 2.9), materials.gold, [-2.05, 0.7, -0.8], [0, 0.2, 0]);
    addMesh(villaGroup, new THREE.BoxGeometry(0.2, 1.4, 2.5), materials.gold, [2.05, 0.7, -0.4], [0, -0.16, 0]);

    const dustGeometry = new THREE.BufferGeometry();
    const dustPositions = [];

    for (let i = 0; i < 180; i += 1) {
      dustPositions.push((Math.random() - 0.5) * 18);
      dustPositions.push(Math.random() * 8);
      dustPositions.push((Math.random() - 0.5) * 18);
    }

    dustGeometry.setAttribute("position", new THREE.Float32BufferAttribute(dustPositions, 3));
    const dustMaterial = new THREE.PointsMaterial({
      color: "#dbc88f",
      size: 0.055,
      transparent: true,
      opacity: 0.48,
    });
    dustPoints = new THREE.Points(dustGeometry, dustMaterial);
    scene.add(dustPoints);

    function renderFrame(time) {
      if (!renderer || !scene || !camera) return;

      if (heroActive && !reduceMotion) {
        const tick = time * 0.00008;
        villaGroup.rotation.y += 0.0012;
        villaGroup.position.y = -1.55 + Math.sin(time * 0.0011) * 0.04;
        dustPoints.rotation.y += 0.0002;
        camera.position.x = Math.sin(tick) * 8.2;
        camera.position.z = Math.cos(tick) * 8.2;
        camera.position.y = 4.8 + Math.sin(tick * 3.4) * 0.2;
        camera.lookAt(0, 1.3, 0);
      }

      renderer.render(scene, camera);
      window.requestAnimationFrame(renderFrame);
    }

    window.requestAnimationFrame(renderFrame);

    window.addEventListener("resize", () => {
      if (!renderer || !camera) return;
      const width = heroStage.clientWidth;
      const height = heroStage.clientHeight;
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
  }

  function addMesh(parent, geometry, material, position, rotation) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    parent.add(mesh);
  }

  function initHeroFade() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.to(heroMedia, {
      opacity: 0.12,
      yPercent: 10,
      ease: "none",
      scrollTrigger: {
        trigger: heroSection,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }

  function initCarousel() {
    const carousel = document.getElementById("benefits-carousel");
    const prevButton = document.getElementById("benefits-prev");
    const nextButton = document.getElementById("benefits-next");
    const dots = document.getElementById("benefits-dots");

    if (!carousel || typeof window.EmblaCarousel !== "function") return;

    const embla = window.EmblaCarousel(carousel, {
      loop: true,
      align: "start",
      skipSnaps: false,
    });

    const slides = carousel.querySelectorAll(".embla__slide");
    let hoverPaused = false;

    const dotButtons = Array.from(slides).map((_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "carousel-dot";
      button.setAttribute("aria-label", `Go to benefit ${index + 1}`);
      button.addEventListener("click", () => embla.scrollTo(index));
      dots.appendChild(button);
      return button;
    });

    const syncDots = () => {
      const selected = embla.selectedScrollSnap();
      dotButtons.forEach((button, index) => {
        button.classList.toggle("is-active", index === selected);
        button.setAttribute("aria-pressed", String(index === selected));
      });
    };

    embla.on("select", syncDots);
    embla.on("reInit", syncDots);
    syncDots();

    prevButton.addEventListener("click", () => embla.scrollPrev());
    nextButton.addEventListener("click", () => embla.scrollNext());

    carousel.addEventListener("mouseenter", () => {
      hoverPaused = true;
    });

    carousel.addEventListener("mouseleave", () => {
      hoverPaused = false;
    });

    window.setInterval(() => {
      if (!hoverPaused) embla.scrollNext();
    }, 3500);
  }

  function initRevealCards() {
    const cards = document.querySelectorAll(".reveal-card");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.2 }
    );

    cards.forEach((card) => observer.observe(card));
  }

  function initCounters() {
    const counters = document.querySelectorAll(".counter");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.target.dataset.started === "true") return;

          entry.target.dataset.started = "true";
          const target = Number(entry.target.dataset.target || 0);
          const suffix = entry.target.dataset.suffix || "";
          const startTime = performance.now();
          const duration = 1600;

          const animate = (time) => {
            const progress = Math.min((time - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            entry.target.textContent = `${Math.round(target * eased)}${suffix}`;
            entry.target.parentElement.style.transform = `translateY(${Math.sin(progress * Math.PI) * -4}px)`;
            if (progress < 1) {
              window.requestAnimationFrame(animate);
            } else {
              entry.target.parentElement.style.transform = "translateY(0)";
            }
          };

          window.requestAnimationFrame(animate);
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((counter) => observer.observe(counter));
  }

  function initForm() {
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      form.reset();
      formNote.textContent =
        "Thanks. Your enquiry has been noted and the team will reach out within 24 hours.";
    });
  }

  initPage();
})();
