# Aria - AI Accessibility Assistant

**Making the web accessible for everyone with the power of Chrome's built-in AI**

Aria is a Chrome extension that leverages Google Chrome's built-in AI APIs to make the web more accessible for users with visual impairments and cognitive disabilities. Built for the Google Chrome Built-in AI Challenge 2025.

## 🌟 Features

### 🔍 **AI-Powered Image Description**
- Automatically describes images without alt text using Chrome's multimodal Prompt API
- Provides detailed, contextual descriptions for any image on the web
- Visual indicators show which images have been AI-described
- Right-click context menu for instant image descriptions

### 📄 **Intelligent Text Processing**
- **Page Summarization**: Condense long articles into key points using the Summarizer API
- **Text Simplification**: Rewrite complex text in simpler language using the Rewriter API
- **Smart Content Extraction**: Automatically identifies main content areas

### ♿ **Accessibility Enhancements**
- **High Contrast Mode**: Improves text readability with enhanced contrast
- **Large Text Mode**: Increases font sizes across the web
- **Voice Narration**: Text-to-speech for AI-generated content
- **Keyboard Navigation**: Full keyboard control with customizable shortcuts

### 🎛️ **Intuitive Interface**
- **Floating Panel**: Non-intrusive accessibility control panel
- **Quick Actions**: One-click access to all AI features
- **Real-time Status**: Shows availability of each AI capability
- **Smart Notifications**: Contextual feedback and results

## 🚀 Installation

### For Development
1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the `aria-extension` folder
5. The Aria icon should appear in your Chrome toolbar

### Prerequisites
- Chrome 138+ (for stable APIs)
- Chrome Built-in AI Early Preview Program access (for experimental features)
- Enable Chrome AI flags if needed:
  - `chrome://flags/#optimization-guide-on-device-model`
  - `chrome://flags/#prompt-api-for-gemini-nano`

## 🎯 How to Use

### Quick Start
1. **Toggle Panel**: Click the Aria icon or press `Alt+A`
2. **Describe Images**: Press `Alt+I` or click "Describe Images"
3. **Summarize Page**: Press `Alt+U` or click "Summarize Page"
4. **Simplify Text**: Select text and press `Alt+S`

### Context Menu Actions
- Right-click any image → "Describe this image with AI"
- Select text → Right-click → "Simplify selected text"
- Right-click anywhere → "Summarize this page"

### Accessibility Settings
- **High Contrast**: Toggle enhanced contrast mode
- **Large Text**: Increase text size across all websites
- **Voice Narration**: Enable text-to-speech for AI results
- **Auto-describe**: Automatically describe images without alt text

## 🧠 AI Technologies Used

### Chrome Built-in AI APIs
- **Prompt API (Multimodal)**: Image analysis and description generation
- **Summarizer API**: Intelligent text summarization
- **Rewriter API**: Text simplification and style adjustment
- **Language Detector API**: Automatic language detection
- **Translator API**: Multi-language support

### Key Innovations
- **Multimodal AI Integration**: First accessibility extension to use Chrome's image+text AI
- **Context-Aware Processing**: Understands webpage structure and content hierarchy
- **Real-time Accessibility**: Instant AI assistance without external API calls
- **Privacy-First Design**: All AI processing happens locally on your device

## 🏆 Competition Highlights

### Built for Chrome AI Challenge 2025
- **Category**: Most Helpful Chrome Extension ($14,000 prize)
- **Innovation**: Best Multimodal AI Application ($9,000 prize)
- **Impact**: Addresses critical accessibility needs for millions of users

### Technical Excellence
- **Multi-API Integration**: Combines 4+ Chrome AI APIs seamlessly
- **Performance Optimized**: Efficient local processing with minimal resource usage
- **User Experience**: Intuitive interface designed for accessibility-first interaction
- **Scalable Architecture**: Modular design supporting future AI capabilities

## 🛠️ Technical Architecture

### Core Components
```
aria-extension/
├── manifest.json          # Extension configuration
├── background.js          # Service worker and AI processing
├── content.js            # Page interaction and UI injection
├── content.css           # Styling and accessibility enhancements
├── popup.html/js/css     # Extension popup interface
├── icons/                # Extension icons (16, 32, 48, 128px)
└── README.md            # Documentation
```

### AI Processing Flow
1. **Content Detection**: Scan page for images and text content
2. **AI API Selection**: Choose appropriate API based on task
3. **Local Processing**: Execute AI operations using Chrome's built-in models
4. **Result Integration**: Seamlessly integrate AI results into page experience
5. **Accessibility Enhancement**: Apply visual and auditory improvements

## 🎨 Design Philosophy

### Accessibility-First
- **Universal Design**: Benefits all users, not just those with disabilities
- **Progressive Enhancement**: Works without AI, enhanced with AI
- **Keyboard Navigation**: Full functionality via keyboard shortcuts
- **Screen Reader Compatible**: Proper ARIA labels and semantic markup

### Privacy-Focused
- **Local Processing**: No data sent to external servers
- **No Tracking**: No user behavior tracking or analytics
- **Minimal Permissions**: Only requests necessary browser permissions
- **Transparent Operation**: Clear indication of AI processing status

## 📊 Impact & Benefits

### For Users with Visual Impairments
- **Image Accessibility**: Describes images that lack proper alt text
- **Content Navigation**: Summarizes long content for easier consumption
- **Enhanced Readability**: High contrast and large text options

### For Users with Cognitive Disabilities
- **Text Simplification**: Converts complex language to simpler terms
- **Content Summarization**: Reduces cognitive load with key point extraction
- **Clear Interface**: Intuitive controls with visual feedback

### For All Users
- **Improved Productivity**: Quick content summarization and simplification
- **Better Understanding**: AI-powered content analysis and explanation
- **Enhanced Experience**: More accessible and inclusive web browsing

## 🔧 Development

### Local Development
```bash
# Navigate to extension directory
cd aria-extension

# Make changes to source files
# Reload extension in chrome://extensions/

# Test on various websites
# Check console for any errors
```

### Testing Checklist
- [ ] Image description accuracy
- [ ] Text summarization quality
- [ ] Keyboard navigation functionality
- [ ] Voice narration clarity
- [ ] High contrast mode effectiveness
- [ ] Cross-website compatibility
- [ ] Performance optimization

## 🤝 Contributing

We welcome contributions to make Aria even better! Areas for improvement:

- **AI Prompt Optimization**: Improve description and summarization quality
- **Language Support**: Add support for more languages
- **UI/UX Enhancements**: Better visual design and user experience
- **Performance Optimization**: Faster processing and lower resource usage
- **Additional Features**: New accessibility tools and AI capabilities

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Google Chrome Team**: For creating the built-in AI APIs
- **Accessibility Community**: For guidance on inclusive design principles
- **Chrome Extension Developers**: For best practices and technical insights
- **AI Research Community**: For advancing accessible AI technologies

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/your-username/aria-extension/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/aria-extension/discussions)
- **Email**: aria-extension@example.com

---

**Made with ❤️ for accessibility and powered by Chrome's built-in AI**

*Aria - Because everyone deserves an accessible web experience*
