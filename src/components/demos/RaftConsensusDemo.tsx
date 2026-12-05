import React, { useState } from 'react';
import { Server, ShieldAlert, Play, RefreshCw, Send, CheckCircle2 } from 'lucide-react';

interface RaftNodeState {
  id: number;
  label: string;
  role: 'Leader' | 'Follower' | 'Candidate' | 'Offline';
  term: number;
  commitIndex: number;
  partitioned: boolean;
  log: string[];
}

const createCleanCluster = (): RaftNodeState[] => [
  { id: 0, label: 'Node 0', role: 'Leader', term: 1, commitIndex: 0, partitioned: false, log: [] },
  { id: 1, label: 'Node 1', role: 'Follower', term: 1, commitIndex: 0, partitioned: false, log: [] },
  { id: 2, label: 'Node 2', role: 'Follower', term: 1, commitIndex: 0, partitioned: false, log: [] },
  { id: 3, label: 'Node 3', role: 'Follower', term: 1, commitIndex: 0, partitioned: false, log: [] },
  { id: 4, label: 'Node 4', role: 'Follower', term: 1, commitIndex: 0, partitioned: false, log: [] },
];

export const RaftConsensusDemo: React.FC = () => {
  const [nodes, setNodes] = useState<RaftNodeState[]>(createCleanCluster);
  const [commandInput, setCommandInput] = useState('');
  const [events, setEvents] = useState<string[]>([
    'Cluster initialized in Term 1 with empty WAL. Commit a command or trigger a fault below.',
  ]);

  const appendEvent = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setEvents((prev) => [`[${time}] ${msg}`, ...prev].slice(0, 6));
  };

  const healthyNodes = nodes.filter((n) => n.role !== 'Offline' && !n.partitioned);
  const activeLeader = nodes.find((n) => n.role === 'Leader' && !n.partitioned);
  const hasQuorum = healthyNodes.length >= 3;

  const toggleNodeCrash = (id: number) => {
    setNodes((prev) => {
      const target = prev.find((n) => n.id === id)!;
      const isRestarting = target.role === 'Offline';
      const updated = prev.map((n) => {
        if (n.id !== id) return n;
        if (isRestarting) {
          return { ...n, role: 'Follower' as const };
        }
        return { ...n, role: 'Offline' as const };
      });

      if (isRestarting) {
        appendEvent(`Node ${id} restarted as Follower in Term ${target.term}.`);
      } else {
        appendEvent(
          `Node ${id} (${target.role}) stopped. Reachable nodes: ${
            updated.filter((n) => n.role !== 'Offline' && !n.partitioned).length
          }/5.`
        );
      }
      return updated;
    });
  };

  const triggerElection = () => {
    const connected = nodes.filter((n) => n.role !== 'Offline' && !n.partitioned);
    if (connected.length < 3) {
      appendEvent(
        `Election failed: Only ${connected.length}/5 nodes reachable. Quorum (3) required.`
      );
      return;
    }

    const maxTerm = Math.max(...nodes.map((n) => n.term));
    const nextTerm = maxTerm + 1;
    const candidate = connected.find((n) => n.role !== 'Leader') || connected[0];

    const leaderLog = [...(activeLeader?.log || candidate.log)];
    const leaderCommit = activeLeader?.commitIndex ?? candidate.commitIndex;

    setNodes((prev) =>
      prev.map((n) => {
        if (n.role === 'Offline' || n.partitioned) return n;
        return {
          ...n,
          role: n.id === candidate.id ? 'Leader' : 'Follower',
          term: nextTerm,
          log: [...leaderLog],
          commitIndex: leaderCommit,
        };
      })
    );

    appendEvent(
      `Pre-Vote passed -> Node ${candidate.id} elected Leader for Term ${nextTerm} (${connected.length}/5 votes).`
    );
  };

  const togglePartition = () => {
    const currentlyPartitioned = nodes.some((n) => n.partitioned);
    if (currentlyPartitioned) {
      const leader = activeLeader || healthyNodes[0];
      setNodes((prev) =>
        prev.map((n) => {
          if (n.role === 'Offline') return { ...n, partitioned: false };
          return {
            ...n,
            partitioned: false,
            role: leader && n.id === leader.id ? 'Leader' : 'Follower',
            term: leader ? leader.term : n.term,
            log: leader ? [...leader.log] : n.log,
            commitIndex: leader ? leader.commitIndex : n.commitIndex,
          };
        })
      );
      appendEvent('Partition healed. Isolated followers synchronized via AppendEntries.');
    } else {
      setNodes((prev) =>
        prev.map((n) =>
          n.id >= 3
            ? { ...n, partitioned: true, role: n.role === 'Offline' ? 'Offline' : 'Follower' }
            : n
        )
      );
      appendEvent('Network partition applied: [Node 3, Node 4] isolated from quorum.');
    }
  };

  const submitCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = commandInput.trim();
    if (!cmd) return;

    if (!activeLeader || !hasQuorum) {
      appendEvent(
        `Write rejected ("${cmd}"): No active Leader with majority quorum (3/5).`
      );
      return;
    }

    const newCommitIndex = activeLeader.commitIndex + 1;
    setNodes((prev) =>
      prev.map((n) => {
        if (n.role === 'Offline' || n.partitioned) return n;
        return {
          ...n,
          log: [...n.log, cmd],
          commitIndex: newCommitIndex,
        };
      })
    );
    appendEvent(
      `Committed "${cmd}" at index ${newCommitIndex} (${healthyNodes.length}/5 nodes).`
    );
    setCommandInput('');
  };

  const resetCluster = () => {
    setNodes(createCleanCluster());
    setCommandInput('');
    setEvents(['Cluster reset to Term 1 with empty WAL (5/5 nodes healthy).']);
  };

  return (
    <div className="space-y-4">
      {/* Cluster Status Header */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8F8F7] border border-[#E5E5E0] p-3 text-xs">
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Active Leader</span>
          <span className="font-mono font-semibold text-[#171717]">
            {activeLeader ? `${activeLeader.label} (T${activeLeader.term})` : 'None (No Quorum)'}
          </span>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Quorum Health</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              hasQuorum ? 'text-[#1B4332]' : 'text-red-700'
            }`}
          >
            {healthyNodes.length} / 5 {hasQuorum ? '(Healthy)' : '(Lost)'}
          </span>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Commit Index</span>
          <span className="font-mono font-semibold text-[#171717] tabular-nums">
            #{activeLeader?.commitIndex ?? healthyNodes[0]?.commitIndex ?? 0}
          </span>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Safety Protocol</span>
          <span className="font-mono font-medium text-[#171717]">Pre-Vote + WAL</span>
        </div>
      </div>

      {/* 5-Node Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
        {nodes.map((node) => {
          const isLeader = node.role === 'Leader' && !node.partitioned;
          const isOffline = node.role === 'Offline';

          return (
            <div
              key={node.id}
              onClick={() => toggleNodeCrash(node.id)}
              className={`cursor-pointer border p-3 rounded-xs transition-all select-none ${
                isOffline
                  ? 'bg-[#F4F4F2] border-dashed border-[#CCCCCC] opacity-60'
                  : node.partitioned
                  ? 'bg-amber-50/60 border-amber-300'
                  : isLeader
                  ? 'bg-white border-[#1B4332] ring-1 ring-[#1B4332]/20'
                  : 'bg-white border-[#DCDCDC] hover:border-[#888888]'
              }`}
              title="Click node to toggle crash / restart"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-semibold text-[#171717] flex items-center gap-1">
                  <Server className="w-3 h-3" />
                  {node.label}
                </span>
                <span className="font-mono text-[10px] text-[#666666]">T{node.term}</span>
              </div>

              <div className="text-[11px] font-mono mb-2">
                {isOffline ? (
                  <span className="text-red-700 font-semibold">OFFLINE</span>
                ) : node.partitioned ? (
                  <span className="text-amber-800 font-semibold">PARTITIONED</span>
                ) : isLeader ? (
                  <span className="text-[#1B4332] font-semibold">LEADER</span>
                ) : (
                  <span className="text-[#555555]">FOLLOWER</span>
                )}
              </div>

              <div className="text-[10px] font-mono text-[#666666] pt-2 border-t border-[#F0F0EE] space-y-0.5">
                <div className="tabular-nums">Commit: #{node.commitIndex}</div>
                <div className="truncate text-[#444444]">
                  {node.log[node.log.length - 1] || 'WAL empty'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] font-mono text-[#666666]">
        Tip: Click any node card above to stop or restart it, or commit a real log entry below.
      </p>

      {/* Action Controls & Client Write Input */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <form onSubmit={submitCommand} className="lg:col-span-6 flex gap-2">
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder="Enter command (e.g. SET mode=active)"
            className="flex-1 px-3 py-1.5 text-xs font-mono bg-white border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!commandInput.trim()}
            className="px-3 py-1.5 text-xs font-medium bg-[#171717] hover:bg-[#1B4332] disabled:opacity-50 text-white rounded-xs transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Send className="w-3 h-3" />
            <span>Commit Write</span>
          </button>
        </form>

        <div className="lg:col-span-6 flex flex-wrap items-center gap-2 lg:justify-end">
          <button
            onClick={triggerElection}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-[#DCDCDC] hover:border-[#171717] text-[#171717] rounded-xs transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Play className="w-3 h-3 text-[#1B4332]" />
            <span>Trigger Election</span>
          </button>

          <button
            onClick={togglePartition}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-[#DCDCDC] hover:border-amber-700 text-[#171717] rounded-xs transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <ShieldAlert className="w-3 h-3 text-amber-700" />
            <span>{nodes.some((n) => n.partitioned) ? 'Heal Partition' : 'Inject Partition'}</span>
          </button>

          <button
            onClick={resetCluster}
            className="p-1.5 text-[#666666] hover:text-[#171717] border border-[#DCDCDC] bg-white rounded-xs"
            title="Reset cluster"
            aria-label="Reset cluster"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* State Transition Log */}
      <div className="bg-[#171717] text-[#E0E0E0] p-3.5 rounded-xs font-mono text-[11px] space-y-1">
        <div className="text-[#888888] uppercase text-[10px] mb-1.5 flex items-center gap-1.5">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>Consensus State Transition Log</span>
        </div>
        {events.map((ev, i) => (
          <div key={i} className={i === 0 ? 'text-white' : 'text-[#A0A0A0]'}>
            &rsaquo; {ev}
          </div>
        ))}
      </div>
    </div>
  );
};
