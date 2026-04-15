const plans = [
  {
    id: '1_month',
    title: '1 месяц',
    price: '299 ₽',
    features: ['До 3 устройств', 'Безлимитный трафик', 'Поддержка 24/7'],
    startParam: 'buy_1m'
  },
  {
    id: '3_months',
    title: '3 месяца',
    price: '799 ₽',
    features: ['До 5 устройств', 'Экономия 11%', 'Быстрые серверы EU/US'],
    startParam: 'buy_3m'
  },
  {
    id: '12_months',
    title: '12 месяцев',
    price: '2490 ₽',
    features: ['До 10 устройств', 'Экономия 30%', 'Приоритетная поддержка'],
    startParam: 'buy_12m'
  }
];

const instructions = {
  ios: `
    <h3>iOS (Streisand / Shadowrocket / Outline)</h3>
    <ol>
      <li>Оплати подписку в Telegram-боте.</li>
      <li>Скопируй выданный ключ/ссылку конфигурации.</li>
      <li>Открой приложение, нажми «Import» и вставь ключ.</li>
      <li>Разреши VPN-профиль и включи соединение.</li>
    </ol>
  `,
  android: `
    <h3>Android (v2rayNG / Hiddify / WireGuard)</h3>
    <ol>
      <li>Получи ключ после оплаты в Telegram.</li>
      <li>Нажми «+» в приложении и импортируй ключ.</li>
      <li>Проверь выбранный сервер и активируй подключение.</li>
      <li>Если скорость низкая — переключись на другой регион.</li>
    </ol>
  `,
  desktop: `
    <h3>Windows / macOS (Hiddify / NekoRay / WireGuard)</h3>
    <ol>
      <li>Скачай клиент и установи его.</li>
      <li>Импортируй конфиг из полученного ключа.</li>
      <li>Включи режим автозапуска при старте системы.</li>
      <li>Проверь IP через любой сервис проверки геолокации.</li>
    </ol>
  `
};

function renderPlans() {
  const root = document.getElementById('plans-grid');
  root.innerHTML = plans
    .map(
      (plan) => `
        <article class="card plan">
          <h3>${plan.title}</h3>
          <p class="price">${plan.price}</p>
          <ul class="features">
            ${plan.features.map((feature) => `<li>• ${feature}</li>`).join('')}
          </ul>
          <a class="btn primary" target="_blank" rel="noopener"
             href="https://t.me/Ozerovpn_bot?start=${plan.startParam}">
            Купить в Telegram
          </a>
        </article>
      `
    )
    .join('');
}

async function requestKey(payload) {
  try {
    const response = await fetch('/api/issue-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error('Backend not available');

    return await response.json();
  } catch {
    return {
      mode: 'demo',
      status: 'issued',
      key: 'vless://demo-key-generated-for-preview',
      message: 'Demo-режим: подключи backend для настоящей выдачи ключей.'
    };
  }
}

function renderResult(data, telegram, paymentId) {
  const result = document.getElementById('result');
  result.classList.remove('hidden');
  result.innerHTML = `
    <h4>Ключ сформирован ✅</h4>
    <p><strong>Telegram:</strong> ${telegram}</p>
    <p><strong>ID заказа:</strong> ${paymentId}</p>
    <p><strong>Статус:</strong> ${data.status}</p>
    <p><strong>Ключ:</strong> <code>${data.key}</code></p>
    <p>${data.message ?? ''}</p>
  `;
}

function bindIssueForm() {
  const form = document.getElementById('issue-form');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);

    const payload = {
      telegram: formData.get('telegram'),
      paymentId: formData.get('paymentId'),
      plan: formData.get('plan')
    };

    const issueData = await requestKey(payload);
    renderResult(issueData, payload.telegram, payload.paymentId);
  });
}

function bindInstructionsTabs() {
  const content = document.getElementById('tab-content');
  const tabs = document.querySelectorAll('.tab');

  content.innerHTML = instructions.ios;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((item) => item.classList.remove('active'));
      tab.classList.add('active');

      const key = tab.getAttribute('data-tab');
      content.innerHTML = instructions[key];
    });
  });
}

renderPlans();
bindIssueForm();
bindInstructionsTabs();
