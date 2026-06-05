import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChatDto {
  @ApiProperty({
    description:
      'La consulta o pregunta legal/técnica sobre gestión de residuos',
    example: '¿Qué establece la Ley de Gestión Integral de la Basura?',
  })
  @IsString()
  @IsNotEmpty()
  query: string;

  @ApiProperty({
    description:
      'El identificador de sesión para mantener el hilo de la conversación',
    example: 'session-123456',
  })
  @IsString()
  @IsNotEmpty()
  sessionId: string;
}
