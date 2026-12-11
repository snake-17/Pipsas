export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  name: string;
  phoneNumber: string;
  address: string;
}

export interface AuthSession {
  token: string;
  username: string;
}
