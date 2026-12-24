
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
    AlertDialog,
    AlertDialogBody,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogContent,
    AlertDialogOverlay,
    IconButton,
} from "@chakra-ui/react";
import {
    EditIcon,
    DeleteIcon,
    CheckIcon,
    CloseIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
} from "@chakra-ui/icons";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { getPaintingById } from "../api/paintingApi";
import {
    getInterpretationsByPainting,
    createInterpretation,
    updateInterpretation,
    deleteInterpretation,
} from "../api/interpretationApi";
import type { Interpretation } from "../api/interpretationApi";
import { useAppSelector } from "../hooks/useAppDispatch";

const MotionBox = motion.create(Box);
const INTERPRETATIONS_PER_PAGE = 4;

const suggestedPrompts = [
    "Describe this painting",
    "Explain its artistic style",
    "What should I notice?",
    "Tell me about its symbolism",
];

const avatarColors = [
    { bg: "#E11D48", color: "#FFFFFF" },
    { bg: "#2563EB", color: "#FFFFFF" },
    { bg: "#059669", color: "#FFFFFF" },
    { bg: "#9333EA", color: "#FFFFFF" },
    { bg: "#D97706", color: "#FFFFFF" },
    { bg: "#0891B2", color: "#FFFFFF" },
    { bg: "#4F46E5", color: "#FFFFFF" },
    { bg: "#65A30D", color: "#FFFFFF" },
    { bg: "#C026D3", color: "#FFFFFF" },
    { bg: "#475569", color: "#FFFFFF" },
];

const getAvatarColors = (username: string) => {
    const hash = username
        .split("")
        .reduce((acc, char) => acc + char.charCodeAt(0), 0);

    return avatarColors[hash % avatarColors.length];
};

