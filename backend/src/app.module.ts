import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import { UsersModule } from './users/users.module';
import { ShipsModule } from './ships/ships.module';
import { PortsModule } from './ports/ports.module';
import { CargoModule } from './cargo/cargo.module';
import { VoyagesModule } from './voyages/voyages.module';
import { ContractsModule } from './contracts/contracts.module';
import { BrokerageModule } from './brokerage/brokerage.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ShipsModule,
    PortsModule,
    CargoModule,
    VoyagesModule,
    ContractsModule,
    BrokerageModule,
    ReportsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
