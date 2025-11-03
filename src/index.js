export { ChatSession } from './chatSession.js';
export { AIAgent } from './aiAgent.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Enable CORS for all requests
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      if (url.pathname === '/') {
        // Serve the main chat interface
        return new Response(await getHTML(), {
          headers: { 
            'Content-Type': 'text/html',
            ...corsHeaders
          },
        });
      }

      if (url.pathname === '/api/chat' && request.method === 'POST') {
        return await handleChat(request, env);
      }

      if (url.pathname === '/api/test-chat' && request.method === 'POST') {
        return await handleTestChat(request, env);
      }

      if (url.pathname === '/api/agent/capabilities' && request.method === 'GET') {
        return await getAgentCapabilities();
      }

      if (url.pathname === '/api/sessions' && request.method === 'GET') {
        return await listSessions(request, env);
      }

      if (url.pathname === '/api/agent/chat' && request.method === 'POST') {
        return await handleAgentChat(request, env);
      }

      if (url.pathname.startsWith('/api/agent/') && request.method === 'GET') {
        return await handleAgentAPI(request, env);
      }

      if (url.pathname === '/ws' && request.headers.get('Upgrade') === 'websocket') {
        return await handleWebSocket(request, env);
      }

      return new Response('Not Found', { 
        status: 404,
        headers: corsHeaders
      });
    } catch (error) {
      console.error('Error:', error);
      return new Response(`Error: ${error.message}`, { 
        status: 500,
        headers: corsHeaders
      });
    }
  },
};

