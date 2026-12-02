const globe = document.querySelector(".globe");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let rotation = 0;
let tilt = 0;
let activePointerId = null;
let lastPointerX = 0;
let lastPointerY = 0;
let lastPointerTime = 0;
let angularVelocity = 0;
let previousFrameTime = 0;

function updateGlobe() {
    globe.style.setProperty("--globe-rotation", `${rotation}deg`);
    globe.style.setProperty("--globe-tilt", `${tilt}deg`);
}

globe.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || activePointerId !== null) return;

    activePointerId = event.pointerId;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    lastPointerTime = event.timeStamp;
    angularVelocity = 0;
    previousFrameTime = 0;
    globe.classList.add("is-dragging");
    globe.setPointerCapture(event.pointerId);
});

globe.addEventListener("pointermove", (event) => {
    if (event.pointerId !== activePointerId) return;

    const deltaX = event.clientX - lastPointerX;
    const deltaTime = Math.max(1, event.timeStamp - lastPointerTime);

    rotation += deltaX * 0.6;
    tilt = Math.max(-55, Math.min(55, tilt + (event.clientY - lastPointerY) * 0.6));
    angularVelocity = Math.max(-0.08, Math.min(0.08, deltaX * 0.6 / deltaTime));
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    lastPointerTime = event.timeStamp;
    updateGlobe();
});

function endDrag(event) {
    if (event.pointerId !== activePointerId) return;

    activePointerId = null;
    globe.classList.remove("is-dragging");
    if (globe.hasPointerCapture(event.pointerId)) {
        globe.releasePointerCapture(event.pointerId);
    }
}

globe.addEventListener("pointerup", endDrag);
globe.addEventListener("pointercancel", endDrag);
globe.addEventListener("lostpointercapture", endDrag);

globe.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 30 : 12;

    if (event.key === "ArrowLeft") rotation -= step;
    else if (event.key === "ArrowRight") rotation += step;
    else if (event.key === "ArrowUp") tilt = Math.max(-55, tilt - step);
    else if (event.key === "ArrowDown") tilt = Math.min(55, tilt + step);
    else return;

    angularVelocity = 0;
    event.preventDefault();
    updateGlobe();
});

document.querySelectorAll("main section").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch" || reducedMotion.matches) return;

        const bounds = card.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));

        card.style.setProperty("--card-rotate-x", `${(0.5 - y) * 8}deg`);
        card.style.setProperty("--card-rotate-y", `${(x - 0.5) * 8}deg`);
        card.style.setProperty("--card-light-x", `${x * 100}%`);
        card.style.setProperty("--card-light-y", `${y * 100}%`);
    });

    card.addEventListener("pointerleave", () => {
        card.style.removeProperty("--card-rotate-x");
        card.style.removeProperty("--card-rotate-y");
        card.style.removeProperty("--card-light-x");
        card.style.removeProperty("--card-light-y");
    });
});

function animate(timestamp) {
    const deltaTime = previousFrameTime ? timestamp - previousFrameTime : 0;

    if (activePointerId === null && !reducedMotion.matches && deltaTime > 0) {
        rotation += deltaTime * (0.0075 + angularVelocity);
        angularVelocity *= Math.pow(0.94, deltaTime / 16.67);
        if (Math.abs(angularVelocity) < 0.0005) angularVelocity = 0;
        updateGlobe();
    }

    previousFrameTime = timestamp;
    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
