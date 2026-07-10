const form = document.getElementById('loginForm');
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

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();

    if (!res.ok) {
      showError(data.error || 'Sign in failed');
      return;
    }

    window.location.href = 'dashboard.html';
  } catch (err) {
    showError('Could not reach the server. Is it running?');
  }
});

// If already signed in, skip straight to the dashboard
(async () => {
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (data.loggedIn) window.location.href = 'dashboard.html';
  } catch (err) { /* ignore */ }
})();
