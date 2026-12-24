
import { useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { useNavigate } from "react-router-dom";

import {
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  HStack,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Text,
  Tooltip,
  VStack,
} from "@chakra-ui/react";

import {
  FiArrowLeft,
  FiChevronRight,
  FiExternalLink,
  FiMaximize2,
  FiMoon,
  FiSearch,
  FiSun,
  FiX,
} from "react-icons/fi";

import { getGraph } from "../api/graphApi";

type GraphNode = {
  id: string;
  title: string;
  artist: string;
  year?: number | null;
  medium?: string;
  description?: string;
  imageUrls?: string[];
  tags?: string[];
  categories?: string[];
  x?: number;
  y?: number;
};

type GraphLink = {
  source: any;
  target: any;
  weight?: number;
  score?: number;
  type?: string;
};

type GraphData = {
  nodes: GraphNode[];
  links: GraphLink[];
};

type GraphStats = {
  nodeCount: number;
  edgeCount: number;
  averageDegree: number;
  density: number;
  components: number;
  clustering: number;
};

type PointerTarget = {
  node: GraphNode | null;
  link: GraphLink | null;
};

const movementColors: Record<string, string> = {
  renaissance: "#D6A75C",
  baroque: "#C17B55",
  romanticism: "#8C91D9",
  neoclassicism: "#5D9C91",
  symbolism: "#B17AC5",
  realism: "#A58C63",
  gothic: "#8C7A9F",
  impressionism: "#6FA6C8",
  surrealism: "#D17D9B",
  expressionism: "#D18C55",
};

const dark = {
  background: "#101114",
  canvas: "#101114",
  panel: "#17191E",
  elevated: "#202229",
  input: "#202229",
  border: "rgba(255,255,255,0.09)",
  text: "#F4F1EB",
  muted: "#9699A3",
  subtle: "#686B75",
  hover: "rgba(255,255,255,0.07)",
  edge: "rgba(255,255,255,0.17)",
  edgeActive: "rgba(255,255,255,0.65)",
  selected: "#FFFFFF",
  shadow: "0 12px 40px rgba(0,0,0,0.28)",
};

const light = {
  background: "#F5F3EF",
  canvas: "#F5F3EF",
  panel: "#FFFFFF",
  elevated: "#F4F2EE",
  input: "#FFFFFF",
  border: "rgba(30,30,30,0.10)",
  text: "#252525",
  muted: "#77746F",
  subtle: "#A19D96",
  hover: "rgba(0,0,0,0.055)",
  edge: "rgba(35,35,35,0.19)",
  edgeActive: "rgba(35,35,35,0.68)",
  selected: "#202020",
  shadow: "0 12px 40px rgba(0,0,0,0.09)",
};

function getNodeId(node: any): string {
  return typeof node === "object" && node !== null ? node.id : node;
}

function getWeight(link: GraphLink): number {
  return link.weight ?? link.score ?? 0;
}

function getMovement(tags: string[] = []): string {
  const known = Object.keys(movementColors);

  return tags.find((tag) => known.includes(tag.toLowerCase())) || "Other";
}

function getNodeColor(node: GraphNode): string {
  const movement = getMovement(node.tags);

  if (movementColors[movement.toLowerCase()]) {
    return movementColors[movement.toLowerCase()];
  }

  const artist = node.artist || "Unknown";
  let hash = 0;

  for (let i = 0; i < artist.length; i++) {
    hash = artist.charCodeAt(i) + ((hash << 5) - hash);
  }

  const colors = [
    "#6FA6C8",
    "#D18C55",
    "#8C91D9",
    "#6FA58A",
    "#C17B8E",
    "#B17AC5",
  ];

  return colors[Math.abs(hash) % colors.length];
}

function getImage(node?: GraphNode | null): string | undefined {
  return node?.imageUrls?.[0] || undefined;
}

function getSharedTags(a: GraphNode, b: GraphNode): string[] {
  const tagsA = (a.tags || []).map((tag) => tag.toLowerCase());

  return (b.tags || []).filter((tag) =>
    tagsA.includes(tag.toLowerCase())
  );
}

function calculateGraphStats(graph: GraphData): GraphStats {
  const nodeIds = graph.nodes.map((node) => node.id);
  const adjacency = new Map<string, Set<string>>();

  nodeIds.forEach((id) => adjacency.set(id, new Set()));

  graph.links.forEach((link) => {
    const source = getNodeId(link.source);
    const target = getNodeId(link.target);

    if (source === target) return;

    adjacency.get(source)?.add(target);
    adjacency.get(target)?.add(source);
  });

  const nodeCount = nodeIds.length;
  const edgeCount = graph.links.length;

  const averageDegree =
    nodeCount > 0 ? (2 * edgeCount) / nodeCount : 0;

  const possibleEdges = (nodeCount * (nodeCount - 1)) / 2;

  const density =
    possibleEdges > 0 ? edgeCount / possibleEdges : 0;

  const visited = new Set<string>();
  let components = 0;

  for (const id of nodeIds) {
    if (visited.has(id)) continue;

    components++;
    const queue = [id];
    visited.add(id);

    while (queue.length > 0) {
      const current = queue.shift()!;

      adjacency.get(current)?.forEach((neighbor) => {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      });
    }
  }

  let clusteringTotal = 0;

  for (const id of nodeIds) {
    const neighbors = [...(adjacency.get(id) || [])];
    const degree = neighbors.length;

    if (degree < 2) continue;

    let connectedNeighborPairs = 0;

    for (let i = 0; i < neighbors.length; i++) {
      for (let j = i + 1; j < neighbors.length; j++) {
        if (adjacency.get(neighbors[i])?.has(neighbors[j])) {
          connectedNeighborPairs++;
        }
      }
    }

    clusteringTotal +=
      (2 * connectedNeighborPairs) / (degree * (degree - 1));
  }

  const clustering =
    nodeCount > 0 ? clusteringTotal / nodeCount : 0;

  return {
    nodeCount,
    edgeCount,
    averageDegree,
    density,
    components,
    clustering,
  };
}

function getPointToSegmentDistance(
  pointX: number,
  pointY: number,
  startX: number,
  startY: number,
  endX: number,
  endY: number
): number {
  const dx = endX - startX;
  const dy = endY - startY;

  if (dx === 0 && dy === 0) {
    return Math.hypot(pointX - startX, pointY - startY);
  }

  const t = Math.max(
    0,
    Math.min(
      1,
      ((pointX - startX) * dx + (pointY - startY) * dy) /
        (dx * dx + dy * dy)
    )
  );

  const closestX = startX + t * dx;
  const closestY = startY + t * dy;

  return Math.hypot(pointX - closestX, pointY - closestY);
}

export default function GraphView() {
  const [graph, setGraph] = useState<GraphData | null>(null);
  const [loadingError, setLoadingError] = useState(false);

  const [focusNode, setFocusNode] = useState<GraphNode | null>(null);
  const [hoverNode, setHoverNode] = useState<GraphNode | null>(null);
  const [hoverLink, setHoverLink] = useState<GraphLink | null>(null);

  const [darkMode, setDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  const [dimensions, setDimensions] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1200,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  });

  const fgRef = useRef<any>(null);
  const navigate = useNavigate();

  const isMobile = dimensions.width < 900;
  const panelWidth = isMobile ? 0 : 390;
  const graphWidth = Math.max(300, dimensions.width - panelWidth);
  const theme = darkMode ? dark : light;

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    getGraph()
      .then((data) => {
        setGraph(data);
        setLoadingError(false);
      })
      .catch((error) => {
        console.error("Failed to load painting graph:", error);
        setLoadingError(true);
      });
  }, []);

  useEffect(() => {
    if (!graph || !fgRef.current) return;

    const timeout = window.setTimeout(() => {
      fgRef.current?.zoomToFit(700, 100);
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [graph, dimensions.width, dimensions.height]);

  useEffect(() => {
    if (!graph || !fgRef.current) return;

    const charge = fgRef.current.d3Force("charge");

    if (charge) {
      charge.strength(isMobile ? -180 : -300);
    }

    const link = fgRef.current.d3Force("link");

    if (link) {
      link.distance((edge: GraphLink) =>
        Math.max(90, 160 - getWeight(edge) * 25)
      );
    }
  }, [graph, isMobile]);

  const graphStats = useMemo(
    () => (graph ? calculateGraphStats(graph) : null),
    [graph]
  );

  const nodeDegrees = useMemo(() => {
    const degrees = new Map<string, number>();

    if (!graph) return degrees;

    graph.nodes.forEach((node) => degrees.set(node.id, 0));

    graph.links.forEach((link) => {
      const source = getNodeId(link.source);
      const target = getNodeId(link.target);

      degrees.set(source, (degrees.get(source) || 0) + 1);
      degrees.set(target, (degrees.get(target) || 0) + 1);
    });

    return degrees;
  }, [graph]);

  const connectedNodeIds = useMemo(() => {
    const ids = new Set<string>();

    if (!graph || !focusNode) return ids;

    graph.links.forEach((link) => {
      const source = getNodeId(link.source);
      const target = getNodeId(link.target);

      if (source === focusNode.id) ids.add(target);
      if (target === focusNode.id) ids.add(source);
    });

    return ids;
  }, [graph, focusNode]);

  const searchResults = useMemo(() => {
    if (!graph || !searchQuery.trim()) return [];

    const query = searchQuery.toLowerCase().trim();

    return graph.nodes
      .filter((node) =>
        `${node.title} ${node.artist} ${(node.tags || []).join(" ")}`
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 7);
  }, [graph, searchQuery]);

  const connections = useMemo(() => {
    if (!graph || !focusNode) return [];

    return graph.links
      .filter((link) => {
        const source = getNodeId(link.source);
        const target = getNodeId(link.target);

        return source === focusNode.id || target === focusNode.id;
      })
      .map((link) => {
        const source = getNodeId(link.source);
        const target = getNodeId(link.target);
        const relatedId = source === focusNode.id ? target : source;

        const painting = graph.nodes.find(
          (candidate) => candidate.id === relatedId
        );

        if (!painting) return null;

        return {
          painting,
          weight: getWeight(link),
          sharedTags: getSharedTags(focusNode, painting),
        };
      })
      .filter(
        (
          item
        ): item is {
          painting: GraphNode;
          weight: number;
          sharedTags: string[];
        } => item !== null
      )
      .sort((a, b) => b.weight - a.weight);
  }, [graph, focusNode]);

  const selectNode = (node: GraphNode) => {
    setFocusNode(node);
    setSearchQuery(node.title);
    setSearchOpen(false);
    setHoverLink(null);

    if (node.x !== undefined && node.y !== undefined) {
      fgRef.current?.centerAt(node.x, node.y, 500);
      fgRef.current?.zoom(2.2, 500);
      setZoomLevel(2.2);
    }
  };

  const fitGraph = () => {
    fgRef.current?.zoomToFit(600, 100);
  };

  const openPainting = (node: GraphNode) => {
    navigate(`/painting/${node.id}`);
  };

  const closeSearch = () => {
    setSearchQuery("");
    setSearchOpen(false);
  };

  // Manually identify the nearest node or link using screen coordinates.
  // This avoids relying on the graph library's canvas hit-detection layer.
  const findPointerTarget = (
    clientX: number,
    clientY: number,
    bounds: DOMRect
  ): PointerTarget => {
    if (!graph || !fgRef.current) {
      return { node: null, link: null };
    }

    const pointerX = clientX - bounds.left;
    const pointerY = clientY - bounds.top;

    let closestNode: GraphNode | null = null;
    let closestNodeDistance = 20;

    for (const node of graph.nodes) {
      if (node.x === undefined || node.y === undefined) continue;

      const screenPosition = fgRef.current.graph2ScreenCoords(
        node.x,
        node.y
      );

      const distance = Math.hypot(
        pointerX - screenPosition.x,
        pointerY - screenPosition.y
      );

      if (distance < closestNodeDistance) {
        closestNodeDistance = distance;
        closestNode = node;
      }
    }

    // Nodes take priority over edges when their hit areas overlap.
    if (closestNode) {
      return { node: closestNode, link: null };
    }

    let closestLink: GraphLink | null = null;
    let closestLinkDistance = 8;

    for (const link of graph.links) {
      const sourceId = getNodeId(link.source);
      const targetId = getNodeId(link.target);

      const source = graph.nodes.find((node) => node.id === sourceId);
      const target = graph.nodes.find((node) => node.id === targetId);

      if (
        !source ||
        !target ||
        source.x === undefined ||
        source.y === undefined ||
        target.x === undefined ||
        target.y === undefined
      ) {
        continue;
      }

      const sourcePosition = fgRef.current.graph2ScreenCoords(
        source.x,
        source.y
      );

      const targetPosition = fgRef.current.graph2ScreenCoords(
        target.x,
        target.y
      );

      const distance = getPointToSegmentDistance(
        pointerX,
        pointerY,
        sourcePosition.x,
        sourcePosition.y,
        targetPosition.x,
        targetPosition.y
      );

      if (distance < closestLinkDistance) {
        closestLinkDistance = distance;
        closestLink = link;
      }
    }

    return { node: null, link: closestLink };
  };

  const handleGraphPointerMove = (event: any) => {
    if (!graph || !fgRef.current) return;

    const target = findPointerTarget(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect()
    );

    setHoverNode(target.node);
    setHoverLink(target.link);
  };

  const handleGraphPointerLeave = () => {
    setHoverNode(null);
    setHoverLink(null);
  };

  const handleGraphClick = (event: any) => {
    if (!graph || !fgRef.current) return;

    const target = findPointerTarget(
      event.clientX,
      event.clientY,
      event.currentTarget.getBoundingClientRect()
    );

    if (target.node) {
      selectNode(target.node);
      return;
    }

    if (target.link) {
      setHoverLink(target.link);
      setFocusNode(null);
      return;
    }

    setFocusNode(null);
    setHoverLink(null);
  };

  if (!graph) {
    return (
      <Flex
        w="100vw"
        h="100vh"
        bg={dark.background}
        color={dark.text}
        align="center"
        justify="center"
        direction="column"
        gap={3}
      >
        <Text fontSize="lg" fontWeight="600">
          {loadingError ? "Unable to load the graph" : "Loading the collection"}
        </Text>

        <Text fontSize="sm" color={dark.muted}>
          {loadingError
            ? "Check that the backend is running and try refreshing."
            : "Preparing the painting network..."}
        </Text>

        {loadingError && (
          <Button
            mt={3}
            onClick={() => window.location.reload()}
            colorScheme="blue"
          >
            Try again
          </Button>
        )}
      </Flex>
    );
  }

  const selectedMovement = focusNode
    ? getMovement(focusNode.tags)
    : "";

  return (
    <Box
      position="fixed"
      inset={0}
      overflow="hidden"
      bg={theme.background}
      color={theme.text}
      transition="background 0.2s ease"
    >
      {/* GRAPH CANVAS */}
      <Box
        position="absolute"
        inset={0}
        right={isMobile ? 0 : `${panelWidth}px`}
        bg={theme.canvas}
        pointerEvents="auto"
        onPointerMove={handleGraphPointerMove}
        onPointerLeave={handleGraphPointerLeave}
        onClick={handleGraphClick}
      >
        <ForceGraph2D
          ref={fgRef}
          graphData={graph}
          width={graphWidth}
          height={dimensions.height}
          backgroundColor={theme.canvas}
          cooldownTicks={200}
          d3AlphaDecay={0.025}
          d3VelocityDecay={0.18}
          autoPauseRedraw={false}
          enablePointerInteraction={true}
          enableNodeDrag
          enableZoomInteraction
          enablePanInteraction
          minZoom={0.15}
          maxZoom={8}
          onZoom={(transform: any) => setZoomLevel(transform.k)}
          nodeLabel={(node: any) => {
            const graphNode = node as GraphNode;
            const degree = nodeDegrees.get(graphNode.id) || 0;

            return `
              <div style="
                padding: 10px 12px;
                background: ${darkMode ? "#202229" : "#FFFFFF"};
                color: ${darkMode ? "#F4F1EB" : "#252525"};
                border: 1px solid ${darkMode ? "#454750" : "#DDDBD5"};
                border-radius: 9px;
                font-family: Arial, sans-serif;
                min-width: 150px;
              ">
                <div style="font-weight: 700; margin-bottom: 4px;">
                  ${graphNode.title}
                </div>
                <div style="font-size: 11px; opacity: 0.7;">
                  ${graphNode.artist}
                </div>
                <div style="font-size: 11px; margin-top: 7px;">
                  Connections: <b>${degree}</b>
                </div>
                ${
                  graphNode.year
                    ? `<div style="font-size: 11px;">Year: ${graphNode.year}</div>`
                    : ""
                }
              </div>
            `;
          }}
          linkLabel={(link: any) => {
            const weight = getWeight(link);
            const type = link.type || "Similarity relationship";

            return `
              <div style="
                padding: 7px 10px;
                background: ${darkMode ? "#202229" : "#FFFFFF"};
                color: ${darkMode ? "#F4F1EB" : "#252525"};
                border: 1px solid ${darkMode ? "#454750" : "#DDDBD5"};
                border-radius: 8px;
                font-family: Arial, sans-serif;
                font-size: 12px;
              ">
                <b>${type}</b><br/>
                Ranking score: ${weight.toFixed(3)}
              </div>
            `;
          }}
          nodeCanvasObject={(
            node: any,
            ctx: CanvasRenderingContext2D,
            globalScale: number
          ) => {
            const graphNode = node as GraphNode;
            const selected = focusNode?.id === graphNode.id;
            const hovered = hoverNode?.id === graphNode.id;
            const color = getNodeColor(graphNode);

            const degree = nodeDegrees.get(graphNode.id) || 0;
            const radius = Math.min(10, 4.5 + Math.sqrt(degree) * 0.8);

            const isConnected =
              !focusNode ||
              connectedNodeIds.has(graphNode.id) ||
              selected;

            const opacity =
              focusNode && !isConnected ? 0.12 : 1;

            ctx.save();
            ctx.globalAlpha = opacity;

            if (selected || hovered) {
              ctx.beginPath();
              ctx.arc(
                node.x,
                node.y,
                radius + (selected ? 9 : 6),
                0,
                Math.PI * 2
              );
              ctx.fillStyle = color + "35";
              ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(node.x, node.y, radius + 4, 0, Math.PI * 2);
            ctx.fillStyle = color + "25";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(
              node.x,
              node.y,
              radius + (selected ? 1.5 : hovered ? 1 : 0),
              0,
              Math.PI * 2
            );
            ctx.fillStyle = color;
            ctx.fill();

            if (selected || hovered) {
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius + 3, 0, Math.PI * 2);
              ctx.strokeStyle = theme.selected;
              ctx.lineWidth = 1.5 / globalScale;
              ctx.stroke();
            }

            if (selected || hovered || globalScale > 2.2) {
              const fontSize = 9 / globalScale;

              ctx.font = `600 ${fontSize}px Inter, Arial, sans-serif`;
              ctx.textAlign = "center";
              ctx.textBaseline = "top";
              ctx.fillStyle = theme.muted;

              ctx.fillText(
                String(degree),
                node.x,
                node.y + radius + 7
              );
            }

            if (selected || hovered || globalScale > 1.15) {
              const fontSize = 12 / globalScale;

              ctx.font = `600 ${fontSize}px Inter, Arial, sans-serif`;
              ctx.textAlign = "left";
              ctx.textBaseline = "middle";
              ctx.shadowColor = darkMode
                ? "rgba(0,0,0,0.8)"
                : "rgba(255,255,255,0.9)";
              ctx.shadowBlur = 5 / globalScale;
              ctx.fillStyle = theme.text;

              ctx.fillText(
                graphNode.title,
                node.x + radius + 8,
                node.y
              );
            }

            ctx.restore();
          }}
          linkColor={(link: GraphLink) => {
            const source = getNodeId(link.source);
            const target = getNodeId(link.target);

            if (
              hoverLink === link ||
              (focusNode &&
                (source === focusNode.id || target === focusNode.id))
            ) {
              return theme.edgeActive;
            }

            if (focusNode) return "rgba(120,120,120,0.035)";

            return theme.edge;
          }}
          linkWidth={(link: GraphLink) => {
            const source = getNodeId(link.source);
            const target = getNodeId(link.target);

            if (hoverLink === link) return 3;

            return focusNode &&
              (source === focusNode.id || target === focusNode.id)
              ? 2
              : 1;
          }}
          linkDirectionalParticles={(link: GraphLink) => {
            if (!focusNode) return 0;

            const source = getNodeId(link.source);
            const target = getNodeId(link.target);

            return source === focusNode.id || target === focusNode.id
              ? 2
              : 0;
          }}
          linkDirectionalParticleWidth={2}
          linkDirectionalParticleSpeed={0.004}
          linkDirectionalParticleColor={() =>
            darkMode ? "#F4F1EB" : "#444444"
          }
        />
      </Box>

      {/* TOP HEADER */}
      <Flex
        position="absolute"
        top={0}
        left={0}
        right={isMobile ? 0 : `${panelWidth}px`}
        zIndex={20}
        align="center"
        justify="space-between"
        px={{ base: 3, md: 6 }}
        py={4}
        gap={4}
        pointerEvents="none"
      >
        <HStack spacing={3} pointerEvents="auto" flexShrink={0}>
          <Tooltip label="Go back">
            <IconButton
              aria-label="Go back"
              icon={<FiArrowLeft />}
              onClick={() => navigate(-1)}
              variant="ghost"
              color={theme.text}
              bg={theme.panel}
              border={`1px solid ${theme.border}`}
              borderRadius="12px"
              _hover={{ bg: theme.elevated }}
            />
          </Tooltip>

          <Box>
            <Text fontSize="sm" fontWeight="800" letterSpacing="-0.02em">
              ART EXPLORER
            </Text>
            <Text fontSize="10px" color={theme.muted}>
              Painting similarity network
            </Text>
          </Box>
        </HStack>

        {/* SEARCH */}
        <Box position="relative" flex={1} maxW="440px" pointerEvents="auto">
          <InputGroup>
            <InputLeftElement h="44px" pl={1}>
              <FiSearch color={theme.muted} />
            </InputLeftElement>

            <Input
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") closeSearch();

                if (event.key === "Enter" && searchResults.length > 0) {
                  selectNode(searchResults[0]);
                }
              }}
              placeholder="Find a painting or artist..."
              h="44px"
              pl={10}
              pr={10}
              bg={theme.input}
              border={`1px solid ${theme.border}`}
              borderRadius="14px"
              color={theme.text}
              fontSize="sm"
              boxShadow={theme.shadow}
              _placeholder={{ color: theme.muted }}
              _hover={{ borderColor: theme.muted }}
              _focus={{
                borderColor: darkMode ? "#777" : "#999",
                boxShadow: "none",
              }}
            />

            {searchQuery && (
              <InputRightElement h="44px">
                <IconButton
                  aria-label="Clear search"
                  icon={<FiX />}
                  size="sm"
                  variant="ghost"
                  color={theme.muted}
                  onClick={closeSearch}
                />
              </InputRightElement>
            )}
          </InputGroup>

          {searchOpen && searchQuery.trim() && (
            <Box
              position="absolute"
              top="52px"
              left={0}
              right={0}
              zIndex={50}
              bg={theme.panel}
              border={`1px solid ${theme.border}`}
              borderRadius="14px"
              boxShadow={theme.shadow}
              p={2}
              maxH="420px"
              overflowY="auto"
            >
              {searchResults.length > 0 ? (
                <VStack align="stretch" spacing={1}>
                  {searchResults.map((node) => (
                    <Button
                      key={node.id}
                      variant="ghost"
                      h="auto"
                      minH="76px"
                      px={2}
                      py={2}
                      justifyContent="flex-start"
                      textAlign="left"
                      whiteSpace="normal"
                      onClick={() => selectNode(node)}
                      _hover={{ bg: theme.hover }}
                    >
                      <HStack w="100%" spacing={3}>
                        <Image
                          src={getImage(node)}
                          alt={node.title}
                          boxSize="54px"
                          objectFit="cover"
                          borderRadius="8px"
                          bg={theme.elevated}
                          fallbackSrc="https://placehold.co/100x100?text=Art"
                          flexShrink={0}
                        />

                        <Box flex={1} minW={0}>
                          <Text
                            fontSize="sm"
                            fontWeight="600"
                            color={theme.text}
                            noOfLines={1}
                          >
                            {node.title}
                          </Text>
                          <Text fontSize="xs" color={theme.muted} noOfLines={1}>
                            {node.artist}
                          </Text>
                          {node.year && (
                            <Text fontSize="10px" color={theme.subtle}>
                              {node.year}
                            </Text>
                          )}
                        </Box>

                        <FiChevronRight color={theme.muted} />
                      </HStack>
                    </Button>
                  ))}
                </VStack>
              ) : (
                <Text p={3} fontSize="sm" color={theme.muted}>
                  No paintings found.
                </Text>
              )}
            </Box>
          )}
        </Box>

        <Tooltip label={darkMode ? "Switch to light theme" : "Switch to dark theme"}>
          <IconButton
            pointerEvents="auto"
            aria-label="Toggle theme"
            icon={darkMode ? <FiSun /> : <FiMoon />}
            onClick={() => setDarkMode((previous) => !previous)}
            bg={theme.panel}
            color={theme.text}
            border={`1px solid ${theme.border}`}
            borderRadius="12px"
            boxShadow={theme.shadow}
            _hover={{ bg: theme.elevated }}
          />
        </Tooltip>
      </Flex>

      {/* BOTTOM-LEFT GRAPH TOOLS */}
      <VStack
        position="absolute"
        bottom={5}
        left={5}
        zIndex={10}
        align="stretch"
        spacing={3}
        display={{ base: "none", md: "flex" }}
        maxW="190px"
      >
        <Box
          bg={theme.panel}
          border={`1px solid ${theme.border}`}
          borderRadius="14px"
          px={3}
          py={2}
          boxShadow={theme.shadow}
        >
          <HStack spacing={2}>
            <Tooltip label="Fit the entire graph">
              <IconButton
                aria-label="Fit graph"
                icon={<FiMaximize2 />}
                size="sm"
                variant="ghost"
                color={theme.text}
                onClick={fitGraph}
                _hover={{ bg: theme.hover }}
              />
            </Tooltip>

            <Divider orientation="vertical" h="22px" borderColor={theme.border} />

            <Text fontSize="xs" color={theme.muted} minW="42px">
              {zoomLevel.toFixed(1)}x
            </Text>
          </HStack>

          <Box px={1} pt={2}>
            <input
              aria-label="Graph zoom"
              type="range"
              min="0.15"
              max="4"
              step="0.05"
              value={Math.min(4, Math.max(0.15, zoomLevel))}
              onChange={(event) => {
                const value = Number(event.target.value);
                setZoomLevel(value);
                fgRef.current?.zoom(value, 150);
              }}
              style={{
                width: "100%",
                accentColor: darkMode ? "#E5E0D8" : "#333333",
                cursor: "pointer",
              }}
            />
          </Box>
        </Box>

        <Box
          bg={theme.panel}
          border={`1px solid ${theme.border}`}
          borderRadius="12px"
          px={3}
          py={3}
          boxShadow={theme.shadow}
        >
          <Text
            fontSize="9px"
            fontWeight="800"
            color={theme.muted}
            letterSpacing="0.12em"
            mb={2}
          >
            ART MOVEMENTS
          </Text>

          <VStack align="start" spacing={1}>
            {Object.entries(movementColors).slice(0, 5).map(([name, color]) => (
              <HStack key={name} spacing={2}>
                <Box w="7px" h="7px" borderRadius="full" bg={color} />
                <Text
                  fontSize="10px"
                  color={theme.muted}
                  textTransform="capitalize"
                >
                  {name}
                </Text>
              </HStack>
            ))}
          </VStack>
        </Box>
      </VStack>

      {/* MOBILE GRAPH CONTROLS */}
      {isMobile && (
        <HStack
          position="absolute"
          top="76px"
          left={3}
          zIndex={10}
          bg={theme.panel}
          border={`1px solid ${theme.border}`}
          borderRadius="12px"
          p={2}
          boxShadow={theme.shadow}
        >
          <IconButton
            aria-label="Fit graph"
            icon={<FiMaximize2 />}
            size="sm"
            variant="ghost"
            color={theme.text}
            onClick={fitGraph}
          />
          <Text fontSize="xs" color={theme.muted}>
            {zoomLevel.toFixed(1)}x
          </Text>
        </HStack>
      )}

      {/* INFORMATION PANEL */}
      <Box
        position="absolute"
        right={0}
        bottom={0}
        top={isMobile ? "auto" : 0}
        width={isMobile ? "100%" : `${panelWidth}px`}
        maxH={isMobile ? "58vh" : "100%"}
        bg={theme.panel}
        borderLeft={isMobile ? "none" : `1px solid ${theme.border}`}
        borderTop={isMobile ? `1px solid ${theme.border}` : "none"}
        zIndex={15}
        pointerEvents="auto"
        overflowY="auto"
        boxShadow={theme.shadow}
        p={{ base: 4, md: 6 }}
        transition="background 0.2s ease"
        borderTopRadius={isMobile ? "20px" : 0}
      >
        <Flex justify="space-between" align="center" mb={6}>
          <Box>
            <Text
              fontSize="10px"
              fontWeight="800"
              letterSpacing="0.13em"
              color={theme.muted}
            >
              COLLECTION
            </Text>
            <Text fontSize="xl" fontWeight="700" mt={1}>
              {focusNode ? "Artwork details" : "Explore the graph"}
            </Text>
          </Box>

          {focusNode && (
            <Tooltip label="Clear selection">
              <IconButton
                aria-label="Clear selection"
                icon={<FiX />}
                variant="ghost"
                color={theme.muted}
                onClick={() => setFocusNode(null)}
                _hover={{ bg: theme.hover }}
              />
            </Tooltip>
          )}
        </Flex>

        {!focusNode ? (
          <VStack align="stretch" spacing={5}>
            <Box
              bg={theme.elevated}
              borderRadius="16px"
              p={5}
              transition="transform 0.2s ease, background 0.2s ease"
              _hover={{ transform: "translateY(-2px)" }}
            >
              <Text fontSize="sm" fontWeight="700" mb={2}>
                A collection of connected artworks
              </Text>
              <Text fontSize="sm" color={theme.muted} lineHeight="1.7">
                Explore how paintings relate to one another through their
                visual and semantic characteristics. Select any point in
                the network to discover its connections.
              </Text>
            </Box>

            <SimpleStat
              label="Paintings"
              value={graph.nodes.length}
              theme={theme}
            />

            <SimpleStat
              label="Relationships"
              value={graph.links.length}
              theme={theme}
            />

            {graphStats && (
              <Box>
                <Flex align="center" justify="space-between" mb={3}>
                  <Text
                    fontSize="10px"
                    fontWeight="800"
                    letterSpacing="0.12em"
                    color={theme.muted}
                  >
                    NETWORK ANALYSIS
                  </Text>
                  <Badge
                    bg={theme.elevated}
                    color={theme.muted}
                    borderRadius="full"
                    px={2}
                  >
                    Graph theory
                  </Badge>
                </Flex>

                <Box
                  border={`1px solid ${theme.border}`}
                  borderRadius="14px"
                  p={3}
                >
                  <SimpleStat
                    label="Average degree (k̄)"
                    value={Number(graphStats.averageDegree.toFixed(2))}
                    theme={theme}
                  />

                  <Divider my={2} borderColor={theme.border} />

                  <SimpleStat
                    label="Graph density (D)"
                    value={Number(graphStats.density.toFixed(4))}
                    theme={theme}
                  />

                  <Divider my={2} borderColor={theme.border} />

                  <SimpleStat
                    label="Connected components"
                    value={graphStats.components}
                    theme={theme}
                  />

                  <Divider my={2} borderColor={theme.border} />

                  <SimpleStat
                    label="Clustering coefficient (C)"
                    value={Number(graphStats.clustering.toFixed(3))}
                    theme={theme}
                  />
                </Box>

                <Text
                  fontSize="10px"
                  color={theme.subtle}
                  mt={2}
                  lineHeight="1.6"
                >
                  Density measures the proportion of possible connections
                  that exist. Clustering measures how often a painting's
                  neighbors are also connected to one another.
                </Text>
              </Box>
            )}

            <Divider borderColor={theme.border} />

            <Box>
              <Text fontSize="xs" fontWeight="700" mb={3} color={theme.muted}>
                HOW TO EXPLORE
              </Text>
              <VStack align="stretch" spacing={3}>
                <Instruction
                  number="01"
                  title="Select a painting"
                  description="Click any node to inspect its connections."
                  theme={theme}
                />
                <Instruction
                  number="02"
                  title="Discover related works"
                  description="Explore the strongest relationships in the collection."
                  theme={theme}
                />
                <Instruction
                  number="03"
                  title="Open an artwork"
                  description="Visit the painting page for more information."
                  theme={theme}
                />
              </VStack>
            </Box>
          </VStack>
        ) : (
          <VStack align="stretch" spacing={5}>
            <Image
              src={getImage(focusNode)}
              alt={focusNode.title}
              w="100%"
              h={{ base: "150px", md: "210px" }}
              objectFit="contain"
              bg={theme.elevated}
              borderRadius="12px"
              fallbackSrc="https://placehold.co/600x400?text=Artwork"
              transition="transform 0.25s ease"
              _hover={{ transform: "scale(1.015)" }}
            />

            <Box>
              <HStack mb={3} spacing={2} wrap="wrap">
                <Badge
                  bg={getNodeColor(focusNode) + "22"}
                  color={getNodeColor(focusNode)}
                  px={2}
                  py={1}
                  borderRadius="full"
                  textTransform="capitalize"
                >
                  {selectedMovement}
                </Badge>

                {focusNode.year && (
                  <Text fontSize="xs" color={theme.muted}>
                    {focusNode.year}
                  </Text>
                )}
              </HStack>

              <Text
                fontSize="2xl"
                fontWeight="800"
                letterSpacing="-0.035em"
                lineHeight="1.15"
              >
                {focusNode.title}
              </Text>

              <Text fontSize="sm" color={theme.muted} mt={2}>
                {focusNode.artist}
              </Text>
            </Box>

            <Box bg={theme.elevated} borderRadius="12px" p={3}>
              <Text
                fontSize="10px"
                fontWeight="800"
                color={theme.muted}
                mb={3}
              >
                ARTWORK INFORMATION
              </Text>

              <VStack align="stretch" spacing={2}>
                {focusNode.year && (
                  <MetadataRow label="Year" value={String(focusNode.year)} theme={theme} />
                )}
                {focusNode.medium && (
                  <MetadataRow label="Medium" value={focusNode.medium} theme={theme} />
                )}
                <MetadataRow
                  label="Connections"
                  value={String(connections.length)}
                  theme={theme}
                />
                <MetadataRow
                  label="Degree"
                  value={String(nodeDegrees.get(focusNode.id) || 0)}
                  theme={theme}
                />
              </VStack>
            </Box>

            {focusNode.description && (
              <Box>
                <Text fontSize="10px" fontWeight="800" color={theme.muted} mb={2}>
                  ABOUT THIS PAINTING
                </Text>
                <Text fontSize="sm" color={theme.muted} lineHeight="1.7">
                  {focusNode.description}
                </Text>
              </Box>
            )}

            {(focusNode.tags || []).length > 0 && (
              <Box>
                <Text fontSize="10px" fontWeight="800" color={theme.muted} mb={3}>
                  ARTWORK TAGS
                </Text>

                <Flex wrap="wrap" gap={2}>
                  {focusNode.tags!.map((tag) => (
                    <Badge
                      key={tag}
                      bg={theme.elevated}
                      color={theme.muted}
                      px={2}
                      py={1}
                      borderRadius="6px"
                      textTransform="none"
                    >
                      {tag}
                    </Badge>
                  ))}
                </Flex>
              </Box>
            )}

            <Divider borderColor={theme.border} />

            <Box>
              <Flex justify="space-between" align="center" mb={3}>
                <Text fontSize="10px" fontWeight="800" color={theme.muted}>
                  RELATED PAINTINGS
                </Text>
                <Text fontSize="xs" color={theme.muted}>
                  {connections.length} results
                </Text>
              </Flex>

              {connections.length === 0 ? (
                <Text fontSize="sm" color={theme.muted}>
                  No connected paintings found.
                </Text>
              ) : (
                <VStack align="stretch" spacing={2}>
                  {connections.map((connection) => (
                    <Box
                      key={connection.painting.id}
                      as="button"
                      type="button"
                      w="100%"
                      textAlign="left"
                      p={2}
                      borderRadius="10px"
                      bg="transparent"
                      transition="background 0.2s ease, transform 0.2s ease"
                      _hover={{
                        bg: theme.hover,
                        transform: "translateX(3px)",
                      }}
                      onClick={() => selectNode(connection.painting)}
                    >
                      <HStack spacing={3} align="center">
                        <Image
                          src={getImage(connection.painting)}
                          alt={connection.painting.title}
                          boxSize="64px"
                          objectFit="cover"
                          borderRadius="8px"
                          bg={theme.elevated}
                          fallbackSrc="https://placehold.co/100x100?text=Art"
                          flexShrink={0}
                        />

                        <Box flex={1} minW={0}>
                          <Text fontSize="sm" fontWeight="600" noOfLines={2}>
                            {connection.painting.title}
                          </Text>
                          <Text fontSize="xs" color={theme.muted} noOfLines={1}>
                            {connection.painting.artist}
                          </Text>

                          {connection.sharedTags.length > 0 ? (
                            <Text
                              fontSize="10px"
                              color={theme.subtle}
                              mt={1}
                              noOfLines={1}
                            >
                              Shared: {connection.sharedTags.slice(0, 2).join(", ")}
                            </Text>
                          ) : (
                            <Text fontSize="10px" color={theme.subtle} mt={1}>
                              Related artwork
                            </Text>
                          )}

                          <Text fontSize="10px" color={theme.subtle} mt={1}>
                            Ranking score: {connection.weight.toFixed(3)}
                          </Text>
                        </Box>

                        <FiChevronRight color={theme.muted} />
                      </HStack>
                    </Box>
                  ))}
                </VStack>
              )}
            </Box>

            <Divider borderColor={theme.border} />

            <Box>
              <Text fontSize="10px" fontWeight="800" color={theme.muted} mb={2}>
                HOW RELATIONSHIPS ARE CALCULATED
              </Text>
              <Text fontSize="xs" color={theme.muted} lineHeight="1.7">
                Paintings are connected using a combination of textual,
                tag-based, category-based, semantic, and visual similarity.
                Related paintings are ordered by their combined similarity
                score. This score is a ranking signal, not a probability
                or percentage.
              </Text>
            </Box>

            <Button
              rightIcon={<FiExternalLink />}
              bg={darkMode ? "#E8E3DA" : "#252525"}
              color={darkMode ? "#202020" : "#FFFFFF"}
              _hover={{
                bg: darkMode ? "#FFFFFF" : "#444444",
                transform: "translateY(-2px)",
              }}
              transition="all 0.2s ease"
              onClick={() => openPainting(focusNode)}
              borderRadius="12px"
              h="48px"
            >
              Open painting
            </Button>
          </VStack>
        )}
      </Box>
    </Box>
  );
}

