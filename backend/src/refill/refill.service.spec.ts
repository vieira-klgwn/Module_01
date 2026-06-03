import { Test, TestingModule } from '@nestjs/testing';
import { RefillService } from './refill.service';



describe('RefillService', () => {
  let service: RefillService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RefillService],
    }).compile();

    service = module.get<RefillService>(RefillService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
