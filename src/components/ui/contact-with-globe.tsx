"use client";

import * as React from "react";
import { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  ContactEmailCapsule,
  ContactHeadline,
  ContactSocialRail,
} from "@/components/contact/ContactPanel";
import * as d3 from "d3";

const DynamicEarthCanvas = dynamic(
  () =>
    import("@/components/contact/earth/EarthCanvas").then(
      (mod) => mod.EarthCanvas,
    ),
  { ssr: false },
);
import { feature } from "topojson-client";
import type {
  Topology,
  GeometryCollection,
  GeometryObject,
} from "topojson-specification";
import type { GeoPermissibleObjects } from "d3";

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

interface GlobeWireframeProps {
  width?: number;
  height?: number;
  className?: string;
  strokeColor?: string;
  strokeWidth?: number;
  graticuleColor?: string;
  graticuleOpacity?: number;
  sphereOutlineColor?: string;
  sphereOutlineWidth?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  rotateToLocation?: string | [number, number];
  rotateCities?: string[];
  rotationSpeed?: number;
  initialRotation?: [number, number];
  enableInteraction?: boolean;
  showGraticule?: boolean;
  animationDuration?: number;
  startAsGlobe?: boolean;
  countryFillColor?: string;
  countryHoverColor?: string;
  variant?: "wireframe" | "wireframesolid" | "solid" | "dotted";
  scale?: number;
  backgroundColor?: string;
  markerLocation?: [number, number];
  markerColor?: string;
  markerLabel?: string;
  scrollSpinRef?: React.RefObject<number>;
}

interface GeoFeature {
  type: string;
  geometry: GeometryObject;
  properties: Record<string, unknown>;
}

interface WorldAtlasTopology extends Topology {
  objects: {
    countries: GeometryCollection;
  };
}

interface CustomProjection extends d3.GeoProjection {
  alpha(value: number): CustomProjection;
  alpha(): number;
}

const cityCoordinates: Record<string, [number, number]> = {
  "san francisco": [37.7749, -122.4194],
  "new york": [40.7128, -74.006],
  london: [51.5074, -0.1278],
  tokyo: [35.6762, 139.6503],
  paris: [48.8566, 2.3522],
  moscow: [55.7558, 37.6176],
  dubai: [25.2048, 55.2708],
  singapore: [1.3521, 103.8198],
  sydney: [-33.8688, 151.2093],
  mumbai: [19.076, 72.8777],
  "los angeles": [34.0522, -118.2437],
  chicago: [41.8781, -87.6298],
};

function orthographicRaw(x: number, y: number): [number, number] {
  const cosy = Math.cos(y);
  return [cosy * Math.sin(x), Math.sin(y)];
}

function equirectangularRaw(lambda: number, phi: number): [number, number] {
  return [lambda, phi];
}

function interpolateProjection(
  raw0: (lambda: number, phi: number) => [number, number],
  raw1: (lambda: number, phi: number) => [number, number],
): CustomProjection {
  let t = 0;

  const createRawProjection = (
    alpha: number,
  ): ((lambda: number, phi: number) => [number, number]) => {
    return (lambda: number, phi: number): [number, number] => {
      const [x0, y0] = raw0(lambda, phi);
      const [x1, y1] = raw1(lambda, phi);
      return [x0 + alpha * (x1 - x0), y0 + alpha * (y1 - y0)];
    };
  };

  const projection = d3.geoProjection(
    createRawProjection(t),
  ) as unknown as CustomProjection;

  const alphaMethod = ((value?: number): CustomProjection | number => {
    if (value !== undefined) {
      t = +value;
      const newProjection = d3.geoProjection(
        createRawProjection(t),
      ) as unknown as CustomProjection;

      if (projection.scale()) newProjection.scale(projection.scale());
      if (projection.translate())
        newProjection.translate(projection.translate());
      if (projection.rotate()) newProjection.rotate(projection.rotate());
      if (projection.precision())
        newProjection.precision(projection.precision());

      newProjection.alpha = alphaMethod as CustomProjection["alpha"];

      return newProjection;
    }
    return t;
  }) as CustomProjection["alpha"];

  projection.alpha = alphaMethod;

  return projection;
}

