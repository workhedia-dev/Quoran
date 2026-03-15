const progressModel = require("../models/progressModel");
const recordingModel = require("../models/recordingModel");
const userModel = require("../models/userModel");
const groupModel = require("../models/groupModel");
const competitionModel = require("../models/competitionModel");

async function recordProgress(req, res) {
  try {
    const { surahNumber, ayahNumber } = req.body;

    if (!surahNumber || !ayahNumber) {
      return res.status(400).json({ message: "surahNumber and ayahNumber are required." });
    }

    const progress = await progressModel.addProgress({
      userId: req.user.id,
      surahNumber,
      ayahNumber,
    });

    return res.status(201).json({ progress });
  } catch (error) {
    return res.status(500).json({ message: "Unable to save progress.", error: error.message });
  }
}

async function getDashboard(req, res) {
  try {
    const profile = await userModel.findUserById(req.user.id);

    if (profile?.role === "teacher") {
      const [groups, students, leaderboard] = await Promise.all([
        groupModel.listTeacherGroups(req.user.id),
        userModel.listTeacherStudents(req.user.id),
        competitionModel.getTeacherCompetition(req.user.id),
      ]);

      const groupsWithLeaderboard = await Promise.all(
        groups.map(async (group) => ({
          ...group,
          leaderboard: await competitionModel.listLeaderboardByGroup(group.id, 5),
        }))
      );

      return res.json({
        role: "teacher",
        profile,
        summary: {
          groupsCount: groups.length,
          studentsCount: students.length,
          topStudent: leaderboard[0] || null,
          totalScore: leaderboard.reduce((sum, member) => sum + Number(member.total_score || 0), 0),
        },
        groups: groupsWithLeaderboard,
        students,
        leaderboard: leaderboard.slice(0, 10),
      });
    }

    const [stats, recentProgress, recordings, competition] = await Promise.all([
      progressModel.getDashboardStats(req.user.id),
      progressModel.getRecentProgress(req.user.id, 8),
      recordingModel.listRecordings(req.user.id, 6),
      competitionModel.getStudentCompetition(req.user.id),
    ]);

    return res.json({
      role: "student",
      profile,
      stats,
      recentProgress,
      recentRecordings: recordings,
      competition,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to load dashboard.", error: error.message });
  }
}

module.exports = {
  recordProgress,
  getDashboard,
};
