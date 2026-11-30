/**
 * HealthyLife — Community Health & Nutrition Awareness Platform
 * Complete Google Apps Script Backend (Code.gs)
 *
 * Tabs created & managed automatically:
 * 1. Participants
 * 2. PreSurvey
 * 3. PostSurvey
 * 4. QuizResults
 * 5. WellnessTracker
 * 6. MealPlans
 * 7. ProjectStatistics
 *
 * SETUP INSTRUCTIONS:
 * 1. Open Google Sheets and create a new spreadsheet named "HealthyLife Community Database".
 * 2. Go to Extensions -> Apps Script.
 * 3. Paste this entire script into Code.gs and save.
 * 4. Run setupHealthyLifeSheets() once from the editor to create all 7 formatted tabs.
 * 5. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone (or Anyone within your institution)
 * 6. Copy the deployed Web App URL (https://script.google.com/macros/s/.../exec).
 * 7. Add it to your server environment as GOOGLE_APPS_SCRIPT_URL (never commit secrets).
 */

var TABS = {
  PARTICIPANTS: 'Participants',
  PRE_SURVEY: 'PreSurvey',
  POST_SURVEY: 'PostSurvey',
  QUIZ_RESULTS: 'QuizResults',
  WELLNESS: 'WellnessTracker',
  MEAL_PLANS: 'MealPlans',
  STATS: 'ProjectStatistics',
};

function setupHealthyLifeSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var schemas = [
    [TABS.PARTICIPANTS, ['ParticipantID', 'Name', 'AgeGroup', 'CommunityGroup', 'RegisteredAt']],
    [TABS.PRE_SURVEY, ['RecordID', 'ParticipantID', 'Name', 'AgeGroup', 'ScorePercent', 'Nutrition', 'FoodHabits', 'Yoga', 'Exercise', 'Hygiene', 'Lifestyle', 'SubmittedAt']],
    [TABS.POST_SURVEY, ['RecordID', 'ParticipantID', 'ScorePercent', 'Nutrition', 'FoodHabits', 'Yoga', 'Exercise', 'Hygiene', 'Lifestyle', 'AdoptedHealthyHabits', 'SubmittedAt']],
    [TABS.QUIZ_RESULTS, ['RecordID', 'ParticipantName', 'Category', 'Score', 'Total', 'Percent', 'Badge', 'DurationSec', 'SubmittedAt']],
    [TABS.WELLNESS, ['RecordID', 'Date', 'WaterGlasses', 'ExerciseMinutes', 'SleepHours', 'YogaMinutes', 'FruitVegServings', 'HabitsCompleted', 'StreakDays']],
    [TABS.MEAL_PLANS, ['RecordID', 'PlanName', 'Mode', 'TotalCaloriesPerDay', 'SavedAt', 'PlanJSON']],
    [TABS.STATS, ['Metric', 'Value', 'UpdatedAt']],
  ];

  schemas.forEach(function (entry) {
    var name = entry[0];
    var headers = entry[1];
    var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#E5F5EA');
      sheet.setFrozenRows(1);
    }
  });

  recalculateProjectStatistics();
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'stats';
    if (action === 'all') {
      return jsonResponse({
        ok: true,
        participants: readTabObjects(TABS.PARTICIPANTS),
        preSurveys: readTabObjects(TABS.PRE_SURVEY),
        postSurveys: readTabObjects(TABS.POST_SURVEY),
        quizResults: readTabObjects(TABS.QUIZ_RESULTS),
        wellnessLogs: readTabObjects(TABS.WELLNESS),
        mealPlans: readTabObjects(TABS.MEAL_PLANS),
        statistics: recalculateProjectStatistics(),
      });
    }
    return jsonResponse({ ok: true, statistics: recalculateProjectStatistics() });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Missing JSON payload' });
    }
    var body = JSON.parse(e.postData.contents);
    var type = body.type;
    var data = body.payload || {};
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (type === 'pre_survey') {
      ensureParticipant(ss, data);
      var preSheet = ss.getSheetByName(TABS.PRE_SURVEY);
      preSheet.appendRow([
        data.id || Utilities.getUuid(),
        data.participantId,
        data.name || '',
        data.ageGroup || '',
        Number(data.scorePercent || 0),
        Number((data.categoryScores && data.categoryScores.nutrition) || 0),
        Number((data.categoryScores && data.categoryScores.foodHabits) || 0),
        Number((data.categoryScores && data.categoryScores.yoga) || 0),
        Number((data.categoryScores && data.categoryScores.exercise) || 0),
        Number((data.categoryScores && data.categoryScores.hygiene) || 0),
        Number((data.categoryScores && data.categoryScores.lifestyle) || 0),
        data.submittedAt || new Date().toISOString(),
      ]);
      recalculateProjectStatistics();
      return jsonResponse({ ok: true, saved: 'PreSurvey' });
    }

    if (type === 'post_survey') {
      var postSheet = ss.getSheetByName(TABS.POST_SURVEY);
      postSheet.appendRow([
        data.id || Utilities.getUuid(),
        data.participantId,
        Number(data.scorePercent || 0),
        Number((data.categoryScores && data.categoryScores.nutrition) || 0),
        Number((data.categoryScores && data.categoryScores.foodHabits) || 0),
        Number((data.categoryScores && data.categoryScores.yoga) || 0),
        Number((data.categoryScores && data.categoryScores.exercise) || 0),
        Number((data.categoryScores && data.categoryScores.hygiene) || 0),
        Number((data.categoryScores && data.categoryScores.lifestyle) || 0),
        Boolean(data.adoptedHealthyHabits),
        data.submittedAt || new Date().toISOString(),
      ]);
      recalculateProjectStatistics();
      return jsonResponse({ ok: true, saved: 'PostSurvey' });
    }

    if (type === 'quiz') {
      ss.getSheetByName(TABS.QUIZ_RESULTS).appendRow([
        data.id || Utilities.getUuid(),
        data.participantName || 'Participant',
        data.category || 'General',
        Number(data.score || 0),
        Number(data.total || 0),
        Number(data.percent || 0),
        data.badge || '',
        Number(data.durationSec || 0),
        data.submittedAt || new Date().toISOString(),
      ]);
      return jsonResponse({ ok: true, saved: 'QuizResults' });
    }

    if (type === 'wellness') {
      ss.getSheetByName(TABS.WELLNESS).appendRow([
        data.id || Utilities.getUuid(),
        data.date || new Date().toISOString().slice(0, 10),
        Number(data.waterGlasses || 0),
        Number(data.exerciseMinutes || 0),
        Number(data.sleepHours || 0),
        Number(data.yogaMinutes || 0),
        Number(data.fruitVegServings || 0),
        Number(data.habitsCompleted || 0),
        Number(data.streakDays || 0),
      ]);
      return jsonResponse({ ok: true, saved: 'WellnessTracker' });
    }

    if (type === 'meal_plan') {
      ss.getSheetByName(TABS.MEAL_PLANS).appendRow([
        data.id || Utilities.getUuid(),
        data.planName || 'Balanced Indian Meal Plan',
        data.mode || 'weekly',
        Number(data.totalCaloriesPerDay || 0),
        data.savedAt || new Date().toISOString(),
        JSON.stringify(data.days || {}),
      ]);
      return jsonResponse({ ok: true, saved: 'MealPlans' });
    }

    return jsonResponse({ ok: false, error: 'Unsupported action type: ' + type });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function ensureParticipant(ss, data) {
  var sheet = ss.getSheetByName(TABS.PARTICIPANTS);
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).toUpperCase() === String(data.participantId).toUpperCase()) {
      return;
    }
  }
  sheet.appendRow([
    data.participantId,
    data.name || '',
    data.ageGroup || '',
    data.communityGroup || 'General Community',
    data.submittedAt || new Date().toISOString(),
  ]);
}

