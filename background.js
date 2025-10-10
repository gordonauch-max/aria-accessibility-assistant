// Aria - AI Accessibility Assistant Background Script

class AriaBackground {
  constructor() {
    this.initializeExtension();
  }

  initializeExtension() {
    // Set up context menus
    chrome.runtime.onInstalled.addListener(() => {
      this.createContextMenus();
      this.initializeDefaultSettings();
    });

    // Handle keyboard commands
    chrome.commands.onCommand.addListener((command) => {
      this.handleCommand(command);
    });

    // Handle messages from content scripts
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
      return true; // Keep message channel open for async responses
    });
  }

  createContextMenus() {
    chrome.contextMenus.create({
      id: 'aria-describe-image',
      title: 'Describe this image with AI',
      contexts: ['image']
    });

    chrome.contextMenus.create({
      id: 'aria-simplify-text',
      title: 'Simplify selected text',
      contexts: ['selection']
    });

    chrome.contextMenus.create({
      id: 'aria-summarize-page',
      title: 'Summarize this page',
      contexts: ['page']
    });

    chrome.contextMenus.onClicked.addListener((info, tab) => {
      this.handleContextMenuClick(info, tab);
    });
  }

  async initializeDefaultSettings() {
    const defaultSettings = {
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

    const existingSettings = await chrome.storage.sync.get('ariaSettings');
    if (!existingSettings.ariaSettings) {
      await chrome.storage.sync.set({ ariaSettings: defaultSettings });
    }
  }

  async handleCommand(command) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    switch (command) {
      case 'toggle-aria':
        chrome.tabs.sendMessage(tab.id, { action: 'togglePanel' });
        break;
      case 'describe-images':
        chrome.tabs.sendMessage(tab.id, { action: 'describeImages' });
        break;
      case 'simplify-text':
        chrome.tabs.sendMessage(tab.id, { action: 'simplifySelection' });
        break;
      case 'summarize-page':
        chrome.tabs.sendMessage(tab.id, { action: 'summarizePage' });
        break;
    }
  }

  async handleContextMenuClick(info, tab) {
    switch (info.menuItemId) {
      case 'aria-describe-image':
        chrome.tabs.sendMessage(tab.id, { 
          action: 'describeSpecificImage', 
          imageUrl: info.srcUrl 
        });
        break;
      case 'aria-simplify-text':
        chrome.tabs.sendMessage(tab.id, { 
          action: 'simplifyText', 
          selectedText: info.selectionText 
        });
        break;
      case 'aria-summarize-page':
        chrome.tabs.sendMessage(tab.id, { action: 'summarizePage' });
        break;
    }
  }

  async handleMessage(message, sender, sendResponse) {
    try {
      switch (message.action) {
        case 'checkAIAvailability':
          const availability = await this.checkAIAvailability();
          sendResponse({ success: true, data: availability });
          break;

        case 'describeImage':
          const description = await this.describeImage(message.imageData);
          sendResponse({ success: true, data: description });
          break;

        case 'summarizeText':
          const summary = await this.summarizeText(message.text, message.options);
          sendResponse({ success: true, data: summary });
          break;

        case 'simplifyText':
          const simplified = await this.simplifyText(message.text, message.level);
          sendResponse({ success: true, data: simplified });
          break;

        case 'rewriteText':
          const rewritten = await this.rewriteText(message.text, message.style);
          sendResponse({ success: true, data: rewritten });
          break;

        case 'getSettings':
          const settings = await chrome.storage.sync.get('ariaSettings');
          sendResponse({ success: true, data: settings.ariaSettings });
          break;

        case 'saveSettings':
          await chrome.storage.sync.set({ ariaSettings: message.settings });
          sendResponse({ success: true });
          break;

        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Aria Background Error:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async checkAIAvailability() {
    const availability = {
      promptAPI: false,
      summarizerAPI: false,
      rewriterAPI: false,
      writerAPI: false,
      translatorAPI: false,
      languageDetectorAPI: false
    };

    try {
      // Check Prompt API (multimodal)
      if ('ai' in window && 'languageModel' in window.ai) {
        const session = await window.ai.languageModel.create();
        availability.promptAPI = true;
        session.destroy();
      }
    } catch (e) {
      console.log('Prompt API not available:', e);
    }

    try {
      // Check Summarizer API
      if ('ai' in window && 'summarizer' in window.ai) {
        const canSummarize = await window.ai.summarizer.capabilities();
        availability.summarizerAPI = canSummarize.available === 'readily';
      }
    } catch (e) {
      console.log('Summarizer API not available:', e);
    }

    try {
      // Check Rewriter API
      if ('ai' in window && 'rewriter' in window.ai) {
        const canRewrite = await window.ai.rewriter.capabilities();
        availability.rewriterAPI = canRewrite.available === 'readily';
      }
    } catch (e) {
      console.log('Rewriter API not available:', e);
    }

    return availability;
  }

  async describeImage(imageData) {
    try {
      if (!('ai' in window) || !('languageModel' in window.ai)) {
        throw new Error('Prompt API not available');
      }

      const session = await window.ai.languageModel.create({
        systemPrompt: `You are an AI assistant specialized in describing images for users with visual impairments. 
        Provide clear, detailed, and helpful descriptions that capture the essential visual information. 
        Focus on important elements like people, objects, text, colors, and spatial relationships. 
        Keep descriptions concise but informative.`
      });

      const prompt = `Please describe this image in detail for someone who cannot see it. 
      Include information about any text, people, objects, colors, and the overall scene or context.`;

      const result = await session.prompt(prompt, {
        image: imageData
      });

      session.destroy();
      return result;
    } catch (error) {
      console.error('Error describing image:', error);
      return 'Unable to describe image. AI service may not be available.';
    }
  }

  async summarizeText(text, options = {}) {
    try {
      if (!('ai' in window) || !('summarizer' in window.ai)) {
        throw new Error('Summarizer API not available');
      }

      const summarizer = await window.ai.summarizer.create({
        type: options.type || 'key-points',
        format: options.format || 'paragraph',
        length: options.length || 'medium'
      });

      const summary = await summarizer.summarize(text);
      summarizer.destroy();
      
      return summary;
    } catch (error) {
      console.error('Error summarizing text:', error);
      return 'Unable to summarize text. AI service may not be available.';
    }
  }

  async simplifyText(text, level = 'medium') {
    try {
      if (!('ai' in window) || !('rewriter' in window.ai)) {
        throw new Error('Rewriter API not available');
      }

      const rewriter = await window.ai.rewriter.create({
        tone: 'casual',
        length: 'shorter'
      });

      const simplified = await rewriter.rewrite(text);
      rewriter.destroy();
      
      return simplified;
    } catch (error) {
      console.error('Error simplifying text:', error);
      return 'Unable to simplify text. AI service may not be available.';
    }
  }

  async rewriteText(text, style = 'casual') {
    try {
      if (!('ai' in window) || !('rewriter' in window.ai)) {
        throw new Error('Rewriter API not available');
      }

      const rewriter = await window.ai.rewriter.create({
        tone: style,
        length: 'as-is'
      });

      const rewritten = await rewriter.rewrite(text);
      rewriter.destroy();
      
      return rewritten;
    } catch (error) {
      console.error('Error rewriting text:', error);
      return 'Unable to rewrite text. AI service may not be available.';
    }
  }
}

// Initialize the background script
new AriaBackground();
