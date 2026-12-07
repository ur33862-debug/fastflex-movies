(() => {
  const style = document.createElement('style');
  style.textContent = `
    .account-button{border:1px solid #343b4e;background:#171c2b;color:#f4f5f9;border-radius:999px;padding:9px 14px;font:600 13px 'DM Sans',sans-serif;cursor:pointer;margin-left:8px}
    .account-button:hover{border-color:#a8f06a;color:#a8f06a}.account-overlay{position:fixed;inset:0;z-index:1000;background:#05070bd9;display:grid;place-items:center;padding:20px}
    .account-card{position:relative;width:min(100%,430px);background:#111522;border:1px solid #30364a;border-radius:20px;padding:30px;color:#f4f5f9;box-shadow:0 24px 80px #0009;font-family:'DM Sans',sans-serif}
    .account-card h2{margin:8px 0}.account-card p{color:#a6aec0;line-height:1.55}.account-card label{display:block;margin:14px 0 6px;font-size:13px;color:#cbd0dc}
    .account-card input{width:100%;padding:12px;border:1px solid #343b4e;border-radius:10px;background:#090b12;color:#fff}.account-card button{cursor:pointer}
    .account-card .account-submit{width:100%;padding:12px;border:0;border-radius:10px;background:#a8f06a;color:#111522;font-weight:700;margin-top:18px}
    .account-card .account-close{position:absolute;right:16px;top:10px;border:0;background:none;color:#fff;font-size:28px}.account-card .account-switch{border:0;background:none;color:#a8f06a;padding:12px 0}.account-card [role=status]{min-height:20px;font-size:13px;color:#a8f06a}
    .account-email{font-size:12px;color:#a8f06a;margin-left:8px}
  `;
  document.head.append(style);

  const config = window.FASTFLEX_AUTH_CONFIG || {};
  let client = null;
  let mode = 'signin';
  let overlay;
  const topActions = document.querySelector('.top-actions');
  if (!topActions) return;

  const accountButton = document.createElement('button');
  accountButton.className = 'account-button';
  accountButton.type = 'button';
  accountButton.textContent = 'Sign in';
  accountButton.setAttribute('aria-label', 'Sign in or create an account');
  topActions.prepend(accountButton);

  function loadSupabase() {
    if (window.supabase?.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Could not load the authentication library.'));
      document.head.append(script);
    });
  }

  async function getClient() {
    if (client) return client;
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      throw new Error('Authentication is not configured yet. Add your Supabase project URL and anon key to supabase-config.js.');
    }
    await loadSupabase();
    client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
    client.auth.onAuthStateChange((_event, session) => updateAccount(session?.user || null));
    const { data } = await client.auth.getSession();
    updateAccount(data.session?.user || null);
    return client;
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'account-overlay';
    overlay.hidden = true;
    overlay.innerHTML = `<section class="account-card" role="dialog" aria-modal="true" aria-labelledby="accountHeading">
      <button class="account-close" type="button" aria-label="Close">×</button>
      <span class="eyebrow">FAST FLEX MOVIES</span><h2 id="accountHeading">Welcome back</h2>
      <p class="account-description">Sign in to your account, or create one to get started.</p>
      <form><label for="accountEmail">Email</label><input id="accountEmail" type="email" autocomplete="email" required>
      <label for="accountPassword">Password</label><input id="accountPassword" type="password" autocomplete="current-password" minlength="8" required>
      <button class="account-submit" type="submit">Sign in</button></form>
      <button class="account-switch" type="button">New here? Create an account</button><p class="account-status" role="status" aria-live="polite"></p>
    </section>`;
    document.body.append(overlay);
    overlay.querySelector('.account-close').addEventListener('click', () => { overlay.hidden = true; });
    overlay.addEventListener('click', event => { if (event.target === overlay) overlay.hidden = true; });
    overlay.querySelector('.account-switch').addEventListener('click', () => { mode = mode === 'signin' ? 'signup' : 'signin'; renderMode(); });
    overlay.querySelector('form').addEventListener('submit', submitForm);
    return overlay;
  }

  function renderMode() {
    const card = ensureOverlay().querySelector('.account-card');
    card.querySelector('#accountHeading').textContent = mode === 'signin' ? 'Welcome back' : 'Create your account';
    card.querySelector('.account-description').textContent = mode === 'signin' ? 'Sign in to your Fast Flex Movies account.' : 'Create an account with your email and a password of at least 8 characters.';
    card.querySelector('.account-submit').textContent = mode === 'signin' ? 'Sign in' : 'Create account';
    card.querySelector('.account-switch').textContent = mode === 'signin' ? 'New here? Create an account' : 'Already registered? Sign in';
    card.querySelector('.account-status').textContent = '';
  }

  function updateAccount(user) {
    accountButton.textContent = user ? 'Account' : 'Sign in';
    accountButton.title = user ? `Signed in as ${user.email}` : 'Sign in or create an account';
    let email = document.querySelector('.account-email');
    if (user && !email) {
      email = document.createElement('span'); email.className = 'account-email'; email.textContent = user.email || 'Signed in'; topActions.insertBefore(email, accountButton.nextSibling);
    } else if (email && !user) email.remove();
    if (overlay && user) {
      const card = overlay.querySelector('.account-card');
      card.querySelector('#accountHeading').textContent = 'You’re signed in';
      card.querySelector('.account-description').textContent = `Signed in as ${user.email}. Your watchlist currently stays on this device.`;
      card.querySelector('form').hidden = true;
      card.querySelector('.account-switch').textContent = 'Sign out';
      card.querySelector('.account-switch').onclick = async () => {
        try { const sb = await getClient(); const { error } = await sb.auth.signOut(); if (error) throw error; overlay.hidden = true; }
        catch (error) { card.querySelector('.account-status').textContent = error.message; }
      };
    } else if (overlay) {
      overlay.querySelector('form').hidden = false;
      overlay.querySelector('.account-switch').onclick = () => { mode = mode === 'signin' ? 'signup' : 'signin'; renderMode(); };
      renderMode();
    }
  }

  async function submitForm(event) {
    event.preventDefault();
    const card = overlay.querySelector('.account-card');
    const status = card.querySelector('.account-status');
    const submit = card.querySelector('.account-submit');
    status.textContent = 'Please wait…'; submit.disabled = true;
    try {
      const sb = await getClient();
      const email = card.querySelector('#accountEmail').value.trim();
      const password = card.querySelector('#accountPassword').value;
      const result = mode === 'signin'
        ? await sb.auth.signInWithPassword({ email, password })
        : await sb.auth.signUp({ email, password });
      if (result.error) throw result.error;
      if (mode === 'signup' && !result.data.session) status.textContent = 'Check your email to confirm your account, then sign in.';
      else { status.textContent = 'You are signed in.'; setTimeout(() => { if (overlay) overlay.hidden = true; }, 700); }
    } catch (error) { status.textContent = error.message || 'Authentication failed. Please try again.'; }
    finally { submit.disabled = false; }
  }

  accountButton.addEventListener('click', async () => {
    ensureOverlay(); overlay.hidden = false;
    try { await getClient(); }
    catch (error) { overlay.querySelector('.account-status').textContent = error.message; }
    renderMode();
  });
})();
