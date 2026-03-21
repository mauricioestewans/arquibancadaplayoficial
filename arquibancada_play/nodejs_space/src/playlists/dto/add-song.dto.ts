import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddSongDto {
  @ApiProperty()
  @IsUUID()
  songId: string;
}
