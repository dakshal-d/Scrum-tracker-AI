import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { getUser } from "../Redux/users/user.actions";

export default function LoginPage() {
  const nav = useNavigate();
  const { auth, loading } = useSelector((state) => state.userReducer);

  useEffect(() => {
    if (auth) {
      nav("/projects", { replace: true });
    }
  }, [auth, nav]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();

  const handleLogin = (event) => {
    event.preventDefault();
    dispatch(getUser({ email, password }));
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-100 px-4 py-10 text-slate-900">
      <section className="mx-auto grid max-w-6xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[1fr_0.9fr]">
        <div className="bg-slate-950 p-8 text-white lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-300">
            Scrum Tracker
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back to your project workspace
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">
            Sign in to manage projects, assign work, track progress, and generate
            WBR or MBR decks from your project data.
          </p>

          <div className="mt-8 grid gap-3 text-sm text-slate-200">
            <div className="rounded-md border border-slate-800 bg-slate-900 p-4">
              <p className="font-semibold text-white">Project planning</p>
              <p className="mt-1 text-slate-400">
                Keep project descriptions, dates, members, and tasks in one place.
              </p>
            </div>
            <div className="rounded-md border border-slate-800 bg-slate-900 p-4">
              <p className="font-semibold text-white">Deck generation</p>
              <p className="mt-1 text-slate-400">
                Use the assistant to prepare weekly or monthly business reviews.
              </p>
            </div>
          </div>
        </div>

        <div className="p-8 lg:p-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
              Login
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">
              Access your account
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter your email and password to continue.
            </p>
          </div>

          <form className="mt-8 space-y-4" onSubmit={handleLogin}>
            <label className="block text-sm font-medium text-slate-700">
              Email address
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                value={email}
                type="email"
                placeholder="you@example.com"
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Password
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                value={password}
                type="password"
                placeholder="Enter password"
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>

            <button
              className="w-full rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Do not have an account?{" "}
            <Link className="font-semibold text-teal-700 hover:text-teal-800" to="/register">
              Register
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
