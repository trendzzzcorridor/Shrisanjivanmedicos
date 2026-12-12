const $ = (s) => document.querySelector(s);
const root = new URL("../", document.currentScript.src);
$("#year").textContent = new Date().getFullYear();
const toggle = $("#toggle");
function menu(open) {
  toggle.setAttribute("aria-expanded", open);
  $("#menu").classList.toggle("open", open);
}
toggle.onclick = () => menu(!$("#menu").classList.contains("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#toggle")) menu(false);
});
const files = [...document.querySelectorAll("[data-file]")];
function show(img) {
  img.onload = () => (img.hidden = false);
  img.onerror = () => img.remove();
  img.src = new URL("images/products/" + img.dataset.file, root);
}
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
          observer.unobserve(target);
          show(target.querySelector("img"));
        }
      }),
    { rootMargin: "200px" },
  );
  // Hidden images have no layout, so observe their containers
  files.forEach((img) => {
    const box = img.parentElement;
    observer.observe(box);
  });
} else files.forEach(show);
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const path = (p) =>
  new URL(
    "products/" +
      (p.slug ||
        p.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")) +
      ".html",
    root,
  );
async function init() {
  const products = await (
    await fetch(new URL("data/products.json", root))
  ).json();
  const cards = new Map(
    [...document.querySelectorAll(".listing article")].map((el) => [
      el.dataset.id,
      el,
    ]),
  );
  for (const form of document.querySelectorAll(".search")) {
    const input = form.querySelector("input"),
      clear = form.querySelector("button"),
      list = form.querySelector("[role=listbox]");
    const local = form.id === "filter";
    const pool = products
      .filter((p) => !local || cards.has(p.id))
      .map((p) => ({
        ...p,
        key: norm([p.name, p.category, ...Object.values(p.specs)].join(" ")),
      }));
    let index = -1;
    function close() {
      index = -1;
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }
    function update(suggest = true) {
      close();
      const q = input.value.trim();
      clear.hidden = !input.value;
      const terms = q.split(/\s+/).map(norm);
      const matches = pool.filter((p) => terms.every((t) => p.key.includes(t)));
      if (local) {
        const dir = Number($("select").value);
        matches.sort(
          (a, b) => dir * a.name.localeCompare(b.name, "en", { numeric: true }),
        );
        $(".grid").replaceChildren(...matches.map((p) => cards.get(p.id)));
        $("#count").textContent =
          matches.length + (matches.length === 1 ? " medicine" : " medicines");
        $("#empty").hidden = !!matches.length;
      }
      if (!q || !suggest) return;
      list.replaceChildren();
      for (const p of matches.slice(0, 6)) {
        const link = document.createElement("a");
        link.href = path(p);
        link.textContent = p.name;
        link.id = form.id + p.id;
        link.role = "option";
        list.append(link);
      }
      if (!matches.length)
        list.textContent = "No matches. Try another medicine name.";
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }
    input.oninput = input.onfocus = () => update();
    clear.onclick = () => {
      input.value = "";
      input.focus();
      update();
    };
    form.onfocusout = (e) => {
      if (!form.contains(e.relatedTarget)) close();
    };
    input.onkeydown = (e) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key === "Enter" && index >= 0) {
        e.preventDefault();
        list.children[index].click();
        return;
      }
      if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      if (list.hidden) update();
      const len = list.children.length;
      if (!len) return;
      index =
        e.key === "ArrowDown"
          ? (index + 1) % len
          : index < 1
            ? len - 1
            : index - 1;
      Array.from(list.children).forEach((el, i) =>
        el.setAttribute("aria-selected", i === index),
      );
      input.setAttribute("aria-activedescendant", list.children[index].id);
      list.children[index].scrollIntoView({ block: "nearest" });
    };
    if (local) {
      form.onsubmit = (e) => {
        e.preventDefault();
        update(false);
        input.blur();
      };
      input.value = new URLSearchParams(location.search).get("q") || "";
      $("select").onchange = () => update(false);
      update(false);
    }
  }
}
init().catch(() =>
  document
    .querySelectorAll(".search")
    .forEach(
      (f) =>
        (f.textContent = "Search unavailable. Browse the catalogue instead."),
    ),
);
