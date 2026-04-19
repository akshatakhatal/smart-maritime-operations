import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { ShipsService } from './ships.service';
import { CreateShipDto } from './dto/create-ship.dto';
import { UpdateShipDto } from './dto/update-ship.dto';

@Controller('api/ships')
@Roles(UserRole.ADMIN, UserRole.SHIP_OWNER)
export class ShipsController {
  constructor(private readonly shipsService: ShipsService) {}

  @Post()
  create(@Body() dto: CreateShipDto) {
    return this.shipsService.create(dto);
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.SHIP_OWNER,
    UserRole.BROKER,
    UserRole.CLIENT,
  )
  findAll() {
    return this.shipsService.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateShipDto) {
    return this.shipsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.shipsService.remove(id);
  }
}
