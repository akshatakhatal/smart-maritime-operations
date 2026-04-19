import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { PortsService } from './ports.service';
import { CreatePortDto } from './dto/create-port.dto';
import { UpdatePortDto } from './dto/update-port.dto';

@Controller('api/ports')
@Roles(UserRole.ADMIN)
export class PortsController {
  constructor(private readonly portsService: PortsService) {}

  @Post()
  create(@Body() dto: CreatePortDto) {
    return this.portsService.create(dto);
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.SHIP_OWNER,
    UserRole.BROKER,
    UserRole.CLIENT,
  )
  findAll() {
    return this.portsService.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePortDto) {
    return this.portsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.portsService.remove(id);
  }
}
