export type FieldError = {
  field: string;
  message: string;
};

export type ApiError = {
  status: number;
  code: string;
  message: string;
  fields: FieldError[];
};

export type Wallet = {
  id: string;
  username: string;
  fullName: string;
  balance: string;
  currency: string;
  createdAt: string;
};
