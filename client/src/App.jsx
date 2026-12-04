//OWNER P3

//Just enough code to get things up and running. Feel free to change -Morgan


import LoginForm from "./LoginForm.jsx";

//temporary, please replace :D -M
export default function App() {
    function handleLogin(userData) {
        console.log("Logged in as the all-supreme " + userData.username);
    }
    return <LoginForm onLogin={handleLogin} />;
}
