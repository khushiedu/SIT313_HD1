import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import UpgradeModal from "../components/UpgradeModal.jsx";

const features = [
    // Keep the comparison table data in one place.
    { label: "Read free posts", free: true, paid: true },
    { label: "Read premium posts", free: false, paid: true },
    { label: "Posts per month", free: "5", paid: "Unlimited" },
    { label: "Image upload limit", free: "2 MB", paid: "25 MB" },
    { label: "Pin posts", free: false, paid: true },
    { label: "Verified author badge", free: false, paid: true },
    { label: "Ad-free browsing", free: false, paid: true },
    { label: "Support", free: "Community", paid: "Email support" },
];

function Cell({ value }) {
    if (value === true) {
        return <span className="tick" aria-label="Included">&#10003;</span>;
    }

    if (value === false) {
        return <span className="cross" aria-label="Not included">&#10005;</span>;
    }

    return value;
}

function PricingPage() {
    const { user, loading } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [notice, setNotice] = useState("");

    const isPaid = user?.plan === "paid";
    const isFree = user?.plan === "free";

    function handleUpgrade() {
        // Only signed-in free users can start an upgrade.
        if (!user) {
            setNotice("Please log in before upgrading your plan.");
            return;
        }

        if (isPaid) {
            setNotice("You are already using the Paid plan.");
            return;
        }

        setNotice("");
        setShowModal(true);
    }

    function handleSuccess(message) {
        setShowModal(false);
        setNotice(message);
    }

    return (
        <section className="pricing-page">
            <div className="pricing-header">
                <h1>Pricing Plans</h1>
                <p>Choose a plan that suits your needs.</p>
            </div>

            {!loading && user && (
                <p className="plan-status">
                    Logged in as <strong>{user.name}</strong>
                    {" | "}
                    Current plan: <strong>{isPaid ? "Paid" : "Free"}</strong>
                </p>
            )}

            {notice && (
                <p className="plan-notice" role="status">
                    {notice}
                </p>
            )}

            <div className="plan-grid">
                <article className={`plan-card${isFree ? " current" : ""}`}>
                    <h2>Free Plan</h2>

                    <p className="plan-price">
                        ₹0 <span>/ month</span>
                    </p>

                    <p>Basic features for all users.</p>

                    <ul className="plan-list">
                        <li>Read free posts</li>
                        <li>5 posts per month</li>
                        <li>2 MB image uploads</li>
                        <li>Community support</li>
                    </ul>

                    {isFree && (
                        <p className="plan-hint">Your current plan</p>
                    )}
                </article>

                <article className={`plan-card${isPaid ? " current" : ""}`}>
                    <h2>Paid Plan</h2>

                    <p className="plan-price">
                        ₹299 <span>/ month</span>
                    </p>

                    <p>More features for active users.</p>

                    <ul className="plan-list">
                        <li>All Free plan features</li>
                        <li>Read premium posts</li>
                        <li>Unlimited posts</li>
                        <li>25 MB image uploads</li>
                        <li>Pin posts and get a verified badge</li>
                        <li>Ad-free browsing</li>
                        <li>Email support</li>
                    </ul>

                    {isPaid ? (
                        <p className="plan-hint">
                            You are already on this plan.
                        </p>
                    ) : (
                        <button
                            type="button"
                            className="upgrade-button"
                            onClick={handleUpgrade}
                            disabled={loading}
                        >
                            Upgrade Plan
                        </button>
                    )}

                    {!user && !loading && (
                        <p className="plan-hint">
                            <Link to="/login">Log in</Link> to upgrade.
                        </p>
                    )}
                </article>
            </div>

            <h2 className="pricing-subheading">Plan Comparison</h2>

            <div className="table-wrap">
                <table className="compare-table">
                    <thead>
                        <tr>
                            <th scope="col">Feature</th>
                            <th scope="col">Free</th>
                            <th scope="col">Paid</th>
                        </tr>
                    </thead>

                    <tbody>
                        {features.map((feature) => (
                            <tr key={feature.label}>
                                <th scope="row">{feature.label}</th>
                                <td>
                                    <Cell value={feature.free} />
                                </td>
                                <td>
                                    <Cell value={feature.paid} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <UpgradeModal
                    onClose={() => setShowModal(false)}
                    onSuccess={handleSuccess}
                />
            )}
        </section>
    );
}

export default PricingPage;