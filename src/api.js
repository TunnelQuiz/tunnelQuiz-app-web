/* TunnelQuiz client — talks to /api only (BFF → Domain). */
const TunnelQuizApi = (() => {
  const PLAYER_KEY = 'tq_player_id';

  async function request(path, options = {}) {
    const response = await fetch(path, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    if (response.status === 204) return null;
    const text = await response.text();
    const payload = text ? JSON.parse(text) : null;
    if (!response.ok) {
      const detail = payload && payload.detail ? payload.detail : response.statusText;
      throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail));
    }
    return payload;
  }

  function getStoredPlayerId() {
    return localStorage.getItem(PLAYER_KEY);
  }

  function setStoredPlayerId(id) {
    localStorage.setItem(PLAYER_KEY, id);
  }

  function clearStoredPlayerId() {
    localStorage.removeItem(PLAYER_KEY);
  }

  async function bootstrapCatalog() {
    const catalog = await request('/api/catalog');
    TRANSIT_STATIONS = catalog.stations;
    TRANSIT_LINES = catalog.lines;
    LINE_PROGRESSION = catalog.progression;
    return catalog;
  }

  async function ensurePlayer() {
    const existing = getStoredPlayerId();
    if (existing) {
      try {
        return await request(`/api/players/${existing}`);
      } catch (error) {
        clearStoredPlayerId();
      }
    }
    const created = await request('/api/players', { method: 'POST', body: '{}' });
    setStoredPlayerId(created.id);
    return created;
  }

  async function savePlayer(playerId, body) {
    return request(`/api/players/${playerId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async function deletePlayer(playerId) {
    return request(`/api/players/${playerId}`, { method: 'DELETE' });
  }

  async function listSessions(playerId) {
    return request(`/api/players/${playerId}/sessions`);
  }

  async function createSession(body) {
    return request('/api/sessions', { method: 'POST', body: JSON.stringify(body) });
  }

  async function submitAnswer(sessionId, body) {
    return request(`/api/sessions/${sessionId}/answers`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async function finishSession(sessionId, body) {
    return request(`/api/sessions/${sessionId}/finish`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  return {
    bootstrapCatalog,
    ensurePlayer,
    savePlayer,
    deletePlayer,
    listSessions,
    createSession,
    submitAnswer,
    finishSession,
    getStoredPlayerId,
    clearStoredPlayerId,
  };
})();
