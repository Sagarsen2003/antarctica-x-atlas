import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-50m.json";
import type { AtlasSelection } from "@/types/antarctica";

type TopoInput = Parameters<typeof feature>[0];
type TopoObject = Parameters<typeof feature>[1];

export interface GeoFeature {
  type: string;
  id?: string | number;
  properties?: { name?: string };
  geometry: {
    type: string;
    coordinates: unknown;
  };
}

let cachedCountries: GeoFeature[] | null = null;
let cachedTextureUrl: string | null = null;

/**
 * Parses Natural Earth 50m countries TopoJSON once in memory.
 */
export function getWorldCountriesFeatures(): GeoFeature[] {
  if (cachedCountries) return cachedCountries;

  const topology = worldAtlas as unknown as TopoInput & {
    objects: { countries: TopoObject };
  };
  const geo = feature(topology, topology.objects.countries) as unknown as {
    features: GeoFeature[];
  };
  cachedCountries = geo.features;
  return cachedCountries;
}

function iterateRings(
  geometry: GeoFeature["geometry"],
  onRing: (ring: [number, number][]) => void
) {
  if (geometry.type === "Polygon") {
    const coords = geometry.coordinates as [number, number][][];
    for (const ring of coords) {
      onRing(ring);
    }
  } else if (geometry.type === "MultiPolygon") {
    const polys = geometry.coordinates as [number, number][][][];
    for (const poly of polys) {
      for (const ring of poly) {
        onRing(ring);
      }
    }
  }
}

/**
 * Generates an instant local 2048x1024 Earth & Antarctica texture so the
 * 3D globe never renders as a black sphere while external textures stream in.
 */
export function generatePolarGlobeTextureDataUrl(): string {
  if (cachedTextureUrl) return cachedTextureUrl;
  if (typeof document === "undefined") return "";

  const width = 2048;
  const height = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const projectX = (lng: number) => ((lng + 180) / 360) * width;
  const projectY = (lat: number) => ((90 - lat) / 180) * height;

  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, "#07182E");
  oceanGrad.addColorStop(0.65, "#0B2444");
  oceanGrad.addColorStop(0.85, "#10325C");
  oceanGrad.addColorStop(1, "#143E6E");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  const features = getWorldCountriesFeatures();
  for (const feat of features) {
    const isAntarctica =
      feat.id === "010" ||
      feat.properties?.name?.toLowerCase() === "antarctica";

    ctx.beginPath();
    iterateRings(feat.geometry, (ring) => {
      if (ring.length < 2) return;
      for (let i = 0; i < ring.length; i++) {
        const [lng, lat] = ring[i];
        const x = projectX(lng);
        const y = projectY(lat);
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          const prevLng = ring[i - 1][0];
          if (Math.abs(lng - prevLng) > 180) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
      }
    });

    if (isAntarctica) {
      const iceGrad = ctx.createLinearGradient(0, projectY(-63), 0, height);
      iceGrad.addColorStop(0, "#CBEAFE");
      iceGrad.addColorStop(0.45, "#E8F5FE");
      iceGrad.addColorStop(1, "#FFFFFF");
      ctx.fillStyle = iceGrad;
      ctx.fill();
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.fillStyle = "#173252";
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  cachedTextureUrl = canvas.toDataURL("image/png");
  return cachedTextureUrl;
}

/**
 * South Polar Azimuthal Stereographic Projection for 2D Polar Map view.
 */
export function projectSouthPoleStereographic(
  lat: number,
  lng: number,
  centerX: number,
  centerY: number,
  scaleRadius: number
): { x: number; y: number } {
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  const colat = Math.PI / 2 + latRad;
  const r = scaleRadius * Math.tan(colat / 2) * 3.15;

  const x = centerX + r * Math.sin(lngRad);
  const y = centerY - r * Math.cos(lngRad);
  return { x, y };
}

/**
 * Generates SVG path strings for Antarctica & Sub-Antarctic landmasses in South Polar projection.
 */
export function buildPolarSvgCoastlinePaths(
  centerX: number,
  centerY: number,
  scaleRadius: number
): { antarcticaPaths: string[]; outerLandPaths: string[] } {
  const features = getWorldCountriesFeatures();
  const antarcticaPaths: string[] = [];
  const outerLandPaths: string[] = [];

  for (const feat of features) {
    const isAntarctica =
      feat.id === "010" ||
      feat.properties?.name?.toLowerCase() === "antarctica";

    const ringsToDraw: string[] = [];

    iterateRings(feat.geometry, (ring) => {
      const hasSouthernVertex = ring.some(([, lat]) => lat <= -45);
      if (!hasSouthernVertex || ring.length < 3) return;

      const cmds: string[] = [];
      for (let i = 0; i < ring.length; i++) {
        const [lng, lat] = ring[i];
        const clampedLat = Math.max(-89.95, Math.min(-40, lat));
        const { x, y } = projectSouthPoleStereographic(
          clampedLat,
          lng,
          centerX,
          centerY,
          scaleRadius
        );
        cmds.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
      }
      cmds.push("Z");
      ringsToDraw.push(cmds.join(" "));
    });

    if (ringsToDraw.length > 0) {
      if (isAntarctica) {
        antarcticaPaths.push(...ringsToDraw);
      } else {
        outerLandPaths.push(...ringsToDraw);
      }
    }
  }

  return { antarcticaPaths, outerLandPaths };
}

export function getPinColor(item: AtlasSelection): string {
  if (item.kind === "attraction") return "#10B981";
  return item.data.status === "Year-Round" ? "#38BDF8" : "#F59E0B";
}

export function getPinCategoryLabel(item: AtlasSelection): string {
  if (item.kind === "attraction") return item.data.category;
  return `${item.data.flag} ${item.data.country} · ${item.data.status}`;
}
