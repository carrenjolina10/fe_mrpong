(function () {
    var NEXT_PAGE = 'home.html';   // tujuan setelah Complete Registration (ubah sesuai alur Anda)
    var REQUIRE_SIGNUP = true;     // false = halaman ini boleh dibuka langsung (untuk testing)
    var KEY = 'mrpong_signup';     // diisi oleh register.js setelah Sign Up berhasil

    var data = null;
    try { data = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
    if (REQUIRE_SIGNUP && !data) { location.replace('register.html'); return; }

    var form = document.getElementById('handForm');
    var err = document.getElementById('handErr');
    var btn = document.getElementById('completeBtn');
    var choices = form.querySelector('.choices');

    form.addEventListener('change', function () { err.classList.remove('show'); });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var picked = form.querySelector('input[name="hand"]:checked');
        if (!picked) {
            err.classList.add('show');
            choices.classList.remove('shake'); void choices.offsetWidth; choices.classList.add('shake');
            return;
        }
        btn.classList.add('loading');
        /* TODO: kirim ke backend, mis. fetch('/api/register', { body: JSON.stringify({ name: data.name, email: data.email, hand: picked.value }) }) */
        setTimeout(function () {
            sessionStorage.removeItem(KEY);
            btn.classList.remove('loading'); btn.classList.add('done'); btn.textContent = 'Welcome to Mr. Pong!';
            setTimeout(function () { location.href = NEXT_PAGE; }, 800);
        }, 1000);
    });
})();