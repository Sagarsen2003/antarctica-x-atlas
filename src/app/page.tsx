import stationsData from "@/data/stations.json";
import attractionsData from "@/data/attractions.json";
import seasonsData from "@/data/seasons.json";
import logisticsData from "@/data/logistics.json";
import type {
  Attraction,
  LogisticsDataset,
  ResearchStation,
  SeasonMonth,
} from "@/types/antarctica";
import { AntarcticaAtlasApp } from "@/components/AntarcticaAtlasApp";

export default function HomePage() {
  return (
    <AntarcticaAtlasApp
      stations={stationsData as ResearchStation[]}
      attractions={attractionsData as Attraction[]}
      seasons={seasonsData as SeasonMonth[]}
      logistics={logisticsData as LogisticsDataset}
    />
  );
}
