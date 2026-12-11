import type { LoginRequest, RegisterRequest } from '../types/auth';
import { API_BASE_URL } from './apiConfig';

function extractBearerToken(authHeader: string | null): string | null {
  if (!authHeader) {
    return null;
  }
  const trimmed = authHeader.trim();
  if (/^Bearer\s+/i.test(trimmed)) {
    const token = trimmed.replace(/^Bearer\s+/i, '').trim();
    return token.length > 0 ? token : null;
  }
  return trimmed.length > 0 ? trimmed : null;
}

export async function loginUser(credentials: LoginRequest): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('Usuario o contraseña incorrectos.');
    }
    throw new Error(
      `No se pudo iniciar sesión (error ${response.status}).`,
    );
  }

  const token = extractBearerToken(response.headers.get('Authorization'));
  if (!token) {
    throw new Error(
      'El servidor no devolvió el token Bearer en el encabezado Authorization.',
    );
  }

  return token;
}

export async function registerUser(payload: RegisterRequest): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(
      `No se pudo registrar el usuario (error ${response.status}). Verifica que el usuario no exista ya.`,
    );
  }

  const headerToken = extractBearerToken(
    response.headers.get('Authorization'),
  );
  if (headerToken) {
    return headerToken;
  }

  return loginUser({
    username: payload.username,
    password: payload.password,
  });
}
