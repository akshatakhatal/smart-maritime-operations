import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { VoyagesController } from './voyages.controller';
import { VoyagesService } from './voyages.service';

@Module({
  imports: [PrismaModule],
  controllers: [VoyagesController],
  providers: [VoyagesService],
  exports: [VoyagesService],
})
export class VoyagesModule {}
