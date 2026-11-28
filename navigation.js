for (const toggle of document.querySelectorAll("button[aria-controls]")) {
  const panel = document.getElementById(toggle.getAttribute("aria-controls"));

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
  });

  panel.addEventListener("click", (event) => {
    if (event.target.closest("a")) toggle.setAttribute("aria-expanded", "false");
  });

  toggle.hidden = false;
}
document.documentElement.classList.add("js");
