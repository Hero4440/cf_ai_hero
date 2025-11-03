# CF AI Assistant 🤖

An AI-powered chat assistant built on Cloudflare's edge infrastructure, featuring Llama 3.3 integration, persistent conversation memory, and real-time chat interface.

## ✨ Features

- **🧠 AI-Powered**: Integrates with Llama 3.3 70B via Cloudflare Workers AI
- **💾 Persistent Memory**: Conversation history stored using Durable Objects
- **⚡ Edge Computing**: Runs on Cloudflare's global edge network for low latency
- **🔄 Workflow Orchestration**: Advanced message processing pipeline
- **💬 Real-time Chat**: Modern, responsive web interface
- **🛡️ Content Filtering**: Basic input validation and content safety
- **📊 Analytics**: Conversation metrics and workflow tracking

## 🏗️ Architecture

### Core Components

1. **Cloudflare Worker** (`src/index.js`)
   - Main request handler
   - API routing for chat and sessions
   - Serves the chat interface

2. **Durable Objects** (`src/chatSession.js`)
   - Persistent conversation storage
   - Session management
   - Message history tracking

3. **Workflow Engine** (`src/workflow.js`)
   - Message processing pipeline
   - Intent analysis
   - Response post-processing

4. **Chat Interface** (embedded in `src/index.js`)
   - Modern, responsive UI
   - Real-time messaging
   - Typing indicators

### Technology Stack

- **Runtime**: Cloudflare Workers
- **AI Model**: Llama 3.3 70B (Workers AI)
- **Storage**: Durable Objects
- **Frontend**: Vanilla JavaScript, CSS3
- **Configuration**: Wrangler CLI

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- Cloudflare account with Workers AI enabled
- Wrangler CLI installed globally

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cf_ai_assistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Wrangler**
   ```bash
   # Login to Cloudflare
   wrangler login
   
   # Update wrangler.toml with your account details if needed
   ```

4. **Deploy to Cloudflare**
   ```bash
   # Deploy to development
   wrangler deploy --env development
   
   # Deploy to production
   wrangler deploy --env production
   ```

### Local Development

```bash
# Start local development server
npm run dev

# The application will be available at http://localhost:8787
```

## 🔧 Configuration

### Environment Setup

The application uses `wrangler.toml` for configuration:

```toml
name = "cf-ai-assistant"
main = "src/index.js"
compatibility_date = "2024-10-15"

[ai]
binding = "AI"

[[durable_objects.bindings]]
name = "CHAT_SESSION"
class_name = "ChatSession"
```

### Workers AI Model

The application uses Llama 3.3 70B Instruct FP8 Fast:
- Model ID: `@cf/meta/llama-3.3-70b-instruct-fp8-fast`
- Max tokens: 512
- Temperature: 0.7
- Stream: false

## 📡 API Endpoints

### POST /api/chat
Send a message to the AI assistant.

**Request:**
```json
{
  "message": "Hello, how are you?",
  "sessionId": "optional-session-id"
}
```

**Response:**
```json
{
  "response": "Hello! I'm doing well, thank you for asking...",
  "sessionId": "session-abc123",
  "messageCount": 3
}
```

### GET /api/sessions
List active chat sessions.

**Response:**
```json
{
  "sessions": [
    {
      "sessionId": "session-abc123",
      "lastActivity": 1699123456789,
      "messageCount": 5,
      "conversationPreview": ["user: Hello", "assistant: Hi there!"]
    }
  ],
  "totalSessions": 1
}
```

## 🏃‍♂️ Usage Examples

### Basic Chat
1. Open the deployed URL in your browser
2. Type a message in the input field
3. Press Enter or click Send
4. Watch the AI respond in real-time

### Session Management
- Each browser session gets a unique session ID
- Conversation history is automatically preserved
- Sessions expire after 7 days of inactivity

### API Usage
```javascript
// Send a message via API
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: "Explain quantum computing",
    sessionId: "my-session"
  })
});

const data = await response.json();
console.log(data.response);
```

## 🔒 Security Features

- **Input Validation**: Message length limits and format checking
- **Content Filtering**: Basic pattern matching for suspicious content
- **CORS Headers**: Properly configured for web security
- **Session Isolation**: Each session stored separately in Durable Objects

## 📊 Monitoring & Analytics

The application tracks:
- Total conversations
- Message counts per session
- Workflow processing times
- Success/failure rates
- Session activity patterns

Access metrics via the Cloudflare dashboard or through the Durable Objects storage.

## 🛠️ Development

### Project Structure
```
cf_ai_assistant/
├── src/
│   ├── index.js          # Main worker and chat interface
│   ├── chatSession.js    # Durable Object for sessions
│   └── workflow.js       # Message processing pipeline
├── public/               # Static assets (if any)
├── wrangler.toml        # Cloudflare configuration
└── package.json         # Dependencies and scripts
```

### Adding Features

1. **New API Endpoints**: Add routes in `src/index.js`
2. **Enhanced AI Logic**: Modify `src/chatSession.js`
3. **Workflow Steps**: Extend `src/workflow.js`
4. **UI Improvements**: Update the HTML/CSS/JS in `getHTML()`

### Testing

```bash
# Test locally
npm run dev

# Test specific endpoints
curl -X POST http://localhost:8787/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello!", "sessionId": "test"}'
```

## 🚀 Deployment

### Automated Deployment
```bash
# Deploy to staging
wrangler deploy --env development

# Deploy to production
wrangler deploy --env production
```

### Manual Deployment Steps
1. Ensure all dependencies are installed
2. Update configuration in `wrangler.toml`
3. Run `wrangler deploy`
4. Verify deployment at the generated URL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Cloudflare Workers AI** for the Llama 3.3 integration
- **Cloudflare Durable Objects** for persistent storage
- **Meta** for the Llama 3.3 model
- **Cloudflare** for the amazing edge infrastructure

## 📞 Support

For questions, issues, or contributions:
- Open an issue on GitHub
- Check the Cloudflare Workers documentation
- Review the Workers AI model documentation

---

**Built with ❤️ on Cloudflare's Edge Network**