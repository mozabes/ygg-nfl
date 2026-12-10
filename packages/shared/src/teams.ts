/** The 32 teams. `abbr` is ESPN's and is what every table and URL uses. `market` groups teams that
 *  share a TV market (NY and LA have two). Divisions decide playoff seeding: 4 division winners
 *  plus 3 wild cards per conference. */
export type Conference = 'AFC' | 'NFC';
export type Division = 'East' | 'North' | 'South' | 'West';

export interface Team {
  abbr: string;
  espnId: string;
  city: string;
  name: string;
  conf: Conference;
  div: Division;
  market: string;
}

const t = (abbr: string, espnId: string, city: string, name: string, conf: Conference, div: Division, market = city): Team => ({ abbr, espnId, city, name, conf, div, market });

export const TEAMS: readonly Team[] = [
  t('BUF', '2', 'Buffalo', 'Bills', 'AFC', 'East'),
  t('MIA', '15', 'Miami', 'Dolphins', 'AFC', 'East'),
  t('NE', '17', 'New England', 'Patriots', 'AFC', 'East', 'Boston'),
  t('NYJ', '20', 'New York', 'Jets', 'AFC', 'East'),
  t('BAL', '33', 'Baltimore', 'Ravens', 'AFC', 'North'),
  t('CIN', '4', 'Cincinnati', 'Bengals', 'AFC', 'North'),
  t('CLE', '5', 'Cleveland', 'Browns', 'AFC', 'North'),
  t('PIT', '23', 'Pittsburgh', 'Steelers', 'AFC', 'North'),
  t('HOU', '34', 'Houston', 'Texans', 'AFC', 'South'),
  t('IND', '11', 'Indianapolis', 'Colts', 'AFC', 'South'),
  t('JAX', '30', 'Jacksonville', 'Jaguars', 'AFC', 'South'),
  t('TEN', '10', 'Tennessee', 'Titans', 'AFC', 'South', 'Nashville'),
  t('DEN', '7', 'Denver', 'Broncos', 'AFC', 'West'),
  t('KC', '12', 'Kansas City', 'Chiefs', 'AFC', 'West'),
  t('LV', '13', 'Las Vegas', 'Raiders', 'AFC', 'West'),
  t('LAC', '24', 'Los Angeles', 'Chargers', 'AFC', 'West'),
  t('DAL', '6', 'Dallas', 'Cowboys', 'NFC', 'East'),
  t('NYG', '19', 'New York', 'Giants', 'NFC', 'East'),
  t('PHI', '21', 'Philadelphia', 'Eagles', 'NFC', 'East'),
  t('WSH', '28', 'Washington', 'Commanders', 'NFC', 'East'),
  t('CHI', '3', 'Chicago', 'Bears', 'NFC', 'North'),
  t('DET', '8', 'Detroit', 'Lions', 'NFC', 'North'),
  t('GB', '9', 'Green Bay', 'Packers', 'NFC', 'North'),
  t('MIN', '16', 'Minnesota', 'Vikings', 'NFC', 'North', 'Minneapolis'),
  t('ATL', '1', 'Atlanta', 'Falcons', 'NFC', 'South'),
  t('CAR', '29', 'Carolina', 'Panthers', 'NFC', 'South', 'Charlotte'),
  t('NO', '18', 'New Orleans', 'Saints', 'NFC', 'South'),
  t('TB', '27', 'Tampa Bay', 'Buccaneers', 'NFC', 'South', 'Tampa'),
  t('ARI', '22', 'Arizona', 'Cardinals', 'NFC', 'West', 'Phoenix'),
  t('LAR', '14', 'Los Angeles', 'Rams', 'NFC', 'West'),
  t('SF', '25', 'San Francisco', '49ers', 'NFC', 'West'),
  t('SEA', '26', 'Seattle', 'Seahawks', 'NFC', 'West'),
];

const byAbbr = new Map(TEAMS.map((x) => [x.abbr, x]));
const byEspn = new Map(TEAMS.map((x) => [x.espnId, x]));

export const team = (abbr: string): Team | undefined => byAbbr.get(abbr);
export const teamByEspnId = (id: string): Team | undefined => byEspn.get(id);

/** Every market, sorted, for the settings picker. */
export const MARKETS: readonly string[] = [...new Set(TEAMS.map((x) => x.market))].sort();

export const teamsInMarket = (market: string | null): string[] =>
  market ? TEAMS.filter((x) => x.market === market).map((x) => x.abbr) : [];
export const DIVISIONS: readonly Division[] = ['East', 'North', 'South', 'West'];
export const CONFERENCES: readonly Conference[] = ['AFC', 'NFC'];
