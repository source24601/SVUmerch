// OWNER: P4
// Copied from library; may need adjustment to get things working correctly

import { useState } from "react";

const API_BASE = "/api";
const JSON_HEADERS = { "Content-Type": "application/json" };


export default function LoginForm({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [isSignUp, setIsSignUp] = useState(false);
    const [formError, setFormError] = useState("");



    async function sendLogin() {
        const loginResponse = await fetch(API_BASE + "/login", {
            method: "POST",
            headers: JSON_HEADERS,
            credentials: "include",
            body: JSON.stringify({ username: username, password: password }),
        });
        const loginData = await loginResponse.json();
        if (loginResponse.ok === false) {
            setFormError(loginData.error);
            return;
        }
        onLogin(loginData);
    }


    async function handleSubmit(e) {
        e.preventDefault();
        setFormError("");

        try {
            if (isSignUp === true) {
                const registerResponse = await fetch(API_BASE + "/register", {
                    method: "POST",
                    headers: JSON_HEADERS,
                    credentials: "include",
                    body: JSON.stringify({ username: username, password: password }),
                });
                if (registerResponse.ok === false) {
                    const registerData = await registerResponse.json();
                    setFormError(registerData.error);
                    return;
                }
            }
            await sendLogin();
        } catch {
            setFormError("Server could not be reached");
        }
    }


    function switchMode() {
        if (isSignUp === true) {
            setIsSignUp(false);
        } else {
            setIsSignUp(true);
        }
        setFormError("");
    }

    function updateUsername(e) {
        setUsername(e.target.value);
    }
    function updatePassword(e) {
        setPassword(e.target.value);
    }

    let heading;
    let submitButtonText;
    let switchButtonText;
    if (isSignUp === true) {
        heading = "Sign up";
        submitButtonText = "Sign up";
        switchButtonText = "Have an account? Log in";
    } else {
        heading = "Log in";
        submitButtonText = "Log in";
        switchButtonText = "New here? Sign up";
    }


    return (
        <form className="login-form" onSubmit={handleSubmit}>
            <h2>{heading}</h2>
            <div>
                <input
                    type="text"
                    id="username"
                    placeholder="Username"
                    value={username}
                    onChange={updateUsername}
                />

                <input
                    type="password"
                    id="password"
                    placeholder="Password"
                    value={password}
                    onChange={updatePassword}
                />

                <button type="submit">{submitButtonText}</button>
                <button type="button" onClick={switchMode}>{switchButtonText}</button>
            </div>
            {formError !== "" && <p id="loginErrorMessage">{formError}</p>}
        </form>
    );


}
