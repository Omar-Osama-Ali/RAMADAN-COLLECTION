// Runs before first paint: apply saved theme and flag JS availability. Kept external so the CSP can forbid inline scripts.
(function () {
  var d = document.documentElement;
  try { var t = localStorage.getItem("rc-theme"); if (t === "light" || t === "dark") d.setAttribute("data-theme", t); } catch (e) {}
  d.classList.add("js");
})();
