  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
  });
// === Масштабирование и перетаскивание карты (ПК + мобилы) ===
const map = document.getElementById("map-image");
const container = document.querySelector(".zoom-container");

let scale = 1;
let isDragging = false;
let startX = 0, startY = 0;
let translateX = 0, translateY = 0;

let initialDistance = 0; // для масштабирования двумя пальцами
let lastScale = 1;

// === Мышь ===
map.addEventListener("wheel", (event) => {
  event.preventDefault();
  const zoomSpeed = 0.1;
  scale += event.deltaY < 0 ? zoomSpeed : -zoomSpeed;
  scale = Math.min(Math.max(scale, 1), 5);
  constrainPosition();
  updateTransform();
});

map.addEventListener("mousedown", (event) => {
  event.preventDefault();
  isDragging = true;
  startX = event.clientX - translateX;
  startY = event.clientY - translateY;
  map.style.cursor = "grabbing";
});

window.addEventListener("mouseup", () => {
  isDragging = false;
  map.style.cursor = "grab";
});

window.addEventListener("mousemove", (event) => {
  if (!isDragging) return;
  translateX = event.clientX - startX;
  translateY = event.clientY - startY;
  constrainPosition();
  updateTransform();
});

// === Сенсор (тачи) ===
map.addEventListener("touchstart", (event) => {
  if (event.touches.length === 1) {
    // Одно касание — перетаскивание
    isDragging = true;
    startX = event.touches[0].clientX - translateX;
    startY = event.touches[0].clientY - translateY;
  } else if (event.touches.length === 2) {
    // Два пальца — зум
    isDragging = false;
    initialDistance = getDistance(event.touches);
    lastScale = scale;
  }
});

map.addEventListener("touchmove", (event) => {
  event.preventDefault();
  if (event.touches.length === 1 && isDragging) {
    // Перетаскивание
    translateX = event.touches[0].clientX - startX;
    translateY = event.touches[0].clientY - startY;
    constrainPosition();
    updateTransform();
  } else if (event.touches.length === 2) {
    // Масштабирование
    const newDistance = getDistance(event.touches);
    const zoomChange = newDistance / initialDistance;
    scale = Math.min(Math.max(lastScale * zoomChange, 1), 5);
    constrainPosition();
    updateTransform();
  }
});

map.addEventListener("touchend", () => {
  isDragging = false;
});

// === Вспомогательные функции ===
function updateTransform() {
  map.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
}

function constrainPosition() {
  const containerRect = container.getBoundingClientRect();
  const mapWidth = containerRect.width * scale;
  const mapHeight = containerRect.height * scale;
  const maxX = (mapWidth - containerRect.width) / 2;
  const maxY = (mapHeight - containerRect.height) / 2;

  if (scale > 1) {
    translateX = Math.min(Math.max(translateX, -maxX), maxX);
    translateY = Math.min(Math.max(translateY, -maxY), maxY);
  } else {
    translateX = 0;
    translateY = 0;
  }
}

function getDistance(touches) {
  const [a, b] = touches;
  return Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
}
