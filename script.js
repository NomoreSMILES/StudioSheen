function getLocation1() {
  document.getElementById("location").innerHTML = placeA;
}

function getLocation2() {
  document.getElementById("location").innerHTML = placeB;
}

function getLocation3() {
  document.getElementById("location").innerHTML = placeC;
}

function changeSelf() {
  const self = document.getElementById("self");
  self.classList.toggle("newClass1");
}

function changeTitle() {
  const title = document.getElementById("title");
  title.classList.toggle("newClass2");
}

const mobileNav = document.getElementById("MobileNav");
const menuButton = document.getElementById("MenuButton");
const menuIcon = document.getElementById("MenuIcon");

function setMobileNav(isOpen) {
  if (!mobileNav || !menuButton || !menuIcon) return;

  mobileNav.classList.toggle("open", isOpen);
  mobileNav.setAttribute("aria-hidden", String(!isOpen));
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  menuIcon.textContent = isOpen ? "close" : "menu";
}

function MobileNavOpen() {
  setMobileNav(!mobileNav?.classList.contains("open"));
}

if (menuButton) {
  menuButton.addEventListener("click", MobileNavOpen);
}

document.querySelectorAll("#MobileNav a").forEach((link) => {
  link.addEventListener("click", () => setMobileNav(false));
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 1100) setMobileNav(false);
});

let slideIndex = 0;
let slideTimer;

function showSlides(nextIndex) {
  const slides = document.getElementsByClassName("mySlides");
  const dots = document.getElementsByClassName("dot");
  if (!slides.length) return;

  if (typeof nextIndex === "number") {
    slideIndex = ((nextIndex % slides.length) + slides.length) % slides.length;
  } else {
    slideIndex = (slideIndex + 1) % slides.length;
  }

  Array.from(slides).forEach((slide, index) => {
    slide.style.display = index === slideIndex ? "block" : "none";
  });

  Array.from(dots).forEach((dot, index) => {
    dot.classList.toggle("active", index === slideIndex);
  });
}

function plusSlides(amount) {
  showSlides(slideIndex + amount);
  restartSlideTimer();
}

function currentSlide(number) {
  showSlides(number - 1);
  restartSlideTimer();
}

function restartSlideTimer() {
  window.clearInterval(slideTimer);
  slideTimer = window.setInterval(showSlides, 7000);
}

showSlides(0);
restartSlideTimer();
