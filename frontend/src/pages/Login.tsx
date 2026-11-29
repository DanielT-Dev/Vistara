
import {
  Box,
  Button,
  Input,
  VStack,
  Heading,
  Text,
  Spinner,
  useToast,
  Checkbox,
  InputGroup,
  InputRightElement,
  Icon,
} from "@chakra-ui/react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { keyframes } from "@emotion/react";
import { FiAlertCircle, FiEye, FiEyeOff } from "react-icons/fi";
import { useAuthForm } from "../hooks/useAuthForm";
import { validateLogin } from "../utils/loginValidation";
import { loginUser } from "../api/userApi";
import { useAppDispatch } from "../hooks/useAppDispatch";
import { login } from "../store/authSlice";

export default function Login() {
  const navigate = useNavigate();
  const toast = useToast();

  const [loggingIn, setLoggingIn] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    email,
    setEmail,
    password,
    setPassword,
    errors,
    setErrors,
  } = useAuthForm();

  const dispatch = useAppDispatch();

  const fadeIn = keyframes`
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  `;

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setLoginError("");

    const normalizedEmail = value.trim();

    if (!normalizedEmail) {
      setErrors((prev) => ({ ...prev, email: "" }));
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    setErrors((prev) => ({
      ...prev,
      email: emailRegex.test(normalizedEmail)
        ? ""
        : "Please enter a valid email address.",
    }));
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setLoginError("");

    if (errors.password) {
      setErrors((prev) => ({
        ...prev,
        password: "",
      }));
    }
  };

  const handleLogin = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loggingIn) return;

    const normalizedEmail = email.trim();
    const result = validateLogin(normalizedEmail, password);

    setLoginError("");
    setErrors(result);

    if (Object.values(result).some(Boolean)) return;

    setLoggingIn(true);

    try {
      const data = await loginUser(
        normalizedEmail,
        password,
        rememberMe
      );

      dispatch(login(data.user));

      toast({
        title: "Login successful",
        status: "success",
        duration: 2000,
        isClosable: true,
      });

      setTimeout(() => navigate("/gallery"), 500);
    } catch (error) {
      setLoginError(
        error instanceof Error
          ? error.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const inputStyles = (hasError: boolean) => ({
    bg: hasError ? "red.50" : "white",
    borderColor: hasError ? "red.400" : "gray.200",
    borderRadius: "xl",
    height: "52px",
    fontSize: "md",
    _hover: {
      borderColor: hasError ? "red.400" : "purple.300",
    },
    _focus: {
      borderColor: hasError ? "red.400" : "purple.400",
      boxShadow: hasError
        ? "0 0 0 2px rgba(245,101,101,0.2)"
        : "0 0 0 2px rgba(159,122,234,0.3)",
    },
  });

  const ErrorMessage = ({ message }: { message: string }) => (
    <Text
      mt={2}
      fontSize="sm"
      color="red.500"
      display="flex"
      alignItems="center"
      gap={1}
      role="alert"
    >
      <Icon as={FiAlertCircle} boxSize={3.5} />
      {message}
    </Text>
  );

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="flex-start"
      justifyContent="center"
      position="relative"
      overflow="hidden"
      bgGradient="linear(to-br, gray.50, purple.50, blue.50)"
      pt={{ base: 12, md: 20 }}
      pb={8}
    >
      {/* Background glow effects */}
      <Box
        position="absolute"
        width="450px"
        height="450px"
        bg="purple.200"
        opacity={0.35}
        filter="blur(120px)"
        top="-150px"
        left="-100px"
      />

      <Box
        position="absolute"
        width="400px"
        height="400px"
        bg="blue.200"
        opacity={0.35}
        filter="blur(120px)"
        bottom="-150px"
        right="-100px"
      />

      {/* Login card */}
      <Box
        width={{ base: "92%", sm: "460px" }}
        p={{ base: 7, sm: 12 }}
        bg="rgba(255,255,255,0.75)"
        backdropFilter="blur(20px)"
        borderRadius="3xl"
        border="1px solid"
        borderColor="gray.200"
        boxShadow="0 20px 60px rgba(0,0,0,0.12)"
      >
        <form onSubmit={handleLogin}>
          <VStack spacing={6} align="stretch">
            <Heading
              textAlign="center"
              fontSize="3xl"
              color="gray.800"
              fontWeight="700"
            >
              Welcome Back
            </Heading>

            <Text textAlign="center" color="gray.500" fontSize="sm">
              Continue your digital museum journey
            </Text>

            {/* Server login error */}
            {loginError && (
              <Box
                p={4}
                bg="red.50"
                border="1px solid"
                borderColor="red.200"
                borderRadius="xl"
              >
                <Text
                  fontSize="sm"
                  color="red.600"
                  display="flex"
                  alignItems="center"
                  gap={2}
                  role="alert"
                >
                  <Icon as={FiAlertCircle} boxSize={4} />
                  {loginError}
                </Text>
              </Box>
            )}

            {/* Email */}
            <Box>
              <InputGroup>
                <Input
                  placeholder="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  {...inputStyles(!!errors.email)}
                />

                {errors.email && (
                  <InputRightElement height="52px">
                    <Icon as={FiAlertCircle} color="red.500" />
                  </InputRightElement>
                )}
              </InputGroup>

              {errors.email && (
                <ErrorMessage message={errors.email} />
              )}
            </Box>

            {/* Password */}
            <Box>
              <InputGroup>
                <Input
                  placeholder="Password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  autoComplete="current-password"
                  aria-invalid={!!errors.password}
                  pr="100px"
                  {...inputStyles(!!errors.password)}
                />

                <InputRightElement width="100px" height="52px">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    color="gray.500"
                    fontSize="xs"
                    onClick={() => setShowPassword(!showPassword)}
                    _hover={{
                      color: "purple.600",
                      bg: "purple.50",
                    }}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    <Icon
                      as={showPassword ? FiEyeOff : FiEye}
                      boxSize={4}
                      mr={1}
                    />
                    {showPassword ? "Hide" : "Show"}
                  </Button>
                </InputRightElement>
              </InputGroup>

              {errors.password && (
                <ErrorMessage message={errors.password} />
              )}
            </Box>

            {/* Remember me */}
            <Box
              px={5}
              py={4}
              bg="rgba(128,90,213,0.045)"
              border="1px solid"
              borderColor={rememberMe ? "purple.200" : "gray.200"}
              borderRadius="xl"
              transition="all 0.2s"
              _hover={{ borderColor: "purple.200" }}
            >
              <VStack align="start" spacing={2}>
                <Checkbox
                  isChecked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  colorScheme="purple"
                  size="lg"
                  fontWeight="600"
                  color="gray.700"
                  spacing={3}
                >
                  Remember me
                </Checkbox>

                <Text fontSize="sm" color="gray.500" pl={8}>
                  Stay signed in on this device.
                </Text>
              </VStack>
            </Box>

            {/* Login button */}
            <Button
              type="submit"
              mt={1}
              height="54px"
              minHeight="54px"
              borderRadius="xl"
              color="white"
              bgGradient="linear(to-r, purple.500, blue.500)"
              isDisabled={loggingIn}
              fontSize="md"
              boxShadow="0 10px 25px rgba(128,90,213,0.25)"
              transition="background 0.25s ease, box-shadow 0.25s ease"
              _hover={{
                boxShadow: "0 15px 35px rgba(128,90,213,0.35)",
              }}
              _disabled={{
                opacity: 0.85,
                cursor: "not-allowed",
              }}
            >
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                width="150px"
              >
                {loggingIn ? (
                  <Box
                    display="flex"
                    alignItems="center"
                    gap={2}
                    animation={`${fadeIn} 0.25s ease`}
                  >
                    <Spinner
                      size="sm"
                      thickness="2px"
                      speed="0.8s"
                      color="white"
                    />
                    Logging in...
                  </Box>
                ) : (
                  <Box animation={`${fadeIn} 0.2s ease`}>
                    Login
                  </Box>
                )}
              </Box>
            </Button>

            <Text textAlign="center" fontSize="sm" color="gray.500">
              No account?{" "}
              <Link
                to="/signup"
                style={{
                  color: "#805AD5",
                  fontWeight: "600",
                }}
              >
                Sign up
              </Link>
            </Text>
          </VStack>
        </form>
      </Box>
    </Box>
  );
}
