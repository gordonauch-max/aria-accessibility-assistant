// Aria - AI Accessibility Assistant Content Script

class AriaContentScript {
  constructor() {
    this.isEnabled = false;
    this.panelVisible = false;
    this.settings = {};
    this.aiAvailability = {};
    this.currentDescriptions = new Map();
    this.originalElements = new Map();
    
    this.initialize();
  }

  async initialize() {
    // Load settings and check AI availability
    await this.loadSettings();
    await this.checkAIAvailability();
    
    // Set up message listener
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
      return true;
    });

    // Initialize if enabled
    if (this.settings.enabled) {
      this.enable();
    }

    // Auto-describe images if enabled
    if (this.settings.autoDescribeImages) {
      this.autoDescribeImages();
    }
  }

  async loadSettings() {
    try {
      const response = await this.sendMessage({ action: 'getSettings' });
      if (response.success) {
        this.settings = response.data || {};
      }
    } catch (error) {
      console.error('Failed to load Aria settings:', error);
      this.settings = this.getDefaultSettings();
    }
  }

  getDefaultSettings() {
    return {
      enabled: true,
      autoDescribeImages: true,
      simplificationLevel: 'medium',
      voiceEnabled: true,
      voiceRate: 1.0,
      voicePitch: 1.0,
      highContrast: false,
      fontSize: 'medium',
      keyboardNavigation: true,
      autoSummarize: false
    };
  }

  async checkAIAvailability() {
    try {
      const response = await this.sendMessage({ action: 'checkAIAvailability' });
      if (response.success) {
        this.aiAvailability = response.data;
      }
    } catch (error) {
      console.error('Failed to check AI availability:', error);
    }
  }

  sendMessage(message) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(message, resolve);
    });
  }

  handleMessage(message, sender, sendResponse) {
    switch (message.action) {
      case 'togglePanel':
        this.togglePanel();
        sendResponse({ success: true });
        break;
      case 'describeImages':
        this.describeAllImages();
        sendResponse({ success: true });
        break;
      case 'describeSpecificImage':
        this.describeSpecificImage(message.imageUrl);
        sendResponse({ success: true });
        break;
      case 'simplifySelection':
        this.simplifySelectedText();
        sendResponse({ success: true });
        break;
      case 'simplifyText':
        this.simplifyText(message.selectedText);
        sendResponse({ success: true });
        break;
      case 'summarizePage':
        this.summarizePage();
        sendResponse({ success: true });
        break;
      default:
        sendResponse({ success: false, error: 'Unknown action' });
    }
  }

  enable() {
    if (this.isEnabled) return;
    
    this.isEnabled = true;
    this.injectAriaPanel();
    this.setupKeyboardNavigation();
    this.applyAccessibilityEnhancements();
    
    // Add Aria indicator
    this.addAriaIndicator();
  }

  disable() {
    if (!this.isEnabled) return;
    
    this.isEnabled = false;
    this.removeAriaPanel();
    this.removeAccessibilityEnhancements();
    this.removeAriaIndicator();
  }

  togglePanel() {
    if (!this.isEnabled) {
      this.enable();
    }
    
    this.panelVisible = !this.panelVisible;
    const panel = document.getElementById('aria-accessibility-panel');
    
    if (panel) {
      panel.style.display = this.panelVisible ? 'block' : 'none';
    }
  }

  injectAriaPanel() {
    // Remove existing panel if any
    const existingPanel = document.getElementById('aria-accessibility-panel');
    if (existingPanel) {
      existingPanel.remove();
    }

    // Create panel container
    const panel = document.createElement('div');
    panel.id = 'aria-accessibility-panel';
    panel.className = 'aria-panel';
    
    panel.innerHTML = `
      <div class="aria-panel-header">
        <div class="aria-panel-title">
          <span class="aria-icon">🔍</span>
          <span>Aria AI Assistant</span>
        </div>
        <div class="aria-panel-controls">
          <button id="aria-minimize" class="aria-btn aria-btn-small" title="Minimize">−</button>
          <button id="aria-close" class="aria-btn aria-btn-small" title="Close">×</button>
        </div>
      </div>
      
      <div class="aria-panel-content">
        <div class="aria-section">
          <h3>Quick Actions</h3>
          <div class="aria-actions">
            <button id="aria-describe-images" class="aria-btn aria-btn-primary">
              📷 Describe Images
            </button>
            <button id="aria-summarize-page" class="aria-btn aria-btn-primary">
              📄 Summarize Page
            </button>
            <button id="aria-simplify-text" class="aria-btn aria-btn-primary">
              ✏️ Simplify Selection
            </button>
          </div>
        </div>
        
        <div class="aria-section">
          <h3>Accessibility Options</h3>
          <div class="aria-options">
            <label class="aria-checkbox">
              <input type="checkbox" id="aria-high-contrast" ${this.settings.highContrast ? 'checked' : ''}>
              <span>High Contrast</span>
            </label>
            <label class="aria-checkbox">
              <input type="checkbox" id="aria-large-text" ${this.settings.fontSize === 'large' ? 'checked' : ''}>
              <span>Large Text</span>
            </label>
            <label class="aria-checkbox">
              <input type="checkbox" id="aria-voice-enabled" ${this.settings.voiceEnabled ? 'checked' : ''}>
              <span>Voice Narration</span>
            </label>
          </div>
        </div>
        
        <div class="aria-section">
          <h3>AI Status</h3>
          <div class="aria-status">
            <div class="aria-status-item">
              <span class="aria-status-dot ${this.aiAvailability.promptAPI ? 'active' : 'inactive'}"></span>
              <span>Image Description</span>
            </div>
            <div class="aria-status-item">
              <span class="aria-status-dot ${this.aiAvailability.summarizerAPI ? 'active' : 'inactive'}"></span>
              <span>Text Summarization</span>
            </div>
            <div class="aria-status-item">
              <span class="aria-status-dot ${this.aiAvailability.rewriterAPI ? 'active' : 'inactive'}"></span>
              <span>Text Simplification</span>
            </div>
          </div>
        </div>
        
        <div class="aria-section" id="aria-results">
          <h3>Results</h3>
          <div id="aria-results-content" class="aria-results-content">
            <p class="aria-placeholder">AI results will appear here...</p>
          </div>
        </div>
      </div>
    `;

    // Add to page
    document.body.appendChild(panel);
    
    // Set up event listeners
    this.setupPanelEventListeners();
    
    // Initially hide the panel
    panel.style.display = 'none';
  }

  setupPanelEventListeners() {
    // Panel controls
    document.getElementById('aria-close')?.addEventListener('click', () => {
      this.togglePanel();
    });

    document.getElementById('aria-minimize')?.addEventListener('click', () => {
      const content = document.querySelector('.aria-panel-content');
      if (content) {
        content.style.display = content.style.display === 'none' ? 'block' : 'none';
      }
    });

    // Action buttons
    document.getElementById('aria-describe-images')?.addEventListener('click', () => {
      this.describeAllImages();
    });

    document.getElementById('aria-summarize-page')?.addEventListener('click', () => {
      this.summarizePage();
    });

    document.getElementById('aria-simplify-text')?.addEventListener('click', () => {
      this.simplifySelectedText();
    });

    // Settings checkboxes
    document.getElementById('aria-high-contrast')?.addEventListener('change', (e) => {
      this.toggleHighContrast(e.target.checked);
    });

    document.getElementById('aria-large-text')?.addEventListener('change', (e) => {
      this.toggleLargeText(e.target.checked);
    });

    document.getElementById('aria-voice-enabled')?.addEventListener('change', (e) => {
      this.settings.voiceEnabled = e.target.checked;
      this.saveSettings();
    });
  }

  async describeAllImages() {
    const images = document.querySelectorAll('img');
    const resultsContent = document.getElementById('aria-results-content');
    
    if (!resultsContent) return;
    
    resultsContent.innerHTML = '<p class="aria-loading">🔄 Analyzing images...</p>';
    
    let descriptions = [];
    
    for (let i = 0; i < Math.min(images.length, 10); i++) { // Limit to 10 images
      const img = images[i];
      if (img.src && !img.src.startsWith('data:')) {
        try {
          const description = await this.getImageDescription(img);
          descriptions.push({
            element: img,
            description: description,
            alt: img.alt || 'No alt text'
          });
          
          // Add description as tooltip and aria-label
          img.title = description;
          img.setAttribute('aria-label', description);
          
          // Visual indicator
          this.addImageDescriptionIndicator(img);
          
        } catch (error) {
          console.error('Failed to describe image:', error);
        }
      }
    }
    
    // Display results
    if (descriptions.length > 0) {
      const resultHTML = descriptions.map((desc, index) => `
        <div class="aria-result-item">
          <h4>Image ${index + 1}</h4>
          <p><strong>AI Description:</strong> ${desc.description}</p>
          <p><strong>Original Alt:</strong> ${desc.alt}</p>
        </div>
      `).join('');
      
      resultsContent.innerHTML = resultHTML;
      
      // Speak results if voice is enabled
      if (this.settings.voiceEnabled) {
        this.speak(`Described ${descriptions.length} images on this page.`);
      }
    } else {
      resultsContent.innerHTML = '<p class="aria-error">No images found or AI service unavailable.</p>';
    }
  }

  async getImageDescription(img) {
    try {
      // Convert image to data URL
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      
      ctx.drawImage(img, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      
      // Send to background script for AI processing
      const response = await this.sendMessage({
        action: 'describeImage',
        imageData: imageData
      });
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Error getting image description:', error);
      return 'Unable to describe this image.';
    }
  }

  addImageDescriptionIndicator(img) {
    // Add visual indicator that image has been described
    img.style.border = '2px solid #4CAF50';
    img.style.borderRadius = '4px';
    
    // Add a small badge
    const badge = document.createElement('div');
    badge.className = 'aria-image-badge';
    badge.innerHTML = '🔍';
    badge.title = 'Image described by Aria AI';
    
    // Position badge
    const rect = img.getBoundingClientRect();
    badge.style.position = 'absolute';
    badge.style.top = (rect.top + window.scrollY) + 'px';
    badge.style.left = (rect.left + window.scrollX) + 'px';
    badge.style.zIndex = '10000';
    
    document.body.appendChild(badge);
    
    // Remove badge after 3 seconds
    setTimeout(() => {
      badge.remove();
    }, 3000);
  }

  async summarizePage() {
    const resultsContent = document.getElementById('aria-results-content');
    if (!resultsContent) return;
    
    resultsContent.innerHTML = '<p class="aria-loading">🔄 Summarizing page...</p>';
    
    try {
      // Extract main content
      const content = this.extractPageContent();
      
      if (!content || content.length < 100) {
        resultsContent.innerHTML = '<p class="aria-error">Not enough content to summarize.</p>';
        return;
      }
      
      // Send to background script for summarization
      const response = await this.sendMessage({
        action: 'summarizeText',
        text: content,
        options: {
          type: 'key-points',
          format: 'paragraph',
          length: 'medium'
        }
      });
      
      if (response.success) {
        const summary = response.data;
        resultsContent.innerHTML = `
          <div class="aria-result-item">
            <h4>Page Summary</h4>
            <p>${summary}</p>
          </div>
        `;
        
        // Speak summary if voice is enabled
        if (this.settings.voiceEnabled) {
          this.speak('Page summary: ' + summary);
        }
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Failed to summarize page:', error);
      resultsContent.innerHTML = '<p class="aria-error">Unable to summarize page. AI service may not be available.</p>';
    }
  }

  extractPageContent() {
    // Try to find main content areas
    const contentSelectors = [
      'main',
      'article',
      '[role="main"]',
      '.content',
      '.main-content',
      '#content',
      '#main'
    ];
    
    let content = '';
    
    for (const selector of contentSelectors) {
      const element = document.querySelector(selector);
      if (element) {
        content = element.innerText;
        break;
      }
    }
    
    // Fallback to body content
    if (!content) {
      content = document.body.innerText;
    }
    
    // Clean up content
    content = content.replace(/\s+/g, ' ').trim();
    
    // Limit length to prevent API issues
    return content.substring(0, 10000);
  }

  async simplifySelectedText() {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    
    if (!selectedText) {
      this.showNotification('Please select some text to simplify.');
      return;
    }
    
    await this.simplifyText(selectedText);
  }

  async simplifyText(text) {
    const resultsContent = document.getElementById('aria-results-content');
    if (!resultsContent) return;
    
    resultsContent.innerHTML = '<p class="aria-loading">🔄 Simplifying text...</p>';
    
    try {
      const response = await this.sendMessage({
        action: 'simplifyText',
        text: text,
        level: this.settings.simplificationLevel
      });
      
      if (response.success) {
        const simplified = response.data;
        resultsContent.innerHTML = `
          <div class="aria-result-item">
            <h4>Simplified Text</h4>
            <div class="aria-text-comparison">
              <div class="aria-original">
                <h5>Original:</h5>
                <p>${text}</p>
              </div>
              <div class="aria-simplified">
                <h5>Simplified:</h5>
                <p>${simplified}</p>
              </div>
            </div>
          </div>
        `;
        
        // Speak simplified text if voice is enabled
        if (this.settings.voiceEnabled) {
          this.speak('Simplified text: ' + simplified);
        }
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Failed to simplify text:', error);
      resultsContent.innerHTML = '<p class="aria-error">Unable to simplify text. AI service may not be available.</p>';
    }
  }

  speak(text) {
    if (!this.settings.voiceEnabled || !('speechSynthesis' in window)) {
      return;
    }
    
    // Cancel any ongoing speech
    speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = this.settings.voiceRate;
    utterance.pitch = this.settings.voicePitch;
    
    speechSynthesis.speak(utterance);
  }

  toggleHighContrast(enabled) {
    this.settings.highContrast = enabled;
    this.saveSettings();
    
    if (enabled) {
      document.body.classList.add('aria-high-contrast');
    } else {
      document.body.classList.remove('aria-high-contrast');
    }
  }

  toggleLargeText(enabled) {
    this.settings.fontSize = enabled ? 'large' : 'medium';
    this.saveSettings();
    
    if (enabled) {
      document.body.classList.add('aria-large-text');
    } else {
      document.body.classList.remove('aria-large-text');
    }
  }

  async saveSettings() {
    try {
      await this.sendMessage({
        action: 'saveSettings',
        settings: this.settings
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }

  setupKeyboardNavigation() {
    if (!this.settings.keyboardNavigation) return;
    
    document.addEventListener('keydown', (e) => {
      // Alt + A: Toggle panel
      if (e.altKey && e.key === 'a') {
        e.preventDefault();
        this.togglePanel();
      }
      
      // Alt + I: Describe images
      if (e.altKey && e.key === 'i') {
        e.preventDefault();
        this.describeAllImages();
      }
      
      // Alt + S: Simplify selection
      if (e.altKey && e.key === 's') {
        e.preventDefault();
        this.simplifySelectedText();
      }
      
      // Alt + U: Summarize page
      if (e.altKey && e.key === 'u') {
        e.preventDefault();
        this.summarizePage();
      }
    });
  }

  applyAccessibilityEnhancements() {
    // Apply high contrast if enabled
    if (this.settings.highContrast) {
      document.body.classList.add('aria-high-contrast');
    }
    
    // Apply large text if enabled
    if (this.settings.fontSize === 'large') {
      document.body.classList.add('aria-large-text');
    }
  }

  removeAccessibilityEnhancements() {
    document.body.classList.remove('aria-high-contrast', 'aria-large-text');
  }

  addAriaIndicator() {
    const indicator = document.createElement('div');
    indicator.id = 'aria-indicator';
    indicator.className = 'aria-indicator';
    indicator.innerHTML = '🔍';
    indicator.title = 'Aria AI Assistant is active (Alt+A to toggle)';
    
    indicator.addEventListener('click', () => {
      this.togglePanel();
    });
    
    document.body.appendChild(indicator);
  }

  removeAriaIndicator() {
    const indicator = document.getElementById('aria-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  removeAriaPanel() {
    const panel = document.getElementById('aria-accessibility-panel');
    if (panel) {
      panel.remove();
    }
  }

  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `aria-notification aria-notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  async autoDescribeImages() {
    // Wait for page to load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => this.autoDescribeImages(), 1000);
      });
      return;
    }
    
    // Auto-describe images without alt text
    const images = document.querySelectorAll('img:not([alt]), img[alt=""]');
    
    for (const img of images) {
      if (img.src && !img.src.startsWith('data:')) {
        try {
          const description = await this.getImageDescription(img);
          img.setAttribute('aria-label', description);
          img.title = description;
        } catch (error) {
          console.error('Failed to auto-describe image:', error);
        }
      }
    }
  }

  async describeSpecificImage(imageUrl) {
    const img = document.querySelector(`img[src="${imageUrl}"]`);
    if (!img) return;
    
    try {
      const description = await this.getImageDescription(img);
      
      // Show in panel if visible
      const resultsContent = document.getElementById('aria-results-content');
      if (resultsContent && this.panelVisible) {
        resultsContent.innerHTML = `
          <div class="aria-result-item">
            <h4>Image Description</h4>
            <p>${description}</p>
          </div>
        `;
      }
      
      // Speak description if voice is enabled
      if (this.settings.voiceEnabled) {
        this.speak(description);
      }
      
      // Add to image
      img.title = description;
      img.setAttribute('aria-label', description);
      this.addImageDescriptionIndicator(img);
      
    } catch (error) {
      console.error('Failed to describe specific image:', error);
    }
  }
}

// Initialize Aria when the script loads
const aria = new AriaContentScript();
