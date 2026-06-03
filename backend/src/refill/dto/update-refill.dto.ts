import { PartialType } from '@nestjs/swagger';
import { CreateRefillDto } from './create-refill.dto'; // Adjust path as needed

export class UpdateRefillDto extends PartialType(CreateRefillDto) {}
