
const API_URL = "http://localhost:5000/api/users";

// GET ALL USERS
export async function getUsers() {
    const res = await fetch(API_URL, {
        credentials: "include",
    });

    if (!res.ok) {
        throw new Error("Failed to fetch users");
    }

    return res.json();
}

// GET SINGLE USER
export async function getUserById(id: string) {
    const res = await fetch(`${API_URL}/${id}`, {
        credentials: "include",
    });

    if (!res.ok) {
        throw new Error("User not found");
    }

    return res.json();
}

// CREATE USER
export async function createUser(
    username: string,
    email: string,
    password: string
) {
    const res = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            username,
            email,
            password,
        }),
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Failed to create user");
    }

    return data;
}

// UPDATE USER
export async function updateUser(
    id: string,
    username?: string,
    email?: string,
    password?: string
) {
    const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            ...(username !== undefined && { username }),
            ...(email !== undefined && { email }),
            ...(password !== undefined && { password }),
        }),
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Failed to update user");
    }

    return data;
}

// DELETE USER
export async function deleteUser(id: string) {
    const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        credentials: "include",
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Failed to delete user");
    }

    return data;
}

// LOGIN USER
export async function loginUser(
    email: string,
    password: string,
    rememberMe: boolean
) {
    const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email,
            password,
            rememberMe,
        }),
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Login failed");
    }

    return data;
}

// RESTORE CURRENT SESSION
export async function getCurrentUser() {
    const res = await fetch(`${API_URL}/me`, {
        credentials: "include",
    });

    if (!res.ok) {
        throw new Error("No active session");
    }

    return res.json();
}

// LOGOUT USER
export async function logoutUser() {
    const res = await fetch(`${API_URL}/logout`, {
        method: "POST",
        credentials: "include",
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Logout failed");
    }

    return data;
}