function recalculateProjectStatistics() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var pre = readTabObjects(TABS.PRE_SURVEY);
  var post = readTabObjects(TABS.POST_SURVEY);
  var preMap = {};
  pre.forEach(function (r) { preMap[String(r.ParticipantID).toUpperCase()] = Number(r.ScorePercent || 0); });

  var pairedPre = 0;
  var pairedPost = 0;
  var pairedCount = 0;
  post.forEach(function (r) {
    var key = String(r.ParticipantID).toUpperCase();
    if (preMap.hasOwnProperty(key)) {
      pairedPre += preMap[key];
      pairedPost += Number(r.ScorePercent || 0);
      pairedCount += 1;
    }
  });

  var avgPre = pairedCount ? Math.round((pairedPre / pairedCount) * 10) / 10 : 0;
  var avgPost = pairedCount ? Math.round((pairedPost / pairedCount) * 10) / 10 : 0;
  var ppGain = Math.round((avgPost - avgPre) * 10) / 10;
  var relGain = avgPre > 0 ? Math.round(((avgPost - avgPre) / avgPre) * 1000) / 10 : 0;

  var statsSheet = ss.getSheetByName(TABS.STATS);
  if (statsSheet) {
    statsSheet.clearContents();
    var now = new Date().toISOString();
    statsSheet.getRange(1, 1, 7, 3).setValues([
      ['Metric', 'Value', 'UpdatedAt'],
      ['Total Pre-Program Surveys', pre.length, now],
      ['Total Post-Program Surveys', post.length, now],
      ['Matched Pre/Post Pairs', pairedCount, now],
      ['Average Pre-Program Score (%)', avgPre, now],
      ['Average Post-Program Score (%)', avgPost, now],
      ['Percentage-Point / Relative Gain', ppGain + ' pp / ' + relGain + '%', now],
    ]);
  }
  return {
    totalPre: pre.length,
    totalPost: post.length,
    pairedCount: pairedCount,
    avgPre: avgPre,
    avgPost: avgPost,
    percentagePointImprovement: ppGain,
    relativeImprovementPercent: relGain,
  };
}

function readTabObjects(tabName) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var list = [];
  for (var i = 1; i < values.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = values[i][j];
    }
    list.push(obj);
  }
  return list;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
