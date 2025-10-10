// Aria Popup Script

class AriaPopup {
  constructor() {
    this.settings = {};
    this.aiStatus = {};
    this.currentTab = null;
    
    this.initialize();
  }

  async initialize() {
    // Get current tab
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    this.currentTab = tabs[0];
    
    // Load settings and AI status
    await this.loadSettings();
    await this.checkAIStatus();
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Update UI
    this.updateUI();
  }

  async loadSettings() {
    try {
      const response = await this.sendMessage({ action: 'getSettings' });
      if (response && response.success) {
        this.settings = response.data || this.getDefaultSettings();
      } else {
        this.settings = this.getDefaultSettings();
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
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

  async checkAIStatus() {
    try {
      const response = await this.sendMessage({ action: 'checkAIAvailability' });
      if (response && response.success) {
        this.aiStatus = response.data || {};
      }
    } catch (error) {
      console.error('Failed to check AI status:', error);
      this.aiStatus = {};
    }
  }

  sendMessage(message) {
    return new Promise((resolve) => {
      if (this.currentTab) {
        chrome.tabs.sendMessage(this.currentTab.id, message, (response) => {
          if (chrome.runtime.lastError) {
            // If content script is not available, try background script
            chrome.runtime.sendMessage(message, resolve);
          } else {
            resolve(response);
          }
        });
      } else {
        chrome.runtime.sendMessage(message, resolve);
      }
    });
  }

  setupEventListeners() {
    // Quick action buttons
    document.getElementById('toggle-panel')?.addEventListener('click', () => {
      this.togglePanel();
    });

    document.getElementById('describe-images')?.addEventListener('click', () => {
      this.describeImages();
    });

    document.getElementById('summarize-page')?.addEventListener('click', () => {
      this.summarizePage();
    });

    document.getElementById('simplify-text')?.addEventListener('click', () => {
      this.simplifyText();
    });

    // Settings checkboxes
    document.getElementById('auto-describe')?.addEventListener('change', (e) => {
      this.updateSetting('autoDescribeImages', e.target.checked);
    });

    document.getElementById('voice-enabled')?.addEventListener('change', (e) => {
      this.updateSetting('voiceEnabled', e.target.checked);
    });

    document.getElementById('high-contrast')?.addEventListener('change', (e) => {
      this.updateSetting('highContrast', e.target.checked);
    });

    // Footer links
    document.getElementById('open-options')?.addEventListener('click', () => {
      this.openOptions();
    });

    document.getElementById('view-help')?.addEventListener('click', () => {
      this.openHelp();
    });

    document.getElementById('report-issue')?.addEventListener('click', () => {
      this.reportIssue();
    });
  }

  updateUI() {
    // Update status indicator
    this.updateStatusIndicator();
    
    // Update AI capability indicators
    this.updateAICapabilities();
    
    // Update settings checkboxes
    this.updateSettingsUI();
  }

  updateStatusIndicator() {
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    
    if (!statusDot || !statusText) return;
    
    const hasAnyAI = Object.values(this.aiStatus).some(status => status === true);
    
    if (hasAnyAI) {
      statusDot.className = 'status-dot active';
      statusText.textContent = 'AI Ready';
    } else {
      statusDot.className = 'status-dot inactive';
      statusText.textContent = 'AI Unavailable';
    }
  }

  updateAICapabilities() {
    const capabilities = [
      { id: 'prompt-api', key: 'promptAPI', name: 'Image Description' },
      { id: 'summarizer-api', key: 'summarizerAPI', name: 'Text Summarization' },
      { id: 'rewriter-api', key: 'rewriterAPI', name: 'Text Simplification' }
    ];

    capabilities.forEach(capability => {
      const dot = document.getElementById(`${capability.id}-status`);
      const badge = document.getElementById(`${capability.id}-badge`);
      
      if (!dot || !badge) return;
      
      const isAvailable = this.aiStatus[capability.key] === true;
      
      if (isAvailable) {
        dot.className = 'capability-dot active';
        badge.className = 'capability-badge available';
        badge.textContent = 'Available';
      } else {
        dot.className = 'capability-dot inactive';
        badge.className = 'capability-badge unavailable';
        badge.textContent = 'Unavailable';
      }
    });
  }

  updateSettingsUI() {
    const autoDescribe = document.getElementById('auto-describe');
    const voiceEnabled = document.getElementById('voice-enabled');
    const highContrast = document.getElementById('high-contrast');
    
    if (autoDescribe) autoDescribe.checked = this.settings.autoDescribeImages;
    if (voiceEnabled) voiceEnabled.checked = this.settings.voiceEnabled;
    if (highContrast) highContrast.checked = this.settings.highContrast;
  }

  async togglePanel() {
    try {
      await this.sendMessage({ action: 'togglePanel' });
      this.showSuccess('Panel toggled');
      window.close();
    } catch (error) {
      this.showError('Failed to toggle panel');
    }
  }

  async describeImages() {
    if (!this.aiStatus.promptAPI) {
      this.showError('Image description not available');
      return;
    }
    
    try {
      this.showLoading('Describing images...');
      await this.sendMessage({ action: 'describeImages' });
      this.showSuccess('Images described');
      setTimeout(() => window.close(), 1000);
    } catch (error) {
      this.showError('Failed to describe images');
    }
  }

  async summarizePage() {
    if (!this.aiStatus.summarizerAPI) {
      this.showError('Page summarization not available');
      return;
    }
    
    try {
      this.showLoading('Summarizing page...');
      await this.sendMessage({ action: 'summarizePage' });
      this.showSuccess('Page summarized');
      setTimeout(() => window.close(), 1000);
    } catch (error) {
      this.showError('Failed to summarize page');
    }
  }

  async simplifyText() {
    if (!this.aiStatus.rewriterAPI) {
      this.showError('Text simplification not available');
      return;
    }
    
    try {
      this.showLoading('Simplifying text...');
      await this.sendMessage({ action: 'simplifySelection' });
      this.showSuccess('Text simplified');
      setTimeout(() => window.close(), 1000);
    } catch (error) {
      this.showError('Failed to simplify text');
    }
  }

  async updateSetting(key, value) {
    this.settings[key] = value;
    
    try {
      await this.sendMessage({
        action: 'saveSettings',
        settings: this.settings
      });
      
      // Apply setting immediately if needed
      if (key === 'highContrast') {
        await this.sendMessage({
          action: 'toggleHighContrast',
          enabled: value
        });
      }
      
      this.showSuccess('Setting updated');
    } catch (error) {
      this.showError('Failed to save setting');
    }
  }

  openOptions() {
    chrome.runtime.openOptionsPage();
    window.close();
  }

  openHelp() {
    chrome.tabs.create({
      url: 'https://github.com/your-username/aria-extension/blob/main/README.md'
    });
    window.close();
  }

  reportIssue() {
    chrome.tabs.create({
      url: 'https://github.com/your-username/aria-extension/issues/new'
    });
    window.close();
  }

  showLoading(message) {
    this.removeMessages();
    const container = document.querySelector('.popup-main');
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'loading-message';
    loadingDiv.innerHTML = `
      <div style="text-align: center; padding: 10px; background: #e3f2fd; border-radius: 4px; margin-bottom: 12px;">
        <span style="color: #1976d2;">🔄 ${message}</span>
      </div>
    `;
    container.insertBefore(loadingDiv, container.firstChild);
  }

  showSuccess(message) {
    this.removeMessages();
    const container = document.querySelector('.popup-main');
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = `✅ ${message}`;
    container.insertBefore(successDiv, container.firstChild);
    
    setTimeout(() => {
      successDiv.remove();
    }, 3000);
  }

  showError(message) {
    this.removeMessages();
    const container = document.querySelector('.popup-main');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = `❌ ${message}`;
    container.insertBefore(errorDiv, container.firstChild);
    
    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }

  removeMessages() {
    const messages = document.querySelectorAll('.loading-message, .success-message, .error-message');
    messages.forEach(msg => msg.remove());
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new AriaPopup();
});

// Handle keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    window.close();
  }
});
