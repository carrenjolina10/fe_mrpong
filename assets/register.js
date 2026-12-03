(function () {
    var $ = function (id) { return document.getElementById(id); };
    var form = $('regForm'), agree = $('agree'), modal = $('tncModal'), lastFocus = null;
    var rules = {
        name: function (v) { return v.trim().length > 1; },
        email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); },
        password: function (v) { return v.length >= 8; },
        confirm: function (v) { return v !== '' && v === $('password').value; }
    };
    var ids = Object.keys(rules);

    /* Show / hide password */
    var eye = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
    var eyeOff = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
    document.querySelectorAll('.toggle').forEach(function (b) {
        b.innerHTML = eye;
        b.addEventListener('click', function () {
            var input = $(b.dataset.target), show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            b.innerHTML = show ? eyeOff : eye;
            b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        });
    });

    /* Validation, strength meter, completion bar */
    function check(id, force) {
        var el = $(id), f = el.closest('.field'), ok = rules[id](el.value);
        f.classList.toggle('valid', ok);
        f.classList.toggle('invalid', !ok && (force || el.dataset.touched === '1'));
        return ok;
    }
    function strength() {
        var v = $('password').value, r = { len: v.length >= 8, num: /\d/.test(v), up: /[A-Z]/.test(v) };
        document.querySelectorAll('.reqs li').forEach(function (li) { li.classList.toggle('ok', r[li.dataset.r]); });
        var s = v ? [r.len, r.num, r.up, /[^A-Za-z0-9]/.test(v)].filter(Boolean).length : 0;
        if (!r.len) s = Math.min(s, 1);
        $('meter').dataset.s = s;
        $('strength').textContent = ['Use 8+ characters', 'Weak', 'Fair', 'Good', 'Strong'][s];
    }
    function progress() {
        var n = ids.filter(function (id) { return rules[id]($(id).value); }).length + (agree.checked ? 1 : 0);
        $('bar').style.width = (n / 5 * 100) + '%';
    }
    function checkAgree() {
        var ok = agree.checked;
        $('checkWrap').classList.toggle('invalid', !ok);
        $('err-agree').style.display = ok ? 'none' : 'block';
        return ok;
    }
    ids.forEach(function (id) {
        var el = $(id);
        el.addEventListener('blur', function () { el.dataset.touched = '1'; check(id); });
        el.addEventListener('input', function () {
            check(id);
            if (id === 'password') { strength(); if ($('confirm').value) check('confirm'); }
            progress();
        });
    });
    agree.addEventListener('change', function () { checkAgree(); progress(); });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var results = ids.map(function (id) { return check(id, true); });
        results.push(checkAgree());
        if (!results.every(Boolean)) {
            var bad = form.querySelector('.field.invalid input');
            (bad || agree).focus();
            return;
        }
        var b = $('submit');
        b.classList.add('loading');
        /* TODO: ganti setTimeout ini dengan request ke backend, mis. fetch('/api/register', {...}) */
        sessionStorage.setItem('mrpong_signup', JSON.stringify({ name: $('name').value.trim(), email: $('email').value.trim() }));
        setTimeout(function () {
            b.classList.remove('loading'); b.classList.add('done'); b.textContent = 'Account created';
            setTimeout(function () { location.href = 'hand_preference.html'; }, 700);
        }, 1200);
    });

    /* Terms & Conditions modal */
    var body = $('tncBody');
    function openModal() {
        lastFocus = document.activeElement;
        modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        body.scrollTop = 0; $('tncBar').style.width = '0';
        $('closeTnc').focus();
    }
    function closeModal() {
        modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
    }
    body.addEventListener('scroll', function () {
        var max = body.scrollHeight - body.clientHeight;
        $('tncBar').style.width = (max > 0 ? body.scrollTop / max * 100 : 100) + '%';
    });
    $('openTnc').addEventListener('click', function (e) { e.preventDefault(); openModal(); });
    $('closeTnc').addEventListener('click', closeModal);
    $('acceptTnc').addEventListener('click', function () { agree.checked = true; checkAgree(); progress(); closeModal(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
    $('err-agree').style.display = 'none';
})();