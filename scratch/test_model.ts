import { InMemoryRunner, isFinalResponse, stringifyContent } from '@google/adk';
import { consultorIA_GIRS } from './src/agent/core/agent';

async function main() {
  console.log('Iniciando consulta...');
  try {
    const runner = new InMemoryRunner({
      agent: consultorIA_GIRS,
      appName: 'girs-api',
    });

    let text = '';
    
    await runner.sessionService.getOrCreateSession({
      appName: 'girs-api',
      userId: 'test-user',
      sessionId: 'test-session',
    });

    for await (const event of runner.runAsync({
      userId: 'test-user',
      sessionId: 'test-session',
      newMessage: { role: 'user', parts: [{ text: '¿Tienen los ciudadanos derecho constitucional a un ambiente libre de contaminación?' }] },
    })) {
      if (isFinalResponse(event)) {
        text = stringifyContent(event);
      }
    }
    console.log('Respuesta:', text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Error al invocar el modelo:', message);
  }
}

void main();
