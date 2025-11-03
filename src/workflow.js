// Workflow coordination for managing AI conversations and responses
export class ConversationWorkflow {
  constructor(chatSession, env) {
    this.chatSession = chatSession;
    this.env = env;
  }

  async processMessage(userMessage, context = {}) {
    const workflow = {
      id: this.generateWorkflowId(),
      steps: [],
      startTime: Date.now(),
      status: 'running'
    };

    try {
      // Step 1: Validate and preprocess input
      workflow.steps.push(await this.validateInput(userMessage));
      
      // Step 2: Analyze message intent
      workflow.steps.push(await this.analyzeIntent(userMessage));
      
      // Step 3: Generate AI response
      workflow.steps.push(await this.generateResponse(userMessage, context));
      
      // Step 4: Post-process response
      workflow.steps.push(await this.postProcessResponse(workflow.steps[2].output));
      
      workflow.status = 'completed';
      workflow.endTime = Date.now();
      workflow.duration = workflow.endTime - workflow.startTime;
      
      return {
        success: true,
        workflow: workflow,
        response: workflow.steps[3].output
      };

    } catch (error) {
      workflow.status = 'failed';
      workflow.error = error.message;
      workflow.endTime = Date.now();
      
      return {
        success: false,
        workflow: workflow,
        error: error.message
      };
    }
  }

  async validateInput(message) {
    const step = {
      name: 'validate_input',
      startTime: Date.now(),
      status: 'running'
    };

    try {
      // Basic validation
      if (!message || typeof message !== 'string') {
        throw new Error('Invalid message format');
      }

      if (message.length > 2000) {
        throw new Error('Message too long (max 2000 characters)');
      }

      if (message.trim().length === 0) {
        throw new Error('Empty message');
      }

      // Content filtering (basic profanity/harmful content check)
      const suspiciousPatterns = [
        /hack/i, /exploit/i, /malware/i, /virus/i,
        /password/i, /credential/i, /api[_\s]?key/i
      ];

      const containsSuspiciousContent = suspiciousPatterns.some(pattern => 
        pattern.test(message)
      );

      step.output = {
        isValid: true,
        length: message.length,
        containsSuspiciousContent: containsSuspiciousContent,
        cleanedMessage: message.trim()
      };

      step.status = 'completed';
      step.endTime = Date.now();
      return step;

    } catch (error) {
      step.status = 'failed';
      step.error = error.message;
      step.endTime = Date.now();
      throw error;
    }
  }

  async analyzeIntent(message) {
    const step = {
      name: 'analyze_intent',
      startTime: Date.now(),
      status: 'running'
    };

    try {
      // Simple intent classification
      const intents = {
        question: /^(what|how|when|where|why|who|which|can|could|would|should|is|are|do|does|did)/i,
        greeting: /^(hi|hello|hey|good morning|good afternoon|good evening)/i,
        request: /^(please|could you|can you|help me|show me|tell me)/i,
        goodbye: /^(bye|goodbye|see you|talk to you later|thanks|thank you)/i
      };

      let detectedIntent = 'general';
      let confidence = 0.5;

      for (const [intent, pattern] of Object.entries(intents)) {
        if (pattern.test(message.trim())) {
          detectedIntent = intent;
          confidence = 0.8;
          break;
        }
      }

      // Detect if message contains code
      const containsCode = /```|`[^`]+`|function|class|import|export|const|let|var/.test(message);
      
      // Detect if message is asking for explanation
      const isExplanation = /explain|describe|what is|tell me about|how does/i.test(message);

      step.output = {
        intent: detectedIntent,
        confidence: confidence,
        containsCode: containsCode,
        isExplanation: isExplanation,
        messageLength: message.length,
        wordCount: message.split(/\s+/).length
      };

      step.status = 'completed';
      step.endTime = Date.now();
      return step;

    } catch (error) {
      step.status = 'failed';
      step.error = error.message;
      step.endTime = Date.now();
      throw error;
    }
  }

  async generateResponse(message, context) {
    const step = {
      name: 'generate_response',
      startTime: Date.now(),
      status: 'running'
    };

    try {
      // This would typically call the AI model
      // For now, we'll return a structured response
      const response = await this.callAIModel(message, context);
      
      step.output = {
        response: response,
        tokenCount: response.length,
        modelUsed: 'llama-3.3-70b',
        processingTime: Date.now() - step.startTime
      };

      step.status = 'completed';
      step.endTime = Date.now();
      return step;

    } catch (error) {
      step.status = 'failed';
      step.error = error.message;
      step.endTime = Date.now();
      throw error;
    }
  }

  async postProcessResponse(aiOutput) {
    const step = {
      name: 'post_process',
      startTime: Date.now(),
      status: 'running'
    };

    try {
      let processedResponse = aiOutput.response;

      // Clean up response formatting
      processedResponse = processedResponse.trim();
      
      // Add helpful context if response is very short
      if (processedResponse.length < 20) {
        processedResponse += "\n\nIs there anything specific you'd like me to elaborate on?";
      }

      // Format code blocks properly
      processedResponse = this.formatCodeBlocks(processedResponse);

      step.output = {
        originalResponse: aiOutput.response,
        processedResponse: processedResponse,
        modifications: ['trimmed', 'formatted_code'],
        finalLength: processedResponse.length
      };

      step.status = 'completed';
      step.endTime = Date.now();
      return step;

    } catch (error) {
      step.status = 'failed';
      step.error = error.message;
      step.endTime = Date.now();
      throw error;
    }
  }

  async callAIModel(message, context) {
    // This is a placeholder - in the actual implementation,
    // this would be called from the main worker
    return `AI response to: ${message}`;
  }

  formatCodeBlocks(text) {
    // Simple code block formatting
    return text.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, language, code) => {
      return `\`\`\`${language || ''}\n${code.trim()}\n\`\`\``;
    });
  }

  generateWorkflowId() {
    return `workflow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Utility functions for workflow management
export class WorkflowUtils {
  static async logWorkflow(workflow, storage) {
    // Store workflow metrics for analytics
    const workflowLog = {
      id: workflow.id,
      status: workflow.status,
      duration: workflow.duration,
      stepCount: workflow.steps.length,
      timestamp: workflow.startTime,
      success: workflow.status === 'completed'
    };

    await storage.put(`workflow-${workflow.id}`, workflowLog);
    
    // Update aggregated metrics
    const metrics = await storage.get('workflow-metrics') || {
      totalWorkflows: 0,
      successfulWorkflows: 0,
      averageDuration: 0,
      lastUpdated: Date.now()
    };

    metrics.totalWorkflows++;
    if (workflow.status === 'completed') {
      metrics.successfulWorkflows++;
    }
    
    // Calculate new average duration
    const currentAvg = metrics.averageDuration || 0;
    const count = metrics.totalWorkflows;
    metrics.averageDuration = ((currentAvg * (count - 1)) + workflow.duration) / count;
    metrics.lastUpdated = Date.now();

    await storage.put('workflow-metrics', metrics);
  }

  static async getWorkflowMetrics(storage) {
    return await storage.get('workflow-metrics') || {
      totalWorkflows: 0,
      successfulWorkflows: 0,
      averageDuration: 0,
      lastUpdated: null
    };
  }
}