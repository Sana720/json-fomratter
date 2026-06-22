// JSON Parser & Mock DevTools Workspace Engine

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const jsonInput = document.getElementById('json-input');
  const lineNumbers = document.getElementById('line-numbers');
  const editorDetails = document.getElementById('editor-details');
  const validationBar = document.getElementById('validation-bar');
  const validationMessage = document.getElementById('validation-message');
  
  const formatBtn = document.getElementById('format-btn');
  const minifyBtn = document.getElementById('minify-btn');
  const clearBtn = document.getElementById('clear-btn');
  const loadSampleBtn = document.getElementById('load-sample-btn');
  
  const indentSelect = document.getElementById('indent-select');
  
  // Tab elements
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const copyBtn = document.getElementById('copy-btn');
  const downloadBtn = document.getElementById('download-btn');
  
  // Filter/Query elements
  const filterBar = document.getElementById('filter-bar');
  const queryInput = document.getElementById('query-input');
  const queryStatus = document.getElementById('query-status');
  
  // Tree container
  const treeContainer = document.getElementById('tree-container');
  const rawOutput = document.getElementById('raw-output');
  
  // History elements
  const historyToggleBtn = document.getElementById('history-toggle-btn');
  const historyBadge = document.getElementById('history-badge');
  const historySidebar = document.getElementById('history-sidebar');
  const historyCloseBtn = document.getElementById('history-close-btn');
  const historyList = document.getElementById('history-list');
  const clearHistoryBtn = document.getElementById('clear-history-btn');

  // Mock generator elements
  const mockTemplateSelect = document.getElementById('mock-template-select');
  const mockCount = document.getElementById('mock-count');
  const mockSchemaEditor = document.getElementById('mock-schema-editor');
  const generateMockBtn = document.getElementById('generate-mock-btn');

  // State
  let parsedJsonData = null;
  let activeTabId = 'tree-tab';

  // Sample JSON Data
  const sampleJson = {
    "status": "success",
    "meta": {
      "page": 1,
      "limit": 10,
      "totalItems": 150
    },
    "items": [
      {
        "id": 101,
        "name": "Alex Mercer",
        "email": "alex.m@example.com",
        "isActive": true,
        "roles": ["Admin", "Developer"],
        "profile": {
          "salary": 75000,
          "joinDate": "2024-03-15T09:30:00Z"
        }
      },
      {
        "id": 102,
        "name": "Sarah Connor",
        "email": "sconnor@example.com",
        "isActive": false,
        "roles": ["Viewer"],
        "profile": {
          "salary": 45000,
          "joinDate": "2025-01-10T14:15:00Z"
        }
      },
      {
        "id": 103,
        "name": "Bruce Wayne",
        "email": "bruce@waynecorp.com",
        "isActive": true,
        "roles": ["Moderator", "Viewer"],
        "profile": {
          "salary": 999000,
          "joinDate": "2023-08-20T10:00:00Z"
        }
      }
    ],
    "version": "v1.2.0"
  };

  // Mock Generators templates
  const mockTemplates = {
    users: {
      "id": "index",
      "name": "name",
      "email": "email",
      "role": "choose|Admin|Editor|Viewer",
      "status": "choose|Active|Inactive",
      "date": "date"
    },
    products: {
      "id": "index",
      "name": "choose|iPhone 15|MacBook Pro|AirPods Max|Sony WH-1000XM5|iPad Air",
      "price": "number|99-1499",
      "stock": "number|0-250",
      "category": "choose|Electronics|Audio|Computers"
    },
    orders: {
      "orderNo": "number|10000-99999",
      "customerName": "name",
      "amount": "number|10-500",
      "status": "choose|Shipped|Processing|Pending|Cancelled",
      "date": "date"
    },
    custom: {
      "id": "index",
      "name": "name",
      "value": "number|10-100"
    }
  };

  // Name arrays for mock generator
  const firstNames = ["James", "John", "Robert", "Michael", "William", "David", "Richard", "Joseph", "Thomas", "Charles", "Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan", "Jessica", "Sarah", "Karen"];
  const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"];

  // ==========================================
  // Editor & Line Numbers
  // ==========================================

  // Scroll sync
  jsonInput.addEventListener('scroll', () => {
    lineNumbers.scrollTop = jsonInput.scrollTop;
  });

  // Line count / details sync
  function updateEditorDetails() {
    const text = jsonInput.value;
    const lines = text.split('\n');
    const lineCount = lines.length;
    const size = new Blob([text]).size;
    
    // Format size
    let sizeStr = `${size} B`;
    if (size > 1024) {
      sizeStr = `${(size / 1024).toFixed(2)} KB`;
    }

    editorDetails.textContent = `Lines: ${lineCount} | Size: ${sizeStr}`;

    // Update lines column
    let linesHtml = '';
    for (let i = 1; i <= lineCount; i++) {
      linesHtml += `<div>${i}</div>`;
    }
    lineNumbers.innerHTML = linesHtml;
  }

  jsonInput.addEventListener('input', () => {
    updateEditorDetails();
    validateJSON(false); // Validate silently on type
  });

  // ==========================================
  // JSON Validation
  // ==========================================

  function validateJSON(explicitAlert = false) {
    const rawVal = jsonInput.value;
    
    if (!rawVal.trim()) {
      parsedJsonData = null;
      setValidationState('empty', 'Ready');
      queryInput.disabled = true;
      return false;
    }

    try {
      parsedJsonData = JSON.parse(rawVal);
      setValidationState('valid', 'Valid JSON');
      queryInput.disabled = false;
      
      // Update viewer tab contents
      renderActiveTabOutput();
      return true;
    } catch (err) {
      parsedJsonData = null;
      queryInput.disabled = true;
      setValidationState('invalid', err.message);
      
      if (explicitAlert) {
        // Find line number from error if possible
        console.error("JSON Error details:", err);
      }
      return false;
    }
  }

  function setValidationState(state, message) {
    validationBar.className = 'panel-footer';
    if (state === 'valid') {
      validationBar.classList.add('valid');
      validationMessage.textContent = message;
    } else if (state === 'invalid') {
      validationBar.classList.add('invalid');
      validationMessage.textContent = message;
    } else {
      validationMessage.textContent = message;
    }
  }

  // ==========================================
  // Format / Minify / Clear / Sample Actions
  // ==========================================

  formatBtn.addEventListener('click', () => {
    if (validateJSON(true)) {
      const indent = indentSelect.value;
      const spacing = indent === 'tab' ? '\t' : parseInt(indent);
      jsonInput.value = JSON.stringify(parsedJsonData, null, spacing);
      updateEditorDetails();
      saveToHistory(jsonInput.value);
    }
  });

  minifyBtn.addEventListener('click', () => {
    if (validateJSON(true)) {
      jsonInput.value = JSON.stringify(parsedJsonData);
      updateEditorDetails();
      saveToHistory(jsonInput.value);
    }
  });

  clearBtn.addEventListener('click', () => {
    jsonInput.value = '';
    updateEditorDetails();
    validateJSON();
    clearOutputViews();
  });

  loadSampleBtn.addEventListener('click', () => {
    jsonInput.value = JSON.stringify(sampleJson, null, 2);
    updateEditorDetails();
    validateJSON();
  });

  function clearOutputViews() {
    treeContainer.innerHTML = '<span class="tree-placeholder">Waiting for valid JSON input...</span>';
    rawOutput.textContent = 'Waiting for valid JSON input...';
    queryInput.value = '';
    queryStatus.className = 'query-status';
    queryStatus.textContent = '';
  }

  // ==========================================
  // Tab Handling
  // ==========================================

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      activeTabId = btn.getAttribute('data-tab');
      document.getElementById(activeTabId).classList.add('active');

      // Hide or show query input depending on tab
      if (activeTabId === 'mock-tab') {
        filterBar.classList.add('hidden');
      } else {
        filterBar.classList.remove('hidden');
      }

      renderActiveTabOutput();
    });
  });

  function renderActiveTabOutput() {
    if (!parsedJsonData) return;

    // Apply JSONPath query if any
    const query = queryInput.value.trim();
    let displayData = parsedJsonData;
    
    if (query && query !== '$') {
      try {
        displayData = evaluateQuery(parsedJsonData, query);
        queryStatus.className = 'query-status success';
        queryStatus.textContent = 'Match';
      } catch (err) {
        queryStatus.className = 'query-status error';
        queryStatus.textContent = 'Error';
        // Fallback to original
      }
    } else {
      queryStatus.className = 'query-status';
      queryStatus.textContent = '';
    }

    if (activeTabId === 'tree-tab') {
      treeContainer.innerHTML = '';
      treeContainer.appendChild(buildDOMTree(displayData));
    } else if (activeTabId === 'raw-tab') {
      const indent = indentSelect.value;
      const spacing = indent === 'tab' ? '\t' : parseInt(indent);
      rawOutput.textContent = JSON.stringify(displayData, null, spacing);
    }
  }

  // Copy output
  copyBtn.addEventListener('click', () => {
    if (!parsedJsonData) return;
    const query = queryInput.value.trim();
    let displayData = parsedJsonData;
    if (query && query !== '$') {
      try { displayData = evaluateQuery(parsedJsonData, query); } catch(e) {}
    }
    const spacing = indentSelect.value === 'tab' ? '\t' : parseInt(indentSelect.value);
    const content = JSON.stringify(displayData, null, spacing);

    navigator.clipboard.writeText(content).then(() => {
      const origColor = copyBtn.style.color;
      copyBtn.style.color = 'var(--accent-green)';
      setTimeout(() => copyBtn.style.color = origColor, 1000);
    });
  });

  // Download Output
  downloadBtn.addEventListener('click', () => {
    if (!parsedJsonData) return;
    const query = queryInput.value.trim();
    let displayData = parsedJsonData;
    if (query && query !== '$') {
      try { displayData = evaluateQuery(parsedJsonData, query); } catch(e) {}
    }
    const spacing = indentSelect.value === 'tab' ? '\t' : parseInt(indentSelect.value);
    const content = JSON.stringify(displayData, null, spacing);

    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'devtools_export.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  // ==========================================
  // Query Engine (JSONPath simulation)
  // ==========================================

  queryInput.addEventListener('input', () => {
    renderActiveTabOutput();
  });

  function evaluateQuery(obj, query) {
    if (!query || query === '$') return obj;
    
    // Clean and split path parts
    // Converts paths like "$.items[*].name" or "$.items[0]" to keys
    let parts = query.replace(/^\$\.?/, '').split('.');
    let current = [obj];

    for (let part of parts) {
      if (!part) continue;
      let next = [];

      // Check array indexing e.g. "items[*]" or "items[0]"
      let arrayMatch = part.match(/^([^\[]+)\[([^\]]+)\]$/);
      let key = part;
      let arrayIndex = null;

      if (arrayMatch) {
        key = arrayMatch[1];
        arrayIndex = arrayMatch[2]; // can be "*" or digit
      }

      for (let item of current) {
        if (item === null || typeof item !== 'object') continue;

        let val = item[key];
        if (val === undefined) continue;

        if (arrayIndex !== null) {
          if (Array.isArray(val)) {
            if (arrayIndex === '*') {
              next.push(...val);
            } else {
              let idx = parseInt(arrayIndex);
              if (!isNaN(idx) && val[idx] !== undefined) {
                next.push(val[idx]);
              }
            }
          }
        } else {
          next.push(val);
        }
      }
      current = next;
    }

    if (current.length === 0) return undefined;
    if (current.length === 1 && !query.includes('[*]')) return current[0];
    return current;
  }

  // ==========================================
  // Collapsible Tree DOM Builder
  // ==========================================

  function buildDOMTree(val, key = null) {
    const nodeEl = document.createElement('div');
    nodeEl.className = 'tree-node';

    const itemEl = document.createElement('div');
    itemEl.className = 'tree-item';

    // 1. Render Key (if any)
    if (key !== null) {
      const keyEl = document.createElement('span');
      keyEl.className = 'tree-key';
      keyEl.textContent = `"${key}":`;
      itemEl.appendChild(keyEl);
    }

    // 2. Render Value depending on type
    if (val === null) {
      const nullEl = document.createElement('span');
      nullEl.className = 'tree-value type-null';
      nullEl.textContent = 'null';
      itemEl.appendChild(nullEl);
      nodeEl.appendChild(itemEl);
    } else if (typeof val === 'boolean') {
      const boolEl = document.createElement('span');
      boolEl.className = 'tree-value type-boolean';
      boolEl.textContent = val ? 'true' : 'false';
      itemEl.appendChild(boolEl);
      nodeEl.appendChild(itemEl);
    } else if (typeof val === 'number') {
      const numEl = document.createElement('span');
      numEl.className = 'tree-value type-number';
      numEl.textContent = val;
      itemEl.appendChild(numEl);
      nodeEl.appendChild(itemEl);
    } else if (typeof val === 'string') {
      const strEl = document.createElement('span');
      strEl.className = 'tree-value type-string';
      strEl.textContent = `"${val}"`;
      itemEl.appendChild(strEl);
      nodeEl.appendChild(itemEl);
    } else if (Array.isArray(val)) {
      // Create collapse toggle arrow
      const toggle = document.createElement('span');
      toggle.className = 'tree-toggle';
      toggle.innerHTML = '<svg viewBox="0 0 10 10"><polygon points="0,0 10,5 0,10"/></svg>';
      itemEl.insertBefore(toggle, itemEl.firstChild);

      const bracketOpen = document.createElement('span');
      bracketOpen.className = 'tree-brackets';
      bracketOpen.textContent = ` [ (${val.length} items)`;
      itemEl.appendChild(bracketOpen);

      const collapsedInd = document.createElement('span');
      collapsedInd.className = 'tree-collapsed-indicator';
      collapsedInd.textContent = '...';
      itemEl.appendChild(collapsedInd);

      const bracketClose = document.createElement('span');
      bracketClose.className = 'tree-brackets';
      bracketClose.textContent = ']';

      const childContainer = document.createElement('div');
      childContainer.className = 'tree-node';

      val.forEach((item, index) => {
        childContainer.appendChild(buildDOMTree(item, index));
      });

      // Event listener for toggling collapse
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggle.classList.toggle('collapsed');
        if (toggle.classList.contains('collapsed')) {
          childContainer.style.display = 'none';
          collapsedInd.style.display = 'inline';
        } else {
          childContainer.style.display = 'block';
          collapsedInd.style.display = 'none';
        }
      });

      nodeEl.appendChild(itemEl);
      nodeEl.appendChild(childContainer);
      
      const closeRow = document.createElement('div');
      closeRow.className = 'tree-item';
      closeRow.appendChild(bracketClose);
      nodeEl.appendChild(closeRow);
      
    } else if (typeof val === 'object') {
      const toggle = document.createElement('span');
      toggle.className = 'tree-toggle';
      toggle.innerHTML = '<svg viewBox="0 0 10 10"><polygon points="0,0 10,5 0,10"/></svg>';
      itemEl.insertBefore(toggle, itemEl.firstChild);

      const keys = Object.keys(val);
      const bracketOpen = document.createElement('span');
      bracketOpen.className = 'tree-brackets';
      bracketOpen.textContent = ` { (${keys.length} keys)`;
      itemEl.appendChild(bracketOpen);

      const collapsedInd = document.createElement('span');
      collapsedInd.className = 'tree-collapsed-indicator';
      collapsedInd.textContent = '...';
      itemEl.appendChild(collapsedInd);

      const bracketClose = document.createElement('span');
      bracketClose.className = 'tree-brackets';
      bracketClose.textContent = '}';

      const childContainer = document.createElement('div');
      childContainer.className = 'tree-node';

      keys.forEach((k) => {
        childContainer.appendChild(buildDOMTree(val[k], k));
      });

      // Toggle click
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggle.classList.toggle('collapsed');
        if (toggle.classList.contains('collapsed')) {
          childContainer.style.display = 'none';
          collapsedInd.style.display = 'inline';
        } else {
          childContainer.style.display = 'block';
          collapsedInd.style.display = 'none';
        }
      });

      nodeEl.appendChild(itemEl);
      nodeEl.appendChild(childContainer);

      const closeRow = document.createElement('div');
      closeRow.className = 'tree-item';
      closeRow.appendChild(bracketClose);
      nodeEl.appendChild(closeRow);
    }

    return nodeEl;
  }

  // Expand / Collapse All
  document.getElementById('expand-all-btn').addEventListener('click', () => {
    const toggles = treeContainer.querySelectorAll('.tree-toggle');
    toggles.forEach(t => {
      t.classList.remove('collapsed');
      const childNode = t.parentElement.nextElementSibling;
      if (childNode) childNode.style.display = 'block';
      const colInd = t.parentElement.querySelector('.tree-collapsed-indicator');
      if (colInd) colInd.style.display = 'none';
    });
  });

  document.getElementById('collapse-all-btn').addEventListener('click', () => {
    const toggles = treeContainer.querySelectorAll('.tree-toggle');
    toggles.forEach(t => {
      t.classList.add('collapsed');
      const childNode = t.parentElement.nextElementSibling;
      if (childNode) childNode.style.display = 'none';
      const colInd = t.parentElement.querySelector('.tree-collapsed-indicator');
      if (colInd) colInd.style.display = 'inline';
    });
  });

  // ==========================================
  // Mock Generator
  // ==========================================

  mockTemplateSelect.addEventListener('change', () => {
    const selected = mockTemplateSelect.value;
    if (mockTemplates[selected]) {
      mockSchemaEditor.value = JSON.stringify(mockTemplates[selected], null, 2);
    }
  });

  // Set default schema
  mockSchemaEditor.value = JSON.stringify(mockTemplates.users, null, 2);

  // Generate Action
  generateMockBtn.addEventListener('click', () => {
    try {
      const schema = JSON.parse(mockSchemaEditor.value);
      const count = parseInt(mockCount.value) || 10;
      const records = [];

      for (let i = 0; i < count; i++) {
        records.push(generateMockRecord(schema, i + 1));
      }

      // Inject into editor
      jsonInput.value = JSON.stringify(records, null, 2);
      updateEditorDetails();
      validateJSON();
      saveToHistory(jsonInput.value);

      // Alert success
      const origText = generateMockBtn.textContent;
      generateMockBtn.textContent = 'Data Injected Successfully!';
      generateMockBtn.style.background = 'var(--accent-green)';
      setTimeout(() => {
        generateMockBtn.textContent = origText;
        generateMockBtn.style.background = '';
      }, 1500);

    } catch (err) {
      alert(`Invalid schema template syntax: ${err.message}`);
    }
  });

  function generateMockRecord(schema, index) {
    const record = {};
    for (let key in schema) {
      const rule = schema[key];
      if (typeof rule !== 'string') {
        record[key] = rule; // keep as-is if object/number/bool
        continue;
      }

      if (rule === 'id' || rule === 'index') {
        record[key] = index;
      } else if (rule === 'name') {
        const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
        const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
        record[key] = `${fn} ${ln}`;
      } else if (rule === 'email') {
        const fn = firstNames[Math.floor(Math.random() * firstNames.length)].toLowerCase();
        const ln = lastNames[Math.floor(Math.random() * lastNames.length)].toLowerCase();
        record[key] = `${fn}.${ln}@example.com`;
      } else if (rule === 'date') {
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 365));
        record[key] = date.toISOString();
      } else if (rule.startsWith('number|')) {
        const range = rule.replace('number|', '').split('-');
        const min = parseInt(range[0]) || 0;
        const max = parseInt(range[1]) || 100;
        record[key] = Math.floor(Math.random() * (max - min + 1)) + min;
      } else if (rule.startsWith('choose|')) {
        const options = rule.replace('choose|', '').split('|');
        record[key] = options[Math.floor(Math.random() * options.length)];
      } else {
        record[key] = rule; // fallback to string
      }
    }
    return record;
  }

  // ==========================================
  // History Tracker via Chrome Storage
  // ==========================================

  // Toggle drawer open
  historyToggleBtn.addEventListener('click', () => {
    historySidebar.classList.add('open');
    loadHistoryList();
  });

  // Close drawer
  historyCloseBtn.addEventListener('click', () => {
    historySidebar.classList.remove('open');
  });

  // Save successful parsing to history
  function saveToHistory(jsonText) {
    if (!jsonText.trim()) return;
    
    chrome.storage.local.get({ history: [] }, (data) => {
      let list = data.history;
      
      // Prevent duplicates
      list = list.filter(item => item.content.trim() !== jsonText.trim());
      
      // Add to front
      list.unshift({
        content: jsonText,
        time: new Date().toLocaleTimeString()
      });

      // Cap at 10 items
      if (list.length > 10) list.pop();

      chrome.storage.local.set({ history: list }, () => {
        updateHistoryBadge();
      });
    });
  }

  function updateHistoryBadge() {
    chrome.storage.local.get({ history: [] }, (data) => {
      historyBadge.textContent = data.history.length;
    });
  }

  function loadHistoryList() {
    chrome.storage.local.get({ history: [] }, (data) => {
      const list = data.history;
      historyList.innerHTML = '';
      
      if (list.length === 0) {
        historyList.innerHTML = '<div style="color: var(--text-secondary); text-align: center; margin-top: 24px; font-size: 13px;">No history records found</div>';
        return;
      }

      list.forEach((item) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'history-item';
        
        const timeEl = document.createElement('span');
        timeEl.className = 'history-time';
        timeEl.textContent = item.time;
        
        const snippetEl = document.createElement('span');
        snippetEl.className = 'history-snippet';
        snippetEl.textContent = item.content.substring(0, 100).replace(/\n/g, ' ');

        itemEl.appendChild(timeEl);
        itemEl.appendChild(snippetEl);
        
        itemEl.addEventListener('click', () => {
          jsonInput.value = item.content;
          updateEditorDetails();
          validateJSON();
          historySidebar.classList.remove('open');
        });

        historyList.appendChild(itemEl);
      });
    });
  }

  // Clear history
  clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Clear all your history items?')) {
      chrome.storage.local.set({ history: [] }, () => {
        updateHistoryBadge();
        loadHistoryList();
      });
    }
  });

  // Initial load
  updateEditorDetails();
  updateHistoryBadge();
});
