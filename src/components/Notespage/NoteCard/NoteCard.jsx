import { useDispatch } from "react-redux";
import { deleteNotes, updateNotes } from "../../../Redux/notes/note.actions";
import { useMemo, useState } from "react";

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

const statusStyles = {
  "To Do": "bg-slate-100 text-slate-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Blocked: "bg-red-100 text-red-700",
  Done: "bg-emerald-100 text-emerald-700",
};

const buildProjectDates = (startDate, endDate) => {
  if (startDate && endDate) {
    return `${startDate} to ${endDate}`;
  }

  return startDate || endDate || "";
};

const parseProjectDates = (value) => {
  const dateRange = value || "";
  const [startDate, endDate] = dateRange.split(" to ");

  if (/^\d{4}-\d{2}-\d{2}$/.test(startDate || "")) {
    return {
      startDate,
      endDate: /^\d{4}-\d{2}-\d{2}$/.test(endDate || "") ? endDate : "",
    };
  }

  return { startDate: "", endDate: "" };
};

const parseProjectBody = (body) => {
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

export default function NoteCard({ day, title, body, _id }) {
  const dispatch = useDispatch();
  const projectBody = useMemo(() => parseProjectBody(body), [body]);
  const initialDates = useMemo(() => parseProjectDates(day), [day]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [tempStartDate, setStartDate] = useState(initialDates.startDate);
  const [tempEndDate, setEndDate] = useState(initialDates.endDate);
  const [tempTitle, setTitle] = useState(title || "");
  const [tempDescription, setDescription] = useState(projectBody.description || "");
  const [tempMembers, setMembers] = useState(
    projectBody.members.length ? projectBody.members : [{ ...emptyMember }]
  );
  const [tempTasks, setTasks] = useState(
    projectBody.tasks.length ? projectBody.tasks : [{ ...emptyTask }]
  );

  const memberOptions = tempMembers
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

  const updateProject = () => {
    const cleanedMembers = tempMembers
      .map((member) => ({
        name: (member.name || "").trim(),
        role: (member.role || "").trim(),
      }))
      .filter((member) => member.name || member.role);

    const cleanedTasks = tempTasks
      .map((task) => ({
        title: (task.title || "").trim(),
        description: (task.description || "").trim(),
        assignee: task.assignee || "",
        startDate: task.startDate || "",
        endDate: task.endDate || "",
        priority: task.priority || "Medium",
        status: task.status || "To Do",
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
      updateNotes(_id, {
        day: buildProjectDates(tempStartDate, tempEndDate),
        title: tempTitle,
        body: JSON.stringify({
          description: tempDescription,
          members: cleanedMembers,
          tasks: cleanedTasks,
          updatedAt: new Date().toISOString(),
        }),
      })
    );
    setModalOpen(false);
  };

  return (
    <article className="flex h-full flex-col rounded-lg border border-slate-200 bg-white text-left shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
              {day || "Backlog"}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">{title}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-md bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
              {projectBody.members.length} members
            </span>
            <span className="rounded-md bg-teal-100 px-3 py-1 text-sm font-semibold text-teal-800">
              {projectBody.tasks.length} tasks
            </span>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          {projectBody.description}
        </p>
      </div>

      <div className="grid flex-1 gap-5 p-5 lg:grid-cols-[0.8fr_1.2fr]">
        <section>
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Team
          </h3>
          <div className="mt-3 space-y-2">
            {projectBody.members.length ? (
              projectBody.members.map((member, index) => (
                <div className="rounded-md bg-slate-50 p-3" key={`${member.name}-${index}`}>
                  <p className="font-semibold text-slate-950">
                    {member.name || "Unnamed member"}
                  </p>
                  <p className="text-sm text-slate-500">{member.role || "Team member"}</p>
                </div>
              ))
            ) : (
              <p className="rounded-md border border-dashed border-slate-300 p-3 text-sm text-slate-500">
                No team members yet.
              </p>
            )}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Task Board
          </h3>
          <div className="mt-3 space-y-3">
            {projectBody.tasks.length ? (
              projectBody.tasks.map((task, index) => (
                <div className="rounded-md border border-slate-200 p-3" key={`${task.title}-${index}`}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-950">
                        {task.title || "Untitled task"}
                      </h4>
                      <p className="text-sm text-slate-500">
                        {task.assignee ? `Assigned to ${task.assignee}` : "Unassigned"}
                      </p>
                      {(task.startDate || task.endDate) && (
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          {task.startDate || "No start"} to {task.endDate || "No end"}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
                        {task.priority || "Medium"}
                      </span>
                      <span
                        className={`rounded-md px-2 py-1 text-xs font-semibold ${
                          statusStyles[task.status] || statusStyles["To Do"]
                        }`}
                      >
                        {task.status || "To Do"}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-5 text-slate-700">
                    {task.description || "No details added."}
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-md border border-dashed border-slate-300 p-3 text-sm text-slate-500">
                No tasks yet.
              </p>
            )}
          </div>
        </section>
      </div>

      <div className="flex flex-wrap justify-between gap-3 border-t border-slate-100 p-5">
        <button
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          onClick={() => setModalOpen(true)}
        >
          Update Project
        </button>
        <button
          className="rounded-md border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
          onClick={() => {
            const shouldDelete = window.confirm(
              `Delete project "${title}"? This cannot be undone.`
            );

            if (shouldDelete) {
              dispatch(deleteNotes(_id));
            }
          }}
        >
          Delete Project
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950 bg-opacity-70 px-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-lg bg-white text-left shadow-xl">
            <div className="sticky top-0 z-10 border-b border-slate-200 bg-white px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-slate-950">Update Project</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Edit the roster, then assign tasks to members from the dropdown.
                  </p>
                </div>
                <button
                  className="rounded-md px-3 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  onClick={() => setModalOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>

            <div className="space-y-6 p-6">
              <section className="rounded-md border border-slate-200 p-4">
                <h4 className="text-lg font-semibold text-slate-950">Project Details</h4>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <input
                    className="rounded-md border border-slate-300 p-2 text-slate-900"
                    value={tempTitle}
                    placeholder="Project name"
                    onChange={(event) => setTitle(event.target.value)}
                  />
                  <input
                    className="rounded-md border border-slate-300 p-2 text-slate-900"
                    value={tempStartDate}
                    aria-label="Project start date"
                    type="date"
                    onChange={(event) => setStartDate(event.target.value)}
                  />
                  <input
                    className="rounded-md border border-slate-300 p-2 text-slate-900"
                    value={tempEndDate}
                    aria-label="Project end date"
                    type="date"
                    onChange={(event) => setEndDate(event.target.value)}
                  />
                </div>
                <textarea
                  className="mt-4 h-28 w-full resize-none rounded-md border border-slate-300 p-2 text-slate-900"
                  value={tempDescription}
                  placeholder="Project description"
                  onChange={(event) => setDescription(event.target.value)}
                />
              </section>

              <section className="rounded-md border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-lg font-semibold text-slate-950">Team Members</h4>
                    <p className="text-sm text-slate-500">
                      Member names feed the task assignee dropdown.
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
                  {tempMembers.map((member, index) => (
                    <div className="grid gap-3 rounded-md bg-slate-50 p-3 md:grid-cols-[1fr_1fr_auto]" key={`edit-member-${index}`}>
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
                    <h4 className="text-lg font-semibold text-slate-950">Tasks</h4>
                    <p className="text-sm text-slate-500">
                      Choose the task owner from the project roster.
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
                  {tempTasks.map((task, index) => (
                    <div className="rounded-md bg-slate-50 p-4" key={`edit-task-${index}`}>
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
                onClick={updateProject}
                disabled={!tempTitle.trim() || !tempDescription.trim()}
              >
                Save Changes
              </button>
              <button
                className="rounded-md bg-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-300"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
