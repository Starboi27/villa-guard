import { ApiError } from './client.js';

const key = 'villa-guard-demo-events';
const telegramKey = 'villa-guard-demo-telegram';
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
// 데모를 연 뒤 새 알림이 생기는 시점과, 텔레그램 연결이 끝나는 시점입니다.
export const NEW_EVENT_DELAY = 10_000;
export const TELEGRAM_LINK_DELAY = 8_000;
export const newEventId = 'c4e8f0a2-6d17-4b53-9e2a-7f1b3c5d8e60';

const at = (time) => new Date(time).toISOString();
const createEvent = (event_id, startedAt, values = {}) => ({
  event_id, started_at: at(startedAt),
  camera_id: 'cam-01', zone_id: 'zone-201-door', zone_name: '201호 현관', zone_type: 'PRIVATE',
  units: [{ unit_id: 2, name: '201호' }], level: 'SUSPECT', action: 'INTRUSION_ATTEMPT', status: 'ENDED',
  received_at: at(startedAt + 1000), ended_at: at(startedAt + 43_000),
  confidence: null, model_version: null, clip_status: 'PREPARING', clip_url: null, clip_url_expires_at: null,
  my_view: null, confirmed: false, current_response: null, response_locked: false,
  report_status: null, report: null, verdict: null, operator_checked_at: null, repeat_analysis: null,
  ...values,
});

const createInitialEvents = (now) => {
  const unsureAt = now - 6 * HOUR;
  const reviewedAt = now - 30 * HOUR;
  const reportedAt = at(reviewedAt + 10 * MINUTE);
  return [
    createEvent('8f1c2a7e-3b9d-4f4e-9a51-2c6d0e7b1a10', now - 2 * HOUR),
    createEvent('3a7d1c4b-9e2f-4a8b-b1c6-5d0e7f2a9b34', unsureAt, { confirmed: true,
      current_response: { response: 'UNSURE', user_id: 3, created_at: at(unsureAt + 5 * MINUTE) } }),
    createEvent('b75092ce-ae8f-45ca-a1ea-b3f988e4a717', reviewedAt, { confirmed: true, response_locked: true,
      report_status: 'REVIEWED', current_response: { response: 'NORMAL', user_id: 3, created_at: reportedAt },
      report: { report_id: 12, reason: 'VISITOR_DELIVERY', detail: '택배 기사님이었어요.', training_consent: false, status: 'REVIEWED', reporter_user_id: null, created_at: reportedAt },
      verdict: { verdict: 'FALSE_POSITIVE', note: '택배 상자를 놓고 떠나는 정상 상황으로 확인했습니다.', operator_id: null, created_at: at(reviewedAt + 12 * HOUR) } }),
  ];
};

const load = (storageKey) => {
  try { return JSON.parse(sessionStorage.getItem(storageKey)); }
  catch { return null; }
};
const save = (storageKey, value) => sessionStorage.setItem(storageKey, JSON.stringify(value));

const readState = () => {
  const now = Date.now();
  let state = load(key);
  if (!Array.isArray(state?.events)) {
    state = { events: createInitialEvents(now), arrivesAt: now + NEW_EVENT_DELAY };
    save(key, state);
  }
  if (state.arrivesAt && now >= state.arrivesAt) {
    state = { events: [createEvent(newEventId, state.arrivesAt), ...state.events], arrivesAt: null };
    save(key, state);
  }
  return state;
};
const read = () => readState().events;
const write = (events) => save(key, { ...readState(), events });
const find = (events, id) => {
  const event = events.find((item) => item.event_id === id);
  if (!event) throw new ApiError(404, { message: '이벤트를 찾을 수 없어요.' });
  return event;
};

const newestFirst = (a, b) => new Date(b.started_at) - new Date(a.started_at);
const isUnanswered = (event) => !event.confirmed && !event.report;
const eventListItem = (event) => ({
  ...event,
  viewed: Boolean(event.my_view),
  response: event.current_response?.response || null,
  verdict: event.verdict?.verdict || null,
});

