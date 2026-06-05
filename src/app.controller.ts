import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('General')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'Ruta raíz de prueba',
    description:
      'Devuelve un saludo sencillo para comprobar la salud de la API backend.',
  })
  @ApiResponse({
    status: 200,
    description: 'Mensaje de saludo devuelto con éxito.',
    type: String,
  })
  getHello(): string {
    return this.appService.getHello();
  }
}
