"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

const HACKATHON_TEAMS = [
  {
    id: "team-cloud-pulse",
    teamName: "CloudPulse",
    projectTitle: "Serverless Campus Incident Responder",
    track: "Cloud & DevOps",
    score: 94.5,
    summary:
      "Automated campus alert routing built on AWS Lambda, EventBridge, and DynamoDB with real-time dashboard updates.",
    members: [
      {
        name: "A. Karthik Reddy",
        rollNumber: "23KB1A0512",
        role: "Cloud Architect",
        branch: "CSE",
        year: "3rd Year",
        isLead: true,
      },
      {
        name: "S. Divya Sri",
        rollNumber: "23KB1A0548",
        role: "Backend Engineer",
        branch: "CSE",
        year: "3rd Year",
        isLead: false,
      },
      {
        name: "M. Sai Charan",
        rollNumber: "23KB1A4219",
        role: "Frontend Developer",
        branch: "AI&ML",
        year: "3rd Year",
        isLead: false,
      },
      {
        name: "P. Teja Vardhan",
        rollNumber: "24KB1A0588",
        role: "UI / Docs",
        branch: "CSE",
        year: "2nd Year",
        isLead: false,
      },
    ],
  },
  {
    id: "team-infra-mesh",
    teamName: "InfraMesh",
    projectTitle: "FinOps Cost Anomaly Guard",
    track: "Serverless & FinOps",
    score: 91.0,
    summary:
      "Detects idle EC2/RDS resources and sends cost alerts using CloudWatch metrics and Step Functions.",
    members: [
      {
        name: "R. Vishnu Priya",
        rollNumber: "22KB1A05A4",
        role: "Team Lead & DevOps",
        branch: "CSE",
        year: "4th Year",
        isLead: true,
      },
      {
        name: "K. Nithin Kumar",
        rollNumber: "22KB1A0571",
        role: "AWS Integrations",
        branch: "CSE",
        year: "4th Year",
        isLead: false,
      },
      {
        name: "G. Harshitha",
        rollNumber: "23KB1A4409",
        role: "Data & Charts",
        branch: "AI&DS",
        year: "3rd Year",
        isLead: false,
      },
    ],
  },
  {
    id: "team-bedrock-forge",
    teamName: "BedrockForge",
    projectTitle: "NBKRIST Lab Assistant RAG",
    track: "GenAI on AWS",
    score: 88.5,
    summary:
      "Retrieval-augmented study and lab-manual assistant indexed on S3 + OpenSearch Serverless with citation links.",
    members: [
      {
        name: "T. Pranav",
        rollNumber: "23KB1A4205",
        role: "ML Engineer",
        branch: "AI&ML",
        year: "3rd Year",
        isLead: true,
      },
      {
        name: "N. Keerthana",
        rollNumber: "23KB1A4431",
        role: "Prompt & Eval",
        branch: "AI&DS",
        year: "3rd Year",
        isLead: false,
      },
      {
        name: "B. Rohith",
        rollNumber: "24KB1A0522",
        role: "API & UI",
        branch: "CSE",
        year: "2nd Year",
        isLead: false,
      },
      {
        name: "V. Ananya",
        rollNumber: "24KB1A0415",
        role: "Testing",
        branch: "ECE",
        year: "2nd Year",
        isLead: false,
      },
    ],
  },
  {
    id: "team-edge-watch",
    teamName: "EdgeWatch",
    projectTitle: "Smart Hostel Energy Telemetry",
    track: "IoT & Edge",
    score: 84.0,
    summary:
      "Streams meter readings via AWS IoT Core into Timestream to flag peak-load circuits across campus blocks.",
    members: [
      {
        name: "D. Lokesh",
        rollNumber: "23KB1A0460",
        role: "Embedded & IoT",
        branch: "ECE",
        year: "3rd Year",
        isLead: true,
      },
      {
        name: "C. Meghana",
        rollNumber: "23KB1A0218",
        role: "Power Analytics",
        branch: "EEE",
        year: "3rd Year",
        isLead: false,
      },
      {
        name: "J. Sravan",
        rollNumber: "23KB1A0595",
        role: "Dashboard UI",
        branch: "CSE",
        year: "3rd Year",
        isLead: false,
      },
    ],
  },
  {
    id: "team-zero-trust-x",
    teamName: "ZeroTrustX",
    projectTitle: "IAM Policy Drift Auditor",
    track: "Security",
    score: 81.5,
    summary:
      "Scans student sandbox accounts for overly permissive IAM roles and generates least-privilege policy diffs.",
    members: [
      {
        name: "K. Tarun",
        rollNumber: "22KB1A0533",
        role: "Security Lead",
        branch: "CSE",
        year: "4th Year",
        isLead: true,
      },
      {
        name: "M. Poojitha",
        rollNumber: "23KB1A0567",
        role: "Policy Parser",
        branch: "CSE",
        year: "3rd Year",
        isLead: false,
      },
      {
        name: "S. Aditya",
        rollNumber: "24KB1A4230",
        role: "Frontend",
        branch: "AI&ML",
        year: "2nd Year",
        isLead: false,
      },
    ],
  },
  {
    id: "team-route-optima",
    teamName: "RouteOptima",
    projectTitle: "Campus Bus Live ETA Tracker",
    track: "Serverless & FinOps",
    score: 78.0,
    summary:
      "Low-cost WebSocket GPS broadcast on API Gateway + DynamoDB TTL for college bus routes.",
    members: [
      {
        name: "Y. Harsha",
        rollNumber: "24KB1A0541",
        role: "Full-Stack Lead",
        branch: "CSE",
        year: "2nd Year",
        isLead: true,
      },
      {
        name: "P. Nandini",
        rollNumber: "24KB1A0576",
        role: "Maps & UI",
        branch: "CSE",
        year: "2nd Year",
        isLead: false,
      },
      {
        name: "R. Akhil",
        rollNumber: "24KB1A0489",
        role: "Telemetry",
        branch: "ECE",
        year: "2nd Year",
        isLead: false,
      },
    ],
  },
];

