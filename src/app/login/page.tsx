"use client";

import { useState, useEffect, useRef } from "react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Limpiar campos al cargar la página (especialmente después de logout)
  useEffect(() => {
    // Limpiar cualquier dato en caché
    setEmail("");
    setPassword("");
    setError("");

    // Limpiar almacenamiento local
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // Ignorar errores de acceso a storage
    }

    // Limpiar valores de los inputs directamente
    if (emailRef.current) {
      emailRef.current.value = "";
    }
    if (passwordRef.current) {
      passwordRef.current.value = "";
    }

    // Resetear el formulario
    if (formRef.current) {
      formRef.current.reset();
    }
  }, []);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Usuario o contraseña inválidos.");
      return;
    }

    // Limpiar campos antes de redirigir
    setEmail("");
    setPassword("");

    // Forzar recarga completa para actualizar la sesión
    window.location.replace(`${basePath}/admin/precipitations`);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-16">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">
            Iniciar sesión
          </h1>
          <p className="mt-2 text-sm text-slate-700">
            Accede con tus credenciales para continuar.
          </p>
          <form 
            ref={formRef}
            className="mt-6 space-y-4" 
            onSubmit={onSubmit}
            autoComplete="off"
          >
            <div>
              <label htmlFor="login-user" className="text-sm font-medium text-slate-800">
                Usuario
              </label>
              <input
                ref={emailRef}
                id="login-user"
                name="login-user"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
                type="text"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
                required
                maxLength={255}
                placeholder="Ingrese su usuario"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="login-pass"
                className="text-sm font-medium text-slate-800"
              >
                Contraseña
              </label>
              <input
                ref={passwordRef}
                id="login-pass"
                name="login-pass"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
                type="password"
                autoComplete="new-password"
                required
                minLength={1}
                maxLength={128}
                placeholder="Ingrese su contraseña"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            {error ? (
              <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
                {error}
              </div>
            ) : null}
            <button
              className="w-full rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
              type="submit"
            >
              Entrar
            </button>
          </form>
          <noscript>
            <p className="mt-4 text-sm text-red-700">
              Esta pantalla requiere JavaScript para iniciar sesión.
            </p>
          </noscript>
        </div>
      </div>
    </div>
  );
}
