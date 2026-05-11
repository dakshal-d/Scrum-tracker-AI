import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import DeckAssistant from "../components/DeckAssistant/DeckAssistant";
import NoteCard from "../components/Notespage/NoteCard/NoteCard";
import { createNotes, getNotes } from "../Redux/notes/note.actions";
import { BsPlusLg } from "react-icons/bs";

const emptyMember = {
  name: "",
  role: "",
};

const emptyTask = {
  title: "",
  description: "",
  assignee: "",
  startDate: "",
  endDate: "",
  priority: "Medium",
  status: "To Do",
};

const buildProjectDates = (startDate, endDate) => {
  if (startDate && endDate) {
    return `${startDate} to ${endDate}`;
  }

  return startDate || endDate || "";
};

const parseProject = (body) => {
  try {
    const parsed = JSON.parse(body || "{}");
    const members = Array.isArray(parsed.members) ? parsed.members : [];
    const migratedTasks = members
      .filter((member) => member.task)
      .map((member) => ({
        title: member.task,
        description: member.task,
        assignee: member.name || "",
        startDate: member.startDate || "",
        endDate: member.endDate || "",
        priority: member.priority || "Medium",
        status: member.status || "To Do",
      }));

    return {
      description: parsed.description || body || "",
      members: members.map((member) => ({
        name: member.name || "",
        role: member.role || "",
      })),
      tasks: Array.isArray(parsed.tasks)
        ? parsed.tasks.map((task) => ({
            title: task.title || "",
            description: task.description || "",
            assignee: task.assignee || "",
            startDate: task.startDate || "",
            endDate: task.endDate || "",
            priority: task.priority || "Medium",
            status: task.status || "To Do",
          }))
        : migratedTasks,
    };
  } catch (error) {
    return {
      description: body || "",
      members: [],
      tasks: [],
    };
  }
};

