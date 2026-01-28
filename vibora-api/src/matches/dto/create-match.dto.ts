export class CreateMatchDto {
  organizerId: string;
  start_time: string;
  end_time: string;
  level_min: number;
  level_max: number;
  slots_needed: number;
  latitude: number;
  longitude: number;
  description?: string;
}
