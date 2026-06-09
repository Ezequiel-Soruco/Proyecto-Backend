import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api/axios";
import PasswordStrengthBar from "../components/PasswordStrengthBar";
import { AxiosError } from "axios";

const schema = z.object({
  nombres: z.string().min(1, "Nombres requeridos").max(80, "Máximo 80 caracteres"),
  apellidos: z.string().min(1, "Apellidos requeridos").max(80, "Máximo 80 caracteres"),
  correo: z.string().email("Correo inválido").max(100, "Máximo 100 caracteres"),
  usuario: z.string()
    .min(4, "Mínimo 4 caracteres")
    .max(32, "Máximo 32 caracteres")
    .regex(/^[A-Za-z0-9_.-]+$/, "Solo letras, números, puntos, guiones y guiones bajos"),
  contrasena: z.string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[a-z]/, "Requiere al menos una minúscula")
    .regex(/[A-Z]/, "Requiere al menos una mayúscula")
    .regex(/\d/, "Requiere al menos un número"),
});

type FormValues = z.infer<typeof schema>;

interface BackendErrorResponse {
  errores?: Array<{ campo?: string; path?: string; mensaje?: string; msg?: string; message?: string }>;
  errors?: Array<{ msg?: string; message?: string }>;
  mensaje?: string;
  message?: string;
}

const RegistroPage: React.FC = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [passwordValue, setPasswordValue] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const passwordField = register("contrasena");

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const response = await api.post("/usuarios/registro", {
        nombres_usuario: values.nombres.trim(),
        apellidos_usuario: values.apellidos.trim(),
        correo_electronico: values.correo.trim().toLowerCase(),
        nombre_usuario: values.usuario.trim(),
        contrasena: values.contrasena,
      });

      if (response.status === 201) {
        setSuccess(true);
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch (error) {
      console.error("Error en registro:", error);
      const err = error as AxiosError<BackendErrorResponse>;

      // Manejar diferentes tipos de errores
      if (err.response) {
        const data = err.response.data;

        // Errores de validación de express-validator (formato del backend)
        if (data && typeof data === 'object') {
          if (data.errores && Array.isArray(data.errores)) {
            const errorMessages = data.errores.map((e) => {
              const campo = e.campo || e.path || '';
              const mensaje = e.mensaje || e.msg || e.message || '';
              return campo ? `${campo}: ${mensaje}` : mensaje;
            }).join(". ");
            setError(errorMessages || data.mensaje || "Error de validación");
          }
          // Errores en formato errors (alternativo)
          else if (data.errors && Array.isArray(data.errors)) {
            const errorMessages = data.errors.map((e) => e.msg || e.message).join(". ");
            setError(errorMessages);
          }
          // Error de mensaje directo
          else if (data.mensaje) {
            setError(data.mensaje);
          }
          // Error de mensaje en inglés
          else if (data.message) {
            setError(data.message);
          }
          else {
            setError(`Error al registrar usuario (${err.response.status}). Verifica los datos ingresados.`);
          }
        } else if (typeof data === 'string') {
          setError(data);
        } else {
          setError(`Error al registrar usuario (${err.response.status}). Verifica los datos ingresados.`);
        }

      } else if (err.request) {
        setError("No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose en http://localhost:3005");
      } else {
        setError("Error inesperado. Por favor intenta nuevamente.");
      }
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">¡Registro exitoso!</h2>
          <p className="text-slate-300 mb-6">Tu cuenta ha sido creada correctamente. Redirigiendo al login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Logo/Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 rounded-2xl mb-4 shadow-xl shadow-emerald-500/30 transform hover:scale-105 transition-transform duration-300">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            Crear Cuenta
          </h1>
          <p className="text-slate-300">Regístrate para comenzar</p>
        </div>

        {/* Card de Registro */}
        <div className="bg-slate-800/70 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-slate-700/50 hover:border-emerald-500/30 transition-all duration-300">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  Nombres
                </label>
                <input
                  {...register("nombres")}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner text-sm"
                  placeholder="Juan"
                />
                {errors.nombres && (
                  <p className="text-red-400 text-xs mt-1.5">{errors.nombres.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  Apellidos
                </label>
                <input
                  {...register("apellidos")}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner text-sm"
                  placeholder="Pérez"
                />
                {errors.apellidos && (
                  <p className="text-red-400 text-xs mt-1.5">{errors.apellidos.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Correo Electrónico
              </label>
              <input
                type="email"
                {...register("correo")}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner text-sm"
                placeholder="juan@ejemplo.com"
              />
              {errors.correo && (
                <p className="text-red-400 text-xs mt-1.5">{errors.correo.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Usuario
              </label>
              <input
                {...register("usuario")}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner text-sm"
                placeholder="juanperez"
              />
              {errors.usuario && (
                <p className="text-red-400 text-xs mt-1.5">{errors.usuario.message}</p>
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
                placeholder="Mínimo 8 caracteres"
              />
              <div className="mt-1.5">
                <PasswordStrengthBar password={passwordValue} />
              </div>
              {errors.contrasena && (
                <p className="text-red-400 text-xs mt-1.5">{errors.contrasena.message}</p>
              )}
              <p className="text-xs text-slate-400 mt-1.5">
                Debe contener: mayúsculas, minúsculas y números
              </p>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-xl text-sm animate-shake">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">Error al registrar</p>
                    <p className="text-red-200">{error}</p>
                  </div>
                </div>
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
                  Creando cuenta...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Crear Cuenta
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </span>
              )}
            </button>

            <div className="text-center pt-2">
              <p className="text-slate-400 text-sm">
                ¿Ya tienes una cuenta?{" "}
                <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                  Inicia sesión
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-500 text-xs mt-6">
          © 2025 Sistema de Gestión de Finanzas
        </p>
      </div>
    </div>
  );
};

export default RegistroPage;
