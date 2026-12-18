/* Contact form, delivered through EmailJS to the same inbox as the email link. */
(function () {
  'use strict';
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var btn = form.querySelector('button[type="submit"]');
  var ready = false;

  function show(kind, key) {
    status.className = 'form-status ' + kind;
    status.setAttribute('data-i18n', key);
    status.textContent = t(key);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!window.emailjs) { show('err', 'contact.error'); return; }
    if (!ready) { emailjs.init({ publicKey: 'Ra3x9rfxclqNF0X6m' }); ready = true; }
    btn.disabled = true;
    btn.textContent = t('contact.sending');
    emailjs.send('service_x6tal99', 'template_dko1ikk', {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      subject: form.elements.subject.value.trim() || 'Portfolio contact',
      message: form.elements.message.value.trim(),
    }).then(function () {
      form.reset();
      show('ok', 'contact.sent');
    }, function (err) {
      console.error(err);
      show('err', 'contact.error');
    }).then(function () {
      btn.disabled = false;
      btn.textContent = t('contact.send');
    });
  });
})();
