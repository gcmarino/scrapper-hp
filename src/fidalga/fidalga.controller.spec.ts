import { Test, TestingModule } from '@nestjs/testing';
import { FidalgaController } from './fidalga.controller';
import { FidalgaService } from './fidalga.service';

describe('FidalgaController', () => {
  let controller: FidalgaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FidalgaController],
      providers: [FidalgaService],
    }).compile();

    controller = module.get<FidalgaController>(FidalgaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