export function GlobeWireframe({
  width,
  height,
  className = "aspect-square w-full max-w-150",
  strokeColor = "currentColor",
  strokeWidth = 1.0,
  graticuleColor = "currentColor",
  graticuleOpacity = 0.2,
  sphereOutlineColor = "currentColor",
  sphereOutlineWidth = 1,
  autoRotate = true,
  autoRotateSpeed = 0.5,
  rotateToLocation,
  rotateCities = [],
  rotationSpeed = 3000,
  initialRotation = [0, 0],
  enableInteraction = true,
  showGraticule = true,
  startAsGlobe = true,
  countryFillColor,
  countryHoverColor,
  variant = "wireframe",
  scale = 1,
  backgroundColor,
  markerLocation,
  markerColor = "#00A3FF",
  markerLabel,
  scrollSpinRef,
}: GlobeWireframeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rawPatternId = React.useId();
  const dotPatternId = `globe-dots-${rawPatternId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [progress] = useState(startAsGlobe ? 0 : 100);
  const [worldData, setWorldData] = useState<GeoFeature[]>([]);
  const [rotation, setRotation] = useState<[number, number]>(initialRotation);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState([0, 0]);
  const [isVisible, setIsVisible] = useState(false);
  const rotationInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const rotationAnimFrame = useRef<number | null>(null);
  const rotationStartTime = useRef<number | null>(null);
  const rotationFrom = useRef<[number, number]>([0, 0]);
  const rotationTo = useRef<[number, number]>([0, 0]);
  const animationFrame = useRef<number | null>(null);
  const [currentCityIndex, setCurrentCityIndex] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const rotationRef = useRef(rotation);
  const initialLatRef = useRef(initialRotation[1]);

  useEffect(() => {
    initialLatRef.current = initialRotation[1];
  }, [initialRotation]);

  useEffect(() => {
    rotationRef.current = rotation;
  }, [rotation]);

  const useResponsive = !width && !height;
  const finalWidth = useResponsive ? dimensions.width : width || 800;
  const finalHeight = useResponsive ? dimensions.height : height || 500;

  const defaultStrokeColor = strokeColor || "currentColor";
  const defaultGraticuleColor = graticuleColor || "currentColor";
  const defaultSphereOutlineColor = sphereOutlineColor || "currentColor";
  const defaultCountryFillColor =
    countryFillColor || (variant === "solid" ? "currentColor" : "none");
  const defaultBackgroundColor = backgroundColor || "transparent";

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;

    const updateDimensions = () => {
      if (container && useResponsive) {
        const w = container.offsetWidth || 300;
        setDimensions({ width: w, height: w });
      }
    };

    updateDimensions();

    if (useResponsive) {
      resizeObserver.current = new ResizeObserver(updateDimensions);
      resizeObserver.current.observe(container);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );

    observer.observe(container);

    return () => {
      if (resizeObserver.current) {
        resizeObserver.current.disconnect();
      }
      observer.unobserve(container);
    };
  }, [useResponsive]);

  useEffect(() => {
    const loadWorldData = async () => {
      try {
        const response = await fetch(
          "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
        );
        const world = (await response.json()) as WorldAtlasTopology;
        const countries = feature(world, world.objects.countries)
          .features as GeoFeature[];
        setWorldData(countries);
      } catch (error) {
        console.error("Error loading world data:", error);
        const fallbackData: GeoFeature[] = [
          {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-180, -90],
                  [180, -90],
                  [180, 90],
                  [-180, 90],
                  [-180, -90],
                ],
              ],
            } as unknown as GeometryObject,
            properties: {},
          },
        ];
        setWorldData(fallbackData);
      }
    };
    loadWorldData();
  }, []);

  useEffect(() => {
    if (isDragging || rotateCities.length > 0 || !isVisible) {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
        animationFrame.current = null;
      }
      return;
    }

    if (!autoRotate && !scrollSpinRef) {
      return;
    }

    let lastScrollSpin = scrollSpinRef?.current ?? 0;

    const rotate = () => {
      const curScrollSpin = scrollSpinRef?.current ?? 0;
      const scrollDelta = curScrollSpin - lastScrollSpin;
      lastScrollSpin = curScrollSpin;

      const step = (autoRotate ? autoRotateSpeed : 0) + scrollDelta;
      setRotation((prev) => {
        const nextLon = (prev[0] + step) % 360;
        // Gently recover vertical tilt toward natural upright spin axis after dragging
        const latDiff = initialLatRef.current - prev[1];
        const nextLat =
          autoRotate && Math.abs(latDiff) > 0.05
            ? prev[1] + latDiff * 0.018
            : prev[1];
        if (Math.abs(step) <= 0.0001 && Math.abs(nextLat - prev[1]) <= 0.0001) {
          return prev;
        }
        return [nextLon, nextLat];
      });
      animationFrame.current = requestAnimationFrame(rotate);
    };

    animationFrame.current = requestAnimationFrame(rotate);

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [
    autoRotate,
    autoRotateSpeed,
    isVisible,
    isDragging,
    rotateCities.length,
    scrollSpinRef,
  ]);

  const animateRotationTo = useCallback(
    (target: [number, number], duration = 1200) => {
      if (rotationAnimFrame.current) {
        cancelAnimationFrame(rotationAnimFrame.current);
      }

      rotationFrom.current = rotationRef.current;
      rotationTo.current = target;
      rotationStartTime.current = performance.now();

      const animate = (time: number) => {
        const elapsed = time - (rotationStartTime.current || 0);
        const t = Math.min(elapsed / duration, 1);

        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        const lon =
          rotationFrom.current[0] +
          (rotationTo.current[0] - rotationFrom.current[0]) * eased;

        const lat =
          rotationFrom.current[1] +
          (rotationTo.current[1] - rotationFrom.current[1]) * eased;

        setRotation([lon, lat]);

        if (t < 1) {
          rotationAnimFrame.current = requestAnimationFrame(animate);
        }
      };

      rotationAnimFrame.current = requestAnimationFrame(animate);
    },
    [],
  );

  useEffect(() => {
    if (rotateCities.length === 0 || !isVisible) return;

    const rotateToNextCity = () => {
      const nextIndex = (currentCityIndex + 1) % rotateCities.length;
      const city = rotateCities[nextIndex].toLowerCase();
      const coordinates = cityCoordinates[city];

      if (coordinates) {
        animateRotationTo(
          [-coordinates[1], -coordinates[0]],
          rotationSpeed * 0.6,
        );
        setCurrentCityIndex(nextIndex);
      }
    };

    const city = rotateCities[currentCityIndex].toLowerCase();
    const coordinates = cityCoordinates[city];

    if (coordinates) {
      animateRotationTo(
        [-coordinates[1], -coordinates[0]],
        rotationSpeed * 0.6,
      );
    }

    rotationInterval.current = setInterval(rotateToNextCity, rotationSpeed);

    return () => {
      if (rotationInterval.current) clearInterval(rotationInterval.current);
    };
  }, [
    rotateCities,
    currentCityIndex,
    rotationSpeed,
    isVisible,
    animateRotationTo,
  ]);

  useEffect(() => {
    if (!rotateToLocation) return;

    let coordinates: [number, number];
    if (typeof rotateToLocation === "string") {
      const city = rotateToLocation.toLowerCase();
      coordinates = cityCoordinates[city] || [0, 0];
    } else {
      coordinates = rotateToLocation;
    }

    setRotation([-coordinates[1], -coordinates[0]]);
  }, [rotateToLocation]);

  const handleMouseDown = (event: React.MouseEvent) => {
    if (!enableInteraction) return;
    setIsDragging(true);
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      setLastMouse([event.clientX - rect.left, event.clientY - rect.top]);
    }
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDragging || !enableInteraction) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    const currentMouse = [event.clientX - rect.left, event.clientY - rect.top];
    const dx = currentMouse[0] - lastMouse[0];
    const dy = currentMouse[1] - lastMouse[1];

    const t = progress / 100;
    const sensitivity = variant === "wireframe" ? (t < 0.5 ? 0.5 : 0.25) : 0.5;

    setRotation((prev) => [
      prev[0] + dx * sensitivity,
      Math.max(-90, Math.min(90, prev[1] - dy * sensitivity)),
    ]);

    setLastMouse(currentMouse);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (!svgRef.current || worldData.length === 0 || !isVisible) return;
    if (useResponsive && dimensions.width === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    let finalCountryFill = "none";
    let finalStrokeWidth = strokeWidth;
    let finalOpacity = 1.0;
    let renderGraticule = showGraticule;
    let finalGraticuleOpacity = graticuleOpacity;
    let finalSphereOutlineWidth = sphereOutlineWidth;

    if (variant === "wireframe") {
      finalCountryFill = "none";
      finalStrokeWidth = strokeWidth;
      finalOpacity = 1.0;
      renderGraticule = showGraticule;
      finalGraticuleOpacity = graticuleOpacity;
      finalSphereOutlineWidth = sphereOutlineWidth;
    } else if (variant === "wireframesolid") {
      finalCountryFill = "none";
      finalStrokeWidth = strokeWidth;
      finalOpacity = 1.0;
      renderGraticule = false;
      finalGraticuleOpacity = 0;
      finalSphereOutlineWidth = 1.5;
    } else if (variant === "solid") {
      finalCountryFill = defaultCountryFillColor;
      finalStrokeWidth = strokeWidth * 0.5;
      finalOpacity = 0.3;
      renderGraticule = false;
      finalGraticuleOpacity = 0;
      finalSphereOutlineWidth = 1.5;
    } else if (variant === "dotted") {
      const defs = svg.append("defs");
      const pattern = defs
        .append("pattern")
        .attr("id", dotPatternId)
        .attr("width", 5.5)
        .attr("height", 5.5)
        .attr("patternUnits", "userSpaceOnUse");
      pattern
        .append("circle")
        .attr("cx", 2.75)
        .attr("cy", 2.75)
        .attr("r", 1.5)
        .attr("fill", defaultCountryFillColor || "#e4e4e7");

      finalCountryFill = `url(#${dotPatternId})`;
      finalStrokeWidth = 0;
      finalOpacity = 1.0;
      renderGraticule = false;
      finalGraticuleOpacity = 0;
      finalSphereOutlineWidth = sphereOutlineWidth;
    }

    if (defaultBackgroundColor !== "transparent") {
      const radius = (Math.min(finalWidth, finalHeight) / 2) * scale * 0.9;
      svg
        .append("circle")
        .attr("cx", finalWidth / 2)
        .attr("cy", finalHeight / 2)
        .attr("r", radius)
        .attr("fill", defaultBackgroundColor);
    }

    let projection: d3.GeoProjection | CustomProjection;
    const path = d3.geoPath();

    if (variant === "wireframe") {
      const t = progress / 100;
      const alpha = Math.pow(t, 0.5);

      const baseScale = Math.min(finalWidth, finalHeight) / 2;
      const scaleRange = d3
        .scaleLinear()
        .domain([0, 1])
        .range([baseScale * 0.9 * scale, baseScale * 0.54 * scale]);
      const baseRotate = d3.scaleLinear().domain([0, 1]).range([0, 0]);

      projection = interpolateProjection(orthographicRaw, equirectangularRaw)
        .scale(scaleRange(alpha))
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([baseRotate(alpha) + rotation[0], rotation[1]])
        .precision(0.1);

      (projection as CustomProjection).alpha(alpha);
      path.projection(projection);
    } else {
      projection = d3
        .geoOrthographic()
        .scale((Math.min(finalWidth, finalHeight) / 2) * scale * 0.9)
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([rotation[0], rotation[1]])
        .precision(0.1);

      path.projection(projection);
    }

    if (renderGraticule && finalGraticuleOpacity > 0) {
      try {
        const graticule = d3.geoGraticule();
        const graticulePath = path(graticule());
        if (graticulePath) {
          svg
            .append("path")
            .datum(graticule())
            .attr("d", graticulePath)
            .attr("fill", "none")
            .attr("stroke", defaultGraticuleColor)
            .attr("stroke-width", 1)
            .attr("opacity", finalGraticuleOpacity);
        }
      } catch (error) {
        console.error("Error creating graticule:", error);
      }
    }

    svg
      .selectAll(".country")
      .data(worldData)
      .enter()
      .append("path")
      .attr("class", "country")
      .attr("d", (d: GeoFeature) => {
        try {
          const pathString = path(d as unknown as GeoPermissibleObjects);
          if (!pathString) return "";
          if (
            typeof pathString === "string" &&
            (pathString.includes("NaN") || pathString.includes("Infinity"))
          ) {
            return "";
          }
          return pathString;
        } catch {
          return "";
        }
      })
      .attr("fill", finalCountryFill)
      .attr("stroke", defaultStrokeColor)
      .attr("stroke-width", finalStrokeWidth)
      .attr("opacity", finalOpacity)
      .style("visibility", function (this: SVGPathElement) {
        const pathData = d3.select(this).attr("d");
        return pathData && pathData.length > 0 && !pathData.includes("NaN")
          ? "visible"
          : "hidden";
      })
      .on("mouseenter", function (this: SVGPathElement) {
        if (countryHoverColor && variant === "solid") {
          d3.select(this).attr("fill", countryHoverColor);
        }
      })
      .on("mouseleave", function (this: SVGPathElement) {
        if (variant === "solid") {
          d3.select(this).attr("fill", finalCountryFill);
        }
      });

    try {
      const sphereOutline = path({ type: "Sphere" });
      if (sphereOutline && finalSphereOutlineWidth > 0) {
        svg
          .append("path")
          .datum({ type: "Sphere" })
          .attr("d", sphereOutline)
          .attr("fill", "none")
          .attr("stroke", defaultSphereOutlineColor)
          .attr("stroke-width", finalSphereOutlineWidth)
          .attr("opacity", variant === "wireframe" ? 1.0 : 0.72);
      }
    } catch (error) {
      console.error("Error creating sphere outline:", error);
    }

    // Optional location marker (hidden when rotated onto the far hemisphere)
    if (markerLocation) {
      const [mLat, mLon] = markerLocation;
      const dist = d3.geoDistance([mLon, mLat], [-rotation[0], -rotation[1]]);
      if (dist < Math.PI / 2) {
        const projected = projection([mLon, mLat]);
        if (projected && Number.isFinite(projected[0]) && Number.isFinite(projected[1])) {
          const [mx, my] = projected;
          const markerG = svg.append("g").attr("transform", `translate(${mx}, ${my})`);

          // Expanding glowing radar pulse ring 1
          const pulse1 = markerG
            .append("circle")
            .attr("r", 8)
            .attr("fill", "none")
            .attr("stroke", markerColor)
            .attr("stroke-width", 2.2)
            .attr("opacity", 0.85);
          pulse1
            .append("animate")
            .attr("attributeName", "r")
            .attr("values", "7;30")
            .attr("dur", "2s")
            .attr("repeatCount", "indefinite");
          pulse1
            .append("animate")
            .attr("attributeName", "opacity")
            .attr("values", "0.85;0")
            .attr("dur", "2s")
            .attr("repeatCount", "indefinite");

          // Expanding glowing radar pulse ring 2 (staggered)
          const pulse2 = markerG
            .append("circle")
            .attr("r", 8)
            .attr("fill", "none")
            .attr("stroke", markerColor)
            .attr("stroke-width", 1.6)
            .attr("opacity", 0.65);
          pulse2
            .append("animate")
            .attr("attributeName", "r")
            .attr("values", "7;30")
            .attr("dur", "2s")
            .attr("begin", "1s")
            .attr("repeatCount", "indefinite");
          pulse2
            .append("animate")
            .attr("attributeName", "opacity")
            .attr("values", "0.65;0")
            .attr("dur", "2s")
            .attr("begin", "1s")
            .attr("repeatCount", "indefinite");

          // Soft breathing glow halo right behind pin base
          const glowBase = markerG
            .append("circle")
            .attr("r", 15)
            .attr("fill", markerColor)
            .attr("opacity", 0.34);
          glowBase
            .append("animate")
            .attr("attributeName", "r")
            .attr("values", "12;19;12")
            .attr("dur", "2s")
            .attr("repeatCount", "indefinite");
          glowBase
            .append("animate")
            .attr("attributeName", "opacity")
            .attr("values", "0.24;0.46;0.24")
            .attr("dur", "2s")
            .attr("repeatCount", "indefinite");

          // Crisp map pin teardrop with subtle vertical pop bounce anchored at (mx, my)
          const pinG = markerG.append("g");
          pinG
            .append("animateTransform")
            .attr("attributeName", "transform")
            .attr("type", "scale")
            .attr("values", "1;1.14;1")
            .attr("dur", "2s")
            .attr("repeatCount", "indefinite");

          pinG
            .append("path")
            .attr("d", "M 0 0 C -7 -10 -12 -15 -12 -23 A 12 12 0 1 1 12 -23 C 12 -15 7 -10 0 0 Z")
            .attr("fill", markerColor)
            .attr("stroke", "#ffffff")
            .attr("stroke-width", 2.2);

          pinG
            .append("circle")
            .attr("cy", -23)
            .attr("r", 4.6)
            .attr("fill", "#ffffff");

          if (markerLabel) {
            const padX = 9;
            const textW = markerLabel.length * 7.2 + padX * 2;
            // Flip badge to the left of the pin when rotating near the right edge so it never clips
            const placeLeft = mx > finalWidth * 0.56;
            const labelX = placeLeft ? -(textW + 18) : 18;
            const labelG = markerG
              .append("g")
              .attr("transform", `translate(${labelX}, -32)`);
            labelG
              .append("rect")
              .attr("x", 0)
              .attr("y", 0)
              .attr("width", textW)
              .attr("height", 23)
              .attr("rx", 11.5)
              .attr("fill", "#05070B")
              .attr("stroke", markerColor)
              .attr("stroke-width", 1.4)
              .attr("opacity", 0.94);
            labelG
              .append("text")
              .text(markerLabel)
              .attr("x", padX)
              .attr("y", 15)
              .attr("fill", "#ffffff")
              .attr("font-family", "var(--font-mono), monospace")
              .attr("font-size", "10.5px")
              .attr("letter-spacing", "0.1em")
              .attr("font-weight", "600");
          }
        }
      }
    }
  }, [
    worldData,
    progress,
    rotation,
    isVisible,
    finalWidth,
    finalHeight,
    defaultStrokeColor,
    strokeWidth,
    defaultGraticuleColor,
    graticuleOpacity,
    defaultSphereOutlineColor,
    sphereOutlineWidth,
    showGraticule,
    defaultCountryFillColor,
    countryHoverColor,
    variant,
    scale,
    defaultBackgroundColor,
    useResponsive,
    dimensions.width,
    dotPatternId,
    markerLocation,
    markerColor,
    markerLabel,
  ]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <svg
        ref={svgRef}
        width={finalWidth}
        height={finalHeight}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className={
          useResponsive
            ? "w-full h-full opacity-0 transition-opacity duration-1000"
            : ""
        }
        style={{
          cursor: enableInteraction
            ? isDragging
              ? "grabbing"
              : "grab"
            : "default",
          opacity: useResponsive ? (dimensions.width > 0 ? 1 : 0) : 1,
          overflow: "visible",
        }}
      />
    </div>
  );
}