async function handleChat(request, env) {
  const { message, sessionId = 'default' } = await request.json();
  
  if (!message) {
    return new Response(JSON.stringify({ error: 'Message is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Get or create a Durable Object for this session
  const id = env.CHAT_SESSION.idFromName(sessionId);
  const chatSession = env.CHAT_SESSION.get(id);
  
  // Call the chat session to process the message
  const response = await chatSession.fetch(new Request('http://localhost/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
    headers: { 'Content-Type': 'application/json' }
  }), env);

  return response;
}

async function listSessions(request, env) {
  const id = env.CHAT_SESSION.idFromName('session-manager');
  const chatSession = env.CHAT_SESSION.get(id);
  
  const response = await chatSession.fetch(new Request('http://localhost/sessions', {
    method: 'GET'
  }), env);

  return response;
}

async function getHTML() {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CF AI Assistant</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        
        .chat-container {
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
            width: 100%;
            max-width: 800px;
            height: 600px;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        
        .chat-header {
            background: linear-gradient(90deg, #4f46e5, #7c3aed);
            color: white;
            padding: 20px;
            text-align: center;
        }
        
        .chat-header h1 {
            font-size: 1.5rem;
            font-weight: 600;
        }
        
        .chat-messages {
            flex: 1;
            padding: 20px;
            overflow-y: auto;
            background: #f8fafc;
        }
        
        .message {
            margin-bottom: 15px;
            display: flex;
            align-items: flex-start;
            gap: 10px;
        }
        
        .message.user {
            flex-direction: row-reverse;
        }
        
        .message-content {
            max-width: 70%;
            padding: 12px 16px;
            border-radius: 18px;
            word-wrap: break-word;
        }
        
        .message.user .message-content {
            background: #4f46e5;
            color: white;
            border-bottom-right-radius: 4px;
        }
        
        .message.assistant .message-content {
            background: white;
            color: #1f2937;
            border: 1px solid #e5e7eb;
            border-bottom-left-radius: 4px;
        }
        
        .avatar {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            font-weight: 600;
            flex-shrink: 0;
        }
        
        .avatar.user {
            background: #4f46e5;
            color: white;
        }
        
        .avatar.assistant {
            background: #10b981;
            color: white;
        }
        
        .chat-input {
            padding: 20px;
            background: white;
            border-top: 1px solid #e5e7eb;
        }
        
        .input-group {
            display: flex;
            gap: 10px;
        }
        
        .input-field {
            flex: 1;
            padding: 12px 16px;
            border: 2px solid #e5e7eb;
            border-radius: 25px;
            outline: none;
            font-size: 14px;
        }
        
        .input-field:focus {
            border-color: #4f46e5;
        }
        
        .send-button {
            padding: 12px 24px;
            background: #4f46e5;
            color: white;
            border: none;
            border-radius: 25px;
            cursor: pointer;
            font-weight: 600;
            transition: background 0.2s;
        }
        
        .send-button:hover:not(:disabled) {
            background: #3730a3;
        }
        
        .send-button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        
        .typing-indicator {
            display: none;
            padding: 12px 16px;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 18px;
            max-width: 70%;
            margin-bottom: 15px;
        }
        
        .typing-dots {
            display: flex;
            gap: 4px;
        }
        
        .typing-dot {
            width: 8px;
            height: 8px;
            background: #9ca3af;
            border-radius: 50%;
            animation: typing 1.4s infinite;
        }
        
        .typing-dot:nth-child(2) {
            animation-delay: 0.2s;
        }
        
        .typing-dot:nth-child(3) {
            animation-delay: 0.4s;
        }
        
        @keyframes typing {
            0%, 60%, 100% {
                transform: translateY(0);
            }
            30% {
                transform: translateY(-10px);
            }
        }
        
        .session-info {
            font-size: 0.8rem;
            opacity: 0.8;
            margin-top: 5px;
        }
    </style>
</head>
<body>
    <div class="chat-container">
        <div class="chat-header">
            <h1>🤖 CF AI Assistant</h1>
            <div class="session-info">Powered by Cloudflare Workers & Llama 3.3</div>
        </div>
        
        <div class="chat-messages" id="messages">
            <div class="message assistant">
                <div class="avatar assistant">AI</div>
                <div class="message-content">
                    Hello! I'm your AI assistant powered by Cloudflare Workers and Llama 3.3. 
                    I can help you with questions, provide information, and have conversations. 
                    Your conversation history is stored using Durable Objects for persistence. 
                    How can I help you today?
                </div>
            </div>
        </div>
        
        <div class="typing-indicator" id="typingIndicator">
            <div class="typing-dots">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
        
        <div class="chat-input">
            <div class="input-group">
                <input 
                    type="text" 
                    id="messageInput" 
                    class="input-field" 
                    placeholder="Type your message..."
                    maxlength="1000"
                >
                <button id="sendButton" class="send-button">Send</button>
            </div>
        </div>
    </div>

    <script>
        const messagesContainer = document.getElementById('messages');
        const messageInput = document.getElementById('messageInput');
        const sendButton = document.getElementById('sendButton');
        const typingIndicator = document.getElementById('typingIndicator');
        
        let sessionId = 'session-' + Math.random().toString(36).substr(2, 9);
        
        function addMessage(content, isUser = false) {
            const messageDiv = document.createElement('div');
            messageDiv.className = \`message \${isUser ? 'user' : 'assistant'}\`;
            
            messageDiv.innerHTML = \`
                <div class="avatar \${isUser ? 'user' : 'assistant'}">
                    \${isUser ? 'You' : 'AI'}
                </div>
                <div class="message-content">\${content}</div>
            \`;
            
            messagesContainer.appendChild(messageDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
        
        function showTypingIndicator() {
            typingIndicator.style.display = 'block';
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
        
        function hideTypingIndicator() {
            typingIndicator.style.display = 'none';
        }
        
        async function sendMessage() {
            const message = messageInput.value.trim();
            if (!message) return;
            
            addMessage(message, true);
            messageInput.value = '';
            sendButton.disabled = true;
            showTypingIndicator();
            
            try {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ 
                        message: message,
                        sessionId: sessionId 
                    }),
                });
                
                const data = await response.json();
                
                if (data.error) {
                    addMessage(\`Error: \${data.error}\`);
                } else {
                    addMessage(data.response);
                }
            } catch (error) {
                addMessage(\`Error: \${error.message}\`);
            } finally {
                hideTypingIndicator();
                sendButton.disabled = false;
                messageInput.focus();
            }
        }
        
        sendButton.addEventListener('click', sendMessage);
        
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
        
        // Focus input on page load
        messageInput.focus();
    </script>
</body>
</html>
  `;
}

async function handleAgentChat(request, env) {
  const { message, sessionId = 'default', metadata = {} } = await request.json();
  
  if (!message) {
    return new Response(JSON.stringify({ error: 'Message is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Get or create an AI Agent Durable Object for this session
  const id = env.CHAT_SESSION.idFromName(`agent-${sessionId}`);
  const aiAgent = env.CHAT_SESSION.get(id);
  
  // Call the AI agent to process the message
  const response = await aiAgent.fetch(new Request('http://localhost/chat', {
    method: 'POST',
    body: JSON.stringify({ message, metadata }),
    headers: { 'Content-Type': 'application/json' }
  }), env);

  return response;
}

async function handleAgentAPI(request, env) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get('sessionId') || 'default';
  
  // Get the AI Agent Durable Object
  const id = env.CHAT_SESSION.idFromName(`agent-${sessionId}`);
  const aiAgent = env.CHAT_SESSION.get(id);
  
  // Forward the request to the agent
  const agentUrl = url.pathname.replace('/api/agent', '');
  const response = await aiAgent.fetch(new Request(`http://localhost${agentUrl}`, {
    method: request.method,
    headers: request.headers
  }), env);

  return response;
}

async function handleWebSocket(request, env) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get('sessionId') || 'default';
  
  // Get the AI Agent Durable Object for WebSocket handling
  const id = env.CHAT_SESSION.idFromName(`agent-${sessionId}`);
  const aiAgent = env.CHAT_SESSION.get(id);
  
  // Forward the WebSocket upgrade to the agent
  return await aiAgent.fetch(request, env);
}

async function handleTestChat(request, env) {
  const { message, sessionId = 'default' } = await request.json();
  
  if (!message) {
    return new Response(JSON.stringify({ error: 'Message is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Mock AI response for local testing
  const mockResponse = `Hello! This is a test response to your message: "${message}". The CF AI Assistant is working locally! 🚀`;
  
  return new Response(JSON.stringify({
    response: mockResponse,
    sessionId: sessionId,
    messageCount: 1,
    mode: 'test'
  }), {
    headers: { 'Content-Type': 'application/json' },
  });
}

async function getAgentCapabilities() {
  const capabilities = {
    aiModel: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    realTimeCommunication: true,
    persistentState: true,
    conversationMemory: true,
    codeFormatting: true,
    contextualResponses: true,
    webSocketSupport: true,
    multiModalSupport: false,
    customInstructions: true,
    analyticsTracking: true,
    mode: "local-test"
  };
  
  return new Response(JSON.stringify(capabilities), {
    headers: { 'Content-Type': 'application/json' },
  });
}