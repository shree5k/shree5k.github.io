const SPREADSHEET_PROPERTY = 'TRAINING_SPREADSHEET_ID';
const TAB_WORKOUTS = 'Workouts';
const TAB_HISTORY = 'History';
const TAB_PROTEIN = 'Protein';
const TAB_DAILY_CHOICES = 'DailyChoices';
const TAB_APP_STATE = 'AppState';

const WORKOUT_HEADERS = [
  'plan_id', 'day', 'workout', 'muscle', 'exercise_id', 'exercise',
  'target_sets', 'target_reps', 'sort_order', 'active'
];
const HISTORY_HEADERS = [
  'date', 'session_id', 'plan_id', 'workout', 'muscle', 'exercise_id',
  'exercise', 'sets', 'reps', 'weight', 'notes', 'saved_at'
];
const PROTEIN_HEADERS = ['date', 'grams', 'saved_at', 'entries_json'];
const APP_STATE_HEADERS = ['key', 'value'];
const DAILY_CHOICE_HEADERS = ['date', 'plan_id', 'saved_at'];

const STARTER_WORKOUTS = [
  ['mon', 'Mon', 'Chest & Triceps', 'Chest & Triceps', 'mon-pushups', 'Push-ups', 4, '8–20', 1, true],
  ['mon', 'Mon', 'Chest & Triceps', 'Chest & Triceps', 'mon-press', 'Dumbbell floor press', 4, '8–20', 2, true],
  ['mon', 'Mon', 'Chest & Triceps', 'Chest & Triceps', 'mon-elevated', 'Feet-elevated push-up', 4, '8–20', 3, true],
  ['mon', 'Mon', 'Chest & Triceps', 'Chest & Triceps', 'mon-triceps', 'Triceps extension', 3, '10–20', 4, true],
  ['mon', 'Mon', 'Chest & Triceps', 'Chest & Triceps', 'mon-overhead', 'Overhead triceps extension', 3, '10–20', 5, true],
  ['tue', 'Tue', 'Back & Biceps', 'Back & Biceps', 'tue-row', '1-arm dumbbell row', 4, '10–20 / side', 1, true],
  ['tue', 'Tue', 'Back & Biceps', 'Back & Biceps', 'tue-fly', 'Rear-delt fly', 3, '12–20', 2, true],
  ['tue', 'Tue', 'Back & Biceps', 'Back & Biceps', 'tue-curl', 'Dumbbell curl', 3, '10–20', 3, true],
  ['tue', 'Tue', 'Back & Biceps', 'Back & Biceps', 'tue-hammer', 'Hammer curl', 3, '10–20', 4, true],
  ['wed', 'Wed', 'Arms', 'Arms', 'wed-curl', 'Dumbbell curl', 3, '10–20', 1, true],
  ['wed', 'Wed', 'Arms', 'Arms', 'wed-hammer', 'Hammer curl', 3, '10–20', 2, true],
  ['wed', 'Wed', 'Arms', 'Arms', 'wed-triceps', 'Triceps extension', 3, '10–20', 3, true],
  ['wed', 'Wed', 'Arms', 'Arms', 'wed-overhead', 'Overhead triceps extension', 3, '10–20', 4, true],
  ['thu', 'Thu', 'Shoulders', 'Shoulders', 'thu-press', 'Dumbbell shoulder press', 3, '8–15', 1, true],
  ['thu', 'Thu', 'Shoulders', 'Shoulders', 'thu-lateral', 'Lateral raise', 3, '12–20', 2, true],
  ['thu', 'Thu', 'Shoulders', 'Shoulders', 'thu-fly', 'Rear-delt fly', 3, '12–20', 3, true],
  ['fri', 'Fri', 'Run', 'Cardio', 'fri-run', 'Run', 1, '30–40 min', 1, true],
  ['sat', 'Sat', 'Legs', 'Legs', 'sat-squat', 'Goblet squat', 3, '12–20', 1, true],
  ['sat', 'Sat', 'Legs', 'Legs', 'sat-split', 'Bulgarian split squat', 3, '8–15 / leg', 2, true],
  ['sat', 'Sat', 'Legs', 'Legs', 'sat-rdl', 'Dumbbell Romanian deadlift', 3, '10–20', 3, true],
  ['sat', 'Sat', 'Legs', 'Legs', 'sat-lunge', 'Reverse lunge', 3, '8–15 / leg', 4, true],
  ['sat', 'Sat', 'Legs', 'Legs', 'sat-single-rdl', 'Single-leg Romanian deadlift', 3, '10–15 / leg', 5, true],
  ['sat', 'Sat', 'Legs', 'Legs', 'sat-bridge', 'Dumbbell hip thrust / glute bridge', 3, '12–20', 6, true],
  ['sun', 'Sun', 'Off', 'Recovery', '', '', '', '', 0, true]
];

