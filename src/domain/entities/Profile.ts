export interface Address {
  label: string;
  details: string;
  isDefault: boolean;
}

export class Profile {
  readonly id: string;
  readonly authId: string;
  name: string;
  lastname?: string;
  age?: number;
  preferences?: string[];
  addresses?: Address[];
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}
