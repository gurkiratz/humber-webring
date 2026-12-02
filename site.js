// Homepage: member table, search, program filter and widget generator.
(function () {
  var base = new URL(".", location.href).href;
  var tbody = document.getElementById("members");
  var q = document.getElementById("q");
  var program = document.getElementById("program");
  var count = document.getElementById("count");
  var members = [];

  function cell(tr, text, href) {
    var td = document.createElement("td");
    if (href) {
      var a = document.createElement("a");
      a.href = href;
      a.textContent = text;
      td.appendChild(a);
    } else td.textContent = text;
    tr.appendChild(td);
  }

  function message(text) {
    tbody.textContent = "";
    var tr = document.createElement("tr"), td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = text;
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  function render() {
    var term = q.value.trim().toLowerCase(), prog = program.value;
    var shown = members.filter(function (m) {
      if (prog && m.program !== prog) return false;
      return !term || [m.name, m.url, m.program, m.year].join(" ").toLowerCase().indexOf(term) >= 0;
    });
    count.textContent = members.length ? shown.length + " of " + members.length + " members" : "";
    if (!members.length) return message("No members yet. Be the first to join.");
    if (!shown.length) return message("No members match.");
    tbody.textContent = "";
    shown.forEach(function (m) {
      var tr = document.createElement("tr");
      cell(tr, m.name);
      cell(tr, Ring.norm(m.url), m.url);
      cell(tr, m.program);
      cell(tr, m.year);
      tbody.appendChild(tr);
    });
  }

  Ring.load().then(function (data) {
    members = data;
    var programs = {};
    members.forEach(function (m) { programs[m.program] = 1; });
    Object.keys(programs).sort().forEach(function (p) {
      var o = document.createElement("option");
      o.textContent = p;
      program.appendChild(o);
    });
    render();
  }).catch(function () { message("Could not load the member list."); });
  q.addEventListener("input", render);
  program.addEventListener("change", render);

  // Widget generator
  var site = document.getElementById("gen-site");
  var theme = document.getElementById("gen-theme");
  var format = document.getElementById("gen-format");
  var out = document.getElementById("gen-out");

  function generate() {
    var from = Ring.norm(site.value) || "yoursite.com";
    var t = theme.value, f = format.value;
    var prev = base + "prev.html?from=" + encodeURIComponent(from);
    var next = base + "next.html?from=" + encodeURIComponent(from);
    var icon = base + "icon." + t + ".svg";
    if (f === "script") {
      out.value = '<script src="' + base + 'widget.js" data-from="' + from + '" data-theme="' + t + '"><\/script>';
    } else if (f === "jsx") {
      out.value =
        "<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>\n" +
        '  <a href="' + prev + '" aria-label="Previous site">←</a>\n' +
        '  <a href="' + base + '" aria-label="Humber Webring">\n' +
        '    <img src="' + icon + '" alt="Humber Webring" width={24} height={24} />\n' +
        "  </a>\n" +
        '  <a href="' + next + '" aria-label="Next site">→</a>\n' +
        "</div>";
    } else {
      out.value =
        '<div style="display:flex;align-items:center;gap:8px">\n' +
        '  <a href="' + prev + '" aria-label="Previous site">←</a>\n' +
        '  <a href="' + base + '" aria-label="Humber Webring">\n' +
        '    <img src="' + icon + '" alt="Humber Webring" width="24" height="24">\n' +
        "  </a>\n" +
        '  <a href="' + next + '" aria-label="Next site">→</a>\n' +
        "</div>";
    }
  }
  site.addEventListener("input", generate);
  theme.addEventListener("change", generate);
  format.addEventListener("change", generate);
  document.getElementById("gen-copy").addEventListener("click", function () {
    out.select();
    if (navigator.clipboard) navigator.clipboard.writeText(out.value);
    else document.execCommand("copy");
  });
  generate();
})();
