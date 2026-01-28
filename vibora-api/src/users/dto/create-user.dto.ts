export class CreateUserDto {
  email: string;
  full_name: string;
  level: number;
  avatar_url?: string;
  interests?: string[];
  latitude?: number;
  longitude?: number;
}
