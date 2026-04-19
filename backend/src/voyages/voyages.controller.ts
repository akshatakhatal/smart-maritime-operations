import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { VoyagesService } from './voyages.service';
import { CreateVoyageDto } from './dto/create-voyage.dto';
import { UpdateVoyageDto } from './dto/update-voyage.dto';

@Controller('api/voyages')
@Roles(UserRole.ADMIN, UserRole.SHIP_OWNER)
export class VoyagesController {
  constructor(private readonly voyagesService: VoyagesService) {}

  @Post()
  create(@Body() dto: CreateVoyageDto) {
    return this.voyagesService.create(dto);
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.SHIP_OWNER,
    UserRole.BROKER,
    UserRole.CLIENT,
  )
  findAll() {
    return this.voyagesService.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateVoyageDto) {
    return this.voyagesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.voyagesService.remove(id);
  }
}