export default function NotesPage() {
  const dispatch = useDispatch();
  const { data, loading } = useSelector((state) => state.noteReducer);
  const [projects, setProjects] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [members, setMembers] = useState([{ ...emptyMember }]);
  const [tasks, setTasks] = useState([{ ...emptyTask }]);

  useEffect(() => {
    dispatch(getNotes());
  }, [dispatch]);

  useEffect(() => {
    setProjects(data);
  }, [data]);

  const dashboardStats = useMemo(() => {
    return projects.reduce(
      (stats, project) => {
        const parsed = parseProject(project.body);
        return {
          members: stats.members + parsed.members.length,
          tasks: stats.tasks + parsed.tasks.length,
        };
      },
      { members: 0, tasks: 0 }
    );
  }, [projects]);

  const assistantProjects = useMemo(() => {
    return projects.map((project) => ({
      _id: project._id,
      title: project.title,
      dateRange: project.day || "",
      ...parseProject(project.body),
    }));
  }, [projects]);

  const memberOptions = members
    .map((member) => member.name.trim())
    .filter(Boolean);

  const updateMember = (index, field, value) => {
    setMembers((currentMembers) =>
      currentMembers.map((member, memberIndex) =>
        memberIndex === index ? { ...member, [field]: value } : member
      )
    );
  };

  const addMember = () => {
    setMembers((currentMembers) => [...currentMembers, { ...emptyMember }]);
  };

  const removeMember = (index) => {
    setMembers((currentMembers) =>
      currentMembers.length === 1
        ? [{ ...emptyMember }]
        : currentMembers.filter((_, memberIndex) => memberIndex !== index)
    );
  };

  const updateTask = (index, field, value) => {
    setTasks((currentTasks) =>
      currentTasks.map((task, taskIndex) =>
        taskIndex === index ? { ...task, [field]: value } : task
      )
    );
  };

  const addTask = () => {
    setTasks((currentTasks) => [...currentTasks, { ...emptyTask }]);
  };

  const removeTask = (index) => {
    setTasks((currentTasks) =>
      currentTasks.length === 1
        ? [{ ...emptyTask }]
        : currentTasks.filter((_, taskIndex) => taskIndex !== index)
    );
  };

  const resetForm = () => {
    setProjectName("");
    setStartDate("");
    setEndDate("");
    setDescription("");
    setMembers([{ ...emptyMember }]);
    setTasks([{ ...emptyTask }]);
  };

  const createProject = () => {
    if (!projectName.trim() || !description.trim()) {
      return;
    }

    const cleanedMembers = members
      .map((member) => ({
        name: member.name.trim(),
        role: member.role.trim(),
      }))
      .filter((member) => member.name || member.role);

    const cleanedTasks = tasks
      .map((task) => ({
        title: task.title.trim(),
        description: task.description.trim(),
        assignee: task.assignee,
        startDate: task.startDate,
        endDate: task.endDate,
        priority: task.priority,
        status: task.status,
      }))
      .filter(
        (task) =>
          task.title ||
          task.description ||
          task.assignee ||
          task.startDate ||
          task.endDate
      );

    dispatch(
      createNotes({
        day: buildProjectDates(startDate, endDate),
        title: projectName,
        body: JSON.stringify({
          description,
          members: cleanedMembers,
          tasks: cleanedTasks,
          updatedAt: new Date().toISOString(),
        }),
      })
    );

    setIsOpen(false);
    resetForm();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="container mx-auto px-4 py-7 text-left">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
                Scrum Tracker
              </p>
              <h1 className="mt-2 text-3xl font-bold text-slate-950">
                Project Workspace
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Build a project roster first, then assign work from a dropdown so
                every task has clear ownership.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-left sm:min-w-[26rem]">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-500">Projects</p>
                <p className="text-2xl font-bold text-slate-950">{projects.length}</p>
              </div>
              <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-500">Members</p>
                <p className="text-2xl font-bold text-slate-950">{dashboardStats.members}</p>
              </div>
              <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-500">Tasks</p>
                <p className="text-2xl font-bold text-slate-950">{dashboardStats.tasks}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {loading && (
          <p className="mb-4 rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-600">
            Loading projects...
          </p>
        )}

        {projects.length === 0 && !loading ? (
          <section className="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center">
            <h2 className="text-xl font-semibold text-slate-950">
              No scrum projects yet
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              Add a project, invite the team roster, then create tasks assigned
              to those members.
            </p>
          </section>
        ) : (
          <div className="grid gap-5 grid-cols-1 xl:grid-cols-2">
            {projects?.map((project) => (
              <NoteCard {...project} key={project._id} />
            ))}
          </div>
        )}
      </main>

      <div className="fixed bottom-8 right-8 z-20 flex items-center gap-3">
        <DeckAssistant projects={assistantProjects} />
        <button
          className="p-4 bg-teal-700 text-white rounded-full shadow-lg transition hover:bg-teal-800"
          onClick={() => setIsOpen(true)}
          aria-label="Add project"
        >
          <BsPlusLg className="text-3xl" />
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950 bg-opacity-70 px-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-lg bg-white text-left shadow-xl">
            <div className="sticky top-0 z-10 border-b border-slate-200 bg-white px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-950">Add Project</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Add the roster once, then assign tasks from the member dropdown.
                  </p>
                </div>
                <button
                  className="rounded-md px-3 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  onClick={() => setIsOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>

            <div className="space-y-6 p-6">
              <section className="rounded-md border border-slate-200 p-4">
                <h3 className="text-lg font-semibold text-slate-950">Project Details</h3>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <label className="text-sm font-medium text-slate-700">
                    Project name
                    <input
                      className="mt-1 w-full rounded-md border border-slate-300 p-2 text-slate-900"
                      value={projectName}
                      placeholder="Mobile app redesign"
                      onChange={(event) => setProjectName(event.target.value)}
                    />
                  </label>
                  <label className="text-sm font-medium text-slate-700">
                    Project start date
                    <input
                      className="mt-1 w-full rounded-md border border-slate-300 p-2 text-slate-900"
                      value={startDate}
                      type="date"
                      onChange={(event) => setStartDate(event.target.value)}
                    />
                  </label>
                  <label className="text-sm font-medium text-slate-700 md:col-start-2">
                    Project end date
                    <input
                      className="mt-1 w-full rounded-md border border-slate-300 p-2 text-slate-900"
                      value={endDate}
                      type="date"
                      onChange={(event) => setEndDate(event.target.value)}
                    />
                  </label>
                </div>
                <label className="mt-4 block text-sm font-medium text-slate-700">
                  Project description
                  <textarea
                    className="mt-1 h-28 w-full resize-none rounded-md border border-slate-300 p-2 text-slate-900"
                    value={description}
                    placeholder="What is this project, why does it matter, and what outcome should the team deliver?"
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </label>
              </section>

              <section className="rounded-md border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">Team Members</h3>
                    <p className="text-sm text-slate-500">
                      These names will appear in the task assignee dropdown.
                    </p>
                  </div>
                  <button
                    className="rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                    onClick={addMember}
                  >
                    Add member
                  </button>
                </div>

                <div className="mt-4 grid gap-3">
                  {members.map((member, index) => (
                    <div className="grid gap-3 rounded-md bg-slate-50 p-3 md:grid-cols-[1fr_1fr_auto]" key={`member-${index}`}>
                      <input
                        className="rounded-md border border-slate-300 p-2 text-slate-900"
                        value={member.name}
                        placeholder="Member name"
                        onChange={(event) =>
                          updateMember(index, "name", event.target.value)
                        }
                      />
                      <input
                        className="rounded-md border border-slate-300 p-2 text-slate-900"
                        value={member.role}
                        placeholder="Role"
                        onChange={(event) =>
                          updateMember(index, "role", event.target.value)
                        }
                      />
                      <button
                        className="rounded-md border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                        onClick={() => removeMember(index)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-md border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">Tasks</h3>
                    <p className="text-sm text-slate-500">
                      Assign work to a team member using the dropdown.
                    </p>
                  </div>
                  <button
                    className="rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                    onClick={addTask}
                  >
                    Add task
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  {tasks.map((task, index) => (
                    <div className="rounded-md bg-slate-50 p-4" key={`task-${index}`}>
                      <div className="grid gap-3 md:grid-cols-[1fr_13rem_10rem_10rem_auto]">
                        <input
                          className="rounded-md border border-slate-300 p-2 text-slate-900"
                          value={task.title}
                          placeholder="Task title"
                          onChange={(event) =>
                            updateTask(index, "title", event.target.value)
                          }
                        />
                        <select
                          className="rounded-md border border-slate-300 p-2 text-slate-900"
                          value={task.assignee}
                          onChange={(event) =>
                            updateTask(index, "assignee", event.target.value)
                          }
                        >
                          <option value="">Unassigned</option>
                          {memberOptions.map((memberName) => (
                            <option value={memberName} key={memberName}>
                              {memberName}
                            </option>
                          ))}
                        </select>
                        <select
                          className="rounded-md border border-slate-300 p-2 text-slate-900"
                          value={task.priority}
                          onChange={(event) =>
                            updateTask(index, "priority", event.target.value)
                          }
                        >
                          <option>Low</option>
                          <option>Medium</option>
                          <option>High</option>
                        </select>
                        <select
                          className="rounded-md border border-slate-300 p-2 text-slate-900"
                          value={task.status}
                          onChange={(event) =>
                            updateTask(index, "status", event.target.value)
                          }
                        >
                          <option>To Do</option>
                          <option>In Progress</option>
                          <option>Blocked</option>
                          <option>Done</option>
                        </select>
                        <button
                          className="rounded-md border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                          onClick={() => removeTask(index)}
                        >
                          Remove
                        </button>
                      </div>
                      <div className="mt-3 grid gap-3 md:grid-cols-2">
                        <label className="text-sm font-medium text-slate-700">
                          Task start date
                          <input
                            className="mt-1 w-full rounded-md border border-slate-300 p-2 text-slate-900"
                            value={task.startDate}
                            type="date"
                            onChange={(event) =>
                              updateTask(index, "startDate", event.target.value)
                            }
                          />
                        </label>
                        <label className="text-sm font-medium text-slate-700">
                          Task end date
                          <input
                            className="mt-1 w-full rounded-md border border-slate-300 p-2 text-slate-900"
                            value={task.endDate}
                            type="date"
                            onChange={(event) =>
                              updateTask(index, "endDate", event.target.value)
                            }
                          />
                        </label>
                      </div>
                      <textarea
                        className="mt-3 h-20 w-full resize-none rounded-md border border-slate-300 p-2 text-slate-900"
                        value={task.description}
                        placeholder="Task details"
                        onChange={(event) =>
                          updateTask(index, "description", event.target.value)
                        }
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <button
                className="rounded-md bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                onClick={createProject}
                disabled={!projectName.trim() || !description.trim()}
              >
                Create Project
              </button>
              <button
                className="rounded-md bg-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-300"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
