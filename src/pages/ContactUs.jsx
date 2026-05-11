import React, { useRef } from "react";
import emailjs from "emailjs-com";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ContactUs = () => {
  const form = useRef();

  const sendEmail = (event) => {
    event.preventDefault();

    emailjs
      .sendForm(
        "service_m2uv4y3",
        "template_rbddve5",
        form.current,
        "pU2Br9ZpJz-XjRLTv"
      )
      .then(
        () => {
          toast.success("Message sent successfully");
        },
        () => {
          toast.error("Failed to send message");
        }
      );

    form.current.reset();
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-100 px-4 py-10 text-slate-900">
      <section className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-lg bg-slate-950 p-8 text-white shadow-sm lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-300">
            Contact
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            Tell us what your team needs next
          </h1>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Questions about project tracking, WBR/MBR deck generation, template
            uploads, or team workflows can be sent here.
          </p>

          <div className="mt-8 space-y-3 text-sm">
            <div className="rounded-md border border-slate-800 bg-slate-900 p-4">
              <p className="font-semibold text-white">Product help</p>
              <p className="mt-1 text-slate-400">
                Share issues with projects, members, tasks, or deck generation.
              </p>
            </div>
            <div className="rounded-md border border-slate-800 bg-slate-900 p-4">
              <p className="font-semibold text-white">Workflow requests</p>
              <p className="mt-1 text-slate-400">
                Tell us how your Scrum reporting process should work.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
            Send a message
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">
            Contact Scrum Tracker
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Include enough detail so we can understand the project workflow you
            are trying to support.
          </p>

          <form ref={form} onSubmit={sendEmail} className="mt-8 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Name
              <input
                type="text"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                placeholder="Your name"
                name="name"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Email address
              <input
                type="email"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                placeholder="you@example.com"
                name="email"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Message
              <textarea
                className="mt-1 h-32 w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                placeholder="How can we help?"
                name="text"
              />
            </label>

            <button
              type="submit"
              className="w-full rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              Send Message
            </button>
          </form>

          <ToastContainer />
        </div>
      </section>
    </main>
  );
};

export default ContactUs;
