import { ArrowRight, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { AuthShowcase } from "../components/AuthShowcase";
import { ToastBanner } from "../components/ToastBanner";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { register, login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      await login(email.trim(), password);
      navigate("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.25rem)] max-w-5xl items-center px-4 py-10 sm:px-6">
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-2 lg:items-stretch">
        <AuthShowcase />

        <div className="animate-fade-up flex flex-col justify-center rounded-2xl border-2 border-orange-200 bg-white p-6 shadow-xl transition-colors duration-300 hover:border-orange-300 sm:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
              Get started
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-black">
              Create account
            </h1>
            <p className="mt-1 text-sm text-black/60">
              Register to browse upcoming events and book tickets.
            </p>
          </div>

          {error && (
            <div className="mt-5">
              <ToastBanner variant="error" message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-black/80">
                Full name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ankit Chauhan"
                className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-black/80">
                Email address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-black/80">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-black outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-black/60">
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-orange-500 hover:text-orange-600">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
