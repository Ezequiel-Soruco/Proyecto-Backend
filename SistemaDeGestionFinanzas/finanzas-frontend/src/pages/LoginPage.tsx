import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import ReCAPTCHA from "react-google-recaptcha";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordStrengthBar from "../components/PasswordStrengthBar";

const schema = z.object({
  username: z.string().min(3, "Usuario requerido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type FormValues = z.infer<typeof schema>;

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [passwordValue, setPasswordValue] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const passwordField = register("password");

  const onSubmit = async (values: FormValues) => {
    setError(null);
    if (!recaptchaToken) {
      setError("Por favor, completa el reCAPTCHA.");
      return;
    }
    try {
      await login(values.username.trim(), values.password, recaptchaToken);
      navigate("/dashboard");
    } catch (error: unknown) {
      console.error("Error en login:", error);
      
      // Manejar diferentes tipos de errores
      if (error && typeof error === 'object' && 'response' in error) {
        const err = error as { 
          response?: { 
            data?: { 
              mensaje?: string; 
              message?: string; 
              errores?: Array<{ campo?: string; path?: string; mensaje?: string; msg?: string; message?: string }> 
            }; 
            status?: number 
          } 
        };
        const data = err.response?.data;
        
        // Si hay errores de validación, mostrarlos
        if (data?.errores && Array.isArray(data.errores) && data.errores.length > 0) {
          const erroresTexto = data.errores
            .map((e) => {
              const campo = e.campo || e.path || '';
              const mensaje = e.mensaje || e.msg || e.message || '';
              return campo ? `${campo}: ${mensaje}` : mensaje;
            })
            .filter((msg) => msg.length > 0)
            .join('. ');
          setError(erroresTexto || data.mensaje || "Error de validación");
        } else {
          const mensaje = data?.mensaje || data?.message;
          
          if (err.response?.status === 401) {
            setError(mensaje || "Usuario o contraseña incorrectos");
          } else if (err.response?.status === 403) {
            setError(mensaje || "Usuario bloqueado o sin permisos");
          } else if (err.response?.status === 400) {
            setError(mensaje || "Datos inválidos. Verifica tu información");
          } else {
            setError(mensaje || "Error al iniciar sesión. Intenta nuevamente");
          }
        }
      } else if (error && typeof error === 'object' && 'request' in error) {
        setError("No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose");
      } else if (error instanceof Error) {
        setError(error.message || "Error inesperado al iniciar sesión");
      } else {
        setError("Error desconocido. Por favor intenta nuevamente");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4 relative overflow-hidden">
      {/* Background decoration - más pequeñas */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Logo/Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 rounded-2xl mb-4 shadow-xl shadow-emerald-500/30 transform hover:scale-105 transition-transform duration-300">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            Sistema de Gestión
          </h1>
          <p className="text-slate-300">Inicia sesión para continuar</p>
        </div>

        {/* Card de Login */}
        <div className="bg-slate-800/70 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-slate-700/50 hover:border-emerald-500/30 transition-all duration-300">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Usuario
              </label>
              <input
                {...register("username")}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner text-sm"
                placeholder="Ingresa tu usuario"
              />
              {errors.username && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.username.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Contraseña
              </label>
              <input
                type="password"
                {...passwordField}
                onChange={(e) => {
                  passwordField.onChange(e);
                  setPasswordValue(e.target.value);
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner text-sm"
                placeholder="Ingresa tu contraseña"
              />
              <div className="mt-1.5">
                <PasswordStrengthBar password={passwordValue} />
              </div>
              {errors.password && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* ReCAPTCHA con tamaño controlado */}
            <div className="flex justify-center py-1">
              <div className="transform scale-90 origin-center">
                <ReCAPTCHA
                  sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
                  onChange={(token) => {
                    // El token puede ser null cuando se resetea, solo actualizamos si es válido
                    if (token && typeof token === 'string' && token.length > 0) {
                      setRecaptchaToken(token);
                    } else {
                      setRecaptchaToken(null);
                    }
                  }}
                  onExpired={() => {
                    setRecaptchaToken(null);
                  }}
                  theme="dark"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 animate-shake">
                <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 font-bold text-white shadow-lg shadow-emerald-500/30 transition-all transform hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Ingresando...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Ingresar
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-slate-500 text-xs mb-2">
            © 2025 Sistema de Gestión de Finanzas
          </p>
          <p className="text-slate-400 text-sm">
            ¿No tienes una cuenta?{" "}
            <Link to="/registro" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
