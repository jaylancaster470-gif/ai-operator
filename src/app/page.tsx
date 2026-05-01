'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import {
  COMMAND_AGENTS,
  COMMAND_EXAMPLES,
  IMPLEMENTATION_PHASES,
  ROUTING_LANES,
  VOICE_METRICS,
  type CommandAgent,
  type CommandExample,
  type RoutingLane,
} from './voice-command-os-data';

type CommandStatus = 'idle' | 'listening' | 'routing' | 'complete';

type ActivityEvent = {
  id: string;
  time: string;
  actor: string;
  title: string;
  detail: string;
  lane: string;
};

type SpeechRecognitionAlternative = {
  transcript: string;
};

type SpeechRecognitionResult = {
  0: SpeechRecognitionAlternative;
};

type SpeechRecognitionResultList = {
  0: SpeechRecognitionResult;
};

type SpeechRecognitionEventLike = Event & {
  results: SpeechRecognitionResultList;
};

type SpeechRecognitionLike = EventTarget & {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const INITIAL_ACTIVITY: ActivityEvent[] = [
  {
    id: 'seed-1',
    time: '08:42',
    actor: 'Neighborhood Guide',
    title: 'Resident intake routed',
    detail: 'Matched co-op cafe inquiry to the community intake lane with a warm handoff.',
    lane: 'Community Intake',
  },
  {
    id: 'seed-2',
    time: '09:15',
    actor: 'Chain Office Operator',
    title: 'Grant report queued',
    detail: 'Pulled job creation, wages, and local procurement notes for review.',
    lane: 'Operations Bureau',
  },
  {
    id: 'seed-3',
    time: '10:05',
    actor: 'Investment Sensei',
    title: 'Capital scenario drafted',
    detail: 'Compared two ownership pilots and highlighted equity-impact tradeoffs.',
    lane: 'Strategic Investments',
  },
];

const STATUS_LABELS: Record<CommandStatus, string> = {
  idle: 'Standing by',
  listening: 'Listening',
  routing: 'Routing command',
  complete: 'Command complete',
};

const ORCHESTRATION_POINTS = [
  'One command layer for every voice agent, workflow, and data lane.',
  'Role-aware routing so commands land with the right operator instead of floating loose.',
  'Audit-ready activity history for intake, operations, investment, and follow-up work.',
  'A dashboard home base that can grow into real auth, client records, and live integrations.',
];

function getAgentById(agentId: string) {
  return COMMAND_AGENTS.find((agent) => agent.id === agentId) ?? COMMAND_AGENTS[0];
}

function getLaneById(laneId: string) {
  return ROUTING_LANES.find((lane) => lane.id === laneId) ?? ROUTING_LANES[0];
}

function getPriorityStyles(priority: RoutingLane['priority']) {
  if (priority === 'critical') {
    return 'border-rose-400/40 bg-rose-400/10 text-rose-100';
  }

  if (priority === 'emerging') {
    return 'border-violet-400/40 bg-violet-400/10 text-violet-100';
  }

  return 'border-cyan-400/40 bg-cyan-400/10 text-cyan-100';
}

function getServiceLevelStyles(serviceLevel: CommandAgent['serviceLevel']) {
  if (serviceLevel === 'rapid-response') {
    return 'bg-emerald-400/15 text-emerald-100 ring-1 ring-emerald-300/30';
  }

  if (serviceLevel === 'extended') {
    return 'bg-blue-400/15 text-blue-100 ring-1 ring-blue-300/30';
  }

  return 'bg-zinc-400/15 text-zinc-100 ring-1 ring-white/10';
}

function buildActivity(command: string, example: CommandExample, agent: CommandAgent, lane: RoutingLane): ActivityEvent {
  return {
    id: `${Date.now()}-${example.id}`,
    time: new Intl.DateTimeFormat('en', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date()),
    actor: agent.name,
    title: example.intent,
    detail: command.trim() ? command.trim() : example.outcome,
    lane: lane.name,
  };
}

function buildResponse(command: string, example: CommandExample, agent: CommandAgent, lane: RoutingLane) {
  const spokenCommand = command.trim() || example.command;
  return `${agent.name} received: “${spokenCommand}”\n\nRouted to ${lane.name}. ${example.outcome}\n\nTone: ${example.tone}. Community anchor: ${example.communityElement}.`;
}

export default function Home() {
  const [activeAgentId, setActiveAgentId] = useState(COMMAND_AGENTS[0].id);
  const [activeLaneId, setActiveLaneId] = useState(ROUTING_LANES[0].id);
  const [activeExampleId, setActiveExampleId] = useState(COMMAND_EXAMPLES[0].id);
  const [commandText, setCommandText] = useState(COMMAND_EXAMPLES[0].command);
  const [commandResponse, setCommandResponse] = useState('Select a command or speak into the OS to route work to the right voice agent.');
  const [commandStatus, setCommandStatus] = useState<CommandStatus>('idle');
  const [activityEvents, setActivityEvents] = useState(INITIAL_ACTIVITY);
  const [voiceError, setVoiceError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const activeAgent = useMemo(() => getAgentById(activeAgentId), [activeAgentId]);
  const activeLane = useMemo(() => getLaneById(activeLaneId), [activeLaneId]);
  const activeExample = useMemo(
    () => COMMAND_EXAMPLES.find((example) => example.id === activeExampleId) ?? COMMAND_EXAMPLES[0],
    [activeExampleId]
  );

  const alignedExamples = useMemo(
    () => COMMAND_EXAMPLES.filter((example) => example.agentId === activeAgentId || example.laneId === activeLaneId),
    [activeAgentId, activeLaneId]
  );

  const routeCommand = useCallback(
    (nextCommand: string, example = activeExample) => {
      const nextAgent = getAgentById(example.agentId);
      const nextLane = getLaneById(example.laneId);
      setCommandStatus('routing');
      setActiveAgentId(nextAgent.id);
      setActiveLaneId(nextLane.id);
      setActiveExampleId(example.id);
      setCommandText(nextCommand);

      window.setTimeout(() => {
        setCommandResponse(buildResponse(nextCommand, example, nextAgent, nextLane));
        setActivityEvents((currentEvents) => [
          buildActivity(nextCommand, example, nextAgent, nextLane),
          ...currentEvents.slice(0, 5),
        ]);
        setCommandStatus('complete');
      }, 500);
    },
    [activeExample]
  );

  const selectExample = useCallback(
    (example: CommandExample) => {
      routeCommand(example.command, example);
    },
    [routeCommand]
  );

  const startListening = useCallback(() => {
    setVoiceError('');
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;

    if (!Recognition) {
      setVoiceError('Browser voice recognition is unavailable here. Type a command to run the OS.');
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      recognition.stop();
      routeCommand(transcript, activeExample);
    };

    recognition.onerror = () => {
      setVoiceError('I did not catch that command. Try again or type it into the console.');
      setCommandStatus('idle');
    };

    recognition.onend = () => {
      setCommandStatus((currentStatus) => (currentStatus === 'listening' ? 'idle' : currentStatus));
    };

    recognitionRef.current = recognition;
    recognition.start();
    setCommandStatus('listening');
  }, [activeExample, routeCommand]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setCommandStatus('idle');
  }, []);

  const handleVoiceToggle = useCallback(() => {
    if (commandStatus === 'listening') {
      stopListening();
      return;
    }

    startListening();
  }, [commandStatus, startListening, stopListening]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#05070d] text-white">
      <section className="relative isolate px-4 py-6 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.22),transparent_34%),radial-gradient(circle_at_85%_15%,rgba(168,85,247,0.18),transparent_28%),linear-gradient(135deg,#05070d_0%,#0f172a_55%,#020617_100%)]" />
        <div className="absolute left-1/2 top-10 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/10 blur-3xl" />

        <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/10 bg-white/[0.04] px-4 py-3 shadow-2xl shadow-black/30 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-cyan-400 text-sm font-black text-slate-950 shadow-lg shadow-cyan-400/30">
              OS
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wide">Community Wealth Builders</p>
              <p className="text-xs text-slate-400">Voice Command OS</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 text-xs text-slate-300 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_16px_rgba(110,231,183,0.9)]" />
            Command fabric online
          </div>
        </nav>

        <div className="mx-auto grid max-w-7xl gap-6 py-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:py-16">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-cyan-100">
              No more floating voice agents
            </div>
            <h1 className="max-w-4xl text-5xl font-black tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
              A home base for every voice command, agent, and workflow.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              This dashboard turns loose voice agents into an operating system: speak a command, route it to the right AI operator, track the handoff, and keep Community Wealth Builders moving from one command center.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {ORCHESTRATION_POINTS.map((point) => (
                <div key={point} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm leading-6 text-slate-300">
                  {point}
                </div>
              ))}
            </div>
          </div>

          <section className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-4 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl sm:p-5">
            <div className="rounded-[1.5rem] border border-cyan-300/20 bg-[linear-gradient(145deg,rgba(8,47,73,0.7),rgba(15,23,42,0.95))] p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.28em] text-cyan-200">Command console</p>
                  <h2 className="mt-2 text-2xl font-bold">{STATUS_LABELS[commandStatus]}</h2>
                </div>
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  className="relative rounded-full bg-cyan-300 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-300/30"
                >
                  {commandStatus === 'listening' ? 'Stop listening' : 'Speak command'}
                  {commandStatus === 'listening' ? (
                    <span className="absolute inset-0 -z-10 animate-pulse-ring rounded-full bg-cyan-300/40" />
                  ) : null}
                </button>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-black/30 p-4">
                <label htmlFor="command-input" className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Type or dictate an OS command
                </label>
                <textarea
                  id="command-input"
                  value={commandText}
                  onChange={(event) => setCommandText(event.target.value)}
                  rows={4}
                  className="mt-3 w-full resize-none rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 focus:ring-4 focus:ring-cyan-300/10"
                  placeholder="Example: Operator, summarize the new member intake and assign the next follow-up."
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-400">Routes to {activeAgent.name} → {activeLane.name}</p>
                  <button
                    type="button"
                    onClick={() => routeCommand(commandText)}
                    className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-100 focus:outline-none focus:ring-4 focus:ring-white/20"
                  >
                    Route command
                  </button>
                </div>
                {voiceError ? <p className="mt-3 text-sm text-amber-200">{voiceError}</p> : null}
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">OS response</p>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-200">{commandResponse}</p>
              </div>
            </div>
          </section>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-4 pb-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        {VOICE_METRICS.map((metric) => {
          const progress = Math.min(100, Math.round((metric.currentValue / metric.targetValue) * 100));

          return (
            <article key={metric.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-xl shadow-black/20">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">{metric.name}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">{metric.cadence}</p>
                </div>
                <p className="rounded-full bg-cyan-300/10 px-3 py-1 text-sm font-bold text-cyan-100">
                  {metric.currentValue}{metric.units === 'percent' ? '%' : ''}
                </p>
              </div>
              <p className="mt-4 min-h-12 text-sm leading-6 text-slate-400">{metric.description}</p>
              <div className="mt-5 h-2 rounded-full bg-slate-800">
                <div className="h-2 rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-3 text-xs text-slate-500">Target: {metric.targetValue} {metric.units} · Steward: {metric.stewardship}</p>
            </article>
          );
        })}
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-cyan-200">Agent housing</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight">Voice agents</h2>
            </div>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">{COMMAND_AGENTS.length} active</span>
          </div>

          <div className="grid gap-3">
            {COMMAND_AGENTS.map((agent) => (
              <button
                type="button"
                key={agent.id}
                onClick={() => setActiveAgentId(agent.id)}
                className={`rounded-3xl border p-4 text-left transition focus:outline-none focus:ring-4 focus:ring-cyan-300/10 ${
                  activeAgentId === agent.id
                    ? 'border-cyan-300/50 bg-cyan-300/10 shadow-lg shadow-cyan-950/30'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-bold text-white">{agent.name}</h3>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getServiceLevelStyles(agent.serviceLevel)}`}>
                    {agent.availability}
                  </span>
                </div>
                <p className="mt-2 text-sm text-cyan-100">{agent.focus}</p>
                <p className="mt-3 text-sm leading-6 text-slate-400">{agent.mission}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {agent.supportedChannels.map((channel) => (
                    <span key={channel} className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">
                      {channel}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-violet-200">Routing fabric</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">Command lanes</h2>
            <div className="mt-5 grid gap-3">
              {ROUTING_LANES.map((lane) => (
                <button
                  type="button"
                  key={lane.id}
                  onClick={() => setActiveLaneId(lane.id)}
                  className={`rounded-3xl border p-4 text-left transition focus:outline-none focus:ring-4 focus:ring-violet-300/10 ${
                    activeLaneId === lane.id
                      ? 'border-violet-300/50 bg-violet-300/10'
                      : 'border-white/10 bg-slate-950/50 hover:border-white/20'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-white">{lane.name}</h3>
                      <p className="mt-1 text-sm text-slate-400">Lead: {lane.lead}</p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold ${getPriorityStyles(lane.priority)}`}>
                      {lane.priority}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{lane.description}</p>
                  <p className="mt-3 text-xs text-slate-500">{lane.valuesAlignment}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-5">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-200">Command examples</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(alignedExamples.length ? alignedExamples : COMMAND_EXAMPLES).map((example) => (
                <button
                  type="button"
                  key={example.id}
                  onClick={() => selectExample(example)}
                  className={`rounded-2xl border p-4 text-left text-sm leading-6 transition focus:outline-none focus:ring-4 focus:ring-emerald-300/10 ${
                    activeExampleId === example.id
                      ? 'border-emerald-300/50 bg-emerald-300/10 text-emerald-50'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20'
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{example.intent}</span>
                  <span className="mt-2 block">“{example.command}”</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-cyan-200">Live command history</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight">Activity feed</h2>
          <div className="mt-5 space-y-3">
            {activityEvents.map((event) => (
              <article key={event.id} className="rounded-3xl border border-white/10 bg-slate-950/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-bold text-white">{event.title}</p>
                  <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">{event.time}</span>
                </div>
                <p className="mt-2 text-sm text-cyan-100">{event.actor} → {event.lane}</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">{event.detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-5">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-200">Build sequence</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight">Deployment phases</h2>
          <div className="mt-5 space-y-4">
            {IMPLEMENTATION_PHASES.map((phase, phaseIndex) => (
              <article key={phase.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-start gap-4">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-300 text-sm font-black text-slate-950">
                    {phaseIndex + 1}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-bold text-white">{phase.name}</h3>
                      <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">{phase.durationWeeks} weeks</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{phase.focus}</p>
                    <ul className="mt-3 space-y-2 text-sm text-slate-300">
                      {phase.deliverables.map((deliverable) => (
                        <li key={deliverable} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-amber-200" />
                          <span>{deliverable}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-4 py-8 text-center text-sm text-slate-500 sm:px-6 lg:px-8">
        Built as the command center for Community Wealth Builders voice agents — ready for auth, persistence, and live integrations.
      </footer>
    </main>
  );
}
