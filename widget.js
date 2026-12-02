// Humber Webring widget.
// <script src="https://gurkiratz.github.io/humber-webring/widget.js" data-from="yoursite.com" data-theme="black"></script>
// data-from: your site as listed in members.json (defaults to this page's host).
// data-theme: black, white or navy (defaults to black).
(function () {
  var s = document.currentScript;
  if (!s) return;
  var base = new URL(".", s.src).href;
  var from = encodeURIComponent(s.getAttribute("data-from") || location.hostname);
  var theme = s.getAttribute("data-theme");
  if (["black", "white", "navy"].indexOf(theme) < 0) theme = "black";
  var color = { black: "#000", white: "#fff", navy: "#0b2545" }[theme];

  var host = document.createElement("span");
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
  root.innerHTML =
    '<style>:host{display:inline-block}div{display:flex;align-items:center;gap:8px;font:16px/1 sans-serif}' +
    "a{color:" + color + ";text-decoration:none}img{display:block;width:24px;height:24px}</style>" +
    '<div><a href="' + base + "prev.html?from=" + from + '" aria-label="Previous site in the Humber Webring">&larr;</a>' +
    '<a href="' + base + '" aria-label="Humber Webring"><img src="' + base + "icon." + theme + '.svg" alt="Humber Webring"></a>' +
    '<a href="' + base + "next.html?from=" + from + '" aria-label="Next site in the Humber Webring">&rarr;</a></div>';
  s.parentNode.insertBefore(host, s);
})();