function SimpleStat({
  label,
  value,
  theme,
}: {
  label: string;
  value: number;
  theme: typeof dark;
}) {
  return (
    <Flex
      justify="space-between"
      align="center"
      p={3}
      border={`1px solid ${theme.border}`}
      borderRadius="10px"
      transition="background 0.2s ease"
      _hover={{ bg: theme.hover }}
    >
      <Text fontSize="sm" color={theme.muted}>
        {label}
      </Text>
      <Text fontSize="lg" fontWeight="700" fontVariantNumeric="tabular-nums">
        {value}
      </Text>
    </Flex>
  );
}

function MetadataRow({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: typeof dark;
}) {
  return (
    <Flex justify="space-between" align="start" gap={3}>
      <Text fontSize="xs" color={theme.muted}>
        {label}
      </Text>
      <Text fontSize="xs" fontWeight="600" textAlign="right">
        {value}
      </Text>
    </Flex>
  );
}

function Instruction({
  number,
  title,
  description,
  theme,
}: {
  number: string;
  title: string;
  description: string;
  theme: typeof dark;
}) {
  return (
    <HStack align="start" spacing={3}>
      <Text fontSize="xs" fontWeight="800" color={theme.subtle} pt={1}>
        {number}
      </Text>
      <Box>
        <Text fontSize="sm" fontWeight="600">
          {title}
        </Text>
        <Text fontSize="xs" color={theme.muted} mt={1} lineHeight="1.5">
          {description}
        </Text>
      </Box>
    </HStack>
  );
}