function doGet(e) {
  const callback = e && e.parameter && e.parameter.callback;
  try {
    const action = (e && e.parameter && e.parameter.action) || 'getAppData';
    const actions = {
      getAppData,
      saveDailyChoice,
      createWorkout,
      addExerciseToPlan,
      archiveExercise,
      reorderExercises,
      saveWorkout,
      saveProtein,
      saveUiState
    };
    if (!Object.prototype.hasOwnProperty.call(actions, action)) throw new Error('Unknown action: ' + action);
    const payload = e && e.parameter && e.parameter.payload;
    const data = actions[action](payload ? JSON.parse(payload) : undefined);
    return response_({ status: 'success', data }, callback);
  } catch (error) {
    return response_({ status: 'error', message: error.message }, callback);
  }
}

function response_(data, callback) {
  if (!callback) return json_(data);
  if (!/^sheetCb_[a-z0-9]+$/.test(callback)) throw new Error('Invalid callback.');
  return ContentService.createTextOutput(callback + '(' + JSON.stringify(data) + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function doPost(e) {
  try {
    const input = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const actions = {
      saveDailyChoice,
      createWorkout,
      addExerciseToPlan,
      archiveExercise,
      reorderExercises,
      saveWorkout,
      saveProtein,
      saveUiState,
      importLocalData
    };
    if (!Object.prototype.hasOwnProperty.call(actions, input.action)) {
      throw new Error('Unknown action: ' + input.action);
    }
    const data = actions[input.action](input.payload);
    return json_({ status: 'success', data });
  } catch (error) {
    return json_({ status: 'error', message: error.message });
  }
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Run this once from the Apps Script editor to authorize and initialize the Sheet. */
function setupTraining() {
  const book = ensureSheets_().workouts.getParent();
  Logger.log('Training data sheet: ' + book.getUrl());
  return book.getUrl();
}

function getAppData() {
  const sheets = ensureSheets_();
  const book = sheets.workouts.getParent();
  const tz = book.getSpreadsheetTimeZone();
  const today = today_(tz);

  const plansById = {};
  dataRows_(sheets.workouts).forEach(row => {
    const id = String(row[0]).trim();
    if (!id) return;
    if (!plansById[id]) {
      plansById[id] = { id, day: String(row[1]), name: String(row[2]), muscle: String(row[3]), exercises: [], archivedExercises: [] };
    }
    if (!String(row[4]).trim() || !String(row[5]).trim()) return;
    const exercise = {
      id: String(row[4]),
      name: String(row[5]),
      targetSets: Number(row[6]) || 1,
      targetReps: String(row[7]),
      order: Number(row[8]) || 0
    };
    const archived = row[9] === false || String(row[9]).toLowerCase() === 'false';
    plansById[id][archived ? 'archivedExercises' : 'exercises'].push(exercise);
  });

  const plans = Object.values(plansById);
  plans.forEach(plan => {
    plan.exercises.sort((a, b) => a.order - b.order);
    plan.archivedExercises.sort((a, b) => a.order - b.order);
  });

  const history = dataRows_(sheets.history).map(row => historyObject_(row, tz));
  const proteinRow = dataRows_(sheets.protein).find(row => dateStr_(row[0], tz) === today);
  const selectedPlans = {};
  dataRows_(sheets.dailyChoices).forEach(row => {
    const date = dateStr_(row[0], tz);
    const planId = String(row[1]);
    if (plansById[planId]) selectedPlans[date] = planId;
  });
  const selectedPlanId = selectedPlans[today] || '';
  const uiRow = dataRows_(sheets.appState).find(row => String(row[0]) === 'ui');

  return {
    today,
    sheetUrl: book.getUrl(),
    plans,
    selectedPlanId,
    selectedPlans,
    allHistory: history,
    protein: proteinRow ? Number(proteinRow[1]) || 0 : 0,
    proteinEntries: proteinRow ? rowJson_(proteinRow[3], {}) : {},
    uiState: rowJson_(uiRow ? uiRow[1] : '', {})
  };
}

function saveDailyChoice(input) {
  const sheets = ensureSheets_();
  const tz = sheets.workouts.getParent().getSpreadsheetTimeZone();
  const id = clean_(input && typeof input === 'object' ? input.planId : input, 60);
  const available = dataRows_(sheets.workouts).some(row => String(row[0]) === id);
  if (!available) throw new Error('Choose a workout from the list.');
  const date = input && typeof input === 'object' ? dateInput_(input.date, tz) : today_(tz);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const existing = dataRows_(sheets.dailyChoices).filter(row => dateStr_(row[0], tz) !== date);
    replaceRows_(sheets.dailyChoices, DAILY_CHOICE_HEADERS, existing.concat([[date, id, new Date().toISOString()]]));
  } finally {
    lock.releaseLock();
  }
  return getAppData();
}

function createWorkout(input) {
  if (!input) throw new Error('Enter a workout name, focus, and exercises.');
  const name = clean_(input.name, 100);
  const muscle = clean_(input.muscle, 80);
  const targetSets = number_(input.targetSets == null ? 3 : input.targetSets, 1, 30, 'Target sets');
  const targetReps = clean_(input.targetReps, 50);
  if (!name || !muscle || !Number.isInteger(targetSets) || !Array.isArray(input.exercises) || input.exercises.length < 1 || input.exercises.length > 30) {
    throw new Error('Enter a name, focus, and 1–30 exercises.');
  }
  const names = input.exercises.map(value => clean_(value, 100));
  if (names.some(value => !value)) throw new Error('Every exercise needs a name.');

  const sheets = ensureSheets_();
  const tz = sheets.workouts.getParent().getSpreadsheetTimeZone();
  const id = 'custom-' + Utilities.getUuid();
  const rows = names.map((exercise, index) => [
    id, 'Custom', name, muscle, `${id}-${index + 1}`, exercise, targetSets, targetReps, index + 1, true
  ]);
  const date = dateInput_(input.date, tz);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheets.workouts.getRange(sheets.workouts.getLastRow() + 1, 1, rows.length, WORKOUT_HEADERS.length).setValues(rows);
    const choices = dataRows_(sheets.dailyChoices).filter(row => dateStr_(row[0], tz) !== date);
    replaceRows_(sheets.dailyChoices, DAILY_CHOICE_HEADERS, choices.concat([[date, id, new Date().toISOString()]]));
  } finally {
    lock.releaseLock();
  }
  return getAppData();
}

function addExerciseToPlan(input) {
  if (!input) throw new Error('Enter an exercise.');
  const planId = clean_(input.planId, 60);
  const existingId = clean_(input.existingId, 100);
  const name = clean_(input.name, 100);
  const targetReps = clean_(input.targetReps, 50);
  const targetSets = existingId ? 1 : number_(input.targetSets, 1, 30, 'Target sets');
  if (!Number.isInteger(targetSets) || (!name && !existingId) || planId === 'sun') {
    throw new Error('Choose a workout and enter an exercise with 1–30 sets.');
  }

  const sheets = ensureSheets_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const allRows = dataRows_(sheets.workouts);
    const rows = allRows.filter(row => String(row[0]) === planId);
    const plan = rows[0];
    if (!plan) throw new Error('Workout type not found.');
    if (existingId) {
      const rowNumber = dataRows_(sheets.workouts).findIndex(row => String(row[0]) === planId && String(row[4]) === existingId) + 2;
      if (rowNumber < 2) throw new Error('Archived exercise not found.');
      const active = sheets.workouts.getRange(rowNumber, 10).getValue();
      if (active !== false && String(active).toLowerCase() !== 'false') throw new Error('Exercise is already in this workout.');
      sheets.workouts.getRange(rowNumber, 10).setValue(true);
    } else {
      const matches = allRows
        .map((row, index) => ({ row, index }))
        .filter(item => String(item.row[0]) === planId && String(item.row[5]).trim().toLowerCase() === name.toLowerCase());
      const isActive = row => row[9] !== false && String(row[9]).toLowerCase() !== 'false';
      if (matches.some(item => isActive(item.row))) {
        throw new Error('That exercise is already in this workout.');
      }
      if (matches.length) {
        const rowNumber = matches[0].index + 2;
        sheets.workouts.getRange(rowNumber, 7, 1, 2).setValues([[targetSets, targetReps]]);
        sheets.workouts.getRange(rowNumber, 10).setValue(true);
      } else {
        const order = Math.max(0, ...rows.map(row => Number(row[8]) || 0)) + 1;
        const exerciseId = 'exercise-' + Utilities.getUuid();
        sheets.workouts.getRange(sheets.workouts.getLastRow() + 1, 1, 1, WORKOUT_HEADERS.length)
          .setValues([[planId, String(plan[1]), String(plan[2]), String(plan[3]), exerciseId, name, targetSets, targetReps, order, true]]);
      }
    }
  } finally {
    lock.releaseLock();
  }
  return getAppData();
}

