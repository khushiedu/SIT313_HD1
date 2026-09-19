const exploreLinks = ["Home", "Questions", "Articles", "Tutorials"];
const supportLinks = ["FAQs", "Help", "Contact Us"];
const bottomLinks = ["Privacy Policy", "Terms", "Code of Conduct"];

function Footer() {
    return (
        <footer id="contact" className="footer">
            <div className="signup">
                <strong>SIGN UP FOR OUR DAILY INSIDER</strong>
                <input type="email" placeholder="Enter your email" aria-label="Email address" />
                <button type="button">Subscribe</button>
            </div>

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