
import {
    Box,
    Heading,
    Text,
    VStack,
    HStack,
    Flex,
    Button,
    Spinner,
    Alert,
    AlertIcon,
    Badge,
    SimpleGrid,
    Textarea,
} from "@chakra-ui/react";
import { useState } from "react";
import { askAI } from "../api/aiApi";
import type { AIPromptId, AIRequest } from "../api/aiApi";

interface AIArtAssistantProps {
    paintingId: string;
}

const prompts: {
    id: AIPromptId;
    label: string;
    description: string;
    number: string;
}[] = [
    {
        id: "describe",
        label: "Describe this painting",
        description: "Explore the scene, composition and atmosphere.",
        number: "01",
    },
    {
        id: "style",
        label: "Explore its artistic style",
        description: "Discover techniques and artistic movements.",
        number: "02",
    },
    {
        id: "notice",
        label: "What should I notice?",
        description: "Uncover details you might have overlooked.",
        number: "03",
    },
    {
        id: "symbolism",
        label: "Discover its symbolism",
        description: "Explore hidden meanings and interpretations.",
        number: "04",
    },
];

const MAX_QUESTION_LENGTH = 500;

export default function AIArtAssistant({
    paintingId,
}: AIArtAssistantProps) {
    const [answer, setAnswer] = useState("");
    const [selectedPrompt, setSelectedPrompt] =
        useState<AIPromptId | "custom" | null>(null);
    const [customQuestion, setCustomQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleAskAI = async (
        request: AIRequest,
        selection: AIPromptId | "custom"
    ) => {
        setSelectedPrompt(selection);
        setLoading(true);
        setError("");
        setAnswer("");

        try {
            const result = await askAI(paintingId, request);
            setAnswer(result);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCustomQuestion = () => {
        const question = customQuestion.trim();

        if (!question || loading) return;

        handleAskAI({ question }, "custom");
    };

    const selectedPromptLabel =
        selectedPrompt === "custom"
            ? "Your question"
            : prompts.find((prompt) => prompt.id === selectedPrompt)?.label;

    return (
        <Box
            mt={14}
            position="relative"
            overflow="hidden"
            bg="white"
            border="1px solid"
            borderColor="purple.100"
            borderRadius="3xl"
            boxShadow="0 12px 40px rgba(109, 40, 217, 0.07)"
        >
            <Box
                position="absolute"
                top="-100px"
                right="-80px"
                w="260px"
                h="260px"
                bg="purple.50"
                borderRadius="full"
                filter="blur(65px)"
                opacity={0.9}
                pointerEvents="none"
            />

            <VStack
                align="stretch"
                spacing={7}
                p={{ base: 5, md: 8 }}
                position="relative"
            >
                <Flex
                    justify="space-between"
                    align={{ base: "start", md: "center" }}
                    gap={4}
                    flexWrap="wrap"
                >
                    <HStack spacing={4}>
                        <Flex
                            w="52px"
                            h="52px"
                            borderRadius="2xl"
                            bg="purple.100"
                            color="purple.600"
                            align="center"
                            justify="center"
                            fontSize="2xl"
                            fontWeight="bold"
                        >
                            ✦
                        </Flex>

                        <Box>
                            <Heading
                                fontSize={{ base: "xl", md: "2xl" }}
                                color="gray.800"
                                letterSpacing="-0.5px"
                            >
                                AI Art Assistant
                            </Heading>
                            <Text color="gray.500" fontSize="sm" mt={1}>
                                A deeper perspective on every artwork.
                            </Text>
                        </Box>
                    </HStack>

                    <Badge
                        colorScheme="purple"
                        px={3}
                        py={1.5}
                        borderRadius="full"
                        fontSize="xs"
                        letterSpacing="0.5px"
                    >
                        AI POWERED
                    </Badge>
                </Flex>

                <Box>
                    <Text
                        fontSize="sm"
                        fontWeight="600"
                        color="gray.700"
                        mb={3}
                    >
                        What would you like to explore?
                    </Text>

                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                        {prompts.map((prompt) => {
                            const isSelected =
                                selectedPrompt === prompt.id;

                            return (
                                <Button
                                    key={prompt.id}
                                    variant="outline"
                                    h="auto"
                                    minH="100px"
                                    p={4}
                                    borderRadius="xl"
                                    borderWidth="1px"
                                    borderColor={
                                        isSelected
                                            ? "purple.400"
                                            : "gray.200"
                                    }
                                    bg={isSelected ? "purple.50" : "white"}
                                    justifyContent="flex-start"
                                    textAlign="left"
                                    whiteSpace="normal"
                                    _hover={{
                                        borderColor: "purple.300",
                                        bg: "purple.50",
                                        transform: "translateY(-2px)",
                                        boxShadow:
                                            "0 5px 15px rgba(109, 40, 217, 0.08)",
                                    }}
                                    _active={{
                                        transform: "scale(0.99)",
                                    }}
                                    transition="all 0.2s ease"
                                    isDisabled={loading}
                                    onClick={() =>
                                        handleAskAI(
                                            { promptId: prompt.id },
                                            prompt.id
                                        )
                                    }
                                >
                                    <HStack
                                        spacing={3}
                                        w="100%"
                                        align="center"
                                    >
                                        <Flex
                                            w="38px"
                                            h="38px"
                                            flexShrink={0}
                                            borderRadius="lg"
                                            bg={
                                                isSelected
                                                    ? "purple.200"
                                                    : "purple.50"
                                            }
                                            color="purple.600"
                                            align="center"
                                            justify="center"
                                            fontSize="xs"
                                            fontWeight="700"
                                        >
                                            {prompt.number}
                                        </Flex>

                                        <Box flex="1">
                                            <Text
                                                fontWeight="600"
                                                fontSize="sm"
                                                color="gray.800"
                                            >
                                                {prompt.label}
                                            </Text>
                                            <Text
                                                fontWeight="normal"
                                                fontSize="xs"
                                                color="gray.500"
                                                mt={1}
                                                lineHeight="1.5"
                                            >
                                                {prompt.description}
                                            </Text>
                                        </Box>

                                        <Text
                                            color="purple.400"
                                            fontSize="lg"
                                        >
                                            →
                                        </Text>
                                    </HStack>
                                </Button>
                            );
                        })}
                    </SimpleGrid>
                </Box>

                <Box>
                    <Flex align="center" gap={2} mb={3}>
                        <Box
                            w="28px"
                            h="28px"
                            borderRadius="lg"
                            bg="purple.100"
                            color="purple.600"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                        >
                            ✎
                        </Box>
                        <Text
                            fontSize="sm"
                            fontWeight="600"
                            color="gray.700"
                        >
                            Have your own question?
                        </Text>
                    </Flex>

                    <Textarea
                        value={customQuestion}
                        onChange={(event) =>
                            setCustomQuestion(
                                event.target.value.slice(
                                    0,
                                    MAX_QUESTION_LENGTH
                                )
                            )
                        }
                        placeholder="Ask anything about this painting..."
                        minH="110px"
                        resize="vertical"
                        borderColor="purple.100"
                        borderRadius="xl"
                        _hover={{ borderColor: "purple.300" }}
                        _focus={{
                            borderColor: "purple.400",
                            boxShadow: "0 0 0 1px var(--chakra-colors-purple-400)",
                        }}
                        isDisabled={loading}
                    />

                    <Flex
                        justify="space-between"
                        align="center"
                        mt={2}
                        gap={3}
                    >
                        <Text fontSize="xs" color="gray.400">
                            {customQuestion.length}/{MAX_QUESTION_LENGTH} characters
                        </Text>

                        <Button
                            colorScheme="purple"
                            borderRadius="lg"
                            size="md"
                            px={5}
                            isDisabled={!customQuestion.trim() || loading}
                            isLoading={loading && selectedPrompt === "custom"}
                            loadingText="Thinking..."
                            onClick={handleCustomQuestion}
                        >
                            Ask AI
                        </Button>
                    </Flex>
                </Box>

                {loading && (
                    <Flex
                        align="center"
                        gap={3}
                        p={5}
                        bg="purple.50"
                        borderRadius="xl"
                        border="1px solid"
                        borderColor="purple.100"
                    >
                        <Spinner color="purple.600" size="sm" />
                        <Box>
                            <Text
                                fontWeight="600"
                                fontSize="sm"
                                color="purple.800"
                            >
                                Exploring the artwork...
                            </Text>
                            <Text fontSize="xs" color="purple.600" mt={1}>
                                Your AI art assistant is preparing an answer.
                            </Text>
                        </Box>
                    </Flex>
                )}

                {error && (
                    <Alert
                        status="error"
                        borderRadius="xl"
                        variant="left-accent"
                    >
                        <AlertIcon />
                        {error}
                    </Alert>
                )}

                {answer && !loading && (
                    <Box
                        borderRadius="2xl"
                        overflow="hidden"
                        border="1px solid"
                        borderColor="purple.100"
                        boxShadow="sm"
                    >
                        <Flex
                            bg="purple.50"
                            px={{ base: 4, md: 6 }}
                            py={4}
                            align="center"
                            justify="space-between"
                            gap={3}
                        >
                            <HStack spacing={3}>
                                <Flex
                                    w="36px"
                                    h="36px"
                                    bg="purple.100"
                                    color="purple.600"
                                    borderRadius="lg"
                                    align="center"
                                    justify="center"
                                    fontSize="lg"
                                >
                                    ✦
                                </Flex>

                                <Box>
                                    <Text
                                        fontWeight="700"
                                        fontSize="sm"
                                        color="purple.900"
                                    >
                                        AI Insights
                                    </Text>
                                    <Text
                                        fontSize="xs"
                                        color="purple.600"
                                    >
                                        {selectedPromptLabel}
                                    </Text>
                                </Box>
                            </HStack>

                            <Badge
                                colorScheme="purple"
                                borderRadius="full"
                                px={2}
                                py={1}
                            >
                                GENERATED
                            </Badge>
                        </Flex>

                        <Box
                            px={{ base: 4, md: 6 }}
                            py={{ base: 5, md: 6 }}
                            bg="white"
                        >
                            <Text
                                color="gray.700"
                                lineHeight="1.9"
                                fontSize="sm"
                                whiteSpace="pre-wrap"
                            >
                                {answer}
                            </Text>

                            <Flex
                                justify="flex-end"
                                mt={5}
                                pt={4}
                                borderTop="1px solid"
                                borderColor="gray.100"
                            >
                                <Text
                                    fontSize="xs"
                                    color="gray.400"
                                    fontStyle="italic"
                                >
                                    AI-generated content · Explore your own interpretation too.
                                </Text>
                            </Flex>
                        </Box>
                    </Box>
                )}
            </VStack>
        </Box>
    );
}
