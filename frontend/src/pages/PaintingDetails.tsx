
import {
    Box,
    Container,
    Heading,
    Text,
    Image,
    VStack,
    HStack,
    Grid,
    Button,
    Textarea,
    Flex,
} from "@chakra-ui/react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { getPaintingById } from "../api/paintingApi";

const MotionBox = motion.create(Box);

const suggestedPrompts = [
    "Describe this painting",
    "Explain its artistic style",
    "What should I notice?",
    "Tell me about its symbolism",
];

export default function PaintingDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [painting, setPainting] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [question, setQuestion] = useState("");
    const [aiMessage, setAiMessage] = useState("");

    useEffect(() => {
        async function load() {
            if (!id) return;

            try {
                const data = await getPaintingById(id);
                setPainting(data);
            } catch (error) {
                console.error("Failed to load painting:", error);
                setPainting(null);
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [id]);

    const handlePromptClick = (prompt: string) => {
        setQuestion(prompt);
        setAiMessage("");
    };

    const handleAskAI = () => {
        if (!question.trim()) return;

        setAiMessage(
            "The AI Art Assistant is coming soon. You'll be able to explore this painting and ask questions about it here."
        );
    };

    if (loading) {
        return (
            <Box pt="120px" textAlign="center">
                Loading...
            </Box>
        );
    }

    if (!painting) {
        return (
            <Box pt="120px" textAlign="center">
                Painting not found
            </Box>
        );
    }

    return (
        <Box bg="#fafafa" minH="100vh" pt="100px" pb={20}>
            <Container maxW="1100px">

                {/* BACK */}
                <Text
                    mb={6}
                    cursor="pointer"
                    onClick={() => navigate("/gallery")}
                    opacity={0.6}
                    _hover={{ opacity: 1 }}
                >
                    ← Back to Gallery
                </Text>

                {/* IMAGE */}
                <MotionBox
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Box
                        w="100%"
                        h={{ base: "300px", md: "500px" }}
                        bg="gray.100"
                        borderRadius="2xl"
                        overflow="hidden"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        boxShadow="xl"
                    >
                        <Image
                            src={painting.imageUrls?.[0]}
                            w="100%"
                            h="100%"
                            objectFit="contain"
                            objectPosition="center"
                        />
                    </Box>
                </MotionBox>

                {/* INFO */}
                <VStack align="start" mt={10} spacing={4}>
                    <Heading fontSize={{ base: "2xl", md: "4xl" }}>
                        {painting.title}
                    </Heading>

                    <HStack
                        spacing={6}
                        color="gray.600"
                        flexWrap="wrap"
                    >
                        <Text>{painting.artist}</Text>
                        <Text>•</Text>
                        <Text>{painting.year}</Text>
                        <Text>•</Text>
                        <Text>{painting.medium}</Text>
                    </HStack>

                    <Text
                        color="gray.700"
                        maxW="700px"
                        lineHeight="1.8"
                        whiteSpace="pre-line"
                    >
                        {painting.description}
                    </Text>
                </VStack>

                {/* AI ART ASSISTANT */}
                <MotionBox
                    mt={14}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                >
                    <Box
                        position="relative"
                        overflow="hidden"
                        borderRadius="2xl"
                        bg="white"
                        border="1px solid"
                        borderColor="purple.100"
                        boxShadow="lg"
                        p={{ base: 5, md: 8 }}
                    >
                        {/* Decorative background */}
                        <Box
                            position="absolute"
                            top="-100px"
                            right="-80px"
                            w="260px"
                            h="260px"
                            borderRadius="full"
                            bg="purple.50"
                            filter="blur(50px)"
                            pointerEvents="none"
                        />

                        <VStack
                            align="stretch"
                            spacing={6}
                            position="relative"
                        >
                            {/* HEADER */}
                            <Flex
                                align={{ base: "start", md: "center" }}
                                justify="space-between"
                                gap={4}
                                flexWrap="wrap"
                            >
                                <HStack spacing={3}>
                                    <Flex
                                        w="46px"
                                        h="46px"
                                        borderRadius="xl"
                                        bg="purple.100"
                                        color="purple.600"
                                        align="center"
                                        justify="center"
                                        fontSize="2xl"
                                    >
                                        ✦
                                    </Flex>

                                    <Box>
                                        <Heading fontSize="xl">
                                            AI Art Assistant
                                        </Heading>

                                        <Text
                                            fontSize="sm"
                                            color="gray.500"
                                            mt={1}
                                        >
                                            Discover more about this artwork
                                        </Text>
                                    </Box>
                                </HStack>

                                <Box
                                    px={3}
                                    py={1}
                                    borderRadius="full"
                                    bg="purple.50"
                                    color="purple.600"
                                    fontSize="xs"
                                    fontWeight="600"
                                >
                                    COMING SOON
                                </Box>
                            </Flex>

                            <Text
                                color="gray.600"
                                lineHeight="1.7"
                                maxW="750px"
                            >
                                Curious about the story behind this painting?
                                Explore its artistic style, symbolism, historical
                                context, or simply ask anything that comes to mind.
                            </Text>

                            {/* SUGGESTED PROMPTS */}
                            <Box>
                                <Text
                                    fontSize="sm"
                                    fontWeight="600"
                                    color="gray.700"
                                    mb={3}
                                >
                                    Start exploring
                                </Text>

                                <Flex gap={2} wrap="wrap">
                                    {suggestedPrompts.map((prompt) => (
                                        <Button
                                            key={prompt}
                                            size="sm"
                                            variant="outline"
                                            borderRadius="full"
                                            borderColor="purple.200"
                                            color="purple.700"
                                            bg="white"
                                            fontWeight="500"
                                            _hover={{
                                                bg: "purple.50",
                                                borderColor: "purple.400",
                                            }}
                                            onClick={() =>
                                                handlePromptClick(prompt)
                                            }
                                        >
                                            {prompt}
                                        </Button>
                                    ))}
                                </Flex>
                            </Box>

                            {/* QUESTION INPUT */}
                            <Box>
                                <Textarea
                                    value={question}
                                    onChange={(e) => {
                                        setQuestion(e.target.value);
                                        setAiMessage("");
                                    }}
                                    placeholder="Ask a question about this painting..."
                                    resize="vertical"
                                    minH="110px"
                                    bg="gray.50"
                                    borderColor="gray.200"
                                    borderRadius="xl"
                                    _hover={{
                                        borderColor: "purple.300",
                                    }}
                                    _focus={{
                                        borderColor: "purple.400",
                                        boxShadow: "0 0 0 1px var(--chakra-colors-purple-400)",
                                        bg: "white",
                                    }}
                                />

                                <Flex
                                    justify="space-between"
                                    align="center"
                                    mt={3}
                                    gap={3}
                                    flexWrap="wrap"
                                >
                                    <Text
                                        fontSize="xs"
                                        color="gray.400"
                                    >
                                        AI-powered artwork exploration
                                    </Text>

                                    <Button
                                        colorScheme="purple"
                                        borderRadius="full"
                                        px={6}
                                        rightIcon={<Text>→</Text>}
                                        isDisabled={!question.trim()}
                                        onClick={handleAskAI}
                                    >
                                        Ask AI
                                    </Button>
                                </Flex>
                            </Box>

                            {/* PLACEHOLDER RESPONSE */}
                            {aiMessage && (
                                <Box
                                    p={4}
                                    bg="purple.50"
                                    borderRadius="xl"
                                    border="1px solid"
                                    borderColor="purple.100"
                                >
                                    <HStack mb={2} color="purple.700">
                                        <Text fontWeight="600" fontSize="sm">
                                            AI Art Assistant
                                        </Text>
                                    </HStack>

                                    <Text
                                        fontSize="sm"
                                        color="gray.700"
                                        lineHeight="1.7"
                                    >
                                        {aiMessage}
                                    </Text>
                                </Box>
                            )}
                        </VStack>
                    </Box>
                </MotionBox>

                {/* RELATED WORKS */}
                <Box mt={16}>
                    <Heading fontSize="xl" mb={6}>
                        Related Works
                    </Heading>

                    <Grid
                        templateColumns={{
                            base: "repeat(1, 1fr)",
                            sm: "repeat(2, 1fr)",
                            md: "repeat(3, 1fr)",
                        }}
                        gap={6}
                    >
                        {painting.relatedPaintings?.length ? (
                            painting.relatedPaintings
                                .slice()
                                .sort(
                                    (a: any, b: any) =>
                                        b.score - a.score
                                )
                                .slice(0, 6)
                                .map((p: any, i: number) => (
                                    <Box
                                        key={p._id || i}
                                        cursor="pointer"
                                        onClick={() =>
                                            navigate(`/painting/${p._id}`)
                                        }
                                        _hover={{
                                            transform: "scale(1.02)",
                                        }}
                                        transition="0.2s ease"
                                    >
                                        <Image
                                            src={p.imageUrls?.[0]}
                                            h="180px"
                                            w="100%"
                                            objectFit="cover"
                                            borderRadius="xl"
                                            fallbackSrc="https://via.placeholder.com/400x300?text=No+Image"
                                        />

                                        <Text mt={2} fontWeight="500">
                                            {p.title}
                                        </Text>
                                    </Box>
                                ))
                        ) : (
                            <Text color="gray.500">
                                No related paintings yet
                            </Text>
                        )}
                    </Grid>
                </Box>

            </Container>
        </Box>
    );
}
