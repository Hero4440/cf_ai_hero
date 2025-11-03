// Enhanced AI Agent using Cloudflare Agents framework concepts
export class AIAgent {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.storage = state.storage;
    this.sessionId = state.id.toString();
    
    // Agent configuration
    this.config = {
      model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
      maxTokens: 512,
      temperature: 0.7,
      maxHistoryLength: 50,
      systemPrompt: this.getSystemPrompt()
    };
  }

  // WebSocket support for real-time communication
  async fetch(request, env) {
    const url = new URL(request.url);
    
    // Handle WebSocket upgrade for real-time communication
    if (request.headers.get('Upgrade') === 'websocket') {
      return await this.handleWebSocket(request);
    }
    
    // Handle regular HTTP requests
    if (url.pathname === '/chat' && request.method === 'POST') {
      return await this.processMessage(request);
    }
    
    if (url.pathname === '/agent/status' && request.method === 'GET') {
      return await this.getAgentStatus();
    }
    
    if (url.pathname === '/agent/capabilities' && request.method === 'GET') {
      return await this.getCapabilities();
    }
    
    return new Response('Not Found', { status: 404 });
  }

  async handleWebSocket(request) {
    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);

    // Accept the WebSocket connection
    server.accept();
    
    // Set up message handling
    server.addEventListener('message', async (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'chat') {
          const response = await this.processMessageInternal(data.message);
          server.send(JSON.stringify({
            type: 'response',
            data: response,
            timestamp: Date.now()
          }));
        }
        
        if (data.type === 'ping') {
          server.send(JSON.stringify({
            type: 'pong',
            timestamp: Date.now()
          }));
        }
        
      } catch (error) {
        server.send(JSON.stringify({
          type: 'error',
          error: error.message,
          timestamp: Date.now()
        }));
      }
    });

    // Handle connection close
    server.addEventListener('close', async () => {
      await this.updateConnectionMetrics(false);
    });

    // Update connection metrics
    await this.updateConnectionMetrics(true);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async processMessage(request) {
    try {
      const { message, metadata = {} } = await request.json();
      const response = await this.processMessageInternal(message, metadata);
      
      return new Response(JSON.stringify(response), {
        headers: { 'Content-Type': 'application/json' },
      });
      
    } catch (error) {
      return new Response(JSON.stringify({
        error: error.message,
        timestamp: Date.now()
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  async processMessageInternal(message, metadata = {}) {
    // Enhanced agent state management
    const agentState = await this.getAgentState();
    
    // Update conversation context
    const conversationHistory = await this.getConversationHistory();
    
    // Add user message to history
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: Date.now(),
      metadata: metadata
    };
    
    conversationHistory.push(userMessage);
    
    // Prepare enhanced context for AI
    const enhancedContext = await this.buildEnhancedContext(conversationHistory, agentState);
    
    // Generate AI response with enhanced capabilities
    const aiResponse = await this.generateAIResponse(enhancedContext);
    
    // Process and enhance the response
    const processedResponse = await this.processAIResponse(aiResponse, agentState);
    
    // Add assistant message to history
    const assistantMessage = {
      role: 'assistant',
      content: processedResponse.content,
      timestamp: Date.now(),
      metadata: processedResponse.metadata
    };
    
    conversationHistory.push(assistantMessage);
    
    // Update persistent state
    await this.updateConversationHistory(conversationHistory);
    await this.updateAgentState(agentState, { lastInteraction: Date.now() });
    
    return {
      response: processedResponse.content,
      metadata: processedResponse.metadata,
      agentState: {
        sessionId: this.sessionId,
        messageCount: conversationHistory.length,
        capabilities: await this.getActiveCapabilities()
      }
    };
  }

  async buildEnhancedContext(history, agentState) {
    const recentHistory = history.slice(-10);
    
    return {
      messages: [
        { role: 'system', content: this.config.systemPrompt },
        ...recentHistory.map(msg => ({
          role: msg.role,
          content: msg.content
        }))
      ],
      agentContext: {
        sessionId: this.sessionId,
        conversationLength: history.length,
        userPreferences: agentState.preferences || {},
        capabilities: await this.getActiveCapabilities(),
        timestamp: Date.now()
      }
    };
  }

  async generateAIResponse(context) {
    try {
      const response = await this.env.AI.run(this.config.model, {
        messages: context.messages,
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        stream: false
      });
      
      return {
        content: response.response,
        usage: response.usage || {},
        model: this.config.model
      };
      
    } catch (error) {
      throw new Error(`AI generation failed: ${error.message}`);
    }
  }

  async processAIResponse(aiResponse, agentState) {
    let content = aiResponse.content.trim();
    
    // Enhanced response processing
    const metadata = {
      model: aiResponse.model,
      usage: aiResponse.usage,
      processingSteps: [],
      capabilities: []
    };
    
    // Detect and handle different response types
    if (this.isCodeResponse(content)) {
      content = this.formatCodeResponse(content);
      metadata.capabilities.push('code_formatting');
    }
    
    if (this.isQuestionResponse(content)) {
      metadata.capabilities.push('question_answering');
    }
    
    // Add contextual enhancements
    if (agentState.preferences?.verbosity === 'detailed') {
      content = this.addDetailedContext(content);
      metadata.capabilities.push('detailed_responses');
    }
    
    return {
      content: content,
      metadata: metadata
    };
  }

  async getAgentState() {
    const state = await this.storage.get('agent_state') || {
      created: Date.now(),
      preferences: {},
      capabilities: this.getDefaultCapabilities(),
      metrics: {
        totalMessages: 0,
        totalSessions: 0,
        averageResponseTime: 0
      }
    };
    
    return state;
  }

  async updateAgentState(currentState, updates) {
    const updatedState = { ...currentState, ...updates };
    await this.storage.put('agent_state', updatedState);
    return updatedState;
  }

  async getConversationHistory() {
    return await this.storage.get('conversation_history') || [];
  }

  async updateConversationHistory(history) {
    // Keep only recent messages to prevent unlimited growth
    const trimmedHistory = history.slice(-this.config.maxHistoryLength);
    await this.storage.put('conversation_history', trimmedHistory);
    return trimmedHistory;
  }

  async getAgentStatus() {
    const agentState = await this.getAgentState();
    const history = await this.getConversationHistory();
    
    const status = {
      sessionId: this.sessionId,
      status: 'active',
      uptime: Date.now() - agentState.created,
      messageCount: history.length,
      capabilities: await this.getActiveCapabilities(),
      lastActivity: agentState.lastInteraction || agentState.created,
      metrics: agentState.metrics || {}
    };
    
    return new Response(JSON.stringify(status), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  async getCapabilities() {
    const capabilities = {
      aiModel: this.config.model,
      realTimeCommunication: true,
      persistentState: true,
      conversationMemory: true,
      codeFormatting: true,
      contextualResponses: true,
      webSocketSupport: true,
      multiModalSupport: false, // Could be extended
      customInstructions: true,
      analyticsTracking: true
    };
    
    return new Response(JSON.stringify(capabilities), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  getDefaultCapabilities() {
    return [
      'conversation',
      'question_answering',
      'code_assistance',
      'explanation',
      'creative_writing',
      'analysis'
    ];
  }

  async getActiveCapabilities() {
    const agentState = await this.getAgentState();
    return agentState.capabilities || this.getDefaultCapabilities();
  }

  getSystemPrompt() {
    return `You are an advanced AI assistant powered by Cloudflare Agents framework. You have the following capabilities:

1. Persistent conversation memory across sessions
2. Real-time communication via WebSockets
3. Context-aware responses based on user preferences
4. Code formatting and technical assistance
5. Analytical and creative capabilities

You should:
- Provide helpful, accurate, and contextual responses
- Remember conversation context and user preferences
- Format code and technical content clearly
- Be concise yet comprehensive when needed
- Adapt your response style to user preferences

Current session capabilities include persistent state management, real-time communication, and enhanced context awareness.`;
  }

  isCodeResponse(content) {
    return /```|`[^`]+`|function|class|import|export|const|let|var/.test(content);
  }

  isQuestionResponse(content) {
    return content.includes('?') || /^(what|how|when|where|why|who)/i.test(content);
  }

  formatCodeResponse(content) {
    // Enhanced code formatting logic
    return content.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, language, code) => {
      return `\`\`\`${language || 'text'}\n${code.trim()}\n\`\`\``;
    });
  }

  addDetailedContext(content) {
    return `${content}\n\n💡 *This response was enhanced with additional context based on your preferences for detailed explanations.*`;
  }

  async updateConnectionMetrics(connected) {
    const agentState = await this.getAgentState();
    const metrics = agentState.metrics || {};
    
    if (connected) {
      metrics.totalConnections = (metrics.totalConnections || 0) + 1;
      metrics.lastConnection = Date.now();
    } else {
      metrics.lastDisconnection = Date.now();
    }
    
    await this.updateAgentState(agentState, { metrics });
  }

  // Autonomous task scheduling (placeholder for future enhancements)
  async scheduleTask(taskType, delay = 0) {
    // This would integrate with Cloudflare Workflows for scheduled tasks
    console.log(`Scheduling task: ${taskType} with delay: ${delay}ms`);
    // Implementation would depend on specific task requirements
  }

  // Cleanup and maintenance
  async performMaintenance() {
    const agentState = await this.getAgentState();
    const now = Date.now();
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
    
    if (agentState.lastInteraction && (now - agentState.lastInteraction) > maxAge) {
      // Archive old conversations
      await this.archiveOldConversations();
      return true;
    }
    
    return false;
  }

  async archiveOldConversations() {
    const history = await this.getConversationHistory();
    if (history.length > 0) {
      await this.storage.put(`archived_${Date.now()}`, history);
      await this.storage.delete('conversation_history');
    }
  }
}