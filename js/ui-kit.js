/* کامپوننت‌های مشترک UI — مودال، تایید حذف، کمک‌کننده‌ی فرم */
(function (global) {
  function openModal(opts) {
    var backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML =
      '<div class="modal" role="dialog">' +
      '<div class="modal-header"><h3>' + Utils.escapeHtml(opts.title) + '</h3>' +
      '<button class="btn ghost icon-only" data-close>✕</button></div>' +
      '<div class="modal-body"></div>' +
      (opts.footer ? '<div class="modal-footer"></div>' : '') +
      '</div>';
    document.body.appendChild(backdrop);
    backdrop.querySelector('.modal-body').appendChild(opts.body);
    if (opts.footer) backdrop.querySelector('.modal-footer').appendChild(opts.footer);

    function close() {
      backdrop.classList.remove('show');
      setTimeout(function () { backdrop.remove(); }, 150);
    }
    backdrop.querySelector('[data-close]').onclick = close;
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) close(); });
    document.addEventListener('keydown', function escHandler(e) {
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', escHandler); }
    });
    requestAnimationFrame(function () { backdrop.classList.add('show'); });
    return { close: close, el: backdrop };
  }

  function confirmDialog(message, onConfirm) {
    var body = document.createElement('div');
    body.innerHTML = '<p class="muted" style="margin:0">' + Utils.escapeHtml(message) + '</p>';
    var footer = document.createElement('div');
    var cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn ghost'; cancelBtn.textContent = 'انصراف';
    var okBtn = document.createElement('button');
    okBtn.className = 'btn danger'; okBtn.textContent = 'حذف کن';
    footer.appendChild(cancelBtn); footer.appendChild(okBtn);
    var modal = openModal({ title: 'تایید حذف', body: body, footer: footer });
    cancelBtn.onclick = modal.close;
    okBtn.onclick = function () { modal.close(); onConfirm(); };
  }

  /** ساخت سریع یه فرم از روی تعریف فیلدها */
  function buildForm(fields, values) {
    values = values || {};
    var form = document.createElement('div');
    fields.forEach(function (f) {
      var wrap = document.createElement('div');
      wrap.className = 'field';
      var label = document.createElement('label');
      label.textContent = f.label;
      wrap.appendChild(label);
      var input;
      if (f.type === 'select') {
        input = document.createElement('select');
        input.className = 'input';
        (f.options || []).forEach(function (o) {
          var opt = document.createElement('option');
          opt.value = o.value; opt.textContent = o.label;
          if (values[f.name] === o.value) opt.selected = true;
          input.appendChild(opt);
        });
      } else if (f.type === 'textarea') {
        input = document.createElement('textarea');
        input.className = 'input';
        input.rows = f.rows || 2;
        input.value = values[f.name] || '';
      } else {
        input = document.createElement('input');
        input.className = 'input' + (f.type === 'number' ? ' num-input' : '');
        input.type = f.type === 'number' ? 'text' : (f.type || 'text');
        input.value = values[f.name] !== undefined && values[f.name] !== null ? values[f.name] : (f.default || '');
        if (f.placeholder) input.placeholder = f.placeholder;
      }
      input.dataset.field = f.name;
      input.dataset.ftype = f.type || 'text';
      wrap.appendChild(input);
      if (f.hint) {
        var hint = document.createElement('div');
        hint.className = 'hint' + (f.warn ? ' warn' : '');
        hint.textContent = f.hint;
        wrap.appendChild(hint);
      }
      form.appendChild(wrap);
    });
    return form;
  }

  function readForm(formEl) {
    var out = {};
    formEl.querySelectorAll('[data-field]').forEach(function (input) {
      var name = input.dataset.field, type = input.dataset.ftype;
      var v = input.value;
      if (type === 'number') { v = v === '' ? 0 : parseFloat(v.replace(/,/g, '')); }
      out[name] = v;
    });
    return out;
  }

  global.UI = { openModal: openModal, confirmDialog: confirmDialog, buildForm: buildForm, readForm: readForm };
})(window);
