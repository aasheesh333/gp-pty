/* Quote form → WhatsApp handoff. No data is stored or posted anywhere. */
(function () {
  "use strict";
  var form = document.getElementById("quote-form");
  if (!form) return;
  var status = document.getElementById("form-status");
  var number = form.getAttribute("data-whatsapp");

  function line(label, value) {
    if (!value) return "";
    return label + ": " + value.trim() + "\n";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      if (status) {
        status.textContent = "Please complete the required fields.";
        status.className = "form-status is-error";
      }
      return;
    }
    var data = new FormData(form);
    var message =
      "New quote request — G.P Pty Ltd\n\n" +
      line("Name", data.get("name")) +
      line("Phone", data.get("phone")) +
      line("Service", data.get("service")) +
      line("Site location", data.get("location")) +
      line("Budget range", data.get("budget")) +
      line("Details", data.get("details"));

    var url = "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
    if (status) {
      status.textContent = "Opening WhatsApp with your details…";
      status.className = "form-status is-ok";
    }
    window.open(url, "_blank", "noopener");
  });
})();