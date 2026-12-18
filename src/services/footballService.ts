export interface MatchData {
  id: string;
  homeTeam: string;
  awayTeam: string;
  date: string;
  stadium: string | null;
  league: string;
  homeBadge: string | null;
  awayBadge: string | null;
  venueId: string | null;
}

export interface MatchResult {
  homeScore: number;
  awayScore: number;
  finished: boolean;
}

const API_BASE = 'https://www.thesportsdb.com/api/v1/json/123';
const FLAMENGO_ID = '134287';

type ApiEvent = {
  idEvent?: string | number | null;
  strHomeTeam?: string | null;
  strAwayTeam?: string | null;
  strTimestamp?: string | null;
  strVenue?: string | null;
  strLeague?: string | null;
  strHomeTeamBadge?: string | null;
  strAwayTeamBadge?: string | null;
  idVenue?: string | null;
  intHomeScore?: string | number | null;
  intAwayScore?: string | number | null;
  strStatus?: string | null;
};

async function requestEvents(url: string): Promise<ApiEvent[]> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`TheSportsDB retornou HTTP ${response.status}`);
  }

  const data = await response.json();
  return Array.isArray(data.events) ? data.events : [];
}

function toMatchData(event: ApiEvent): MatchData {
  if (!event.idEvent || !event.strHomeTeam || !event.strAwayTeam || !event.strTimestamp) {
    throw new Error('Dados obrigatórios da partida não estão disponíveis.');
  }

  return {
    id: String(event.idEvent),
    homeTeam: event.strHomeTeam,
    awayTeam: event.strAwayTeam,
    date: event.strTimestamp,
    stadium: event.strVenue ?? null,
    league: event.strLeague ?? '',
    homeBadge: event.strHomeTeamBadge ?? null,
    awayBadge: event.strAwayTeamBadge ?? null,
    venueId: event.idVenue ?? null,
  };
}

export async function getNextMatch(): Promise<MatchData> {
  const events = await requestEvents(`${API_BASE}/eventsnext.php?id=${FLAMENGO_ID}`);

  if (!events.length) {
    throw new Error('Nenhuma próxima partida disponível.');
  }

  return toMatchData(events[0]);
}


export async function getRecentMatches(): Promise<MatchData[]> {
  const events = await requestEvents(`${API_BASE}/eventslast.php?id=${FLAMENGO_ID}`);

  return events.flatMap((event) => {
    try {
      return [toMatchData(event)];
    } catch (error) {
      console.warn('Ignorando partida recente com dados incompletos:', error);
      return [];
    }
  });
}

function parseScore(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const score = Number(value);
  return Number.isInteger(score) && score >= 0 ? score : null;
}

export async function getMatchResult(matchId: string): Promise<MatchResult | null> {
  const events = await requestEvents(
    `${API_BASE}/lookupevent.php?id=${encodeURIComponent(matchId)}`
  );
  const event = events[0];

  if (!event || String(event.idEvent) !== String(matchId)) return null;

  const status = (event.strStatus ?? '').trim().toUpperCase();
  const finished = ['FT', 'AOT', 'PEN', 'FULL TIME', 'MATCH FINISHED', 'FINISHED'].includes(status);
  const homeScore = parseScore(event.intHomeScore);
  const awayScore = parseScore(event.intAwayScore);


  if (!finished || homeScore === null || awayScore === null) return null;

  return { homeScore, awayScore, finished: true };
}
