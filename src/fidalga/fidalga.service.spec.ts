import { Test, TestingModule } from '@nestjs/testing';
import { FidalgaService } from './fidalga.service';

describe('FidalgaService', () => {
  let service: FidalgaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FidalgaService],
    }).compile();

    service = module.get<FidalgaService>(FidalgaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
