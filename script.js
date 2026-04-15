const connectBtn = document.getElementById('connect-btn');
const phoneSection = document.getElementById('phone-section');
const phoneForm = document.getElementById('phone-form');
const resultSection = document.getElementById('result');

connectBtn.addEventListener('click', () => {
  phoneSection.classList.remove('hidden');
  phoneSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

function normalizePhone(value) {
  return value.replace(/[^\d+]/g, '');
}

function validatePhone(value) {
  return /^\+\d{10,15}$/.test(value);
}

function pseudoTelegramId(phone) {
  const digits = phone.replace(/\D/g, '');
  return Number(digits.slice(-9));
}

async function issueTrialByPhone(phone) {
  try {
    const response = await fetch('/api/trial-by-phone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });

    if (!response.ok) throw new Error('Backend unavailable');
    return await response.json();
  } catch {
    return {
      mode: 'demo',
      telegramId: pseudoTelegramId(phone),
      trialDays: 2,
      traffic: 'Безлимит',
      key: `vless://trial-2d-${Date.now()}`,
      buyLink: 'https://t.me/Ozerovpn_bot',
      message: 'Demo-режим: подключи backend, чтобы определять Telegram ID по номеру телефона безопасно и точно.'
    };
  }
}

function renderResult(data, phone) {
  resultSection.classList.remove('hidden');
  resultSection.innerHTML = `
    <h2>Бесплатный ключ выдан ✅</h2>
    <p><strong>Номер:</strong> ${phone}</p>
    <p><strong>Telegram ID:</strong> ${data.telegramId}</p>
    <p><strong>Период:</strong> ${data.trialDays} дня</p>
    <p><strong>Трафик:</strong> ${data.traffic}</p>
    <p><strong>Ключ:</strong> <code>${data.key}</code></p>
    <p>${data.message ?? ''}</p>
    <div class="actions">
      <a class="btn primary" href="${data.buyLink ?? 'https://t.me/Ozerovpn_bot'}" target="_blank" rel="noopener">
        Купить ключ в Telegram
      </a>
      <a class="btn ghost" href="https://t.me/Ozerovpn_bot" target="_blank" rel="noopener">
        Открыть @Ozerovpn_bot
      </a>
    </div>
  `;

  resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

phoneForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const rawPhone = new FormData(phoneForm).get('phone');
  const phone = normalizePhone(String(rawPhone));

  if (!validatePhone(phone)) {
    resultSection.classList.remove('hidden');
    resultSection.innerHTML = '<p>Введите корректный номер в международном формате: +79991234567</p>';
    return;
  }

  resultSection.classList.remove('hidden');
  resultSection.innerHTML = '<p>Проверяем номер и выдаём 2-дневный бесплатный ключ...</p>';

  const data = await issueTrialByPhone(phone);
  renderResult(data, phone);
});
