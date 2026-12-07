import { useEffect, useState } from "react";
import "./index.css"
import LoginForm from "./LoginForm.jsx";
import ItemDetail from "./ItemDetail.jsx";
import ItemList from "./ItemList.jsx";

const url = "/api"

function App () {
    const [user, setUser] = useState(null);
    const [selectedItemId, setSelectedItemId] = useState(null);
    const [showLogin, setShowLogin] = useState(false);

    useEffect(() => {
        async function loadUser() {
            try {
                const res = await fetch(`${url}/me`, {credentials: "include"});
                if (res.ok) {
                    setUser(await res.json());
                }

            } catch (e) {
                console.error("could not check login status", e);
            }

        }

        loadUser();
    }, [])

    function handleLogin(userData) {
        setUser(userData);
        setShowLogin(false);
    }

    async function handleLogout() {
        await fetch(`${url}/logout`, {
            method: "POST",
            credentials: "include",
        });
        setUser(null);
        setShowLogin(true);
    }

    function handleSelectItem(itemId) {
        setSelectedItemId(itemId);
    }

    function handleBack() {
        setSelectedItemId(null);
        setShowLogin(false);
    }


    return (
        <>
            <nav className="navbar">
                <button className="backbtn" onClick={handleBack}>
                    SVU Merch
                </button>

                {user ? (
                    <>
                        <span className="user name"> Hello, {user.username}</span>
                        <button className="btn-primary" onClick={handleLogout}>Log Out</button>
                    </>
                ) : (
                    <button className="btn-primary" onClick={() => setShowLogin(true)}>Log in</button>
                )}
            </nav>
            <main className="page">
                {showLogin && user === null ? (
                    <LoginForm onLogin={handleLogin}/>
                ) : selectedItemId !== null ? (
                    <ItemDetail
                        itemId={selectedItemId}
                        user={user}
                        onBack={handleBack}/>

                ) : (
                    <ItemList onSelectItem={handleSelectItem}/>
                )}
            </main>


        </>
    );

}


export default App;




