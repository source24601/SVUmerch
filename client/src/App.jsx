//The following is example code from the library app and will likely need drastic changes/deletions!


import { useState, useEffect } from "react";
import AddBook from "./AddBook.jsx";
import CurrentBookList from "./CurrentBookList.jsx";
import LoginForm from "./LoginForm.jsx";

const API_BASE = "http://localhost:3000/api";
const JSON_HEADERS = { "Content-Type": "application/json" };

export default function App() {
    const [books, setBooks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [user, setUser] = useState(null);

    async function showServerError(response) {
        const errorResponse = await response.json();
        setErrorMessage(errorResponse.error);
    }

    async function loadBooks() {
        try {
            const response = await fetch(API_BASE + "/books");
            if (response.ok === false) {
                await showServerError(response);
                return;
            }
            const bookData = await response.json();
            setBooks(bookData);
        } catch {
            setErrorMessage("Error loading books. " +
                "Server could not be reached");
        }
    }

    async function loadUser() {
        try {
            const response = await fetch(API_BASE + "/me", { credentials: "include"});
            if (response.ok === true) {
                const userData = await response.json();
                setUser(userData);
            }
        } catch {
        }
    }


    async function sendUpdateInfo(url, fetchDetails, displayErrorMessage) {
        try {
            const response = await fetch(url, fetchDetails);
            if (response.ok === false) {
                if (response.status === 401) {
                    setUser(null);
                }
                await showServerError(response);
                return false;
            }
            setErrorMessage("");
            await loadBooks();
            return true;
        } catch {
            setErrorMessage(displayErrorMessage);
            return false;
        }
    }


    function runOnFirstLoad() {
        async function loadBooksFirstTime() {
            await loadUser();
            await loadBooks();
            setIsLoading(false);
        }
        loadBooksFirstTime();
    }
    useEffect(runOnFirstLoad, []);


    async function logout() {
        try {
            await fetch(API_BASE + "/logout", { method: "POST", credentials: "include" });
        } catch {
            setErrorMessage("Error logging out. Server not reached");
            return;
        }
        setUser(null);
        setErrorMessage("");
    }


    async function addBook(newBook) {
        return await sendUpdateInfo(API_BASE + "/books",
            { method: "POST", headers: JSON_HEADERS, body:
            JSON.stringify(newBook), credentials: "include" },
            "Book could not be added. Server not reached"
        );
    }


    async function toggleCheckout(book) {
        let newCheckoutStatus;
        if (book.checked_out === true) {
            newCheckoutStatus = false;
        } else {
            newCheckoutStatus = true;
        }

        await sendUpdateInfo(API_BASE + "/books/" + book.id,
            { method: "PUT", headers: JSON_HEADERS, body:
            JSON.stringify({ checked_out: newCheckoutStatus }), credentials: "include" },
        "Book could not be updated. Server not reached"
        );
    }

    async function deleteBook(bookId) {
        await sendUpdateInfo(
            API_BASE + "/books/" + bookId,
            { method: "DELETE", credentials: "include" }, "Could not delete book. Server not reached"

        );
    }
    return (
        <>
            <title>Library</title>
            <h1>Your Library</h1>

            {user === null && <LoginForm onLogin={setUser} />}
            {user && (
                <div>
                    <p>Hello {user.username}.</p>
                    <button type="button" onClick={logout}>Log out</button>
                </div>
            )}

            {user && <AddBook addBook ={addBook} />}
            {errorMessage !== "" && <p id="errorMessage">{errorMessage}</p>}

            <CurrentBookList books={books}
            isLoading={isLoading}
            toggleCheckout={toggleCheckout}
            deleteBook={deleteBook}
            user={user}
            />
        </>
    );

}
