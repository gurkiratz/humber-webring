// Runs on next.html, prev.html and random.html: sends the visitor to another member.
(function () {
  var mode = document.body.getAttribute("data-nav");
  var out = document.getElementById("out");
  var from = new URLSearchParams(location.search).get("from") || document.referrer;
  Ring.load().then(function (members) {
    if (!members.length) return location.replace("./");
    var i = Ring.find(members, from), target;
    if (mode === "random") {
      var pool = members.filter(function (_, j) { return j !== i; });
      if (!pool.length) pool = members;
      target = pool[Math.floor(Math.random() * pool.length)];
    } else {
      if (i < 0) return location.replace("./");
      target = members[(i + (mode === "next" ? 1 : -1) + members.length) % members.length];
    }
    out.textContent = "Taking you to ";
    var a = document.createElement("a");
    a.href = target.url;
    a.textContent = target.name;
    out.appendChild(a);
    out.appendChild(document.createTextNode("..."));
    location.replace(target.url);
  }).catch(function () { location.replace("./"); });
})();
