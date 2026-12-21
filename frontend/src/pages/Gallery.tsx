
import { useState, useEffect, useMemo, useRef } from "react";
import {
    Box,
    Container,
    Heading,
    Text,
    Input,
    InputGroup,
    InputLeftElement,
    VStack,
    Image,
    Flex,
    IconButton,
} from "@chakra-ui/react";
import { SearchIcon, ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import { useGalleryData } from "../hooks/useGalleryData";

const MotionBox = motion.create(Box);

// debounce
function useDebounce(value: string, delay = 300) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);

    return debouncedValue;
}

// highlight
function highlightText(text: string, query: string) {
    if (!query) return text;

    const regex = new RegExp(`(${query})`, "gi");

    return text.split(regex).map((part, i) =>
        regex.test(part) ? (
            <Box as="span" bg="yellow.200" key={i}>
                {part}
            </Box>
        ) : (
            part
        )
    );
}

export default function Gallery() {
    const navigate = useNavigate();

    const [activeFilter, setActiveFilter] = useState("all");
    const [search, setSearch] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);

    const scrollFilters = (direction: "left" | "right") => {
        if (!scrollRef.current) return;

        scrollRef.current.scrollBy({
            left: direction === "left" ? -250 : 250,
            behavior: "smooth",
        });
    };

    const debouncedSearch = useDebounce(search, 350);

    const stableSearch = useMemo(() => debouncedSearch, [debouncedSearch]);

    const { paintings, allPaintings, categories, loading, error } =
        useGalleryData(activeFilter, stableSearch);

    // Category counts and sorting
    const filters = useMemo(() => {
        const counts = new Map<string, number>();

        allPaintings.forEach((painting) => {
            (painting.categories || []).forEach((category) => {
                counts.set(
                    category._id,
                    (counts.get(category._id) || 0) + 1
                );
            });
        });

        return [
            {
                name: "All",
                slug: "all",
                count: allPaintings.length,
            },
            ...categories
                .map((category) => ({
                    name: category.name,
                    slug: category.slug,
                    count: counts.get(category._id) || 0,
                }))
                .sort((a, b) => b.count - a.count),
        ];
    }, [categories, allPaintings]);

    const filteredPaintings = useMemo(() => {
        if (!stableSearch) return paintings;

        const q = stableSearch.toLowerCase().trim();

        return paintings.filter((p) => {
            return (
                p.title?.toLowerCase().includes(q) ||
                p.artist?.toLowerCase().includes(q)
            );
        });
    }, [paintings, stableSearch]);

    if (loading) {
        return (
            <>
                <Navbar />
                <Box pt="120px" textAlign="center">
                    Loading gallery...
                </Box>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Navbar />
                <Box pt="120px" textAlign="center" color="red.500">
                    {error}
                </Box>
            </>
        );
    }

    return (
        <>
            <Navbar />

            <Box bg="#fafafa" minH="100vh" pt={{ base: "90px", md: "120px" }} pb={20}>
                <Container maxW="1400px" px={{ base: 4, md: 8 }}>

                    {/* HEADER */}
                    <VStack spacing={4} mb={{ base: 6, md: 10 }}>
                        <Heading fontSize={{ base: "2xl", md: "5xl" }}>
                            Gallery
                        </Heading>

                        <Text
                            color="gray.600"
                            textAlign="center"
                            maxW="600px"
                            fontSize={{ base: "sm", md: "md" }}
                        >
                            Explore timeless masterpieces from artists around the world.
                        </Text>

                        {/* SEARCH */}
                        <InputGroup
                            maxW="650px"
                            w="100%"
                        >
                            <InputLeftElement pointerEvents="none">
                                <SearchIcon color="gray.500" />
                            </InputLeftElement>

                            <Input
                                placeholder="Search paintings..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                bg="whiteAlpha.800"
                                backdropFilter="blur(18px)"
                                border="1px solid"
                                borderColor="blackAlpha.100"
                                borderRadius="full"
                                fontSize={{ base: "sm", md: "md" }}
                                _focus={{
                                    borderColor: "blackAlpha.300",
                                    boxShadow:
                                        "0 0 0 1px rgba(0,0,0,0.1)",
                                }}
                            />
                        </InputGroup>
                    </VStack>

                    {/* FILTERS */}
                    <Flex
                        align="center"
                        justify="center"
                        gap={2}
                        mb={10}
                        maxW="100%"
                    >
                        <IconButton
                            aria-label="Scroll filters left"
                            icon={<ChevronLeftIcon />}
                            onClick={() => scrollFilters("left")}
                            variant="ghost"
                            borderRadius="full"
                            color="gray.600"
                            _hover={{ bg: "gray.200" }}
                            flexShrink={0}
                        />

                        <Box
                            ref={scrollRef}
                            overflowX="auto"
                            flex="1"
                            maxW="850px"
                            sx={{
                                scrollbarWidth: "none",
                                "&::-webkit-scrollbar": {
                                    display: "none",
                                },
                            }}
                        >
                            <Flex
                                gap={2}
                                width="max-content"
                                px={2}
                                py={2}
                            >
                                {filters.map((filter) => {
                                    const isActive = activeFilter === filter.slug;

                                    return (
                                        <Box
                                            key={filter.slug}
                                            px={5}
                                            py={2}
                                            fontSize="sm"
                                            fontWeight={isActive ? "600" : "500"}
                                            borderRadius="full"
                                            cursor="pointer"
                                            whiteSpace="nowrap"
                                            transition="all 0.25s ease"
                                            bg={isActive ? "black" : "white"}
                                            color={isActive ? "white" : "gray.700"}
                                            border="1px solid"
                                            borderColor={isActive ? "black" : "blackAlpha.100"}
                                            boxShadow={isActive ? "md" : "none"}
                                            _hover={{
                                                bg: isActive ? "gray.800" : "gray.100",
                                                transform: "translateY(-1px)",
                                            }}
                                            onClick={() => setActiveFilter(filter.slug)}
                                        >
                                            <Flex align="center" gap={2}>
                                                <Text>{filter.name}</Text>

                                                <Box
                                                    bg={isActive ? "whiteAlpha.300" : "blackAlpha.100"}
                                                    color={isActive ? "white" : "gray.600"}
                                                    borderRadius="full"
                                                    minW="24px"
                                                    h="24px"
                                                    display="flex"
                                                    alignItems="center"
                                                    justifyContent="center"
                                                    fontSize="xs"
                                                    fontWeight="600"
                                                >
                                                    {filter.count}
                                                </Box>
                                            </Flex>
                                        </Box>
                                    );
                                })}
                            </Flex>
                        </Box>

                        <IconButton
                            aria-label="Scroll filters right"
                            icon={<ChevronRightIcon />}
                            onClick={() => scrollFilters("right")}
                            variant="ghost"
                            borderRadius="full"
                            color="gray.600"
                            _hover={{ bg: "gray.200" }}
                            flexShrink={0}
                        />
                    </Flex>

                    <Box
                        sx={{
                            columnCount: {
                                base: 1,
                                sm: 2,
                                md: 3,
                                lg: 4,
                            },
                            columnGap: {
                                base: "16px",
                                md: "32px",
                            },
                        }}
                    >
                        {filteredPaintings.map((painting, index) => (
                            <MotionBox
                                key={painting._id}
                                mb={{ base: 4, md: 8 }}
                                sx={{
                                    breakInside: "avoid",
                                }}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.25 }}
                                transition={{
                                    duration: 0.6,
                                    delay: index * 0.02,
                                }}
                            >
                                <Box
                                    role="group"
                                    cursor="pointer"
                                    onClick={() =>
                                        navigate(`/painting/${painting._id}`)
                                    }
                                    borderRadius="2xl"
                                    overflow="hidden"
                                    bg="white"
                                    boxShadow="lg"
                                    transition="all 0.35s ease"
                                    _hover={{
                                        transform: "translateY(-8px)",
                                        boxShadow: "2xl",
                                    }}
                                >
                                    {/* IMAGE */}
                                    <Box position="relative" overflow="hidden">
                                        <Box
                                            position="relative"
                                            overflow="hidden"
                                        >
                                            <Image
                                                src={painting.imageUrls?.[0]}
                                                fallbackSrc="https://via.placeholder.com/400"
                                                w="100%"
                                                h="auto"
                                                objectFit="cover"
                                                transition="all 0.6s ease"
                                                _groupHover={{
                                                    transform: "scale(1.09)",
                                                    filter: "brightness(0.75)",
                                                }}
                                            />
                                        </Box>
                                        <Box
                                            position="absolute"
                                            bottom={0}
                                            left={0}
                                            right={0}
                                            opacity={0}
                                            transition="all 0.35s ease"
                                            _groupHover={{ opacity: 1 }}
                                            bg="linear-gradient(to top, rgba(0,0,0,0.78), transparent)"
                                            height="45%"
                                            display="flex"
                                            alignItems="flex-end"
                                            justifyContent="center"
                                            pb={6}
                                        >
                                            <Text
                                                color="white"
                                                fontWeight="500"
                                                fontSize={{ base: "sm", md: "md" }}
                                            >
                                                View Painting →
                                            </Text>
                                        </Box>
                                    </Box>

                                    {/* INFO */}
                                    <Box p={{ base: 3, md: 4 }}>
                                        <Text
                                            fontWeight="600"
                                            fontSize={{ base: "sm", md: "md" }}
                                        >
                                            {highlightText(
                                                painting.title,
                                                stableSearch
                                            )}
                                        </Text>

                                        <Text
                                            fontSize={{ base: "12px", md: "13px" }}
                                            color="gray.500"
                                        >
                                            {highlightText(
                                                painting.artist,
                                                stableSearch
                                            )}
                                        </Text>
                                    </Box>
                                </Box>
                            </MotionBox>
                        ))}
                    </Box>

                    {/* GRID
                    <Grid
                        templateColumns={{
                            base: "1fr",
                            sm: "repeat(2,1fr)",
                            md: "repeat(3,1fr)",
                            lg: "repeat(4,1fr)",
                        }}
                        gap={{ base: 4, md: 8 }}
                    >
                        {filteredPaintings.map((painting, index) => (
                            <MotionBox
                                key={painting._id}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 1 }}
                                viewport={{ once: true, amount: 0.25 }}
                                transition={{
                                    duration: 0.6,
                                    ease: "easeOut",
                                    delay: index * 0.02,
                                }}
                            >
                                
                            </MotionBox>
                        ))}
                    </Grid> */}
                </Container>
            </Box>
        </>
    );
}
