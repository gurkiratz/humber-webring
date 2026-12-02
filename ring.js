// Shared helpers for the Humber Webring pages.
var Ring = {
  // "https://www.Example.com/me/?x#y" -> "example.com/me"
  norm: function (s) {
    return String(s || "").trim().toLowerCase()
      .replace(/^[a-z]+:\/\//, "").replace(/^www\./, "")
      .replace(/[?#].*$/, "").replace(/\/+$/, "");
  },
  // Index of the member a visitor came from, or -1.
  find: function (members, from) {
    from = Ring.norm(from);
    if (!from) return -1;
    var urls = members.map(function (m) { return Ring.norm(m.url); });
    var i = urls.indexOf(from);
    if (i >= 0) return i;
    var host = from.split("/")[0];
    for (i = 0; i < urls.length; i++) if (urls[i].split("/")[0] === host) return i;
    // Longest member URL that the visitor's URL starts with.
    var best = -1;
    for (i = 0; i < urls.length; i++)
      if (from.indexOf(urls[i] + "/") === 0 && (best < 0 || urls[i].length > urls[best].length)) best = i;
    return best;
  },
  load: function () {
    return fetch("members.json", { cache: "no-cache" }).then(function (r) { return r.json(); });
  }
};
