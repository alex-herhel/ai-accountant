export type Credentials = {
  email: string;
  password: string;
};

export type LoginFormProps = {
  error?: string;
  submitting?: boolean;
  onSubmit: (credentials: Credentials) => void;
};