export default function PaintingDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const user = useAppSelector((state) => state.auth.user);
    const isAuthenticated = useAppSelector(
        (state) => state.auth.isAuthenticated
    );

    const [painting, setPainting] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [question, setQuestion] = useState("");
    const [aiMessage, setAiMessage] = useState("");

    const [showInterpretations, setShowInterpretations] = useState(true);
    const [interpretation, setInterpretation] = useState("");
    const [interpretations, setInterpretations] = useState<Interpretation[]>([]);
    const [interpretationsLoading, setInterpretationsLoading] = useState(true);
    const [interpretationSubmitting, setInterpretationSubmitting] = useState(false);
    const [interpretationError, setInterpretationError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);

    const [editingInterpretationId, setEditingInterpretationId] =
        useState<string | null>(null);
    const [editingContent, setEditingContent] = useState("");
    const [updatingInterpretation, setUpdatingInterpretation] = useState(false);

    const [selectedInterpretation, setSelectedInterpretation] =
        useState<Interpretation | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deletingInterpretation, setDeletingInterpretation] = useState(false);

    const cancelRef = useRef<HTMLButtonElement>(null);

    const totalPages = Math.ceil(
        interpretations.length / INTERPRETATIONS_PER_PAGE
    );

    // Prioritize the logged-in user's interpretations, then sort by newest.
    const sortedInterpretations = [...interpretations].sort((a, b) => {
        const aIsOwner = user?.id === a.author._id;
        const bIsOwner = user?.id === b.author._id;

        if (aIsOwner !== bIsOwner) {
            return aIsOwner ? -1 : 1;
        }

        return (
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );
    });

    const paginatedInterpretations = sortedInterpretations.slice(
        (currentPage - 1) * INTERPRETATIONS_PER_PAGE,
        currentPage * INTERPRETATIONS_PER_PAGE
    );

    // LOAD PAINTING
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

    // LOAD COMMUNITY INTERPRETATIONS
    useEffect(() => {
        if (!id) return;

        let cancelled = false;

        async function loadInterpretations() {
            setInterpretationsLoading(true);
            setInterpretationError("");
            setCurrentPage(1);

            try {
                const data = await getInterpretationsByPainting(id!);

                if (!cancelled) {
                    setInterpretations(data);
                }
            } catch (error) {
                console.error("Failed to load interpretations:", error);

                if (!cancelled) {
                    setInterpretationError(
                        "Failed to load community interpretations."
                    );
                }
            } finally {
                if (!cancelled) {
                    setInterpretationsLoading(false);
                }
            }
        }

        loadInterpretations();

        return () => {
            cancelled = true;
        };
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

    // SUBMIT COMMUNITY INTERPRETATION
    const handleSubmitInterpretation = async () => {
        if (!id || !interpretation.trim() || !isAuthenticated) return;

        setInterpretationSubmitting(true);
        setInterpretationError("");

        try {
            const created = await createInterpretation(
                id,
                interpretation.trim()
            );

            setInterpretations((previous) => [created, ...previous]);
            setCurrentPage(1);
            setInterpretation("");
        } catch (error) {
            console.error("Failed to submit interpretation:", error);

            setInterpretationError(
                error instanceof Error
                    ? error.message
                    : "Failed to submit interpretation."
            );
        } finally {
            setInterpretationSubmitting(false);
        }
    };

    // START EDITING
    const handleStartEditing = (item: Interpretation) => {
        setEditingInterpretationId(item._id);
        setEditingContent(item.content);
        setInterpretationError("");
    };

    // CANCEL EDITING
    const handleCancelEditing = () => {
        if (updatingInterpretation) return;

        setEditingInterpretationId(null);
        setEditingContent("");
    };

    // SAVE EDITED INTERPRETATION
    const handleSaveEditing = async (id: string) => {
        if (!editingContent.trim() || editingContent.length > 1000) return;

        setUpdatingInterpretation(true);
        setInterpretationError("");

        try {
            const updated = await updateInterpretation(
                id,
                editingContent.trim()
            );

            setInterpretations((previous) =>
                previous.map((item) =>
                    item._id === id ? updated : item
                )
            );

            setEditingInterpretationId(null);
            setEditingContent("");
        } catch (error) {
            console.error("Failed to update interpretation:", error);

            setInterpretationError(
                error instanceof Error
                    ? error.message
                    : "Failed to update interpretation."
            );
        } finally {
            setUpdatingInterpretation(false);
        }
    };

    // OPEN DELETE CONFIRMATION
    const handleOpenDeleteDialog = (item: Interpretation) => {
        setSelectedInterpretation(item);
        setDeleteDialogOpen(true);
    };

    // CLOSE DELETE CONFIRMATION
    const handleCloseDeleteDialog = () => {
        if (deletingInterpretation) return;

        setDeleteDialogOpen(false);
        setSelectedInterpretation(null);
    };

    // CONFIRM DELETE COMMUNITY INTERPRETATION
    const handleConfirmDeleteInterpretation = async () => {
        if (!selectedInterpretation) return;

        setDeletingInterpretation(true);
        setInterpretationError("");

        try {
            await deleteInterpretation(selectedInterpretation._id);

            const remainingCount = interpretations.length - 1;
            const newTotalPages = Math.ceil(
                remainingCount / INTERPRETATIONS_PER_PAGE
            );

            setInterpretations((previous) =>
                previous.filter(
                    (item) => item._id !== selectedInterpretation._id
                )
            );

            setCurrentPage((previous) =>
                Math.min(previous, Math.max(1, newTotalPages))
            );

            if (editingInterpretationId === selectedInterpretation._id) {
                setEditingInterpretationId(null);
                setEditingContent("");
            }

            setDeleteDialogOpen(false);
            setSelectedInterpretation(null);
        } catch (error) {
            console.error("Failed to delete interpretation:", error);

            setInterpretationError(
                error instanceof Error
                    ? error.message
                    : "Failed to delete interpretation."
            );
        } finally {
            setDeletingInterpretation(false);
        }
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
                                {interpretations.length}{" "}
                                {interpretations.length === 1
                                    ? "interpretation"
                                    : "interpretations"}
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
                            {isAuthenticated && (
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
                                        maxLength={1000}
                                        resize="vertical"
                                        borderRadius="xl"
                                        bg="gray.50"
                                        borderColor="gray.200"
                                        _focus={{
                                            borderColor: "gray.400",
                                            bg: "white",
                                        }}
                                    />

                                    <Text
                                        fontSize="xs"
                                        color="gray.400"
                                        textAlign="right"
                                        mt={1}
                                    >
                                        {interpretation.length}/1000
                                    </Text>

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
                                            isDisabled={
                                                !interpretation.trim() ||
                                                interpretationSubmitting ||
                                                interpretation.length > 1000
                                            }
                                            isLoading={interpretationSubmitting}
                                            onClick={handleSubmitInterpretation}
                                        >
                                            Share interpretation →
                                        </Button>
                                    </Flex>
                                </Box>
                            )}

                            {/* INTERPRETATION ERRORS */}
                            {interpretationError && (
                                <Text color="red.500" fontSize="sm">
                                    {interpretationError}
                                </Text>
                            )}

                            {/* PUBLIC INTERPRETATIONS */}
                            <VStack align="stretch" spacing={4}>
                                {interpretationsLoading ? (
                                    <Text color="gray.500">
                                        Loading interpretations...
                                    </Text>
                                ) : interpretations.length === 0 ? (
                                    <Text color="gray.500">
                                        No interpretations yet. Be the first
                                        to share your thoughts!
                                    </Text>
                                ) : (
                                    paginatedInterpretations.map((item) => {
                                        const isOwner =
                                            user?.id === item.author._id;
                                        const isEditing =
                                            editingInterpretationId === item._id;

                                        return (
                                            <Box
                                                key={item._id}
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
                                                        name={item.author.username}
                                                        size="md"
                                                        bg={getAvatarColors(item.author.username).bg}
                                                        color={getAvatarColors(item.author.username).color}
                                                        fontWeight="600"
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
                                                                {item.author.username}
                                                            </Text>

                                                            <HStack spacing={3}>
                                                                <Text
                                                                    color="gray.400"
                                                                    fontSize="xs"
                                                                >
                                                                    {new Date(
                                                                        item.updatedAt
                                                                    ).toLocaleDateString(
                                                                        "en-US",
                                                                        {
                                                                            month: "long",
                                                                            day: "numeric",
                                                                            year: "numeric",
                                                                        }
                                                                    )}
                                                                    {item.updatedAt !==
                                                                        item.createdAt &&
                                                                        " · Edited"}
                                                                </Text>

                                                                {isOwner &&
                                                                    !isEditing && (
                                                                        <HStack spacing={1}>
                                                                            <IconButton
                                                                                aria-label="Edit interpretation"
                                                                                icon={<EditIcon />}
                                                                                size="sm"
                                                                                variant="ghost"
                                                                                colorScheme="blue"
                                                                                onClick={() =>
                                                                                    handleStartEditing(
                                                                                        item
                                                                                    )
                                                                                }
                                                                            />

                                                                            <IconButton
                                                                                aria-label="Delete interpretation"
                                                                                icon={<DeleteIcon />}
                                                                                size="sm"
                                                                                variant="ghost"
                                                                                colorScheme="red"
                                                                                onClick={() =>
                                                                                    handleOpenDeleteDialog(
                                                                                        item
                                                                                    )
                                                                                }
                                                                            />
                                                                        </HStack>
                                                                    )}
                                                            </HStack>
                                                        </Flex>

                                                        {isEditing ? (
                                                            <Box mt={3}>
                                                                <Textarea
                                                                    value={editingContent}
                                                                    onChange={(e) =>
                                                                        setEditingContent(
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    maxLength={1000}
                                                                    minH="120px"
                                                                    resize="vertical"
                                                                    borderRadius="lg"
                                                                />

                                                                <Text
                                                                    fontSize="xs"
                                                                    color="gray.400"
                                                                    textAlign="right"
                                                                    mt={1}
                                                                >
                                                                    {editingContent.length}/1000
                                                                </Text>

                                                                <Flex
                                                                    justify="flex-end"
                                                                    gap={2}
                                                                    mt={3}
                                                                >
                                                                    <Button
                                                                        size="sm"
                                                                        variant="ghost"
                                                                        leftIcon={<CloseIcon />}
                                                                        onClick={handleCancelEditing}
                                                                        isDisabled={updatingInterpretation}
                                                                    >
                                                                        Cancel
                                                                    </Button>

                                                                    <Button
                                                                        size="sm"
                                                                        colorScheme="blue"
                                                                        leftIcon={<CheckIcon />}
                                                                        onClick={() =>
                                                                            handleSaveEditing(
                                                                                item._id
                                                                            )
                                                                        }
                                                                        isLoading={updatingInterpretation}
                                                                        isDisabled={
                                                                            !editingContent.trim() ||
                                                                            editingContent.length > 1000
                                                                        }
                                                                    >
                                                                        Save changes
                                                                    </Button>
                                                                </Flex>
                                                            </Box>
                                                        ) : (
                                                            <Text
                                                                color="gray.700"
                                                                lineHeight="1.8"
                                                                mt={3}
                                                                fontSize="sm"
                                                                whiteSpace="pre-wrap"
                                                            >
                                                                {item.content}
                                                            </Text>
                                                        )}
                                                    </Box>
                                                </HStack>
                                            </Box>
                                        );
                                    })
                                )}
                            </VStack>

                            {/* PAGINATION */}
                            {!interpretationsLoading && (
                                <Flex
                                    justify="center"
                                    align="center"
                                    gap={4}
                                    mt={2}
                                >
                                    <IconButton
                                        aria-label="Previous page"
                                        icon={<ChevronLeftIcon />}
                                        variant="outline"
                                        size="sm"
                                        borderRadius="full"
                                        isDisabled={currentPage <= 1 || totalPages === 0}
                                        onClick={() =>
                                            setCurrentPage((previous) => Math.max(1, previous - 1))
                                        }
                                    />

                                    <Text fontSize="sm" color="gray.600">
                                        Page {currentPage} of {Math.max(1, totalPages)}
                                    </Text>

                                    <IconButton
                                        aria-label="Next page"
                                        icon={<ChevronRightIcon />}
                                        variant="outline"
                                        size="sm"
                                        borderRadius="full"
                                        isDisabled={currentPage >= totalPages || totalPages === 0}
                                        onClick={() =>
                                            setCurrentPage((previous) =>
                                                Math.min(totalPages, previous + 1)
                                            )
                                        }
                                    />
                                </Flex>
                            )}
                        </VStack>
                    </Collapse>
                </Box>
            </Container>

            {/* DELETE CONFIRMATION DIALOG */}
            <AlertDialog
                isOpen={deleteDialogOpen}
                leastDestructiveRef={cancelRef}
                onClose={handleCloseDeleteDialog}
                isCentered
            >
                <AlertDialogOverlay>
                    <AlertDialogContent borderRadius="xl">
                        <AlertDialogHeader fontSize="lg" fontWeight="600">
                            Delete interpretation?
                        </AlertDialogHeader>

                        <AlertDialogBody color="gray.600">
                            Are you sure you want to delete this interpretation?
                            This action cannot be undone.
                        </AlertDialogBody>

                        <AlertDialogFooter gap={3}>
                            <Button
                                ref={cancelRef}
                                variant="outline"
                                onClick={handleCloseDeleteDialog}
                                isDisabled={deletingInterpretation}
                            >
                                Cancel
                            </Button>

                            <Button
                                colorScheme="red"
                                onClick={handleConfirmDeleteInterpretation}
                                isLoading={deletingInterpretation}
                                loadingText="Deleting"
                            >
                                Delete
                            </Button>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialogOverlay>
            </AlertDialog>
        </Box>
    );
}
