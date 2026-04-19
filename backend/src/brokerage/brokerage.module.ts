import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { BrokerageController } from './brokerage.controller';
import { BrokerageService } from './brokerage.service';

@Module({
  imports: [PrismaModule],
  controllers: [BrokerageController],
  providers: [BrokerageService],
  exports: [BrokerageService],
})
export class BrokerageModule {}