function archiveExercise(input) {
  const planId = clean_(input && input.planId, 60);
  const exerciseId = clean_(input && input.exerciseId, 100);
  if (!planId || !exerciseId) throw new Error('Choose an exercise to hide.');
  const sheet = ensureSheets_().workouts;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const rowNumber = dataRows_(sheet).findIndex(row => String(row[0]) === planId && String(row[4]) === exerciseId) + 2;
    if (rowNumber < 2) throw new Error('Exercise not found.');
    sheet.getRange(rowNumber, 10).setValue(false);
  } finally {
    lock.releaseLock();
  }
  return getAppData();
}

function reorderExercises(input) {
  const planId = clean_(input && input.planId, 60);
  const exerciseIds = input && input.exerciseIds;
  if (!planId || !Array.isArray(exerciseIds) || !exerciseIds.length || exerciseIds.length > 100) {
    throw new Error('Choose exercises to reorder.');
  }
  const ids = exerciseIds.map(id => clean_(id, 100));
  if (ids.some(id => !id) || new Set(ids).size !== ids.length) throw new Error('Invalid exercise order.');

  const sheet = ensureSheets_().workouts;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const activeRows = dataRows_(sheet)
      .map((row, index) => ({ row, rowNumber: index + 2 }))
      .filter(item => String(item.row[0]) === planId && String(item.row[4]).trim() &&
        item.row[9] !== false && String(item.row[9]).toLowerCase() !== 'false');
    const byId = new Map(activeRows.map(item => [String(item.row[4]), item.rowNumber]));
    if (activeRows.length !== ids.length || ids.some(id => !byId.has(id))) {
      throw new Error('Workout changed. Refresh and try reordering again.');
    }
    ids.forEach((id, index) => sheet.getRange(byId.get(id), 9).setValue(index + 1));
  } finally {
    lock.releaseLock();
  }
  return getAppData();
}

