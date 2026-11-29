
import { useEffect } from "react";
import { useAppDispatch } from "../hooks/useAppDispatch";

import {
    initializeAuth,
    finishAuthInitialization,
} from "../store/authSlice";

import { getCurrentUser } from "../api/userApi";

export default function AuthInitializer({
    children,
}: {
    children: React.ReactNode;
}) {
    const dispatch = useAppDispatch();

    useEffect(() => {
        const initialize = async () => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            try {
                const data = await getCurrentUser();

                dispatch(initializeAuth(data.user));

            } catch (error) {
                dispatch(finishAuthInitialization());
            }
        };

        initialize();
    }, [dispatch]);

    return children;
}
