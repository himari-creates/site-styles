// Reflect the turning region in the perpendicular bisector of corner and finger.
// Both printed faces stay opaque. Only a low density impression bleeds through.
function pageCurl(front, under, forward, single) {
  const w = front.offsetWidth,
    h = front.offsetHeight,
    sign = forward ? 1 : -1;
  const top = front.parentElement,
    shadow = document.createElement("div"),
    back = document.createElement("div");
  const layer = (node, parent) => {
    node.style.cssText =
      "position:absolute;inset:0;pointer-events:none;transform-origin:0 0";
    node.inert = true;
    parent.append(node);
    return node;
  };
  layer(shadow, top);
  layer(back, shadow);
  back.className = "rag";
  const reverse = layer(document.createElement("div"), back);
  reverse.className = under.className.split(" ")[1] || "";
  reverse.style.transform = "translateX(" + w + "px) scaleX(-1)";
  if (!single) {
    const side = under
      .querySelector(forward ? ".left" : ".right")
      .cloneNode(true);
    // Match the settled spread's grid areas, including the reference width
    // for percentage padding. An absolute half-sheet uses the whole book.
    reverse.style.display = "grid";
    reverse.style.gridTemplateColumns = getComputedStyle(under).gridTemplateColumns;
    side.style.gridColumn = forward ? "1" : "2";
    reverse.append(side);
  }
  const impression = layer(document.createElement("div"), back);
  impression.style.cssText +=
    ";background:repeating-linear-gradient(#704927 0 1px,transparent 2px 12px) center / 68% 47% no-repeat;opacity:.065;mask-image:linear-gradient(100deg,transparent,#000,transparent)";
  const image = front.querySelector(".picture");
  if (image) {
    const b = image.getBoundingClientRect(),
      r = front.getBoundingClientRect();
    let proof = image.cloneNode();
    proof.style.cssText =
      "position:absolute;opacity:.07;left:" +
      (b.left - r.left) +
      "px;top:" +
      (b.top - r.top) +
      "px;width:" +
      b.width +
      "px;height:" +
      b.height +
      "px";
    back.append(proof);
  }
  const lighting = layer(document.createElement("div"), back);
  lighting.className = "curl-light";
  const shade = layer(document.createElement("div"), front);
  const corners = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  function update(p, lift) {
    top.style.setProperty(
      "--opening-angle",
      86 - Math.max(0, p - 0.5) * 114 + "deg",
    );
    // The dragged corner travels the full width of a spread, twice that on one leaf.
    const dx = Math.max(0.01, w * p * (single ? 2 : 1)),
      dy = Math.min(lift, dx * 0.85, (1 - p) * w * 0.6),
      len = Math.hypot(dx, dy);
    const a = (sign * dx) / len,
      b = dy / len,
      c = a * (forward ? w : 0) + b * h - len / 2;
    const dist = ([x, y]) => a * x + b * y - c;
    function clip(side) {
      let points = [];
      corners.forEach((v, i) => {
        const next = corners[(i + 1) % 4],
          m = dist(v),
          n = dist(next);
        if (m * side >= 0) points.push(v);
        if (m * n < 0)
          points.push(v.map((x, j) => x + ((next[j] - x) * m) / (m - n)));
      });
      if (side === 1 && points.length > 2) {
        // Bow the free edges toward the paper surface, leaving the hinge straight.
        const bend = Math.sin(p * Math.PI) * Math.min(w * 0.022, 24);
        let path = "M" + points[0].join(" ");
        points.forEach(([x, y], i) => {
          const [u, v] = points[(i + 1) % points.length],
            dx = u - x,
            dy = v - y,
            d = Math.hypot(dx, dy);
          let amount = Math.min(bend, d * 0.085);
          if (d < 1 || Math.abs(dist([x, y])) + Math.abs(dist([u, v])) < 0.5)
            path += "L" + u + " " + v;
          else
            path +=
              "Q" +
              ((x + u) / 2 - (dy / d) * amount) +
              " " +
              ((y + v) / 2 + (dx / d) * amount) +
              " " +
              u +
              " " +
              v;
        });
        return 'path("' + path + 'Z")';
      }
      return (
        "polygon(" +
        points
          .map((t) => t.map((n) => n.toFixed(2) + "px").join(" "))
          .join(",") +
        ")"
      );
    }
    front.style.clipPath = clip(-1);
    back.style.clipPath = clip(1);
    back.style.transform =
      "matrix(" +
      [
        1 - 2 * a * a,
        -2 * a * b,
        -2 * a * b,
        1 - 2 * b * b,
        2 * a * c,
        2 * b * c,
      ].join(",") +
      ")";
    const angle = Math.atan2(a, -b) + "rad",
      edge = c - Math.min(0, a * w);
    lighting.style.setProperty("--normal", angle);
    lighting.style.setProperty("--crease", edge + "px");
    shade.style.background =
      "linear-gradient(" +
      angle +
      ",transparent " +
      (edge - 100) +
      "px,#401e0059 " +
      edge +
      "px)";
    shadow.style.filter =
      "drop-shadow(" +
      -sign * 8 +
      "px 7px " +
      (5 + Math.sin(p * Math.PI) * 13) +
      "px #31150080)";
  }
  return {
    update,
    remove() {
      shadow.remove();
      shade.remove();
      front.style.clipPath = "";
    },
  };
}