function saveWorkout(input) {
  const sheets = ensureSheets_();
  const tz = sheets.workouts.getParent().getSpreadsheetTimeZone();
  const date = input && /^\d{4}-\d{2}-\d{2}$/.test(String(input.date)) ? String(input.date) : today_(tz);
  const planId = clean_(input && input.planId, 60);
  const workout = clean_(input && input.workout, 100);
  const muscle = clean_(input && input.muscle, 80);
  if (!planId || !workout || !muscle) throw new Error('Choose a workout and muscle.');
  if (!Array.isArray(input.exercises) || input.exercises.length < 1 || input.exercises.length > 30) {
    throw new Error('Add at least one exercise (maximum 30).');
  }

  const sessionId = `${date}|${planId}`;
  const savedAt = new Date().toISOString();
  const rows = input.exercises.map((exercise, index) => {
    const name = clean_(exercise.name, 100);
    if (!name) throw new Error(`Exercise ${index + 1} needs a name.`);
    const sets = number_(exercise.sets, 0, 30, 'Sets');
    const reps = clean_(exercise.reps, 50);
    const weight = clean_(exercise.weight, 50);
    const notes = clean_(exercise.notes, 500);
    const exerciseId = clean_(exercise.id, 100) || `custom-${index + 1}`;
    return [date, sessionId, planId, workout, muscle, exerciseId, name, sets, reps, weight, notes, savedAt];
  });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const submittedIds = new Set(rows.map(row => String(row[5])));
    const existing = dataRows_(sheets.history).filter(row =>
      String(row[1]) !== sessionId || !submittedIds.has(String(row[5]))
    );
    replaceRows_(sheets.history, HISTORY_HEADERS, existing.concat(rows));
  } finally {
    lock.releaseLock();
  }
  return getAppData();
}

