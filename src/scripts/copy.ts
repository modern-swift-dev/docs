for (const figure of document.querySelectorAll<HTMLElement>("figure.code")) {
  const code = figure.querySelector("pre code");
  if (!code) continue;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy";
  button.textContent = "Copy";
  const status = document.createElement("span");
  status.className = "visually-hidden";
  status.setAttribute("role", "status");
  let reset: ReturnType<typeof setTimeout> | undefined;
  button.addEventListener("click", async () => {
    let result = "Copied";
    try { await navigator.clipboard.writeText(code.textContent ?? ""); } catch { result = "Copy failed"; }
    button.textContent = result;
    status.textContent = result;
    clearTimeout(reset);
    reset = setTimeout(() => { button.textContent = "Copy"; status.textContent = ""; }, 2000);
  });
  figure.append(button, status);
}
