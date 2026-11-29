
import {
  Box,
  Button,
  Input,
  VStack,
  Heading,
  Text,
  Spinner,
  useToast,
  InputGroup,
  InputRightElement,
  Icon,
} from "@chakra-ui/react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { keyframes } from "@emotion/react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiCircle,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

import { createUser } from "../api/userApi";

export default function SignUp() {
  const navigate = useNavigate();
  const toast = useToast();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [signupError, setSignupError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const fadeIn = keyframes`
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  `;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const passwordRequirements = {
    minLength: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const isPasswordValid = Object.values(passwordRequirements).every(Boolean);

  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!username.trim()) {
      newErrors.username = "Username is required";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!isPasswordValid) {
      newErrors.password = "Please meet all password requirements.";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    return newErrors;
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    setSignupError("");

    setErrors((prev) => ({
      ...prev,
      username: "",
    }));
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setSignupError("");

    const normalizedEmail = value.trim();

    setErrors((prev) => ({
      ...prev,
      email: !normalizedEmail
        ? ""
        : emailRegex.test(normalizedEmail)
          ? ""
          : "Please enter a valid email address.",
    }));
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setSignupError("");

    setErrors((prev) => ({
      ...prev,
      password: "",
      confirmPassword: "",
    }));
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    setSignupError("");

    setErrors((prev) => ({
      ...prev,
      confirmPassword: "",
    }));
  };

  const handleSignUp = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    const validationErrors = validateForm();

    setErrors(validationErrors);
    setSignupError("");

    if (Object.values(validationErrors).some(Boolean)) return;

    setLoading(true);

    try {
      const user = await createUser(
        username.trim(),
        email.trim(),
        password
      );

      toast({
        title: "Account created",
        description: `Welcome ${user.username}!`,
        status: "success",
        duration: 2000,
        isClosable: true,
      });

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (error) {
      setSignupError(
        error instanceof Error
          ? error.message
          : "Account creation failed. Please try again."
      );
    } finally {
      setLoading(false);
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

  const PasswordRequirement = ({
    met,
    children,
  }: {
    met: boolean;
    children: React.ReactNode;
  }) => (
    <Text
      fontSize="xs"
      color={met ? "green.600" : "gray.500"}
      display="flex"
      alignItems="center"
      gap={2}
    >
      <Icon as={met ? FiCheckCircle : FiCircle} boxSize={3.5} />
      {children}
    </Text>
  );

  const confirmPasswordMessage = !confirmPassword
    ? errors.confirmPassword
    : passwordsMatch
      ? ""
      : "Passwords do not match.";

  const confirmPasswordHasError = Boolean(confirmPasswordMessage);

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="flex-start"
      justifyContent="center"
      position="relative"
      overflow="hidden"
      bgGradient="linear(to-br, gray.50, purple.50, blue.50)"
      pt={{ base: 8, md: 12 }}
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

      {/* Signup card */}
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
        <form onSubmit={handleSignUp}>
          <VStack spacing={5} align="stretch">
            <Heading
              textAlign="center"
              fontSize="3xl"
              color="gray.800"
              fontWeight="700"
            >
              Create Account
            </Heading>

            <Text textAlign="center" color="gray.500" fontSize="sm">
              Join the digital museum experience
            </Text>

            {/* Server signup error */}
            {signupError && (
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
                  {signupError}
                </Text>
              </Box>
            )}

            {/* Username */}
            <Box>
              <InputGroup>
                <Input
                  placeholder="Username"
                  value={username}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  autoComplete="username"
                  aria-invalid={!!errors.username}
                  {...inputStyles(!!errors.username)}
                />

                {errors.username && (
                  <InputRightElement height="52px">
                    <Icon as={FiAlertCircle} color="red.500" />
                  </InputRightElement>
                )}
              </InputGroup>

              {errors.username && (
                <ErrorMessage message={errors.username} />
              )}
            </Box>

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
                  autoComplete="new-password"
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
                    aria-label={showPassword ? "Hide password" : "Show password"}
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

              {/* Explicit password requirements */}
              <Box mt={3} p={3} bg="gray.50" borderRadius="lg">
                <Text
                  fontSize="xs"
                  fontWeight="semibold"
                  color="gray.700"
                  mb={2}
                >
                  Password must contain:
                </Text>

                <VStack align="stretch" spacing={1}>
                  <PasswordRequirement met={passwordRequirements.minLength}>
                    At least 8 characters
                  </PasswordRequirement>

                  <PasswordRequirement met={passwordRequirements.uppercase}>
                    One uppercase letter (A–Z)
                  </PasswordRequirement>

                  <PasswordRequirement met={passwordRequirements.lowercase}>
                    One lowercase letter (a–z)
                  </PasswordRequirement>

                  <PasswordRequirement met={passwordRequirements.number}>
                    One number (0–9)
                  </PasswordRequirement>

                  <PasswordRequirement met={passwordRequirements.special}>
                    One special character (!, @, #, etc.)
                  </PasswordRequirement>
                </VStack>
              </Box>

              {errors.password && (
                <ErrorMessage message={errors.password} />
              )}
            </Box>

            {/* Confirm password */}
            <Box>
              <InputGroup>
                <Input
                  placeholder="Confirm password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) =>
                    handleConfirmPasswordChange(e.target.value)
                  }
                  autoComplete="new-password"
                  aria-invalid={confirmPasswordHasError}
                  pr="100px"
                  {...inputStyles(confirmPasswordHasError)}
                />

                <InputRightElement width="100px" height="52px">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    color="gray.500"
                    fontSize="xs"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    _hover={{
                      color: "purple.600",
                      bg: "purple.50",
                    }}
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    <Icon
                      as={showConfirmPassword ? FiEyeOff : FiEye}
                      boxSize={4}
                      mr={1}
                    />
                    {showConfirmPassword ? "Hide" : "Show"}
                  </Button>
                </InputRightElement>
              </InputGroup>

              {confirmPasswordMessage && (
                <ErrorMessage message={confirmPasswordMessage} />
              )}

              {passwordsMatch && (
                <Text
                  mt={2}
                  fontSize="sm"
                  color="green.500"
                  display="flex"
                  alignItems="center"
                  gap={1}
                >
                  <Icon as={FiCheckCircle} boxSize={3.5} />
                  Passwords match
                </Text>
              )}
            </Box>

            {/* Create account button */}
            <Button
              type="submit"
              mt={2}
              height="54px"
              minHeight="54px"
              borderRadius="xl"
              color="white"
              bgGradient="linear(to-r, purple.500, blue.500)"
              isDisabled={loading}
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
                width="170px"
              >
                {loading ? (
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
                    Creating account...
                  </Box>
                ) : (
                  <Box animation={`${fadeIn} 0.2s ease`}>
                    Create account
                  </Box>
                )}
              </Box>
            </Button>

            <Text textAlign="center" fontSize="sm" color="gray.500">
              Already have an account?{" "}
              <Link
                to="/login"
                style={{
                  color: "#805AD5",
                  fontWeight: "600",
                }}
              >
                Login
              </Link>
            </Text>
          </VStack>
        </form>
      </Box>
    </Box>
  );
}