function saveProtein(input) {
  const sheets = ensureSheets_();
  const tz = sheets.workouts.getParent().getSpreadsheetTimeZone();
  const amount = number_(input && input.grams, 0, 1000, 'Protein');
  const entries = input && input.entries && typeof input.entries === 'object' ? input.entries : {};
  const entriesJson = JSON.stringify(entries);
  const today = today_(tz);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const existing = dataRows_(sheets.protein).filter(row => dateStr_(row[0], tz) !== today);
    replaceRows_(sheets.protein, PROTEIN_HEADERS, existing.concat([[today, amount, new Date().toISOString(), entriesJson]]));
  } finally {
    lock.releaseLock();
  }
  return amount;
}

function saveUiState(input) {
  const sheets = ensureSheets_();
  const json = JSON.stringify(input || {});
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    replaceRows_(sheets.appState, APP_STATE_HEADERS, [['ui', json]]);
  } finally {
    lock.releaseLock();
  }
  return true;
}

function importLocalData(input) {
  return getAppData();
}

function ensureSheets_() {
  const book = getBook_();
  const existingWorkouts = book.getSheetByName(TAB_WORKOUTS);
  const needsStarterWorkouts = !existingWorkouts || existingWorkouts.getLastRow() <= 1;
  const workouts = ensureTab_(book, TAB_WORKOUTS, WORKOUT_HEADERS);
  const history = ensureTab_(book, TAB_HISTORY, HISTORY_HEADERS);
  const protein = ensureTab_(book, TAB_PROTEIN, PROTEIN_HEADERS);
  const dailyChoices = ensureTab_(book, TAB_DAILY_CHOICES, DAILY_CHOICE_HEADERS);
  const appState = ensureTab_(book, TAB_APP_STATE, APP_STATE_HEADERS);
  if (needsStarterWorkouts) {
    workouts.getRange(2, 1, STARTER_WORKOUTS.length, WORKOUT_HEADERS.length).setValues(STARTER_WORKOUTS);
  }
  return { workouts, history, protein, dailyChoices, appState };
}

function getBook_() {
  const properties = PropertiesService.getScriptProperties();
  const configuredId = properties.getProperty(SPREADSHEET_PROPERTY);
  if (configuredId) return SpreadsheetApp.openById(configuredId);
  const boundBook = SpreadsheetApp.getActiveSpreadsheet();
  if (boundBook) {
    properties.setProperty(SPREADSHEET_PROPERTY, boundBook.getId());
    return boundBook;
  }
  throw new Error('No spreadsheet connected. Open Apps Script from your Google Sheet or set TRAINING_SPREADSHEET_ID.');
}

function ensureTab_(book, name, headers) {
  const sheet = book.getSheetByName(name) || book.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function dataRows_(sheet) {
  const count = sheet.getLastRow() - 1;
  return count > 0 ? sheet.getRange(2, 1, count, sheet.getLastColumn()).getValues() : [];
}

function replaceRows_(sheet, headers, rows) {
  const oldCount = sheet.getLastRow() - 1;
  if (oldCount > 0) sheet.getRange(2, 1, oldCount, headers.length).clearContent();
  if (rows.length) sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
}

function dateStr_(val, tz) {
  if (val instanceof Date) {
    return Utilities.formatDate(val, tz, 'yyyy-MM-dd');
  }
  return String(val || '').trim();
}

function historyObject_(row, tz) {
  return {
    date: dateStr_(row[0], tz),
    sessionId: String(row[1]),
    planId: String(row[2]),
    workout: String(row[3]),
    muscle: String(row[4]),
    exerciseId: String(row[5]),
    exercise: String(row[6]),
    sets: Number(row[7]) || 0,
    reps: String(row[8]),
    weight: String(row[9]),
    notes: String(row[10]),
    savedAt: String(row[11])
  };
}

function today_(tz) {
  return Utilities.formatDate(new Date(), tz || getBook_().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
}

function dateInput_(value, tz) {
  if (value == null) return today_(tz);
  const date = String(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date) {
    throw new Error('Choose a valid date.');
  }
  return date;
}

function rowJson_(value, fallback) {
  try { return value ? JSON.parse(String(value)) : fallback; }
  catch (_) { return fallback; }
}

function clean_(value, max) {
  const text = String(value == null ? '' : value).trim().slice(0, max);
  return /^[=+@-]/.test(text) ? `'${text}` : text;
}

function number_(value, min, max, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    throw new Error(`${label} must be between ${min} and ${max}.`);
  }
  return number;
}
