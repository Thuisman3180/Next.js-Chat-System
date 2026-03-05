"use client"
import {useEffect, useRef, useState} from "react";
import { collection, addDoc, serverTimestamp, query, onSnapshot, orderBy } from "firebase/firestore";
import { db } from "@/config/firebase";
import { GoogleAuthProvider, getAuth, signInWithPopup, onAuthStateChanged, signOut  } from "firebase/auth";

const provider = new GoogleAuthProvider();
const auth = getAuth();

export default function Home() {

    const form = useRef(null);
    const [messages, setMessages] = useState([]);
    const [user, setUser] = useState(null);
    const [initialized, setInitialized] = useState(false); // NIEUWE STATE: Om hydratatie mismatch te voorkomen

    const messagesEndRef = useRef(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // ... (sendMessage functie blijft hetzelfde, gebruik preventDefault in form submit) ...

    // Oude sendMessage functie (aangepast voor formulier submit)
    const sendMessage = async (e) => {
        e.preventDefault();
        if (!user || !form.current.message.value.trim()) {
            return;
        }

        await addDoc(collection(db, "messages"), {
            name: user.displayName,
            message: form.current.message.value,
            timestamp: serverTimestamp()
        });

        form.current.message.value = '';
    };

    useEffect(() => {
        // Authenticatie Zender wordt als eerste uitgevoerd
        const unsubscribeAuth = onAuthStateChanged(auth, (authUser) => {
            setUser(authUser);
            setInitialized(true); // MARK: De authenticatiestatus is nu zeker, we kunnen renderen
        });

        // Berichtenzender
        const q = query(collection(db, "messages"), orderBy("timestamp"));
        const unsubscribeMessages = onSnapshot(q, (querySnapshot) => {
            let m = [];
            querySnapshot.forEach((doc) => {
                m.push({ id: doc.id, ...doc.data() });
            });
            setMessages(m)
        });


        return () => {
            unsubscribeMessages();
            unsubscribeAuth();
        };
    }, [])

    useEffect(() => {
        if (messages.length > 0) {
            scrollToBottom();
        }
    }, [messages.length]);

    const firebaseSignIn = async () => {
        try {
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error("Sign-in failed:", error);
        }
    }

    // NIEUWE INITIALISATIE CHECK: Toon een laadscherm totdat Firebase de status heeft bepaald
    if (!initialized) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white text-xl">
                Authenticatie wordt geladen...
            </div>
        );
    }

    // --- Login Scherm (Pas na initialisatie) ---
    if(!user)
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900">
                <button
                    onClick={firebaseSignIn}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg text-lg font-semibold
                               shadow-xl hover:bg-indigo-500 transition duration-200"
                >
                    Aanmelden met Google
                </button>
            </div>
        )


    // --- Chat Scherm (Pas na initialisatie en als de gebruiker ingelogd is) ---
    return (
        <div className="flex flex-col h-screen bg-gray-700">
            {/* ... (rest van de chat code is hetzelfde) ... */}
            <header className="flex justify-between items-center p-4 bg-gray-800 text-white shadow-lg">
                <h2 className="text-xl font-semibold">
                    Welkom, <span className="text-blue-400">{user.displayName}!</span>
                </h2>
                <button
                    onClick={() => signOut(auth)}
                    className="bg-red-600 text-white px-3 py-1 text-sm rounded hover:bg-red-500 transition"
                >
                    Uitloggen
                </button>
            </header>

            <ul className="flex-grow overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (

                    <li
                        key={message.id}
                        className={`flex flex-col p-2 rounded-lg max-w-2xl ${
                            message.name === user.displayName
                                ? 'bg-indigo-700 ml-auto'
                                : 'bg-gray-600 mr-auto'
                        }`}
                        style={{ width: 'fit-content' }}
                    >
                        <div className="flex items-baseline space-x-2">
                            <div className={`font-bold text-sm ${message.name === user.displayName ? 'text-white' : 'text-green-400'}`}>
                                {message.name}
                            </div>
                            <small className="text-xs text-gray-400">
                                {message.timestamp && message.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </small>
                        </div>
                        <div className="text-base text-gray-100 mt-1 break-words max-w-full">
                            {message.message}
                        </div>
                    </li>
                ))}
                <div ref={messagesEndRef} />
            </ul>

            <form ref={form} onSubmit={sendMessage} className="p-4 bg-gray-800 border-t border-gray-700 flex space-x-3">
                <textarea
                    name="message"
                    rows="1"
                    placeholder="Typ je bericht..."
                    className="flex-grow resize-none p-3 rounded-lg bg-gray-600 text-white placeholder-gray-400
                               focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage(e);
                        }
                    }}
                ></textarea>
                <button
                    type="submit"
                    className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold
                               hover:bg-indigo-500 transition duration-200"
                >
                    Verzenden
                </button>
            </form>
        </div>
    );
}