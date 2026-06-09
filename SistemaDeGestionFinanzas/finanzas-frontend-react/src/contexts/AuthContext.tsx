import React, { createContext, useContext, useState } from 'react';
import Cookies from 'js-cookie';
import api from '../api/axios';

interface AuthContextType {
    usuario: string | null;
    id_usuario: number | null;
    sesionId: string | null;
    roles: string[];
    permisos: string[];
    login: (userData: any) => void;
    logout: () => void;
    isAuthenticated: boolean;
    updateUsuario: (nombre: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helpers for tokens
function getIdFromToken(): number | null {
    const fromCookie = Cookies.get('id_usuario');
    if (fromCookie) return Number(fromCookie);
    const token = Cookies.get('token');
    if (!token) return null;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.sub ? Number(payload.sub) : null;
    } catch {
        return null;
    }
}

function getRolesFromToken(): string[] {
    const fromCookie = Cookies.get('roles');
    if (fromCookie) return JSON.parse(fromCookie);
    const token = Cookies.get('token');
    if (!token) return [];
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.roles || [];
    } catch {
        return [];
    }
}

function getPermisosFromToken(): string[] {
    const fromCookie = Cookies.get('permisos');
    if (fromCookie) return JSON.parse(fromCookie);
    const token = Cookies.get('token');
    if (!token) return [];
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.permisos || [];
    } catch {
        return [];
    }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [usuario, setUsuario] = useState<string | null>(Cookies.get('usuario') || null);
    const [id_usuario, setIdUsuario] = useState<number | null>(getIdFromToken);
    const [sesionId, setSesionId] = useState<string | null>(Cookies.get('session_id') || null);
    const [roles, setRoles] = useState<string[]>(getRolesFromToken);
    const [permisos, setPermisos] = useState<string[]>(getPermisosFromToken);

    const login = (userData: any) => {
        Cookies.set('token', userData.token, { expires: 1 });
        Cookies.set('session_id', userData.session_id, { expires: 1 });
        Cookies.set('usuario', userData.usuario, { expires: 1 });
        Cookies.set('id_usuario', String(userData.id_usuario), { expires: 1 });
        Cookies.set('roles', JSON.stringify(userData.roles || []), { expires: 1 });
        Cookies.set('permisos', JSON.stringify(userData.permisos || []), { expires: 1 });

        setUsuario(userData.usuario);
        setSesionId(userData.session_id);
        setIdUsuario(userData.id_usuario);
        setRoles(userData.roles || []);
        setPermisos(userData.permisos || []);
    };

    const updateUsuario = (nombre: string) => {
        Cookies.set('usuario', nombre, { expires: 1 });
        setUsuario(nombre);
    };

    const logout = async () => {
        if (sesionId) {
            try {
                await api.post('/auth/logout', { session_id: sesionId });
            } catch (err) {
                console.error('Error on logout', err);
            }
        }
        Cookies.remove('token');
        Cookies.remove('session_id');
        Cookies.remove('usuario');
        Cookies.remove('id_usuario');
        Cookies.remove('roles');
        Cookies.remove('permisos');

        setUsuario(null);
        setSesionId(null);
        setIdUsuario(null);
        setRoles([]);
        setPermisos([]);
    };

    const isAuthenticated = !!usuario;

    return (
        <AuthContext.Provider value={{ usuario, id_usuario, sesionId, roles, permisos, login, logout, isAuthenticated, updateUsuario }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
