export interface ReligionRequest {
  name: string;
  isActive: boolean;
}

export interface ReligionResponse extends ReligionRequest {
  id: number;
}
