const button = document.querySelector<HTMLButtonElement>("#menu-button");
const setOpen = (open: boolean) => {
  button?.setAttribute("aria-expanded", String(open));
  document.documentElement.classList.toggle("menu-open", open);
};
button?.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || button?.getAttribute("aria-expanded") !== "true") return;
  setOpen(false);
  button.focus();
});
