export type UserFilterType = 'active' | 'inactive' | 'all';

export type UserType = {
  id: number;
  username: string;
  password?: string;
  status: 'active' | 'inactive';
};

export type UserFormValues = {
  username: string;
  password?: string;
  confirmPassword?: string;
  status?: 'active' | 'inactive';
};