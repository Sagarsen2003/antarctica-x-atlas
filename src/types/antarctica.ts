export type OperatingStatus = "Year-Round" | "Summer-Only";

export type ResearchFocus =
  | "Climate & Glaciology"
  | "Astronomy"
  | "Marine Biology"
  | "Geology";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface ClimatologyBaseline {
  janAvgC: number;
  julAvgC: number;
  avgWindKmh: number;
}

export interface ResearchStation {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  flag: string;
  operator: string;
  region: string;
  lat: number;
  lng: number;
  elevationM: number;
  establishedYear: number;
  status: OperatingStatus;
  summerPop: number;
  winterPop: number;
  researchFocus: ResearchFocus[];
  primaryFields: string[];
  logistics: string;
  resupplyLogistics: {
    methods: string[];
    nearestAirfieldOrPort: string;
    summary: string;
  };
  description: string;
  notableFact: string;
  imageUrl: string;
  imageCaption: string;
  climatologyBaseline: ClimatologyBaseline;
}

export type AttractionCategory =
  | "Ice Formation"
  | "Volcanic & Geothermal"
  | "Maritime Passage"
  | "Historic Heritage"
  | "Geochemical Anomaly";

export interface Attraction {
  id: string;
  name: string;
  category: AttractionCategory;
  region: string;
  lat: number;
  lng: number;
  elevationOrDepthLabel: string;
  bestMonths: string;
  accessibility: string;
  summary: string;
  highlights: string[];
  visitorProtocol: string;
  imageUrl: string;
  imageCaption: string;
  climatologyBaseline: ClimatologyBaseline;
}

export type AtlasSelection =
  | { kind: "station"; data: ResearchStation }
  | { kind: "attraction"; data: Attraction };

export type PinFilterMode = "all" | "year-round" | "summer-only" | "attractions";

export interface SeasonWildlifeItem {
  title: string;
  detail: string;
  species: string[];
}

export interface SeasonRouteOption {
  name: string;
  origin: string;
  transitTime: string;
  swellRisk: "Low" | "Moderate" | "High" | "Extreme";
  notes: string;
  recommended: boolean;
}

export interface SeasonMonth {
  id: string;
  month: string;
  shortMonth: string;
  phaseTitle: string;
  imageUrl: string;
  imageCaption: string;
  peninsulaTempC: [number, number];
  interiorTempC: [number, number];
  daylightHours: number;
  seaIceCoveragePct: number;
  accessibilityScore: number;
  accessibilityLabel: string;
  expeditionSummary: string;
  wildlifeHighlights: SeasonWildlifeItem[];
  routes: SeasonRouteOption[];
}

export interface LogisticsAsset {
  id: string;
  name: string;
  designation: string;
  operator: string;
  role: string;
  imageUrl: string;
  imageCaption: string;
  specs: { label: string; value: string }[];
  description: string;
  capabilityHighlight: string;
}

export interface GearPhotoItem {
  id: string;
  title: string;
  category: string;
  rating: string;
  imageUrl: string;
  imageCaption: string;
  summary: string;
  specs: string[];
}

export interface GearLayer {
  layer: string;
  code: string;
  title: string;
  materials: string;
  tempRating: string;
  purpose: string;
  imageUrl: string;
  imageCaption: string;
}

export interface TechComparison {
  system: string;
  imageUrl: string;
  imageCaption: string;
  civilianLimit: string;
  polarStandard: string;
  failureMode: string;
}

export interface LogisticsDataset {
  vessels: LogisticsAsset[];
  vehicles: LogisticsAsset[];
  gearPhotoItems: GearPhotoItem[];
  gearLayers: GearLayer[];
  commsComparison: TechComparison[];
}

export interface LiveWeatherData {
  temperatureC: number;
  apparentTemperatureC: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  surfacePressureHpa: number;
  weatherCode: number;
  weatherLabel: string;
  isDay: boolean;
  dailyMinC: number;
  dailyMaxC: number;
  fetchedAtIso: string;
  source: "open-meteo" | "fallback";
}
