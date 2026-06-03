import { Test, TestingModule } from '@nestjs/testing';
import { RefillController } from './refill.controller';

describe('RefillController', () => {
  let controller: RefillController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RefillController],
    }).compile();

    controller = module.get<RefillController>(RefillController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
