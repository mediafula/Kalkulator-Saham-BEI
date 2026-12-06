const navigationToggle = document.querySelector(".nav-toggle");
const siteNavigation = document.querySelector(".site-nav");

function setNavigationOpen(isOpen) {
  navigationToggle.setAttribute("aria-expanded", String(isOpen));
  navigationToggle.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
  siteNavigation.classList.toggle("is-open", isOpen);
}

navigationToggle.addEventListener("click", () => {
  const isOpen = navigationToggle.getAttribute("aria-expanded") === "true";
  setNavigationOpen(!isOpen);
});

siteNavigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setNavigationOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigationToggle.getAttribute("aria-expanded") === "true") {
    setNavigationOpen(false);
    navigationToggle.focus();
  }
});
