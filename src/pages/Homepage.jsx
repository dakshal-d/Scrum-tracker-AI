import Memoir from "../assets/Design (1).png";

export default function Homepage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-950">
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 text-left lg:grid-cols-[1fr_0.9fr] lg:items-center lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
            Plan work, assign clearly, ship together
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Scrum Tracker
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Manage every project from one workspace. Add the project goal, list
            your members, assign tasks, and track who is working on what during
            each sprint.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="/projects"
              className="rounded-md bg-teal-700 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800"
            >
              Open Projects
            </a>
            <a
              href="/register"
              className="rounded-md border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-white"
            >
              Create Account
            </a>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <img
            className="h-auto w-full rounded-md object-cover"
            src={Memoir}
            alt="Scrum tracker workspace preview"
          />
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-4 px-6 py-8 sm:grid-cols-3 lg:px-8">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Projects</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Capture project names, sprint windows, and clear descriptions.
            </p>
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-950">Members</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Add each contributor with their role and ownership area.
            </p>
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-950">Tasks</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Track assignments with priority and delivery status.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
