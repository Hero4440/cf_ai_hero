export class ChatSession {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.storage = state.storage;
  }

  async fetch(request, env) {
    const url = new URL(request.url);
    
    if (url.pathname === '/chat' && request.method === 'POST') {
      return await this.handleChat(request, env);
    }
    
    if (url.pathname === '/sessions' && request.method === 'GET') {
      return await this.listSessions();
    }
    
    return new Response('Not Found', { status: 404 });
  }

  async handleChat(request, env) {
    try {
      const { message } = await request.json();
      
      // Get conversation history
      const history = await this.storage.get('history') || [];
      
      // Add user message to history
      const userMessage = { role: 'user', content: message, timestamp: Date.now() };
      history.push(userMessage);
      
      // Prepare messages for AI API
      const messages = [
        {
          role: 'system',
          content: 'You are a helpful AI assistant built on Cloudflare Workers. You are knowledgeable, friendly, and concise. Provide helpful and accurate responses while maintaining a conversational tone.'
        },
        // Include recent conversation history (last 10 messages)
        ...history.slice(-10).map(msg => ({
          role: msg.role,
          content: msg.content
        }))
      ];

      // Call Llama 3.3 via Workers AI
      const aiResponse = await (env?.AI || this.env?.AI).run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: messages,
        max_tokens: 512,
        temperature: 0.7,
        stream: false
      });

      const assistantMessage = {
        role: 'assistant',
        content: aiResponse.response,
        timestamp: Date.now()
      };

      // Add assistant response to history
      history.push(assistantMessage);
      
      // Store updated history (keep last 50 messages to prevent unlimited growth)
      await this.storage.put('history', history.slice(-50));
      
      // Update session metadata
      await this.storage.put('lastActivity', Date.now());
      await this.storage.put('messageCount', history.length);

      return new Response(JSON.stringify({
        response: aiResponse.response,
        sessionId: this.state.id.toString(),
        messageCount: history.length
      }), {
        headers: { 'Content-Type': 'application/json' },
      });

    } catch (error) {
      console.error('Chat error:', error);
      return new Response(JSON.stringify({
        error: `Failed to process message: ${error.message}`
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  async listSessions() {
    try {
      // This is a simplified session list - in a real app you'd track multiple sessions
      const lastActivity = await this.storage.get('lastActivity');
      const messageCount = await this.storage.get('messageCount') || 0;
      const history = await this.storage.get('history') || [];

      const sessionInfo = {
        sessionId: this.state.id.toString(),
        lastActivity: lastActivity || null,
        messageCount: messageCount,
        conversationPreview: history.length > 0 ? 
          history.slice(-2).map(msg => `${msg.role}: ${msg.content.substring(0, 50)}...`) : 
          ['No messages yet']
      };

      return new Response(JSON.stringify({
        sessions: [sessionInfo],
        totalSessions: 1
      }), {
        headers: { 'Content-Type': 'application/json' },
      });

    } catch (error) {
      console.error('Session list error:', error);
      return new Response(JSON.stringify({
        error: `Failed to list sessions: ${error.message}`
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  // Cleanup old sessions (called periodically)
  async cleanup() {
    const lastActivity = await this.storage.get('lastActivity');
    const now = Date.now();
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

    if (lastActivity && (now - lastActivity) > maxAge) {
      await this.storage.deleteAll();
      return true; // Session was cleaned up
    }
    return false; // Session is still active
  }
}