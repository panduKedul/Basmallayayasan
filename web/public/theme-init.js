// Dimuat sinkron di <head> agar tema tidak berkedip. Berkas luar supaya CSP tidak perlu 'unsafe-inline'.
(function () {
  try {
    var t = localStorage.getItem('tema');
    if (t === 'gelap' || t === 'terang') document.documentElement.setAttribute('data-tema', t);
  } catch (e) {}
})();
