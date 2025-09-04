// main.js — ERV Bible Viewer with typing animation
const API_BASE = "http://127.0.0.1:8082"; // our local API

const input  = document.getElementById("verseInput");
const button = document.getElementById("showBtn");
const output = document.getElementById("output");

// Type text into an element, one character at a time
function typeText(el, text, speed = 18) {
  el.innerHTML = "";                 // clear
  const span = document.createElement("span");
  el.appendChild(span);

  let i = 0;
  const timer = setInterval(() => {
    span.textContent = text.slice(0, i++);
    if (i > text.length) clearInterval(timer);
  }, speed);
}

function showError(message) {
  output.classList.add("error");
  typeText(output, message, 14);
}

function showVerse(ref, text) {
  output.classList.remove("error");
  const pretty = `${ref}\n\n${text}`;
  typeText(output, pretty, 16);
}

async function fetchVerse(ref) {
  const url = `${API_BASE}/verse?ref=${encodeURIComponent(ref)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  if (!data || !data.text) throw new Error(data.error || "Verse not found");
  return data;
}

async function handleShow() {
  const ref = input.value.trim();
  if (!ref) return showError("Please enter a verse (e.g. John 3:16).");

  button.disabled = true;
  output.classList.remove("error");
  output.textContent = "Looking up verse…";

  try {
    const data = await fetchVerse(ref);
    showVerse(data.reference || ref, data.text);
  } catch (err) {
    showError(err.message || "Verse not found");
  } finally {
    button.disabled = false;
  }
}

button.addEventListener("click", handleShow);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleShow();
});

// Optional: load a default verse on first open
window.addEventListener("DOMContentLoaded", () => {
  if (!input.value) input.value = "John 3:16";
  // handleShow(); // uncomment to auto-load on open
});