export const listEvents = (filters) => {
  const items = read().filter((event) =>
    (!filters.level || filters.level.split(',').includes(event.level)) &&
    (!filters.action || filters.action.split(',').includes(event.action)) &&
    (filters.unanswered !== 'true' || isUnanswered(event)) &&
    (!filters.viewed || Boolean(event.my_view) === (filters.viewed === 'true')) &&
    (!filters.from || new Date(event.started_at) >= new Date(filters.from)) &&
    (!filters.to || new Date(event.started_at) < new Date(filters.to))
  ).sort(newestFirst);
  const page = Number(filters.page || 0);
  const size = Number(filters.size || 20);
  return { items: items.slice(page * size, (page + 1) * size).map(eventListItem), page, size, total_count: items.length };
};

export const readHome = (unit) => {
  const events = read().sort(newestFirst);
  const unanswered = events.filter(isUnanswered);
  const reviewed = events
    .filter((event) => event.report_status === 'REVIEWED' && event.verdict)
    .sort((a, b) => new Date(b.verdict.created_at) - new Date(a.verdict.created_at))[0];

  return {
    unit,
    unconfirmed_count: unanswered.length,
    unanswered_events: unanswered.slice(0, 3).map(eventListItem),
    recent_events: events.slice(0, 2).map(eventListItem),
    latest_review: reviewed ? {
      event_id: reviewed.event_id,
      started_at: reviewed.started_at,
      zone_name: reviewed.zone_name,
      verdict: reviewed.verdict.verdict,
      reviewed_at: reviewed.verdict.created_at,
    } : null,
    telegram: readTelegram(),
  };
};

export const readEvent = (id) => {
  const events = read();
  const event = find(events, id);
  const now = new Date().toISOString();
  event.my_view = { first_viewed_at: event.my_view?.first_viewed_at || now, last_viewed_at: now };
  write(events);
  return event;
};

export const respond = (id, response) => {
  const events = read();
  const event = find(events, id);
  if (event.response_locked) throw new ApiError(409, { code: 'RESPONSE_LOCKED', message: '신고가 접수되어 응답을 변경할 수 없어요.' });
  if (!['SUSPICIOUS', 'UNSURE'].includes(response)) throw new ApiError(400, { message: '응답을 확인해 주세요.' });
  event.current_response = { response, user_id: 3, created_at: new Date().toISOString() };
  event.confirmed = true;
  write(events);
  return { event_id: id, confirmed: true, current_response: event.current_response, response_locked: false };
};

export const report = (id, body) => {
  const events = read();
  const event = find(events, id);
  if (event.report) throw new ApiError(409, { code: 'REPORT_ALREADY_EXISTS', message: '이미 접수된 신고예요. 이벤트 상세에서 확인해 주세요.' });
  event.current_response = { response: 'NORMAL', user_id: 3, created_at: new Date().toISOString() };
  event.report = { ...body, report_id: Date.now(), status: 'PENDING', reporter_user_id: null, created_at: new Date().toISOString() };
  event.report_status = 'PENDING';
  event.confirmed = true;
  event.response_locked = true;
  write(events);
  return { event_id: id, confirmed: true, current_response: event.current_response, response_locked: true, report_status: 'PENDING', report: event.report };
};

const readTelegramState = () => {
  const state = load(telegramKey) || { status: 'NOT_LINKED', linked_at: null, expires_at: null, caution: false };
  if (state.status !== 'PENDING' || Date.now() < state.linksAt) return state;
  const linked = { status: 'LINKED', linked_at: at(state.linksAt), expires_at: null, caution: state.caution };
  save(telegramKey, linked);
  return linked;
};

export const readTelegram = () => {
  const { status, linked_at, expires_at } = readTelegramState();
  return { status, linked_at, expires_at };
};

export const linkTelegram = () => {
  const now = Date.now();
  const expires_at = at(now + 10 * MINUTE);
  save(telegramKey, { status: 'PENDING', linked_at: null, expires_at, linksAt: now + TELEGRAM_LINK_DELAY, caution: readTelegramState().caution });
  // 실제 봇은 없으므로 열 수 있는 연결 주소를 주지 않습니다.
  return { deep_link: null, expires_at };
};

export const unlinkTelegram = () => {
  save(telegramKey, { status: 'NOT_LINKED', linked_at: null, expires_at: null, caution: readTelegramState().caution });
  return null;
};

export const readSettings = () => ({ caution_alert_enabled: readTelegramState().caution });

export const saveSettings = (enabled) => {
  save(telegramKey, { ...readTelegramState(), caution: enabled });
  return readSettings();
};
