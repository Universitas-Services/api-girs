import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InMemoryRunner, isFinalResponse, stringifyContent } from '@google/adk';
import { consultorIA_GIRS } from './core/agent';

@Injectable()
export class AgentService {
  private readonly runner: InMemoryRunner;

  constructor() {
    this.runner = new InMemoryRunner({
      agent: consultorIA_GIRS,
      appName: 'girs-api',
    });
  }

  async interactWithAgent(
    query: string,
    sessionId: string,
  ): Promise<{ text: string }> {
    try {
      let finalText = '';

      await this.runner.sessionService.getOrCreateSession({
        appName: 'girs-api',
        userId: 'default-user',
        sessionId,
      });

      for await (const event of this.runner.runAsync({
        userId: 'default-user',
        sessionId,
        newMessage: { role: 'user', parts: [{ text: query }] },
      })) {
        if (isFinalResponse(event)) {
          finalText = stringifyContent(event);
        }
      }

      return { text: finalText };
    } catch (error) {
      console.error('AgentService error:', error);
      throw new InternalServerErrorException(
        'Error interno al consultar la base de datos legal',
      );
    }
  }
}
