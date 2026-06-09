import React, {
  createContext,
  useState,
  useEffect,
  ReactNode,
  useContext,
} from "react";
import { api } from "../api/axios";

type Usuario = {
  id_usuario: number;
  nombre_usuario: string;
  nombres?: string;
  apellidos?: string;
  roles?: string[];
};

interface LoginResponse {
  token?: string;
  token_jwt?: string;
  usuario: Usuario;
  session_id?: string;
}

type AuthContextType = {
  usuario: Usuario | null;
  token: string | null;
  sessionId: string | null;
  login: (username: string, password: string, recaptchaToken: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ===== Helpers para cargar desde localStorage =====

const getInitialToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
};

const getInitialUser = (): Usuario | null => {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem("usuario");
  return stored ? (JSON.parse(stored) as Usuario) : null;
};

const getInitialSessionId = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("session_id");
};

// ===== Provider =====

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(getInitialUser);
  const [token, setToken] = useState<string | null>(getInitialToken);
  const [sessionId, setSessionId] = useState<string | null>(getInitialSessionId);

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");

    if (usuario) localStorage.setItem("usuario", JSON.stringify(usuario));
    else localStorage.removeItem("usuario");

    if (sessionId) localStorage.setItem("session_id", sessionId);
    else localStorage.removeItem("session_id");
  }, [token, usuario, sessionId]);

  const login = async (
    username: string,
    password: string,
    recaptchaToken: string
  ) => {
    const usernameTrimmed = username.trim();
    if (!usernameTrimmed || !password || !recaptchaToken) {
      throw new Error("Todos los campos son requeridos");
    }

    // Solo incluir captchaToken si es válido
    const payload: { usuario: string; contrasena: string; captchaToken?: string } = {
      usuario: usernameTrimmed,
      contrasena: password,
    };

    // Solo agregar captchaToken si existe y es válido
    if (recaptchaToken && typeof recaptchaToken === 'string' && recaptchaToken.length > 0) {
      payload.captchaToken = recaptchaToken;
    }

    console.log("Enviando login con:", { usuario: payload.usuario, tienePassword: !!payload.contrasena, tieneCaptcha: !!payload.captchaToken });

    const response = await api.post<LoginResponse>("/auth/login", payload);
    const data = response.data;

    // Backend devuelve 'token' o 'token_jwt', aceptamos ambos
    const tokenValue = data.token || data.token_jwt;
    const usuarioData = data.usuario;
    const sessionIdValue = data.session_id;

    if (!tokenValue || !usuarioData) {
      throw new Error("Respuesta de login inválida: faltan datos del usuario");
    }

    setToken(tokenValue);
    setUsuario(usuarioData);
    if (sessionIdValue) {
      setSessionId(sessionIdValue);
    }
  };

  const logout = async () => {
    try {
      // Intentar cerrar sesión en el backend si hay token y session_id
      if (token && sessionId) {
        await api.post("/auth/logout", { session_id: sessionId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (error) {
      console.error("Error al cerrar sesión en el backend:", error);
      // Continuar con el logout local aunque falle el backend
    } finally {
      setToken(null);
      setUsuario(null);
      setSessionId(null);
    }
  };

  const value: AuthContextType = { usuario, token, sessionId, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ===== Hook useAuth =====

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
};
