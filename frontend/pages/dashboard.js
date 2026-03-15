import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import api, { getStoredUser, setStoredUser } from "../services/api";

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString();
}

function LeaderboardList({ title, items, emptyLabel = "No ranking yet." }) {
  return (
    <div className="card-surface p-6">
      <h3 className="text-xl font-semibold text-white">{title}</h3>
      <div className="mt-5 space-y-3">
        {items?.length ? (
          items.map((member, index) => (
            <div key={member.id} className="rounded-xl border border-stroke bg-night/60 px-4 py-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-accent">#{index + 1}</p>
                  <p className="mt-1 font-medium text-white">
                    {member.name} <span className="text-sm text-muted">@{member.login}</span>
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {member.total_progress || 0} verses, {member.recording_count || 0} recordings
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">Score</p>
                  <p className="mt-1 text-2xl font-semibold text-white">{member.total_score || 0}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted">{emptyLabel}</p>
        )}
      </div>
    </div>
  );
}

function TeacherDashboard({
  dashboard,
  groupForm,
  onGroupFormChange,
  onCreateGroup,
  studentForm,
  onStudentFormChange,
  onCreateStudent,
  submitting,
  actionMessage,
  actionError,
}) {
  return (
    <div className="space-y-6">
      <section className="card-surface overflow-hidden p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-accent">Association Dashboard</p>
        <h2 className="mt-3 text-4xl font-semibold text-white">Manage groups, logins, and weekly competition.</h2>
        <p className="mt-3 max-w-3xl text-muted">
          Create student accounts, place them into teaching groups, and use scores to keep the association motivated.
        </p>
      </section>

      {actionMessage && <p className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{actionMessage}</p>}
      {actionError && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{actionError}</p>}

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Groups" value={dashboard.summary.groupsCount} helper="Teaching circles under this teacher." />
        <StatCard label="Students" value={dashboard.summary.studentsCount} helper="Accounts currently managed by you." />
        <StatCard label="Total Team Score" value={dashboard.summary.totalScore} helper="Combined motivation score." />
        <StatCard
          label="Top Student"
          value={dashboard.summary.topStudent ? dashboard.summary.topStudent.name : "No rank yet"}
          helper="Highest score across all your groups."
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
        <div className="space-y-6">
          <div className="card-surface p-6">
            <h3 className="text-xl font-semibold text-white">Create Group</h3>
            <form className="mt-5 space-y-4" onSubmit={onCreateGroup}>
              <div>
                <label className="mb-2 block text-sm text-muted">Group name</label>
                <input
                  type="text"
                  value={groupForm.name}
                  onChange={(event) => onGroupFormChange({ ...groupForm, name: event.target.value })}
                  placeholder="Groupe Sabah"
                  className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-muted">Description</label>
                <textarea
                  value={groupForm.description}
                  onChange={(event) => onGroupFormChange({ ...groupForm, description: event.target.value })}
                  placeholder="Revision matinale, tilawa, suivi..."
                  className="min-h-28 w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-accent px-4 py-3 font-medium text-slate-950 transition hover:opacity-90 disabled:opacity-60"
              >
                Add group
              </button>
            </form>
          </div>

          <div className="card-surface p-6">
            <h3 className="text-xl font-semibold text-white">Create Student Account</h3>
            <form className="mt-5 space-y-4" onSubmit={onCreateStudent}>
              <div>
                <label className="mb-2 block text-sm text-muted">Student name</label>
                <input
                  type="text"
                  value={studentForm.name}
                  onChange={(event) => onStudentFormChange({ ...studentForm, name: event.target.value })}
                  placeholder="Sara Ben Ali"
                  className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
                  required
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-muted">Login</label>
                  <input
                    type="text"
                    value={studentForm.login}
                    onChange={(event) => onStudentFormChange({ ...studentForm, login: event.target.value })}
                    placeholder="sara.hifdh"
                    className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm text-muted">Password</label>
                  <input
                    type="text"
                    value={studentForm.password}
                    onChange={(event) => onStudentFormChange({ ...studentForm, password: event.target.value })}
                    placeholder="Temporary password"
                    className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm text-muted">Group</label>
                <select
                  value={studentForm.groupId}
                  onChange={(event) => onStudentFormChange({ ...studentForm, groupId: event.target.value })}
                  className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
                >
                  <option value="">No group yet</option>
                  {dashboard.groups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-accent px-4 py-3 font-medium text-slate-950 transition hover:opacity-90 disabled:opacity-60"
              >
                Create student
              </button>
            </form>
          </div>
        </div>

        <LeaderboardList title="Association Leaderboard" items={dashboard.leaderboard} emptyLabel="No students ranked yet." />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        {dashboard.groups.map((group) => (
          <div key={group.id} className="card-surface p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-accent">Group</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">{group.name}</h3>
                <p className="mt-2 text-sm text-muted">{group.description || "No description yet."}</p>
              </div>
              <div className="rounded-2xl border border-stroke bg-night/60 px-4 py-3 text-right">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Students</p>
                <p className="mt-2 text-2xl font-semibold text-white">{group.student_count || 0}</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {group.leaderboard?.length ? (
                group.leaderboard.map((member, index) => (
                  <div key={member.id} className="rounded-xl border border-stroke bg-night/60 px-4 py-3">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm text-accent">#{index + 1}</p>
                        <p className="mt-1 font-medium text-white">{member.name}</p>
                        <p className="text-xs text-muted">@{member.login}</p>
                      </div>
                      <p className="text-xl font-semibold text-white">{member.total_score || 0}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted">No students assigned to this group yet.</p>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="card-surface p-6">
        <h3 className="text-xl font-semibold text-white">Managed Students</h3>
        <div className="mt-5 space-y-3">
          {dashboard.students.length ? (
            dashboard.students.map((student) => (
              <div key={student.id} className="rounded-xl border border-stroke bg-night/60 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-white">{student.name}</p>
                    <p className="mt-1 text-sm text-muted">
                      @{student.login} {student.group_name ? `· ${student.group_name}` : "· No group yet"}
                    </p>
                  </div>
                  <p className="text-sm text-muted">Created {formatDate(student.created_at)}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted">No students created yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function StudentDashboard({ dashboard }) {
  const lastStudiedLabel = dashboard?.stats?.lastStudied
    ? `Surah ${dashboard.stats.lastStudied.surah_number}, Ayah ${dashboard.stats.lastStudied.ayah_number}`
    : "No verses yet";

  return (
    <div className="space-y-6">
      <section className="card-surface overflow-hidden p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-accent">Student Dashboard</p>
        <h2 className="mt-3 text-4xl font-semibold text-white">
          {dashboard.profile.group_name ? `${dashboard.profile.group_name} competition board` : "Track your memorization"}
        </h2>
        <p className="mt-3 max-w-3xl text-muted">
          Teacher: {dashboard.profile.teacher_name || "Not assigned yet"}.
          {` `}
          {dashboard.competition.motivation}
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Score" value={dashboard.competition.score || 0} helper="Progress + active surahs + recordings." />
        <StatCard
          label="Group Rank"
          value={dashboard.competition.rank ? `#${dashboard.competition.rank}` : "-"}
          helper={dashboard.competition.groupName || "No group assigned yet."}
        />
        <StatCard label="Verses Practiced" value={dashboard.stats.totalVersesPracticed || 0} helper="Every repetition improves your score." />
        <StatCard label="This Week" value={dashboard.stats.practicedThisWeek || 0} helper="Weekly effort keeps you climbing." />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
        <LeaderboardList
          title={dashboard.competition.groupName ? `${dashboard.competition.groupName} Leaderboard` : "Group Leaderboard"}
          items={dashboard.competition.leaderboard}
          emptyLabel="No group ranking available yet."
        />

        <div className="space-y-6">
          <div className="card-surface p-6">
            <h3 className="text-xl font-semibold text-white">Motivation Panel</h3>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-stroke bg-night/60 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Last Verse</p>
                <p className="mt-3 text-xl font-semibold text-white">{lastStudiedLabel}</p>
              </div>
              <div className="rounded-2xl border border-stroke bg-night/60 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Active Surahs</p>
                <p className="mt-3 text-xl font-semibold text-white">{dashboard.stats.activeSurahs || 0}</p>
              </div>
            </div>
          </div>

          <div className="card-surface p-6">
            <h3 className="text-xl font-semibold text-white">Recent Recordings</h3>
            <div className="mt-5 space-y-3">
              {dashboard?.recentRecordings?.length ? (
                dashboard.recentRecordings.map((recording) => (
                  <div key={recording.id} className="rounded-xl border border-stroke bg-night/60 px-4 py-3">
                    <p className="font-medium text-white">
                      Surah {recording.surah_number || "-"}, Ayah {recording.ayah_number || "-"}
                    </p>
                    <audio
                      controls
                      src={`${process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"}${recording.file_path}`}
                      className="mt-3 h-10 w-full"
                    />
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted">No recordings uploaded yet.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr,0.9fr]">
        <div className="card-surface p-6">
          <h3 className="text-xl font-semibold text-white">Recent Practice</h3>
          <div className="mt-6 space-y-3">
            {dashboard?.recentProgress?.length ? (
              dashboard.recentProgress.map((item) => (
                <div key={item.id} className="rounded-xl border border-stroke bg-night/60 px-4 py-3">
                  <p className="font-medium text-white">
                    Surah {item.surah_number}, Ayah {item.ayah_number}
                  </p>
                  <p className="mt-1 text-sm text-muted">Practiced {formatDate(item.practiced_at)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted">No practice recorded yet. Open the Quran browser to start.</p>
            )}
          </div>
        </div>

        <div className="card-surface p-6">
          <h3 className="text-xl font-semibold text-white">By Surah</h3>
          <div className="mt-5 space-y-3">
            {dashboard?.stats?.progressBySurah?.length ? (
              dashboard.stats.progressBySurah.map((item) => (
                <div key={item.surah_number} className="rounded-xl border border-stroke bg-night/60 px-4 py-3">
                  <p className="font-medium text-white">Surah {item.surah_number}</p>
                  <p className="mt-1 text-sm text-muted">{item.verses_practiced} verses practiced</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted">No surah summary yet.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [groupForm, setGroupForm] = useState({ name: "", description: "" });
  const [studentForm, setStudentForm] = useState({ name: "", login: "", password: "", groupId: "" });

  async function loadDashboard() {
    try {
      const response = await api.get("/progress/dashboard");
      setDashboard(response.data);
      if (response.data.profile) {
        setStoredUser(response.data.profile);
      }
    } catch (_error) {
      setError("Unable to load your dashboard.");
    }
  }

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      router.replace("/login");
      return;
    }

    loadDashboard();
  }, [router]);

  async function handleCreateGroup(event) {
    event.preventDefault();
    setSubmitting(true);
    setActionError("");
    setActionMessage("");

    try {
      await api.post("/teacher/groups", groupForm);
      setGroupForm({ name: "", description: "" });
      setActionMessage("Group created.");
      await loadDashboard();
    } catch (requestError) {
      setActionError(requestError?.response?.data?.message || "Unable to create group.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateStudent(event) {
    event.preventDefault();
    setSubmitting(true);
    setActionError("");
    setActionMessage("");

    try {
      await api.post("/teacher/students", {
        ...studentForm,
        groupId: studentForm.groupId || null,
      });
      setStudentForm({ name: "", login: "", password: "", groupId: "" });
      setActionMessage("Student account created.");
      await loadDashboard();
    } catch (requestError) {
      setActionError(requestError?.response?.data?.message || "Unable to create student.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout>
      {error && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}
      {!dashboard ? (
        <div className="card-surface p-8 text-sm text-muted">Loading dashboard...</div>
      ) : dashboard.role === "teacher" ? (
        <TeacherDashboard
          dashboard={dashboard}
          groupForm={groupForm}
          onGroupFormChange={setGroupForm}
          onCreateGroup={handleCreateGroup}
          studentForm={studentForm}
          onStudentFormChange={setStudentForm}
          onCreateStudent={handleCreateStudent}
          submitting={submitting}
          actionMessage={actionMessage}
          actionError={actionError}
        />
      ) : (
        <StudentDashboard dashboard={dashboard} />
      )}
    </Layout>
  );
}
