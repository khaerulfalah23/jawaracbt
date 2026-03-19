export type LoginValues = {
  email: string;
  password: string;
  remember: boolean;
};

export type LoginCredentials = Pick<LoginValues, "email" | "password">;

export type LoginErrors = Partial<Record<"email" | "password", string>>;

export type ForgotPasswordInput = {
  email: string;
};

export type ForgotPasswordErrors = Partial<Record<"email", string>>;

export type ForgotPasswordResult =
  | {
      success: true;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type ResetPasswordValues = {
  password: string;
  confirmPassword: string;
};

export type ResetPasswordErrors = Partial<
  Record<"password" | "confirmPassword", string>
>;
