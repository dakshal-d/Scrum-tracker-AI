import axios from "axios";
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { BsChatDots, BsCursorFill, BsPaperclip } from "react-icons/bs";
import { BASE_URL } from "../../constants/config";

const initialMessages = [
  {
    role: "assistant",
    text: "Select WBR or MBR, attach a deck template if you have one, then ask me to generate the deck from your project data.",
  },
];

export default function DeckAssistant({ projects }) {
  const { token } = useSelector((state) => state.userReducer);
  const [isOpen, setIsOpen] = useState(false);
  const [deckType, setDeckType] = useState("WBR");
  const [selectedProjectIds, setSelectedProjectIds] = useState([]);
  const [templateDeck, setTemplateDeck] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const [isGenerating, setIsGenerating] = useState(false);

  const selectedProjects = useMemo(() => {
    if (!selectedProjectIds.length) {
      return projects;
    }

    return projects.filter((project) => selectedProjectIds.includes(project._id));
  }, [projects, selectedProjectIds]);

  const toggleProject = (projectId) => {
    setSelectedProjectIds((currentIds) =>
      currentIds.includes(projectId)
        ? currentIds.filter((id) => id !== projectId)
        : [...currentIds, projectId]
    );
  };

  const submitDeckRequest = async () => {
    const cleanPrompt =
      prompt.trim() ||
      `Generate a ${deckType} deck using the selected Scrum project information.`;

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        role: "user",
        text: cleanPrompt,
      },
    ]);
    setPrompt("");
    setIsGenerating(true);

    const formData = new FormData();
    formData.append("deckType", deckType);
    formData.append("prompt", cleanPrompt);
    formData.append("projects", JSON.stringify(selectedProjects));

    if (templateDeck) {
      formData.append("templateDeck", templateDeck);
    }

    try {
      const response = await axios(`${BASE_URL}/deck/generate`, {
        method: "post",
        data: formData,
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      const responseMessage =
        response.data?.message ||
        response.data?.deckUrl ||
        `${deckType} deck generation request was sent successfully.`;

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: "assistant",
          text: responseMessage,
        },
      ]);
    } catch (error) {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: "assistant",
          text: "I could not reach the deck generation backend yet. The UI is ready, but the backend endpoint should accept POST /deck/generate with deckType, prompt, projects, and templateDeck.",
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <button
        className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-4 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800"
        onClick={() => setIsOpen(true)}
        aria-label="Open deck assistant"
      >
        <BsChatDots className="text-2xl" />
        <span className="hidden sm:inline">Deck Assistant</span>
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-4 z-30 w-[calc(100vw-2rem)] max-w-5xl text-left sm:right-8">
          <section className="grid max-h-[78vh] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl lg:grid-cols-[0.85fr_1.15fr]">
            <aside className="overflow-y-auto border-b border-slate-200 bg-slate-50 p-5 lg:border-b-0 lg:border-r">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
                    AI Deck Builder
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-slate-950">
                    WBR / MBR Chatbot
                  </h2>
                </div>
                <button
                  className="rounded-md px-3 py-1 text-sm font-medium text-slate-500 hover:bg-white hover:text-slate-900"
                  onClick={() => setIsOpen(false)}
                >
                  Close
                </button>
              </div>

              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-700">Deck type</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {["WBR", "MBR"].map((type) => (
                    <button
                      className={`rounded-md border px-3 py-2 text-sm font-semibold ${
                        deckType === type
                          ? "border-teal-700 bg-teal-700 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                      key={type}
                      onClick={() => setDeckType(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-700">
                  Project data
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Leave all unchecked to include every project.
                </p>
                <div className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-1">
                  {projects.length ? (
                    projects.map((project) => (
                      <label
                        className="flex cursor-pointer items-start gap-3 rounded-md border border-slate-200 bg-white p-3"
                        key={project._id}
                      >
                        <input
                          checked={selectedProjectIds.includes(project._id)}
                          className="mt-1"
                          type="checkbox"
                          onChange={() => toggleProject(project._id)}
                        />
                        <span>
                          <span className="block font-semibold text-slate-900">
                            {project.title}
                          </span>
                          <span className="text-xs text-slate-500">
                            {project.members.length} members, {project.tasks.length} tasks
                          </span>
                        </span>
                      </label>
                    ))
                  ) : (
                    <p className="rounded-md border border-dashed border-slate-300 p-3 text-sm text-slate-500">
                      No projects available yet.
                    </p>
                  )}
                </div>
              </div>

              <label className="mt-5 block rounded-md border border-dashed border-slate-300 bg-white p-4">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <BsPaperclip />
                  Upload deck template
                </span>
                <input
                  accept=".ppt,.pptx,.pdf"
                  className="mt-3 w-full text-sm text-slate-600"
                  type="file"
                  onChange={(event) => setTemplateDeck(event.target.files?.[0] || null)}
                />
                {templateDeck && (
                  <span className="mt-2 block text-xs text-slate-500">
                    Selected: {templateDeck.name}
                  </span>
                )}
              </label>
            </aside>

            <div className="flex min-h-[30rem] flex-col">
              <div className="border-b border-slate-200 p-5">
                <h3 className="text-lg font-semibold text-slate-950">
                  Generate {deckType} Deck
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  The request includes selected project descriptions, dates, members,
                  tasks, task durations, statuses, priorities, and the uploaded template deck.
                </p>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-white p-5">
                {messages.map((message, index) => (
                  <div
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                    key={`${message.role}-${index}`}
                  >
                    <p
                      className={`max-w-[82%] rounded-md px-4 py-3 text-sm leading-6 ${
                        message.role === "user"
                          ? "bg-teal-700 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {message.text}
                    </p>
                  </div>
                ))}
                {isGenerating && (
                  <p className="rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-600">
                    Preparing deck request...
                  </p>
                )}
              </div>

              <div className="border-t border-slate-200 bg-slate-50 p-4">
                <div className="flex gap-3">
                  <textarea
                    className="h-20 flex-1 resize-none rounded-md border border-slate-300 p-3 text-sm text-slate-900"
                    value={prompt}
                    placeholder="Example: Generate an MBR deck with executive summary, milestones, weekly/monthly task progress, open risks, overdue tasks, and next priorities."
                    onChange={(event) => setPrompt(event.target.value)}
                  />
                  <button
                    className="inline-flex w-28 items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                    disabled={isGenerating || !projects.length}
                    onClick={submitDeckRequest}
                  >
                    <BsCursorFill />
                    Send
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
