/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Lock, User, Eye, EyeOff, ShieldAlert, FileText, CheckCircle2 } from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (username: string) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Auto-initialize standard admin credentials in localStorage if not exist
  useEffect(() => {
    const existingUsers = localStorage.getItem('pdf_app_users');
    if (!existingUsers) {
      const defaultUsers = {
        'admin': 'admin123',
        'usuario': 'senha123'
      };
      localStorage.setItem('pdf_app_users', JSON.stringify(defaultUsers));
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    const storedUsers = localStorage.getItem('pdf_app_users');
    const users = storedUsers ? JSON.parse(storedUsers) : { 'admin': 'admin123' };

    const cleanUser = username.trim().toLowerCase();
    
    if (users[cleanUser] && users[cleanUser] === password) {
      onLoginSuccess(username);
    } else {
      setError('Usuário ou senha incorretos. Tente "admin" e "admin123".');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!regUsername.trim() || !regPassword.trim() || !regConfirmPassword.trim()) {
      setError('Preencha todos os campos do cadastro.');
      return;
    }

    if (regUsername.trim().length < 3) {
      setError('O nome de usuário deve ter no mínimo 3 caracteres.');
      return;
    }

    if (regPassword.length < 4) {
      setError('A senha deve ter no mínimo 4 caracteres.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    const storedUsers = localStorage.getItem('pdf_app_users');
    const users = storedUsers ? JSON.parse(storedUsers) : { 'admin': 'admin123' };
    const cleanUser = regUsername.trim().toLowerCase();

    if (users[cleanUser]) {
      setError('Este nome de usuário já está cadastrado.');
      return;
    }

    // Register new user
    users[cleanUser] = regPassword;
    localStorage.setItem('pdf_app_users', JSON.stringify(users));

    setSuccessMsg('Cadastro realizado com sucesso! Faça login abaixo.');
    setIsRegistering(false);
    setUsername(regUsername);
    setPassword('');
    setRegUsername('');
    setRegPassword('');
    setRegConfirmPassword('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-150 text-white">
            <FileText className="w-9 h-9" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
          Gerador de Declarações PDF
        </h2>
        <p className="mt-2 text-center text-sm text-slate-500">
          Crie, personalize e baixe declarações e fichas oficiais
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl border border-slate-100 rounded-2xl sm:px-10">
          
          {successMsg && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-emerald-800">{successMsg}</p>
            </div>
          )}

          {error && (
            <div className="mb-4 bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-rose-800">{error}</p>
            </div>
          )}

          {!isRegistering ? (
            <form className="space-y-6" onSubmit={handleLogin} id="login-form">
              <div>
                <label htmlFor="username" className="block text-sm font-semibold text-slate-700">
                  Usuário
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="h-5 w-5" />
                  </div>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all"
                    placeholder="Ex: admin"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-slate-700">
                  Senha
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    id="toggle-password"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all cursor-pointer"
                  id="btn-login"
                >
                  Entrar no Sistema
                </button>
              </div>
            </form>
          ) : (
            <form className="space-y-6" onSubmit={handleRegister} id="register-form">
              <div>
                <label htmlFor="reg-username" className="block text-sm font-semibold text-slate-700">
                  Nome de Usuário
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="h-5 w-5" />
                  </div>
                  <input
                    id="reg-username"
                    name="reg-username"
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all"
                    placeholder="Escolha um usuário"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-sm font-semibold text-slate-700">
                  Senha
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    id="reg-password"
                    name="reg-password"
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all"
                    placeholder="Mínimo 4 caracteres"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-semibold text-slate-700">
                  Confirmar Senha
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    id="confirm-password"
                    name="confirm-password"
                    type="password"
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all"
                    placeholder="Repita a senha"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all cursor-pointer"
                  id="btn-register"
                >
                  Criar Minha Conta
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 text-center text-xs">
            {!isRegistering ? (
              <p className="text-slate-500">
                Ainda não tem conta?{' '}
                <button
                  onClick={() => {
                    setIsRegistering(true);
                    setError('');
                  }}
                  className="text-indigo-600 font-bold hover:underline cursor-pointer"
                  id="tab-go-register"
                >
                  Cadastre-se grátis
                </button>
              </p>
            ) : (
              <p className="text-slate-500">
                Já possui conta?{' '}
                <button
                  onClick={() => {
                    setIsRegistering(false);
                    setError('');
                  }}
                  className="text-indigo-600 font-bold hover:underline cursor-pointer"
                  id="tab-go-login"
                >
                  Fazer login
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Demo Credentials Box */}
        <div className="mt-6 bg-slate-100 border border-slate-200/60 rounded-xl p-4">
          <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-indigo-500" />
            Acesso de Demonstração
          </h4>
          <p className="text-xs text-slate-500 mb-2 leading-relaxed">
            Se preferir não se cadastrar, use os seguintes logins de teste que já vêm configurados de fábrica:
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white p-2 rounded-lg border border-slate-200/50">
              <p className="font-semibold text-slate-700">Administrador</p>
              <p className="text-slate-500 font-mono">User: <span className="text-slate-900 font-bold">admin</span></p>
              <p className="text-slate-500 font-mono">Senha: <span className="text-slate-900 font-bold">admin123</span></p>
            </div>
            <div className="bg-white p-2 rounded-lg border border-slate-200/50">
              <p className="font-semibold text-slate-700">Usuário Geral</p>
              <p className="text-slate-500 font-mono">User: <span className="text-slate-900 font-bold">usuario</span></p>
              <p className="text-slate-500 font-mono">Senha: <span className="text-slate-900 font-bold">senha123</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
