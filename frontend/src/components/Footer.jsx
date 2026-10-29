import { useState } from "react";
import { API_URL } from "../api"; // adjust the path to where your API helper file lives

const exploreLinks = ["Home", "Questions", "Articles", "Tutorials"];
const supportLinks = ["FAQs", "Help", "Contact Us"];
const bottomLinks = ["Privacy Policy", "Terms", "Code of Conduct"];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Footer() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState({ type: "", text: "" });

    async function handleSubscribe(event) {
        event.preventDefault();

        // Check the email before sending it to the backend.
        if (!emailPattern.test(email.trim())) {
            setMessage({ type: "error", text: "Please enter a valid email address." });
            return;
        }
        try {
            const response = await fetch(`${API_URL}/subscribe`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim() }),
            });
            const data = await response.json();

            if (response.ok) {
                // Clear the field only after the subscription succeeds.
                setMessage({ type: "success", text: data.message });
                setEmail("");
            } else {
                setMessage({ type: "error", text: data.message });
            }
        } catch (error) {
            setMessage({ type: "error", text: "Could not reach the server. Please try again later." });
        }
    }
    return (
        <footer id="contact" className="footer">
            <form className="signup" onSubmit={handleSubscribe} noValidate>
                <strong>SIGN UP FOR OUR DAILY INSIDER</strong>
                <input
                    type="email"
                    placeholder="you@example.com"
                    aria-label="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit">Subscribe</button>

                {message.text && (
                    <p className={`subscribe-message ${message.type}`}>{message.text}</p>
                )}
            </form>
            <div className="footer-main">
                <div className="footer-columns">
                    <div>
                        <h3>Explore</h3>
                        <ul>
                            {exploreLinks.map((link) => <li key={link}><a href="#">{link}</a></li>)}
                        </ul>
                    </div>

                    <div>
                        <h3>Support</h3>
                        <ul>
                            {supportLinks.map((link) => <li key={link}><a href="#">{link}</a></li>)}
                        </ul>
                    </div>
                    <div>
                        <h3>Stay connected</h3>
                        <p className="social-links"><a href="#">Facebook</a> <a href="#">Twitter</a> <a href="#">Instagram</a></p>
                    </div>
                </div>
                <div className="footer-bottom">
                    <strong>DEV@Deakin 2026</strong>
                    <div>{bottomLinks.map((link) => <a key={link} href="#">{link}</a>)}</div>
                </div>
            </div>
        </footer>
    );
}
export default Footer;