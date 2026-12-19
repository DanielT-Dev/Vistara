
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
  year?: number;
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
};

type GraphData = {
  nodes: GraphNode[];
  links: GraphLink[];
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
  return typeof node === "object" ? node.id : node;
}

function getWeight(link: GraphLink): number {
  return link.weight ?? link.score ?? 0;
}

function getMovement(tags: string[] = []): string {
  const known = Object.keys(movementColors);

  return (
    tags.find((tag) =>
      known.includes(tag.toLowerCase())
    ) || "Other"
  );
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

export default function GraphView() {
  const [graph, setGraph] = useState<GraphData | null>(null);
  const [loadingError, setLoadingError] = useState(false);

  const [focusNode, setFocusNode] = useState<GraphNode | null>(null);
  const [hoverNode, setHoverNode] = useState<GraphNode | null>(null);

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
  const panelWidth = isMobile ? 0 : 370;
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

    return () => {
      window.removeEventListener("resize", handleResize);
    };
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
      charge.strength(isMobile ? -100 : -190);
    }

    const link = fgRef.current.d3Force("link");

    if (link) {
      link.distance((edge: GraphLink) => {
        return Math.max(65, 125 - getWeight(edge) * 25);
      });
    }
  }, [graph, isMobile]);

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

  const getConnections = (node: GraphNode) => {
    if (!graph) return [];

    return graph.links
      .filter((link) => {
        const source = getNodeId(link.source);
        const target = getNodeId(link.target);

        return source === node.id || target === node.id;
      })
      .map((link) => {
        const source = getNodeId(link.source);
        const target = getNodeId(link.target);

        const relatedId = source === node.id ? target : source;

        const painting = graph.nodes.find(
          (candidate) => candidate.id === relatedId
        );

        if (!painting) return null;

        return {
          painting,
          score: getWeight(link),
        };
      })
      .filter(
        (
          item
        ): item is { painting: GraphNode; score: number } =>
          item !== null
      )
      .sort((a, b) => b.score - a.score);
  };

  const connections = focusNode ? getConnections(focusNode) : [];

  const selectNode = (node: GraphNode) => {
    setFocusNode(node);
    setSearchQuery(node.title);
    setSearchOpen(false);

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

  const strongestConnection = connections[0];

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
          enableNodeDrag={true}
          enableZoomInteraction={true}
          enablePanInteraction={true}
          minZoom={0.15}
          maxZoom={8}
          onZoom={(transform: any) => {
            setZoomLevel(transform.k);
          }}
          onBackgroundClick={() => {
            setFocusNode(null);
          }}
          onNodeClick={(node: any) => {
            selectNode(node as GraphNode);
          }}
          onNodeRightClick={(node: any) => {
            openPainting(node as GraphNode);
          }}
          onNodeHover={(node: any) => {
            setHoverNode(node as GraphNode | null);
          }}
          nodePointerAreaPaint={(
            node: any,
            color: string,
            ctx: CanvasRenderingContext2D,
            globalScale: number
          ) => {
            // Keep the clickable area large even when zoomed out.
            const hitRadius = 16 / Math.max(globalScale, 0.1);

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(node.x, node.y, hitRadius, 0, Math.PI * 2);
            ctx.fill();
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

            const radius = selected ? 8 : hovered ? 7 : 5;

            const isConnected =
              !focusNode ||
              graph.links.some((link) => {
                const source = getNodeId(link.source);
                const target = getNodeId(link.target);

                return (
                  (source === focusNode.id && target === graphNode.id) ||
                  (target === focusNode.id && source === graphNode.id)
                );
              });

            const opacity =
              focusNode && !selected && !isConnected ? 0.12 : 1;

            ctx.save();
            ctx.globalAlpha = opacity;

            // Soft outer glow
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius + 5, 0, Math.PI * 2);
            ctx.fillStyle = color + "30";
            ctx.fill();

            // Main vertex
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();

            // Selected outline
            if (selected || hovered) {
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius + 3, 0, Math.PI * 2);
              ctx.strokeStyle = theme.selected;
              ctx.lineWidth = 1.5 / globalScale;
              ctx.stroke();
            }

            // Labels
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
            if (!focusNode) return theme.edge;

            const source = getNodeId(link.source);
            const target = getNodeId(link.target);

            return source === focusNode.id || target === focusNode.id
              ? theme.edgeActive
              : "rgba(120,120,120,0.035)";
          }}
          linkWidth={(link: GraphLink) => {
            const source = getNodeId(link.source);
            const target = getNodeId(link.target);

            const active =
              focusNode &&
              (source === focusNode.id || target === focusNode.id);

            return active ? 2 : 1;
          }}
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
        {/* BRAND */}

        <HStack
          spacing={3}
          pointerEvents="auto"
          flexShrink={0}
        >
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
            <Text
              fontSize="sm"
              fontWeight="800"
              letterSpacing="-0.02em"
            >
              ART EXPLORER
            </Text>

            <Text fontSize="10px" color={theme.muted}>
              Painting similarity network
            </Text>
          </Box>
        </HStack>

        {/* SEARCH */}

        <Box
          position="relative"
          flex={1}
          maxW="440px"
          pointerEvents="auto"
        >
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
                if (event.key === "Escape") {
                  closeSearch();
                }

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
              maxH="360px"
              overflowY="auto"
            >
              {searchResults.length > 0 ? (
                <VStack align="stretch" spacing={1}>
                  {searchResults.map((node) => (
                    <Button
                      key={node.id}
                      variant="ghost"
                      h="auto"
                      minH="58px"
                      px={3}
                      py={2}
                      justifyContent="flex-start"
                      textAlign="left"
                      whiteSpace="normal"
                      onClick={() => selectNode(node)}
                      _hover={{ bg: theme.hover }}
                    >
                      <HStack w="100%" spacing={3}>
                        <Box
                          w="9px"
                          h="9px"
                          flexShrink={0}
                          borderRadius="full"
                          bg={getNodeColor(node)}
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

                          <Text
                            fontSize="xs"
                            color={theme.muted}
                            noOfLines={1}
                          >
                            {node.artist}
                          </Text>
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

        {/* THEME */}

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

      {/* GRAPH CONTROLS */}

      <HStack
        position="absolute"
        bottom={isMobile ? "auto" : 6}
        top={isMobile ? 80 : "auto"}
        left={5}
        zIndex={10}
        bg={theme.panel}
        border={`1px solid ${theme.border}`}
        borderRadius="14px"
        px={3}
        py={2}
        spacing={3}
        boxShadow={theme.shadow}
      >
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

        <Box w={{ base: "90px", md: "125px" }}>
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
      </HStack>

      {/* GRAPH LEGEND */}

      <Box
        position="absolute"
        bottom={isMobile ? "auto" : 6}
        top={isMobile ? 140 : "auto"}
        left={5}
        zIndex={9}
        bg={theme.panel}
        border={`1px solid ${theme.border}`}
        borderRadius="12px"
        px={3}
        py={2}
        boxShadow={theme.shadow}
        display={{ base: "none", md: "block" }}
      >
        <Text
          fontSize="9px"
          fontWeight="800"
          color={theme.muted}
          letterSpacing="0.12em"
          mb={2}
        >
          MOVEMENTS
        </Text>

        <VStack align="start" spacing={1}>
          {Object.entries(movementColors).slice(0, 5).map(([name, color]) => (
            <HStack key={name} spacing={2}>
              <Box w="7px" h="7px" borderRadius="full" bg={color} />
              <Text fontSize="10px" color={theme.muted} textTransform="capitalize">
                {name}
              </Text>
            </HStack>
          ))}
        </VStack>
      </Box>

      {/* INFORMATION PANEL */}

      <Box
        position="absolute"
        top={0}
        right={0}
        bottom={0}
        width={isMobile ? "100%" : `${panelWidth}px`}
        maxH={isMobile ? "48vh" : "100%"}
        top={isMobile ? "auto" : 0}
        bg={theme.panel}
        borderLeft={isMobile ? "none" : `1px solid ${theme.border}`}
        borderTop={isMobile ? `1px solid ${theme.border}` : "none"}
        zIndex={15}
        overflowY="auto"
        boxShadow={theme.shadow}
        p={{ base: 4, md: 6 }}
        transition="background 0.2s ease"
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
            >
              <Text fontSize="sm" fontWeight="700" mb={2}>
                A collection of connected artworks
              </Text>

              <Text fontSize="sm" color={theme.muted} lineHeight="1.7">
                Explore how paintings relate to one another through
                their visual and semantic characteristics.
                Select any point in the network to discover its connections.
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

            <Divider borderColor={theme.border} />

            <Text fontSize="xs" color={theme.muted} lineHeight="1.7">
              Each node represents a painting. Connections represent
              similarity relationships, with stronger scores indicating
              closer relationships.
            </Text>
          </VStack>
        ) : (
          <VStack align="stretch" spacing={5}>
            {/* SELECTED ARTWORK */}

            <Box>
              <HStack mb={3} spacing={2}>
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

            {/* STATISTICS */}

            <Flex gap={3}>
              <Box
                flex={1}
                p={3}
                bg={theme.elevated}
                borderRadius="12px"
              >
                <Text fontSize="10px" color={theme.muted} mb={1}>
                  CONNECTIONS
                </Text>

                <Text fontSize="2xl" fontWeight="700">
                  {connections.length}
                </Text>
              </Box>

              <Box
                flex={1}
                p={3}
                bg={theme.elevated}
                borderRadius="12px"
              >
                <Text fontSize="10px" color={theme.muted} mb={1}>
                  TOP SCORE
                </Text>

                <Text fontSize="2xl" fontWeight="700">
                  {strongestConnection
                    ? strongestConnection.score.toFixed(2)
                    : "—"}
                </Text>
              </Box>
            </Flex>

            {/* TAGS */}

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

            {/* RELATED PAINTINGS */}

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
                  {connections.map((connection, index) => (
                    <Button
                      key={connection.painting.id}
                      variant="ghost"
                      h="auto"
                      minH="64px"
                      px={3}
                      py={2}
                      justifyContent="flex-start"
                      textAlign="left"
                      whiteSpace="normal"
                      onClick={() => selectNode(connection.painting)}
                      _hover={{ bg: theme.hover }}
                    >
                      <HStack w="100%" spacing={3}>
                        <Text
                          fontSize="xs"
                          color={theme.subtle}
                          minW="18px"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </Text>

                        <Box
                          w="8px"
                          h="8px"
                          borderRadius="full"
                          bg={getNodeColor(connection.painting)}
                          flexShrink={0}
                        />

                        <Box flex={1} minW={0}>
                          <Text
                            fontSize="sm"
                            fontWeight="600"
                            color={theme.text}
                            noOfLines={1}
                          >
                            {connection.painting.title}
                          </Text>

                          <Text
                            fontSize="xs"
                            color={theme.muted}
                            noOfLines={1}
                          >
                            {connection.painting.artist}
                          </Text>
                        </Box>

                        <Text
                          fontSize="sm"
                          fontWeight="700"
                          color={theme.text}
                        >
                          {connection.score.toFixed(2)}
                        </Text>
                      </HStack>
                    </Button>
                  ))}
                </VStack>
              )}
            </Box>

            <Divider borderColor={theme.border} />

            {/* SCORE EXPLANATION */}

            <Box>
              <Text fontSize="10px" fontWeight="800" color={theme.muted} mb={2}>
                ABOUT SIMILARITY
              </Text>

              <Text fontSize="xs" color={theme.muted} lineHeight="1.7">
                Similarity scores combine text-based, tag-based,
                category-based, semantic, and visual signals.
                A higher score indicates a stronger overall relationship.
              </Text>
            </Box>

            {/* OPEN PAINTING */}

            <Button
              rightIcon={<FiExternalLink />}
              bg={darkMode ? "#E8E3DA" : "#252525"}
              color={darkMode ? "#202020" : "#FFFFFF"}
              _hover={{
                bg: darkMode ? "#FFFFFF" : "#444444",
              }}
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
      p={4}
      border={`1px solid ${theme.border}`}
      borderRadius="12px"
    >
      <Text fontSize="sm" color={theme.muted}>
        {label}
      </Text>

      <Text fontSize="lg" fontWeight="700">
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
      <Text
        fontSize="xs"
        fontWeight="800"
        color={theme.subtle}
        pt={1}
      >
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
