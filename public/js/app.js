/* Progressive enhancement only: every flow works without this file. */
(function () {
  'use strict';

  // Reveal sections as they enter the viewport.
  var revealTargets = document.querySelectorAll('.reveal');
  if (revealTargets.length) {
    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach(function (element) {
        element.classList.add('is-visible');
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      );
      revealTargets.forEach(function (element) {
        observer.observe(element);
      });
    }
  }

  // Close the mobile menu after a navigation.
  var menu = document.querySelector('.mobile-menu');
  if (menu) {
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.removeAttribute('open');
      });
    });
  }

  // Local preview for uploads, so the studio feels immediate.
  var uploadInput = document.querySelector('[data-upload-input]');
  var uploadPreview = document.querySelector('[data-upload-preview]');
  if (uploadInput && uploadPreview) {
    uploadInput.addEventListener('change', function () {
      var file = uploadInput.files && uploadInput.files[0];
      if (!file) return;
      uploadPreview.textContent = file.name + ' · ' + Math.round(file.size / 1024) + ' KB';
      uploadPreview.classList.add('is-set');
    });
  }
})();
