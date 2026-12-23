// ithinuel.me — frontend behaviour.
//
// Vanilla rewrite of the old Zepto bundle (src/js/zmain.js) + simpleJekyllSearch.
// Search now uses Fuse.js (fuzzy) over /search.json instead of substring matching.
import Fuse from "./vendor/fuse.mjs";

document.addEventListener("DOMContentLoaded", () => {
  // ---- elements ----
  const sidebar = document.getElementById("sidebar");
  const fade = document.getElementById("fade");
  const slideBtn = document.getElementById("slide");
  const searchBtn = document.getElementById("search");
  const openIcon = document.getElementById("open");

  const searchWrapper = document.querySelector(".search-wrapper");
  const searchForm = document.querySelector(".search-form");
  const searchField = searchForm.querySelector(".search-field");
  const searchResults = searchForm.querySelector(".search-results");
  const removeBtn = searchForm.querySelector(".icon-remove-sign");
  const menuSearch = document.getElementById("menu-search");

  // ---- sidebar menu ----
  function openMenu() {
    sidebar.classList.add("slide");
    slideBtn.classList.add("slide");
    fade.classList.add("slide");
    openIcon.style.display = "none";
    searchBtn.style.display = "none";
  }

  function closeMenu() {
    sidebar.classList.remove("slide");
    slideBtn.classList.remove("slide");
    fade.classList.remove("slide");
    openIcon.style.display = "";
    searchBtn.style.display = "";
  }

  slideBtn.addEventListener("click", openMenu);
  fade.addEventListener("click", closeMenu);

  // ---- search (Fuse.js over /search.json) ----
  let fuse = null;

  fetch("/search.json")
    .then((r) => r.json())
    .then((data) => {
      fuse = new Fuse(data, {
        keys: ["title", "tags", "category"],
        threshold: 0.3,
        ignoreLocation: true,
      });
    })
    .catch((err) => console.error("Failed to load /search.json", err));

  function openSearch() {
    searchWrapper.classList.add("active");
    searchForm.classList.add("active");
    document.body.classList.add("search-overlay");
    searchField.focus();
  }

  function closeSearch() {
    searchWrapper.classList.remove("active");
    searchForm.classList.remove("active");
    document.body.classList.remove("search-overlay");
  }

  function toggleSearch() {
    if (searchForm.classList.contains("active")) closeSearch();
    else openSearch();
  }

  searchBtn.addEventListener("click", toggleSearch);
  removeBtn.addEventListener("click", closeSearch);

  function esc(value) {
    return String(value).replace(
      /[&<>"']/g,
      (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
          c
        ]
    );
  }

  function renderResults(matches) {
    searchResults.innerHTML = "";
    const heading = document.createElement("h4");
    heading.textContent = "Search Results:";
    searchResults.appendChild(heading);

    if (matches.length) {
      for (const item of matches.slice(0, 5)) {
        searchResults.insertAdjacentHTML(
          "beforeend",
          `<li><article><a href="${esc(item.url)}">${esc(
            item.title
          )} <span class="entry-date"><time datetime="${esc(
            item.date
          )}">${esc(item.date)}</time></span></a></article></li>`
        );
      }
    } else {
      searchResults.insertAdjacentHTML(
        "beforeend",
        '<p>Oh snap!<br/><small>Nothing found! :(</small></p>'
      );
    }
  }

  searchField.addEventListener("input", () => {
    const query = searchField.value;
    if (!query) {
      searchResults.innerHTML = "";
      return;
    }
    if (!fuse) return; // index not loaded yet
    renderResults(fuse.search(query).map((r) => r.item));
  });

  if (menuSearch) {
    menuSearch.addEventListener("click", () => {
      closeMenu();
      toggleSearch();
    });
  }

  // ---- keyboard shortcuts ----
  // Old window.onkeydown: stop Space from scrolling the page when the body has focus.
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && e.target === document.body) {
      e.preventDefault();
    }
  });

  document.addEventListener("keydown", (e) => {
    const searchActive = searchForm.classList.contains("active");

    // Space / Escape toggle the sidebar when the search overlay is closed.
    if (!searchActive && (e.code === "Space" || e.code === "Escape")) {
      if (sidebar.classList.contains("slide")) closeMenu();
      else openMenu();
    }

    // Shortcuts while the sidebar is open (old behaviour: swallow every key).
    if (sidebar.classList.contains("slide")) {
      const digit = /^Digit([1-7])$/.exec(e.code);
      if (digit) {
        const n = digit[1];
        const selector =
          n === "1" ? "ul li:first-child a" : `ul li:nth-child(${n}) a`;
        sidebar.querySelectorAll(selector).forEach((el) => el.click());
      } else if (e.code === "KeyG") {
        const github = document.getElementById("github");
        if (github) github.click();
      } else if (e.code === "KeyS") {
        if (menuSearch) menuSearch.click();
      } else if (e.code === "KeyT") {
        const twitter = document.getElementById("twitter");
        if (twitter) twitter.click();
      }
      e.preventDefault();
      return;
    }

    // Escape closes the search overlay.
    if (searchActive && e.code === "Escape") {
      closeSearch();
    }
  });
});