interface ContactWithGlobeProps {
  title?: string;
  subtitle?: string;
  description?: string;
  className?: string;
}

export default function ContactWithGlobe({
  className,
}: ContactWithGlobeProps) {
  return (
    <section
      id="contact-mobile"
      data-theme="dark"
      aria-label="Get in touch"
      className={cn(
        "theme-dark relative w-full overflow-hidden bg-[#04060b] bg-cover bg-center bg-no-repeat py-20 text-[#E8EDF5]",
        className,
      )}
      style={{ backgroundImage: "url('/images/contact-bg.webp')" }}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-10">
          {/* 1. Headline at top */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: smoothEase }}
          >
            <ContactHeadline />
          </motion.div>

          {/* 2. Earth as central visual (with Lucknow marker) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.95, delay: 0.1, ease: smoothEase }}
            className="flex items-center justify-center"
          >
            <div className="relative h-[340px] w-full max-w-[380px] sm:h-[420px] sm:max-w-[460px]">
              <DynamicEarthCanvas simplified className="h-full w-full" />
            </div>
          </motion.div>

          {/* 3. Compact 2-column social links (no cards) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15, ease: smoothEase }}
            className="flex justify-center"
          >
            <ContactSocialRail variant="compact" className="w-full max-w-sm" />
          </motion.div>

          {/* 4. Email CTA capsule below the Earth */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2, ease: smoothEase }}
            className="flex justify-center"
          >
            <ContactEmailCapsule className="max-w-md" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
