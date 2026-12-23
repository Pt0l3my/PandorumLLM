if (d && (s.providers || []).length) {
      // to the top box of each of its columns: one straight down, more in a fork, the outer ones turning first so that none crosses another
      const B = Array.from(wrap.querySelectorAll('[data-nb="drop:' + s.id + '"] .netbox')).map(at), top = netMin(B.map(function (p) { return p.t; }));
      const C = B.filter(function (p) { return p.t < top + 4; }).sort(function (p, r) { return p.x - r.x; }), n = C.length, y0 = q.b + q.rim, y1 = top - .5;
      C.forEach(function (c, i) {
        const x = q.x + (i - (n - 1) / 2) * 16, turn = y0 + 14 + 7 * Math.min(i, n - 1 - i);
        drops.push({ from: to, end: "drop:" + s.id, ink: own, pts: Math.abs(c.x - x) < 1 ? [[c.x, y0], [c.x, y1]] : [[x, y0], [x, turn], [c.x, turn], [c.x, y1]] });
      });
    }
