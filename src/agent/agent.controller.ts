import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AgentService } from './agent.service';
import { ChatDto } from './dto/chat.dto';

@ApiTags('Agente Consultor GIRS')
@Controller('api/chat')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Post()
  @ApiOperation({
    summary: 'Interactuar con el agente Consultor IA GIRS',
    description:
      'Envía una consulta técnico-legal al agente. El agente responderá basándose estrictamente en las normativas del repositorio GIRS.',
  })
  @ApiResponse({
    status: 201,
    description: 'Respuesta del agente generada exitosamente.',
    schema: {
      example: {
        success: true,
        data: {
          text: '¡Hola! Soy el Consultor IA GIRS, una herramienta especializada...',
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Error interno del servidor al procesar la consulta.',
  })
  async handleChat(@Body() chatDto: ChatDto) {
    const result = await this.agentService.interactWithAgent(
      chatDto.query,
      chatDto.sessionId,
    );
    return { success: true, data: result };
  }
}
