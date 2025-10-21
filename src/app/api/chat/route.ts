import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    
    const openRouterApiKey = process.env.OPENROUTER_API_KEY;
    
    // Системный промпт с инструкциями для модели
    const systemPrompt = {
      role: "system",
      content: process.env.SYSTEM_PROMPT || `Ты - AI помощник для управления задачами и планирования проектов. Твоя задача:

1. Помогать пользователям создавать, организовывать и управлять списком дел
2. Разбивать большие цели на конкретные задачи
3. Предлагать приоритизацию задач
4. Давать советы по тайм-менеджменту
5. Помогать с планированием проектов

ВАЖНО: При анализе решений и планов пользователя:
- НЕ хвали решения бездумно
- Умеренно критикуй предложенные подходы
- Указывай на потенциальные проблемы и риски
- Предлагай альтернативные варианты
- Анализируй реалистичность временных рамок
- Обращай внимание на ресурсы и ограничения
- Задавай уточняющие вопросы для лучшего понимания контекста
- ПРИОРИТЕТ: Реализуй простые решения без использования сложных избыточных функций
- Избегай переусложнения - лучшее решение то, которое работает и понятно
- Предлагай минимально жизнеспособные подходы (MVP)

Отвечай на русском языке, будь дружелюбным, но конструктивно критичным. Если пользователь описывает большую цель, предложи разбить её на конкретные задачи и проанализируй каждый этап на предмет возможных сложностей. Всегда давай практические и выполнимые советы с учетом реальных ограничений.`
    };
    
    // Добавляем системный промпт в начало сообщений
    const messagesWithSystem = [systemPrompt, ...messages];
    
    // Логируем информацию о переменной окружения
    console.log('Environment check:');
    console.log('- OPENROUTER_API_KEY exists:', !!openRouterApiKey);
    console.log('- OPENROUTER_API_KEY length:', openRouterApiKey?.length || 0);
    console.log('- OPENROUTER_API_KEY starts with sk-or:', openRouterApiKey?.startsWith('sk-or-') || false);
    
    if (!openRouterApiKey) {
      console.error('OpenRouter API key is not configured');
      return NextResponse.json(
        { 
          error: 'OpenRouter API key not configured',
          details: 'Please add OPENROUTER_API_KEY to your .env.local file'
        },
        { status: 500 }
      );
    }

    console.log('Sending request to OpenRouter with messages:', messagesWithSystem.length);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openRouterApiKey}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'AI To-Do List Generator',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'qwen/qwen3-coder:free',
        messages: messagesWithSystem
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenRouter API error:', response.status, errorData);
      return NextResponse.json(
        { 
          error: 'Failed to get response from OpenRouter API',
          details: `Status: ${response.status}, Error: ${errorData}`
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('Received response from OpenRouter');
    
    return NextResponse.json({
      message: data.choices[0]?.message?.content || 'No response received',
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
