// ExtendScript ładowany do Premiere Pro / After Effects razem z panelem.

function J(o) { // minimalny serializer JSON (ExtendScript nie ma JSON)
  if (o === null || o === undefined) return "null";
  var t = typeof o;
  if (t === "number" || t === "boolean") return String(o);
  if (t === "string") return '"' + o.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t") + '"';
  if (o instanceof Array) { var a = []; for (var i = 0; i < o.length; i++) a.push(J(o[i])); return "[" + a.join(",") + "]"; }
  var p = []; for (var k in o) { if (o.hasOwnProperty(k)) p.push(J(k) + ":" + J(o[k])); }
  return "{" + p.join(",") + "}";
}

// --- Premiere ---
function findItem(bin, name) {
  for (var i = 0; i < bin.children.numItems; i++) {
    var c = bin.children[i];
    if (c.name === name) return c;
    if (c.type === 2) { var r = findItem(c, name); if (r) return r; } // 2 = BIN
  }
  return null;
}

// --- After Effects ---
function findAEItem(name) {
  for (var i = 1; i <= app.project.numItems; i++) {
    if (app.project.item(i).name === name) return app.project.item(i);
  }
  return null;
}
function aeComp(name) {
  var c = name ? findAEItem(name) : app.project.activeItem;
  return (c instanceof CompItem) ? c : null;
}

function bridgeRun(src) {
  try { return J(eval(src)); }
  catch (e) { return J({ error: String(e), line: e.line }); }
}
