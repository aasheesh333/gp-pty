/* G.P Pty Ltd — animated "one system" hero.
   Sun path, solar yield, battery state, water pumping and grid import. */
(function () {
  "use strict";
  var panel = document.querySelector("[data-hero]");
  if (!panel) return;

  var scene = panel.querySelector("[data-scene]");
  var input = panel.querySelector("#daytime");
  var clock = panel.querySelector("#clock");
  var sun = panel.querySelector("[data-sun]");
  var battery = panel.querySelector("[data-battery]");
  var tank = panel.querySelector("[data-tank]");
  var pause = panel.querySelector("[data-pause]");
  var buttons = [].slice.call(panel.querySelectorAll("[data-scenario]"));
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var outage = false;

  var out = {
    solar: panel.querySelector("[data-out-solar]"),
    battery: panel.querySelector("[data-out-battery]"),
    grid: panel.querySelector("[data-out-grid]"),
    water: panel.querySelector("[data-out-water]"),
  };
  var bars = {
    solar: panel.querySelector("[data-bar-solar]"),
    battery: panel.querySelector("[data-bar-battery]"),
    grid: panel.querySelector("[data-bar-grid]"),
    water: panel.querySelector("[data-bar-water]"),
  };

  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
  function pct(n) { return clamp(n, 0, 100); }

  function update() {
    var h = parseFloat(input.value);
    var sliderPct = Math.max(0, Math.min(100, (h / 24) * 100));
    input.style.setProperty("--control-value", h);
    input.style.setProperty("--slider-progress", sliderPct.toFixed(1) + "%");
    var day = h >= 6 && h <= 18;
    var dayT = clamp((h - 6) / 12, 0, 1);
    var sunStrength = day ? Math.sin(Math.PI * dayT) : 0;

    // solar and load model
    var solarKw = 6.4 * sunStrength;
    var evening = h >= 18 && h <= 23 ? 1.5 : 0;
    var loadKw = 2.2 + evening + (h >= 6 && h < 8 ? 0.6 : 0);
    var batteryPct = 58 + (day ? 36 * sunStrength : -18 * (1 - sunStrength));
    batteryPct = clamp(batteryPct, 12, 98);
    var waterFlow = solarKw > 1.2 || (!day && batteryPct > 25) ? 26 + 16 * sunStrength : 0;
    var gridKw = outage ? 0 : Math.max(0, loadKw - solarKw - (day ? 0 : 0.8));

    if (clock) {
      var hh = Math.floor(h);
      var mm = Math.round((h - hh) * 60);
      clock.textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
    }
    if (input) input.setAttribute("aria-valuetext", (clock ? clock.textContent : h) + ", " + (day ? "daytime" : "night") + (outage ? ", grid outage" : ""));

    panel.classList.toggle("is-night", !day);
    panel.classList.toggle("is-outage", outage);

    if (sun) {
      var x = 74 + dayT * 572;
      var y = 300 - Math.sin(Math.PI * dayT) * 206;
      sun.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
    }
    if (battery) {
      var w = 62 * (batteryPct / 100);
      battery.setAttribute("width", w.toFixed(1));
    }
    if (tank) {
      var top = parseFloat(tank.getAttribute("data-tank-top")) || 230;
      var full = parseFloat(tank.getAttribute("data-tank-h")) || 62;
      var fill = Math.max(0.1, full * (waterFlow / 42));
      tank.setAttribute("height", fill.toFixed(1));
      tank.setAttribute("y", (top + full - fill).toFixed(1));
    }

    var vals = {
      solar: solarKw,
      battery: batteryPct,
      grid: gridKw,
      water: waterFlow,
    };
    if (out.solar) out.solar.textContent = solarKw.toFixed(1) + " kW";
    if (out.battery) out.battery.textContent = Math.round(batteryPct) + "%";
    if (out.grid) out.grid.textContent = outage ? "0 kW" : gridKw.toFixed(1) + " kW";
    if (out.water) out.water.textContent = Math.round(waterFlow) + " L/min";

    if (bars.solar) bars.solar.style.setProperty("--v", pct((solarKw / 6.4) * 100));
    if (bars.battery) bars.battery.style.setProperty("--v", pct(batteryPct));
    if (bars.grid) bars.grid.style.setProperty("--v", pct(outage ? 0 : (gridKw / 5) * 100));
    if (bars.water) bars.water.style.setProperty("--v", pct((waterFlow / 42) * 100));
  }

  function setScenario(name) {
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-scenario") === name));
    });
    if (name === "day") { outage = false; input.value = "13"; }
    if (name === "night") { outage = false; input.value = "21"; }
    if (name === "outage") { outage = true; if (parseFloat(input.value) < 6) input.value = "19"; }
    update();
  }

  if (input) {
    input.addEventListener("input", update);
    input.style.setProperty("--control-value", input.value);
  }
  buttons.forEach(function (b) {
    b.addEventListener("click", function () { setScenario(b.getAttribute("data-scenario")); });
  });

  if (pause) {
    pause.addEventListener("click", function () {
      var paused = !panel.classList.contains("is-paused");
      panel.classList.toggle("is-paused", paused);
      pause.setAttribute("aria-pressed", String(paused));
      pause.textContent = paused ? "Play animation" : "Pause animation";
      if (scene && scene.pauseAnimations) {
        if (paused) scene.pauseAnimations(); else scene.unpauseAnimations();
      }
    });
  }

  update();
  if (reduce && scene && scene.pauseAnimations) scene.pauseAnimations();
})();