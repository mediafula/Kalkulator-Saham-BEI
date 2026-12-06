const featureCarousel = document.querySelector("#feature-carousel");

if (featureCarousel) {
  const features = [
    {
      title: "Kalkulator Dividen",
      description: "Hitung estimasi dividen bruto, pajak, dan hasil bersih berdasarkan jumlah lot.",
      href: "kalkulator.html",
    },
    {
      title: "Kalkulator IPO",
      description: "Perkirakan dana pemesanan saham IPO berdasarkan papan, harga, dan jumlah lot.",
      href: "ipo.html",
    },
    {
      title: "Kalkulator ARA / ARB",
      description: "Simulasikan batas harga atas atau bawah berdasarkan papan dan jumlah sesi.",
      href: "ara-arb.html",
    },
    {
      title: "Kalkulator Stock Split",
      description: "Lihat estimasi perubahan jumlah saham dan harga setelah split atau reverse split.",
      href: "stock-split.html",
    },
    {
      title: "Kalkulator Tender Offer",
      description: "Hitung estimasi hasil penjualan saham serta potensi laba atau rugi.",
      href: "tender-offer.html",
    },
    {
      title: "Kalkulator Right Issue",
      description: "Perkirakan hak saham baru, dana pelaksanaan, dan harga teoritis setelah rights issue.",
      href: "rights-issue.html",
    },
  ];

  const slide = featureCarousel.querySelector("#feature-carousel-slide");
  const title = featureCarousel.querySelector("#feature-carousel-title");
  const description = featureCarousel.querySelector("#feature-carousel-description");
  const label = featureCarousel.querySelector("#feature-carousel-label");
  const link = featureCarousel.querySelector("#feature-carousel-link");
  const status = featureCarousel.querySelector("#feature-carousel-status");
  const previousButton = featureCarousel.querySelector("#feature-carousel-previous");
  const nextButton = featureCarousel.querySelector("#feature-carousel-next");
  const autoplayButton = featureCarousel.querySelector("#feature-carousel-autoplay");
  const indicators = [...featureCarousel.querySelectorAll(".carousel-indicator")];
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  let currentIndex = 0;
  let isPaused = false;
  let isHovered = false;
  let hasFocus = false;
  let pointerActivation = false;
  let rotationTimer;

  function showFeature(index, animate = true, announce = false) {
    currentIndex = (index + features.length) % features.length;
    const feature = features[currentIndex];

    title.textContent = feature.title;
    description.textContent = feature.description;
    label.textContent = `FITUR ${currentIndex + 1} DARI ${features.length}`;
    link.href = feature.href;
    link.setAttribute("aria-label", `Coba ${feature.title}`);
    slide.setAttribute("aria-label", `${currentIndex + 1} dari ${features.length}`);
    indicators.forEach((indicator, indicatorIndex) => {
      const isCurrent = indicatorIndex === currentIndex;
      indicator.classList.toggle("is-current", isCurrent);
      if (isCurrent) {
        indicator.setAttribute("aria-current", "true");
      } else {
        indicator.removeAttribute("aria-current");
      }
    });

    slide.classList.remove("is-entering");
    if (animate && !motionPreference.matches) {
      void slide.offsetWidth;
      slide.classList.add("is-entering");
    }

    if (announce) {
      status.textContent = `${feature.title}. ${feature.description}`;
    }
  }

  function updateAutoplayButton() {
    autoplayButton.disabled = motionPreference.matches;
    autoplayButton.setAttribute("aria-pressed", String(isPaused));
    if (motionPreference.matches) {
      autoplayButton.setAttribute("aria-label", "Pemutaran otomatis dinonaktifkan sesuai preferensi gerakan");
      autoplayButton.textContent = "Ⅱ";
    } else if (isPaused) {
      autoplayButton.setAttribute("aria-label", "Lanjutkan pemutaran otomatis");
      autoplayButton.textContent = "▶";
    } else {
      autoplayButton.setAttribute("aria-label", "Jeda pemutaran otomatis");
      autoplayButton.textContent = "Ⅱ";
    }
  }

  function updateRotationTimer() {
    window.clearInterval(rotationTimer);
    if (!isPaused && !isHovered && !hasFocus && !document.hidden && !motionPreference.matches) {
      rotationTimer = window.setInterval(() => {
        showFeature(currentIndex + 1);
      }, 5000);
    }
  }

  previousButton.addEventListener("click", () => {
    showFeature(currentIndex - 1, true, true);
    updateRotationTimer();
  });

  nextButton.addEventListener("click", () => {
    showFeature(currentIndex + 1, true, true);
    updateRotationTimer();
  });

  indicators.forEach((indicator, index) => {
    indicator.addEventListener("click", () => {
      showFeature(index, true, true);
      updateRotationTimer();
    });
  });

  autoplayButton.addEventListener("click", () => {
    if (isPaused) {
      isPaused = false;
      hasFocus = false;
    } else {
      isPaused = true;
    }
    updateAutoplayButton();
    updateRotationTimer();
  });

  featureCarousel.addEventListener("pointerdown", () => {
    hasFocus = false;
    pointerActivation = true;
    window.setTimeout(() => {
      pointerActivation = false;
    }, 0);
  });

  featureCarousel.addEventListener("mouseenter", () => {
    isHovered = true;
    updateRotationTimer();
  });

  featureCarousel.addEventListener("mouseleave", () => {
    isHovered = false;
    updateRotationTimer();
  });

  featureCarousel.addEventListener("focusin", () => {
    if (pointerActivation) {
      return;
    }

    hasFocus = true;
    if (!isPaused) {
      isPaused = true;
      updateAutoplayButton();
    }
    updateRotationTimer();
  });

  featureCarousel.addEventListener("focusout", (event) => {
    if (!featureCarousel.contains(event.relatedTarget)) {
      hasFocus = false;
      updateRotationTimer();
    }
  });

  document.addEventListener("visibilitychange", updateRotationTimer);
  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) {
      slide.classList.remove("is-entering");
    }
    updateAutoplayButton();
    updateRotationTimer();
  });

  updateAutoplayButton();
  updateRotationTimer();
}
