import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { CargoService } from './cargo.service';
import { CreateCargoDto } from './dto/create-cargo.dto';
import { UpdateCargoDto } from './dto/update-cargo.dto';

@Controller('api/cargo')
@Roles(UserRole.ADMIN)
export class CargoController {
  constructor(private readonly cargoService: CargoService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.CLIENT)
  create(@Body() dto: CreateCargoDto) {
    return this.cargoService.create(dto);
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.SHIP_OWNER,
    UserRole.BROKER,
    UserRole.CLIENT,
  )
  findAll() {
    return this.cargoService.findAll();
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.BROKER)
  update(@Param('id') id: string, @Body() dto: UpdateCargoDto) {
    return this.cargoService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cargoService.remove(id);
  }
}
