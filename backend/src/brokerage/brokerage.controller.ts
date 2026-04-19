import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { BrokerageService } from './brokerage.service';
import { CreateBrokerageDto } from './dto/create-brokerage.dto';
import { UpdateBrokerageDto } from './dto/update-brokerage.dto';

@Controller('api/brokerage')
@Roles(UserRole.ADMIN, UserRole.BROKER)
export class BrokerageController {
  constructor(private readonly brokerageService: BrokerageService) {}

  @Post()
  create(@Body() dto: CreateBrokerageDto) {
    return this.brokerageService.create(dto);
  }

  @Get()
  findAll() {
    return this.brokerageService.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateBrokerageDto) {
    return this.brokerageService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.brokerageService.remove(id);
  }
}
