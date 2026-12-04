(() => {
  const field = document.getElementById('password');
  const toggle = document.getElementById('passwordToggle');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const show = field.type === 'password';
    field.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'پنهان' : 'نمایش';
    toggle.setAttribute('aria-pressed', String(show));
  });
})();
