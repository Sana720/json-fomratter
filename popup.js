document.addEventListener('DOMContentLoaded', () => {
  const jsonInput = document.getElementById('json-input');
  const formatBtn = document.getElementById('format-btn');
  const minifyBtn = document.getElementById('minify-btn');
  const clearBtn = document.getElementById('clear-btn');
  const openFullBtn = document.getElementById('open-full-btn');
  const statusBar = document.getElementById('status-bar');
  const statusText = document.getElementById('status-text');

  // Helper to validate and return parsed JSON object or error
  function tryParseJSON(str) {
    if (!str.trim()) {
      return { valid: false, error: 'Empty input' };
    }
    try {
      const obj = JSON.parse(str);
      return { valid: true, data: obj };
    } catch (e) {
      return { valid: false, error: e.message };
    }
  }

  // Helper to update status bar appearance
  function updateStatus(state, message) {
    statusBar.className = 'status-bar';
    if (state === 'valid') {
      statusBar.classList.add('valid');
      statusText.textContent = message || 'Valid JSON';
    } else if (state === 'invalid') {
      statusBar.classList.add('invalid');
      statusText.textContent = message || 'Invalid JSON';
    } else {
      statusText.textContent = message || 'Empty input';
    }
  }

  // Listen to input changes to validate in real-time
  jsonInput.addEventListener('input', () => {
    const check = tryParseJSON(jsonInput.value);
    if (!jsonInput.value.trim()) {
      updateStatus('empty', 'Empty input');
    } else if (check.valid) {
      updateStatus('valid', 'Valid JSON');
    } else {
      updateStatus('invalid', check.error);
    }
  });

  // Format action
  formatBtn.addEventListener('click', () => {
    const check = tryParseJSON(jsonInput.value);
    if (check.valid) {
      jsonInput.value = JSON.stringify(check.data, null, 2);
      updateStatus('valid', 'Formatted successfully');
    } else {
      updateStatus('invalid', check.error);
    }
  });

  // Minify action
  minifyBtn.addEventListener('click', () => {
    const check = tryParseJSON(jsonInput.value);
    if (check.valid) {
      jsonInput.value = JSON.stringify(check.data);
      updateStatus('valid', 'Minified successfully');
    } else {
      updateStatus('invalid', check.error);
    }
  });

  // Clear action
  clearBtn.addEventListener('click', () => {
    jsonInput.value = '';
    updateStatus('empty', 'Empty input');
    jsonInput.focus();
  });

  // Open full dashboard in a new tab
  openFullBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'open-dashboard' });
  });
});
