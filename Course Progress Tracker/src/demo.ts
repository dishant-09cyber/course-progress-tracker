import syllabus from '../../data/topics_final_tracking.csv?raw';
import type { Course, Topic, Workspace } from './App';

const storageKey = 'cpt-demo-workspace';

function csvRecords(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i <= text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && (char === ',' || char === '\n' || char === undefined)) {
      row.push(cell.replace(/\r$/, ''));
      cell = '';
      if (char !== ',') {
        if (row.some(value => value.trim())) rows.push(row);
        row = [];
      }
    } else if (char !== undefined) {
      cell += char;
    }
  }

  if (quoted) throw new Error('The CSV contains an unclosed quoted field.');
  const header = rows.shift()?.map(value => value.replace(/^\uFEFF/, '').trim()) ?? [];
  return rows.map(values => Object.fromEntries(header.map((key, i) => [key, values[i] ?? ''])));
}

function requiredText(value: unknown, label: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} is required.`);
  return value.trim();
}

function validWeek(value: unknown, max: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > max) {
    throw new Error(`Week must be between 1 and ${max}.`);
  }
  return value;
}

function importTopics(csv: string, course: Course, seed = false): Topic[] {
  const records = csvRecords(csv);
  if (!records.length) throw new Error('The CSV must contain at least one topic.');
  return records.map((row, i) => {
    const title = requiredText(row.Topic ?? row.topic, `Topic on row ${i + 2}`);
    const planned = validWeek(Number(row['Planned week'] ?? row.week), course.weeks);
    const week = validWeek(Number(row['Current week'] || row.rescheduled_week || planned), course.weeks);
    const status = row.Status ?? row.status;
    return {
      id: seed ? row.topic_id : crypto.randomUUID(),
      title,
      unit: row.Unit || row.unit || 'General',
      planned,
      week,
      status: status === 'Completed' ? 'Completed' : week !== planned ? 'Rescheduled' : 'Pending',
      reason: row.remarks || null,
    };
  });
}

function readWorkspace(): Workspace {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved?.course && Array.isArray(saved.topics)) return saved;
  } catch {
    // Load the bundled demo if browser storage is unavailable.
  }

  const sample = csvRecords(syllabus)[0];
  const course = {
    name: sample.course_name,
    code: sample.course_code,
    start: sample.start_date,
    weeks: Number(sample.total_weeks),
  };
  return { course, topics: importTopics(syllabus, course, true) };
}

export function demoWorkspace(data?: Record<string, unknown>): Workspace {
  const workspace = readWorkspace();
  if (!data) return workspace;

  const { course, topics } = workspace;
  switch (data.action) {
    case 'course': {
      const weeks = validWeek(data.weeks, 52);
      if (topics.some(topic => topic.planned > weeks || topic.week > weeks)) {
        throw new Error('Move topics outside the new semester length before shortening it.');
      }
      workspace.course = {
        name: requiredText(data.name, 'Course name'),
        code: requiredText(data.code, 'Course code'),
        start: requiredText(data.start, 'Start date'),
        weeks,
      };
      break;
    }
    case 'import':
      workspace.topics = [...topics, ...importTopics(requiredText(data.csv, 'CSV'), course)];
      break;
    case 'add': {
      const week = validWeek(data.week, course.weeks);
      topics.push({
        id: crypto.randomUUID(), title: requiredText(data.title, 'Topic title'),
        unit: 'General', planned: week, week, status: 'Pending',
      });
      break;
    }
    default: {
      const topic = topics.find(topic => topic.id === data.id);
      if (!topic) throw new Error('Topic not found.');
      switch (data.action) {
        case 'complete':
          topic.status = 'Completed';
          break;
        case 'reschedule': {
          const week = validWeek(data.week, course.weeks);
          if (week === topic.planned) throw new Error('Choose a week different from the original planned week.');
          topic.reason = requiredText(data.reason, 'Rescheduling reason');
          topic.week = week;
          topic.status = 'Rescheduled';
          break;
        }
        case 'edit': {
          const planned = validWeek(data.week, course.weeks);
          const moved = topic.week !== topic.planned;
          topic.title = requiredText(data.title, 'Topic title');
          if (!moved) topic.week = planned;
          topic.planned = planned;
          if (topic.week === planned && topic.status === 'Rescheduled') topic.status = 'Pending';
          break;
        }
        case 'delete':
          workspace.topics = topics.filter(row => row.id !== topic.id);
          break;
        default:
          throw new Error('Unknown action.');
      }
    }
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(workspace));
  } catch {
    throw new Error('Browser storage is unavailable or full. Your change could not be saved.');
  }
  return workspace;
}
