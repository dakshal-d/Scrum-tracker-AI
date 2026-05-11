import axios from "axios";
import { useState } from "react";
import { Link } from "react-router-dom";
import { BASE_URL } from "../constants/config";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);

  const isEmailValid = (emailValue) => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(emailValue);
  };

  const handleSignup = async (event) => {
    event.preventDefault();

    if (!isEmailValid(email)) {
      toast.error("Invalid email address");
      return;
    }

    setSubmitting(true);
    try {
      const data = await axios.post(BASE_URL + "/user/register", {
        name,
        email,
        password,
      });

      const { message, status } = data.data;
      if (status === 1) {
        toast.success(message);
        setName("");
        setEmail("");
        setPassword("");
      } else {
        toast.error(message);
      }
    } catch (error) {
      toast.error("Unable to create account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-100 px-4 py-10 text-slate-900">
      <section className="mx-auto grid max-w-6xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[0.9fr_1fr]">
        <div className="p-8 lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
            Register
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-950">
            Create your Scrum Tracker account
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Set up an account to create projects, add teams, assign tasks, and
            generate review decks.
          </p>

          <form className="mt-8 space-y-4" onSubmit={handleSignup}>
            <label className="block text-sm font-medium text-slate-700">
              Name
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                value={name}
                type="text"
                placeholder="Your name"
                onChange={(event) => setName(event.target.value)}
              />
            </label>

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
                placeholder="Create a password"
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>

            <button
              className="w-full rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Already have an account?{" "}
            <Link className="font-semibold text-teal-700 hover:text-teal-800" to="/login">
              Login
            </Link>
          </p>
        </div>

        <div className="bg-slate-950 p-8 text-white lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-300">
            Built for delivery teams
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight">
            Keep your project rhythm visible
          </h2>
          <div className="mt-8 space-y-3 text-sm text-slate-300">
            <p className="rounded-md border border-slate-800 bg-slate-900 p-4">
              Add every project with start and end dates.
            </p>
            <p className="rounded-md border border-slate-800 bg-slate-900 p-4">
              Assign each task to a member with task duration and priority.
            </p>
            <p className="rounded-md border border-slate-800 bg-slate-900 p-4">
              Generate WBR and MBR deck requests from live project details.
            </p>
          </div>
        </div>
      </section>
      <ToastContainer />
    </main>
  );
}
