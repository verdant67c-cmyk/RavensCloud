const catalog = [
  { name: 'Llama 3.1 8B', family: 'Meta', description: 'A versatile open model for chat, summarization, and everyday reasoning.', logo: 'L', style: 'llama', size: '8B parameters', hardware: 'L4 · 1 GPU' },
  { name: 'Mistral 7B Instruct', family: 'Mistral AI', description: 'Efficient instruction-following model for assistants and support workflows.', logo: 'M', style: 'mistral', size: '7B parameters', hardware: 'L4 · 1 GPU' },
  { name: 'Qwen2.5 7B', family: 'Qwen', description: 'Strong multilingual and coding capabilities in a compact model.', logo: 'Q', style: 'embed', size: '7B parameters', hardware: 'L4 · 1 GPU' },
  { name: 'nomic-embed-text', family: 'Nomic', description: 'Text embeddings for semantic search and retrieval-augmented generation.', logo: 'E', style: 'embed', size: '137M parameters', hardware: 'CPU · 8 vCPU' },
  { name: 'Phi-3.5 Mini', family: 'Microsoft', description: 'Small language model for fast, cost-conscious text generation.', logo: 'P', style: 'llama', size: '3.8B parameters', hardware: 'L4 · 1 GPU' },
  { name: 'Whisper Large v3', family: 'OpenAI', description: 'Speech recognition and transcription for multilingual audio.', logo: 'W', style: 'mistral', size: '1.5B parameters', hardware: 'L4 · 1 GPU' }
];
const deployments = [
  { model: 'Llama 3.1 8B', endpoint: 'llama-3-1-8b-prod', logo: 'L', style: 'llama', requests: '1.2M', latency: '128ms' },
  { model: 'Mistral 7B Instruct', endpoint: 'mistral-support-bot', logo: 'M', style: 'mistral', requests: '842K', latency: '156ms' },
  { model: 'nomic-embed-text', endpoint: 'nomic-embeddings', logo: 'E', style: 'embed', requests: '386K', latency: '42ms' }
];
let keys = [
  { name: 'production-app', created: 'Created Oct 20, 2024', value: 'rc_live_••••••••••••••••4f2a' },
  { name: 'staging', created: 'Created Oct 12, 2024', value: 'rc_test_••••••••••••••••9c1b' }
];
const $ = (selector, root = document) => root.querySelector(selector);
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const toast = (message) => {
  const element = $('#toast');
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove('show'), 2600);
};
function renderDeployments() {
  const html = deployments.map(item => `<tr><td><div class="model-cell"><span class="model-logo ${item.style}">${item.logo}</span><span><strong>${item.model}</strong><small>${item.endpoint}</small></span></div></td><td><span class="status"><i></i>Running</span></td><td>${item.requests}</td><td>${item.latency}</td><td><button class="row-menu" aria-label="${item.endpoint} options">···</button></td></tr>`).join('');
  $('#deployment-rows').innerHTML = html;
  $('#all-deployment-rows').innerHTML = html;
  $('#metric-endpoints').textContent = deployments.length;
  $('#deployment-count').textContent = deployments.length;
}
function renderCatalog() {
  $('#catalog-grid').innerHTML = catalog.map(item => `<article class="catalog-card"><div class="catalog-top"><span class="model-logo ${item.style}">${item.logo}</span><strong>${item.name}</strong></div><p>${item.description}</p><div class="catalog-meta"><span>${item.size}</span><span>${item.hardware}</span></div><button class="button button-outline catalog-deploy" data-model="${item.name}">Deploy model <span>→</span></button></article>`).join('');
}
function renderKeys() {
  $('#key-list').innerHTML = keys.map(key => `<div class="key-row"><span class="key-symbol">⌘</span><span class="key-detail"><strong>${escapeHtml(key.name)}</strong><small>${key.created}</small></span><code class="key-value">${key.value}</code></div>`).join('');
}
function navigate(page) {
  const validPage = document.getElementById(`page-${page}`) ? page : 'overview';
  document.querySelectorAll('.page-section').forEach(section => section.classList.toggle('hidden', section.id !== `page-${validPage}`));
  document.querySelectorAll('.nav-link[data-page]').forEach(link => link.classList.toggle('active', link.dataset.page === validPage));
  $('#breadcrumb-page').textContent = validPage === 'api-keys' ? 'API keys' : validPage === 'models' ? 'Model catalog' : validPage[0].toUpperCase() + validPage.slice(1);
  history.replaceState(null, '', `#${validPage}`);
}
function openDeploy(model) {
  if (model) $('#model-select').value = model;
  $('#deploy-dialog').showModal();
}
document.addEventListener('click', event => {
  const pageLink = event.target.closest('[data-page]');
  if (pageLink) {
    event.preventDefault();
    navigate(pageLink.dataset.page);
  }
  if (event.target.closest('[data-open-deploy]')) openDeploy();
  const cardDeploy = event.target.closest('.catalog-deploy');
  if (cardDeploy) openDeploy(cardDeploy.dataset.model);
});
$('#deploy-form').addEventListener('submit', event => {
  if (event.submitter?.value === 'cancel') return;
  event.preventDefault();
  const model = $('#model-select').value;
  const endpoint = $('#endpoint-name').value.trim();
  if (deployments.some(item => item.endpoint === endpoint)) {
    $('#endpoint-name').setCustomValidity('An endpoint with this name already exists.');
    $('#endpoint-name').reportValidity();
    return;
  }
  $('#endpoint-name').setCustomValidity('');
  deployments.unshift({ model, endpoint, logo: model[0], style: 'llama', requests: '0', latency: '—' });
  renderDeployments();
  $('#deploy-dialog').close();
  event.target.reset();
  toast(`${endpoint} added as a demo endpoint`);
});
$('#endpoint-name').addEventListener('input', event => event.target.setCustomValidity(''));
$('#create-key').addEventListener('click', () => {
  const name = window.prompt('Name this sample API key (for example: development):');
  if (!name?.trim()) return;
  keys.unshift({ name: name.trim(), created: 'Just now', value: 'rc_demo_••••••••••••••••••••' });
  renderKeys();
  toast('Sample key added. This is not a real credential.');
});
document.addEventListener('click', event => {
  if (event.target.closest('.row-menu')) toast('Deployment options are available in the full product.');
});
renderDeployments();
renderCatalog();
renderKeys();
const initialPage = location.hash.slice(1);
if (initialPage && document.getElementById(`page-${initialPage}`)) navigate(initialPage);
