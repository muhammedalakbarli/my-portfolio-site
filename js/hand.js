/* Fingerspelling hand: "salam" in the Azerbaijani Sign Language alphabet.
   Landmarks: AzSLD Fingerspelling (Zenodo 14222948, CC BY 4.0), extracted
   with MediaPipe Hands in the Chevir project. Confidence = Chevir model. */
(function () {
  'use strict';
  var svg = document.getElementById('hand');
  if (!svg) return;

  var POSES = {"s":[[-0.0398,0.0879],[-0.0034,0.0713],[0.0253,0.0587],[0.0513,0.0419],[0.0775,0.0288],[0.019,0.0001],[0.0352,-0.0267],[0.0521,-0.0428],[0.0689,-0.054],[0.0007,-0.0063],[0.0249,-0.0368],[0.0406,-0.052],[0.0667,-0.0632],[-0.0115,-0.002],[0.004,-0.03],[0.0263,-0.0447],[0.0509,-0.0573],[-0.0278,0.0113],[-0.0132,-0.0111],[0.0058,-0.0325],[0.0238,-0.0465]],"a":[[-0.0209,0.0763],[0.0134,0.0638],[0.0441,0.043],[0.0571,0.0153],[0.0423,-0.0111],[0.0279,-0.0001],[0.0305,-0.0072],[0.0302,0.0081],[0.0244,0.0189],[0.0022,-0.0051],[0.0103,-0.0123],[0.0114,0.0186],[0.0098,0.0172],[-0.019,-0.0031],[-0.0121,-0.0063],[-0.0085,0.0178],[-0.0105,0.0231],[-0.0418,0.0078],[-0.0354,0.0009],[-0.0276,0.0159],[-0.0321,0.024]],"l":[[0.0173,-0.0614],[0.0394,-0.0382],[0.0285,-0.0144],[0.0166,0.0072],[0.0078,0.0191],[0.018,0.0015],[0.02,0.025],[0.0162,0.0516],[0.0119,0.0748],[0.0023,0.0007],[-0.0082,0.0297],[-0.012,0.0616],[-0.0155,0.0966],[-0.012,-0.0004],[-0.0071,0.0101],[-0.0023,0.0116],[0.0008,0.0078],[-0.0142,-0.0088],[-0.0119,0.0042],[-0.0074,0.011],[-0.0075,0.0073]],"m":[[0.0076,-0.0566],[0.0248,-0.026],[0.0174,-0.0104],[0.0091,0.0058],[-0.0003,0.0187],[0.0142,0.0035],[0.007,0.0261],[0.0022,0.0525],[0.003,0.0723],[0.0023,-0.0006],[-0.0027,0.0271],[-0.0016,0.0584],[-0.0069,0.087],[-0.0081,-0.0001],[-0.0163,0.0213],[-0.0256,0.0508],[-0.0281,0.0737],[-0.0173,-0.0049],[-0.0198,0.012],[-0.0239,0.0224],[-0.0211,0.0171]]};
  var CONF = { s: 0.96, a: 1.00, l: 1.00, m: 0.56 };
  var WORD = ['s', 'a', 'l', 'a', 'm'];
  var BONES = [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]];
  var TIPS = { 4: 1, 8: 1, 12: 1, 16: 1, 20: 1 };
  var NS = 'http://www.w3.org/2000/svg';
  var CX = 200, CY = 192, BOX = 330;

  // one scale for every letter so the hand keeps its size
  var extent = 0;
  Object.keys(POSES).forEach(function (k) {
    var xs = POSES[k].map(function (p) { return p[0]; });
    var ys = POSES[k].map(function (p) { return p[1]; });
    extent = Math.max(extent, Math.max.apply(null, xs) - Math.min.apply(null, xs), Math.max.apply(null, ys) - Math.min.apply(null, ys));
  });
  var SC = BOX / extent;
  var P = {};
  Object.keys(POSES).forEach(function (k) {
    var pts = POSES[k];
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var mx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2;
    var my = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
    P[k] = pts.map(function (p) { return [CX + (p[0] - mx) * SC, CY + (p[1] - my) * SC]; });
  });

  function el(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var a in attrs) n.setAttribute(a, attrs[a]);
    return n;
  }
  svg.appendChild(el('path', { class: 'cross', d: 'M200 40V352M44 196H356' }));
  var glow = svg.appendChild(el('path', { class: 'bones-glow' }));
  var bones = svg.appendChild(el('path', { class: 'bones' }));
  var joints = [];
  for (var i = 0; i < 21; i++) {
    joints.push(svg.appendChild(el('circle', { class: TIPS[i] ? 'tip' : 'joint', r: TIPS[i] ? 5.2 : 3.6 })));
  }

  var letters = document.querySelectorAll('.spell li');
  var confOut = document.getElementById('hand-conf');

  function draw(pts) {
    var d = '';
    BONES.forEach(function (b) {
      d += 'M' + b.map(function (j) { return pts[j][0].toFixed(1) + ' ' + pts[j][1].toFixed(1); }).join('L');
    });
    glow.setAttribute('d', d);
    bones.setAttribute('d', d);
    for (var j = 0; j < 21; j++) {
      joints[j].setAttribute('cx', pts[j][0].toFixed(1));
      joints[j].setAttribute('cy', pts[j][1].toFixed(1));
    }
  }
  function mark(idx) {
    for (var k = 0; k < letters.length; k++) letters[k].classList.toggle('on', k === idx);
    if (confOut) confOut.textContent = CONF[WORD[idx]].toFixed(2);
  }
  function lerp(a, b, t) {
    return a.map(function (p, j) { return [p[0] + (b[j][0] - p[0]) * t, p[1] + (b[j][1] - p[1]) * t]; });
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  draw(P[WORD[0]]);
  mark(0);
  if (still) return;

  var HOLD = 1500, MOVE = 560, STEP = HOLD + MOVE;
  var idx = 0, start = null, running = true, raf = 0;

  function frame(now) {
    if (start === null) start = now;
    var t = now - start;
    if (t >= STEP) {
      idx = (idx + 1) % WORD.length;
      start = now; t = 0;
      mark(idx);
    }
    if (t > HOLD) {
      var next = WORD[(idx + 1) % WORD.length];
      draw(lerp(P[WORD[idx]], P[next], ease((t - HOLD) / MOVE)));
    } else if (t < 32) {
      draw(P[WORD[idx]]);
    }
    if (running) raf = requestAnimationFrame(frame);
  }
  function play() { if (!running) { running = true; start = null; raf = requestAnimationFrame(frame); } }
  function pause() { running = false; cancelAnimationFrame(raf); draw(P[WORD[idx]]); }

  raf = requestAnimationFrame(frame);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : pause(); }).observe(svg);
  }
  document.addEventListener('visibilitychange', function () { document.hidden ? pause() : play(); });
})();
