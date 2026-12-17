import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const MAX_INT = 2_147_483_647; // largest value a Postgres "integer" column can hold

// Like ParseIntPipe, but only accepts plain positive ids: "1", "42".
// Rejects "abc", "0", "-1", "1e3", "0x10" and ids too big for the database (which would be a 500).
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    if (!/^[1-9]\d{0,9}$/.test(value) || Number(value) > MAX_INT) {
      throw new BadRequestException('id must be a positive integer');
    }
    return Number(value);
  }
}
