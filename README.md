# CF AI Assistant 🤖

An advanced AI-powered chat assistant built on Cloudflare's edge infrastructure, featuring Cloudflare Agents framework, Llama 3.3 integration, persistent conversation memory, and real-time communication.

## ✨ Features

- **🤖 Cloudflare Agents**: Built with the new Cloudflare Agents framework for autonomous AI capabilities
- **🧠 AI-Powered**: Integrates with Llama 3.3 70B via Cloudflare Workers AI
- **💾 Persistent Memory**: Advanced conversation history and agent state management
- **⚡ Edge Computing**: Runs on Cloudflare's global edge network for low latency
- **🔄 Workflow Orchestration**: Multi-step message processing pipeline
- **💬 Real-time Chat**: Modern web interface with WebSocket support
- **🌐 WebSocket Communication**: Real-time bidirectional communication
- **🛡️ Content Filtering**: Input validation and content safety
- **📊 Advanced Analytics**: Agent metrics, conversation tracking, and performance monitoring
- **🎯 Agent Capabilities**: Autonomous task execution, state synchronization, and extensible functionality

## 🏗️ Architecture

### Core Components

1. **Cloudflare Worker** (`src/index.js`)
   - Main request handler
   - API routing for chat, sessions, and agent endpoints
   - WebSocket connection handling
   - Serves the chat interface

2. **AI Agent** (`src/aiAgent.js`) - **NEW! 🚀**
   - Advanced Cloudflare Agents framework implementation
   - Autonomous AI capabilities with persistent state
   - Real-time WebSocket communication
   - Enhanced context awareness and conversation management
   - Agent status monitoring and capabilities API

3. **Chat Session Durable Objects** (`src/chatSession.js`)
   - Traditional conversation storage (legacy support)
   - Session management
   - Message history tracking

4. **Workflow Engine** (`src/workflow.js`)
   - Multi-step message processing pipeline
   - Intent analysis and content filtering
   - Response post-processing and enhancement

5. **Chat Interface** (embedded in `src/index.js`)
   - Modern, responsive UI with agent integration
   - Real-time messaging with WebSocket support
   - Typing indicators and enhanced UX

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

## 🚀 New Agent API Endpoints

### POST /api/agent/chat
Send a message to the enhanced AI Agent with advanced capabilities.

**Request:**
```json
{
  "message": "Explain quantum computing",
  "sessionId": "optional-session-id",
  "metadata": {
    "preferences": {
      "verbosity": "detailed"
    }
  }
}
```

**Response:**
```json
{
  "response": "Quantum computing is a revolutionary...",
  "metadata": {
    "model": "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    "usage": { "tokens": 245 },
    "capabilities": ["question_answering", "detailed_responses"]
  },
  "agentState": {
    "sessionId": "agent-session-abc123",
    "messageCount": 7,
    "capabilities": ["conversation", "code_assistance", "analysis"]
  }
}
```

### GET /api/agent/status?sessionId=session-id
Get the current status and metrics of an AI Agent.

**Response:**
```json
{
  "sessionId": "agent-session-abc123",
  "status": "active",
  "uptime": 3600000,
  "messageCount": 15,
  "capabilities": ["conversation", "question_answering", "code_assistance"],
  "lastActivity": 1699123456789,
  "metrics": {
    "totalMessages": 15,
    "averageResponseTime": 1250
  }
}
```

### GET /api/agent/capabilities
Get the available capabilities of the AI Agent framework.

**Response:**
```json
{
  "aiModel": "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "realTimeCommunication": true,
  "persistentState": true,
  "conversationMemory": true,
  "codeFormatting": true,
  "contextualResponses": true,
  "webSocketSupport": true,
  "multiModalSupport": false,
  "customInstructions": true,
  "analyticsTracking": true
}
```

### WebSocket: /ws?sessionId=session-id
Real-time bidirectional communication with the AI Agent.

**Client Message:**
```json
{
  "type": "chat",
  "message": "Hello in real-time!"
}
```

**Agent Response:**
```json
{
  "type": "response",
  "data": {
    "response": "Hello! I'm responding in real-time via WebSocket.",
    "metadata": { "capabilities": ["real_time_communication"] }
  },
  "timestamp": 1699123456789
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