export default function HackathonLeaderboardPage() {
  const [query, setQuery] = useState("");
  const [selectedTrack, setSelectedTrack] = useState("All");
  const [expandedTeamId, setExpandedTeamId] = useState(
    HACKATHON_TEAMS[0]?.id ?? null
  );

  const rankedTeams = useMemo(() => {
    return [...HACKATHON_TEAMS]
      .sort((a, b) => b.score - a.score)
      .map((team, idx) => ({ ...team, rank: idx + 1 }));
  }, []);

  const tracks = useMemo(() => {
    return ["All", ...new Set(rankedTeams.map((t) => t.track))];
  }, [rankedTeams]);

  const filteredTeams = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rankedTeams.filter((team) => {
      if (selectedTrack !== "All" && team.track !== selectedTrack) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        team.teamName,
        team.projectTitle,
        team.track,
        ...team.members.flatMap((m) => [m.name, m.rollNumber, m.branch]),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [rankedTeams, query, selectedTrack]);

  const toggleTeam = (teamId) => {
    setExpandedTeamId((prev) => (prev === teamId ? null : teamId));
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#f5f5f5]">
      <header className="border-b border-[#1c1c1c]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <span className="text-sm font-medium text-[#d4d4d4]">
            AWS SBG · NBKRIST
          </span>
          <Link
            href="/"
            className="text-sm text-[#8c8c8c] transition-colors hover:text-white"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Hackathon Leaderboard
            </h1>
            <p className="mt-1 text-sm text-[#8c8c8c]">
              Click any team to view its members and project summary.
            </p>
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search team, member, or roll no..."
            aria-label="Search teams or members"
            className="w-full rounded-md border border-[#262626] bg-[#0f0f0f] px-3 py-1.5 text-sm text-white placeholder-[#666666] outline-none transition-colors focus:border-[#525252] sm:w-64"
          />
        </div>

        {/* Track Filter */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {tracks.map((track) => {
            const active = selectedTrack === track;
            return (
              <button
                key={track}
                type="button"
                data-cursor="pointer"
                onClick={() => setSelectedTrack(track)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#f5f5f5] text-[#080808]"
                    : "bg-[#141414] text-[#9a9a9a] hover:bg-[#1c1c1c] hover:text-white"
                }`}
              >
                {track}
              </button>
            );
          })}
        </div>

        {/* Leaderboard Table */}
        <div className="mt-5 overflow-hidden rounded-lg border border-[#222222] bg-[#0c0c0c]">
          <div className="hidden grid-cols-[56px_1fr_160px_90px_84px_24px] items-center gap-3 border-b border-[#1f1f1f] bg-[#111111] px-4 py-2.5 text-xs font-medium text-[#7a7a7a] sm:grid">
            <span>Rank</span>
            <span>Team</span>
            <span>Track</span>
            <span className="text-right">Members</span>
            <span className="text-right">Score</span>
            <span />
          </div>

          {filteredTeams.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-[#7a7a7a]">
              No teams match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="divide-y divide-[#1a1a1a]">
              {filteredTeams.map((team) => {
                const isExpanded = expandedTeamId === team.id;

                return (
                  <div key={team.id}>
                    <button
                      type="button"
                      data-cursor="pointer"
                      aria-expanded={isExpanded}
                      onClick={() => toggleTeam(team.id)}
                      className={`grid w-full grid-cols-[44px_1fr_auto] items-center gap-3 px-4 py-3.5 text-left transition-colors sm:grid-cols-[56px_1fr_160px_90px_84px_24px] ${
                        isExpanded ? "bg-[#141414]" : "hover:bg-[#111111]"
                      }`}
                    >
                      <span className="font-mono text-sm tabular-nums text-[#9a9a9a]">
                        {String(team.rank).padStart(2, "0")}
                      </span>

                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-white">
                          {team.teamName}
                        </div>
                        <div className="truncate text-xs text-[#7a7a7a]">
                          {team.projectTitle}
                        </div>
                      </div>

                      <span className="hidden truncate text-xs text-[#9a9a9a] sm:block">
                        {team.track}
                      </span>

                      <span className="hidden text-right text-xs text-[#9a9a9a] sm:block">
                        {team.members.length}
                      </span>

                      <span className="text-right font-mono text-sm font-semibold tabular-nums text-white">
                        {team.score.toFixed(1)}
                      </span>

                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className={`hidden h-4 w-4 text-[#737373] transition-transform duration-150 sm:block ${
                          isExpanded ? "rotate-180 text-white" : ""
                        }`}
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[#1e1e1e] bg-[#0a0a0a] px-4 py-4 sm:pl-[72px]">
                        <p className="text-xs leading-relaxed text-[#9a9a9a]">
                          {team.summary}
                        </p>

                        <div className="mt-3 overflow-x-auto rounded-md border border-[#1f1f1f]">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-[#1c1c1c] bg-[#101010] text-[#7a7a7a]">
                                <th className="px-3 py-2 font-medium">Member</th>
                                <th className="px-3 py-2 font-medium">Role</th>
                                <th className="px-3 py-2 font-medium">Roll No</th>
                                <th className="px-3 py-2 font-medium">Branch</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#181818]">
                              {team.members.map((member) => (
                                <tr key={member.rollNumber} className="text-[#d4d4d4]">
                                  <td className="px-3 py-2 font-medium text-white">
                                    {member.name}
                                    {member.isLead && (
                                      <span className="ml-2 text-[11px] font-normal text-[#8c8c8c]">
                                        (Lead)
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2 text-[#9a9a9a]">
                                    {member.role}
                                  </td>
                                  <td className="px-3 py-2 font-mono text-[#9a9a9a]">
                                    {member.rollNumber}
                                  </td>
                                  <td className="px-3 py-2 text-[#9a9a9a]">
                                    {member.branch} · {member.year}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
