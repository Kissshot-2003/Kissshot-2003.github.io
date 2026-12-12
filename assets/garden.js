/* 数字花园：标签筛选（无 JS 时全部显示） */
(function () {
  'use strict';

  var filter = document.getElementById('gardenFilter');
  if (!filter) return;

  var buttons = Array.prototype.slice.call(filter.querySelectorAll('button[data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.note-card[data-tags]'));
  var beds = Array.prototype.slice.call(document.querySelectorAll('.garden-bed'));
  var empty = document.getElementById('gardenEmpty');
  var active = 'all';

  filter.removeAttribute('hidden');

  function apply(tag, updateHash) {
    active = tag || 'all';
    var shown = 0;

    cards.forEach(function (card) {
      var tags = (card.getAttribute('data-tags') || '').split(/\s+/);
      var on = active === 'all' || tags.indexOf(active) !== -1;
      card.hidden = !on;
      if (on) shown++;
    });

    beds.forEach(function (bed) {
      bed.hidden = bed.querySelectorAll('.note-card:not([hidden])').length === 0;
    });

    buttons.forEach(function (b) {
      var on = b.getAttribute('data-filter') === active;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (empty) empty.hidden = shown !== 0;

    if (updateHash) {
      var hash = active === 'all' ? '' : '#tag-' + encodeURIComponent(active);
      try { history.replaceState(null, '', location.pathname + location.search + hash); } catch (e) {}
    }
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { apply(b.getAttribute('data-filter'), true); });
  });

  function fromHash() {
    var m = location.hash.match(/^#tag-(.+)$/);
    apply(m ? decodeURIComponent(m[1]) : 'all', false);
  }

  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
