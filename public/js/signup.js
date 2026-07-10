const form = document.getElementById('signupForm');
const errorMsg = document.getElementById('errorMsg');

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.add('show');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMsg.classList.remove('show');

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const openingBalanceRaw = document.getElementById('openingBalance').value;

  if (password !== confirmPassword) {
    showError('Passwords do not match');
    return;
  }

  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        password,
        openingBalance: openingBalanceRaw === '' ? 0 : Number(openingBalanceRaw)
      })
    });
    const data = await res.json();

    if (!res.ok) {
      showError(data.error || 'Could not create account');
      return;
    }

    window.location.href = 'dashboard.html';
  } catch (err) {
    showError('Could not reach the server. Is it running?');
  }
});
