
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
    Collapse,
    Avatar,
    Divider,
    IconButton,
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

type Interpretation = {
    id: number;
    author: string;
    date: string;
    content: string;
};

const mockInterpretations: Interpretation[] = [
    {
        id: 1,
        author: "Alex Morgan",
        date: "December 18, 2026",
        content:
            "What I find most fascinating about this painting is the contrast between light and darkness. It almost feels like the artist is trying to capture a conflict between two different emotional states.",
    },
    {
        id: 2,
        author: "Sophie Laurent",
        date: "December 15, 2026",
        content:
            "I personally interpret this as a reflection on the passage of time. There is something strangely nostalgic about the composition, almost as if we're looking at a memory rather than a real moment.",
    },
    {
        id: 3,
        author: "James Wilson",
        date: "December 12, 2026",
        content:
            "The details are incredible. I think the beauty of this artwork lies in how much it leaves open to interpretation. Different people could probably see completely different stories here.",
    },
];

export default function PaintingDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [painting, setPainting] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [question, setQuestion] = useState("");
    const [aiMessage, setAiMessage] = useState("");

    const [showInterpretations, setShowInterpretations] = useState(true);
    const [interpretation, setInterpretation] = useState("");
    const [interpretations, setInterpretations] =
        useState<Interpretation[]>(mockInterpretations);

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

    const handleSubmitInterpretation = () => {
        if (!interpretation.trim()) return;

        const newInterpretation: Interpretation = {
            id: Date.now(),
            author: "You",
            date: new Date().toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
            }),
            content: interpretation.trim(),
        };

        setInterpretations((previous) => [
            newInterpretation,
            ...previous,
        ]);

        setInterpretation("");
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
                                        onClick={handleAskAI}
                                        isDisabled={!question.trim()}
                                    >
                                        Ask AI →
                                    </Button>
                                </Flex>
                            </Box>

                            {aiMessage && (
                                <Box
                                    p={4}
                                    bg="purple.50"
                                    borderRadius="xl"
                                    border="1px solid"
                                    borderColor="purple.100"
                                >
                                    <Text
                                        fontWeight="600"
                                        fontSize="sm"
                                        color="purple.700"
                                        mb={2}
                                    >
                                        AI Art Assistant
                                    </Text>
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

                {/* COMMUNITY INTERPRETATIONS */}
                <Box mt={20}>
                    <Divider mb={8} borderColor="gray.200" />

                    <Flex
                        justify="space-between"
                        align="center"
                        gap={4}
                        flexWrap="wrap"
                    >
                        <Box>
                            <Heading fontSize="2xl">
                                Community Interpretations
                            </Heading>

                            <Text
                                color="gray.500"
                                mt={2}
                                fontSize="sm"
                            >
                                Every artwork tells a different story to everyone.
                                Share yours.
                            </Text>

                            <Text
                                color="gray.400"
                                fontSize="xs"
                                mt={2}
                            >
                                {interpretations.length} interpretations
                            </Text>
                        </Box>

                        <Button
                            variant="outline"
                            colorScheme="gray"
                            borderRadius="full"
                            onClick={() =>
                                setShowInterpretations((previous) => !previous)
                            }
                        >
                            {showInterpretations
                                ? "Hide discussions ↑"
                                : "Show discussions ↓"}
                        </Button>
                    </Flex>

                    <Collapse in={showInterpretations} animateOpacity>
                        <VStack
                            align="stretch"
                            spacing={6}
                            mt={8}
                        >
                            {/* SUBMIT INTERPRETATION */}
                            <Box
                                bg="white"
                                border="1px solid"
                                borderColor="gray.200"
                                borderRadius="2xl"
                                p={{ base: 5, md: 6 }}
                                boxShadow="sm"
                            >
                                <Heading fontSize="lg" mb={2}>
                                    What's your interpretation?
                                </Heading>

                                <Text
                                    color="gray.500"
                                    fontSize="sm"
                                    mb={4}
                                >
                                    Share your thoughts, emotions, or the
                                    meaning you see behind this artwork.
                                </Text>

                                <Textarea
                                    value={interpretation}
                                    onChange={(e) =>
                                        setInterpretation(e.target.value)
                                    }
                                    placeholder="I think this painting represents..."
                                    minH="120px"
                                    resize="vertical"
                                    borderRadius="xl"
                                    bg="gray.50"
                                    borderColor="gray.200"
                                    _focus={{
                                        borderColor: "gray.400",
                                        bg: "white",
                                    }}
                                />

                                <Flex
                                    justify="flex-end"
                                    mt={3}
                                >
                                    <Button
                                        bg="gray.900"
                                        color="white"
                                        borderRadius="full"
                                        px={6}
                                        _hover={{
                                            bg: "gray.700",
                                        }}
                                        isDisabled={!interpretation.trim()}
                                        onClick={handleSubmitInterpretation}
                                    >
                                        Share interpretation →
                                    </Button>
                                </Flex>
                            </Box>

                            {/* PUBLIC INTERPRETATIONS */}
                            <VStack align="stretch" spacing={4}>
                                {interpretations.map((item) => (
                                    <Box
                                        key={item.id}
                                        bg="white"
                                        border="1px solid"
                                        borderColor="gray.100"
                                        borderRadius="xl"
                                        p={{ base: 4, md: 6 }}
                                    >
                                        <HStack
                                            align="start"
                                            spacing={3}
                                        >
                                            <Avatar
                                                name={item.author}
                                                size="md"
                                                bg="gray.200"
                                                color="gray.700"
                                            />

                                            <Box flex="1">
                                                <Flex
                                                    justify="space-between"
                                                    align="center"
                                                    gap={2}
                                                    flexWrap="wrap"
                                                >
                                                    <Text
                                                        fontWeight="600"
                                                        fontSize="sm"
                                                    >
                                                        {item.author}
                                                    </Text>

                                                    <Text
                                                        color="gray.400"
                                                        fontSize="xs"
                                                    >
                                                        {item.date}
                                                    </Text>
                                                </Flex>

                                                <Text
                                                    color="gray.700"
                                                    lineHeight="1.8"
                                                    mt={3}
                                                    fontSize="sm"
                                                >
                                                    {item.content}
                                                </Text>
                                            </Box>
                                        </HStack>
                                    </Box>
                                ))}
                            </VStack>
                        </VStack>
                    </Collapse>
                </Box>

            </Container>
        </Box>
    );
}
