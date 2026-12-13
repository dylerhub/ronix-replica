document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll('a[href="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) { event.preventDefault(); });
  });
  document.querySelectorAll(".welcome-buttons a").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();
      const action = button.textContent.trim();
      alert(action + " is a visual demo in this RONIX homepage replica.");
    });
  });
});