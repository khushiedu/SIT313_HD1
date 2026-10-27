import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../api.js";

function validateCard({ cardName, cardNumber, expiry, cvc }) {
    const errors = {};
    // Spaces are only for display and shouldn't count as card digits.
    const digits = cardNumber.replace(/\s/g, "");

    if (cardName.trim().length < 2) {
        errors.cardName = "Enter the name on the card.";
    }

    if (digits.length < 13 || digits.length > 19) {
        errors.cardNumber = "Enter a card number with 13 to 19 digits.";
    }
    const match = expiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!match) {
        errors.expiry = "Enter the expiry date as MM/YY.";
    } else {
        const month = Number(match[1]);
        const year = 2000 + Number(match[2]);
        const now = new Date();

        if (
            year < now.getFullYear() ||
            (year === now.getFullYear() &&
                month < now.getMonth() + 1)
        ) {
            errors.expiry = "This card has expired.";
        }
    }

    if (!/^\d{3,4}$/.test(cvc)) {
        errors.cvc = "Enter a valid security code.";
    }

    return errors;
}

function formatField(name, value) {
    if (name === "cardNumber") {
        // Group the number to make it easier to read while typing.
        return value
            .replace(/\D/g, "")
            .slice(0, 19)
            .replace(/(.{4})/g, "$1 ")
            .trim();
    }

    if (name === "expiry") {
        const digits = value.replace(/\D/g, "").slice(0, 4);

        return digits.length > 2
            ? `${digits.slice(0, 2)}/${digits.slice(2)}`
            : digits;
    }

    if (name === "cvc") {
        return value.replace(/\D/g, "").slice(0, 4);
    }

    return value;
}

function UpgradeModal({ onClose, onSuccess }) {
    const { token, refreshUser } = useAuth();

    const [form, setForm] = useState({
        cardName: "",
        cardNumber: "",
        expiry: "",
        cvc: "",
    });

    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const firstField = useRef(null);

    useEffect(() => {
        firstField.current?.focus();
    }, []);

    useEffect(() => {
        function handleKey(event) {
            if (event.key === "Escape" && !submitting) {
                onClose();
            }
        }

        document.addEventListener("keydown", handleKey);

        return () => {
            // Remove the listener when the modal closes.
            document.removeEventListener("keydown", handleKey);
        };
    }, [onClose, submitting]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: formatField(name, value),
        }));

        setErrors((current) => ({
            ...current,
            [name]: "",
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setServerError("");

        const found = validateCard(form);
        setErrors(found);

        if (Object.keys(found).length > 0) {
            return;
        }

        // Keep the form open while the upgrade request is running.
        setSubmitting(true);

        try {
            const result = await apiRequest("/upgrade", {
                method: "POST",
                token,
                body: form,
            });

            if (!result.ok) {
                setServerError(
                    result.data?.message || "Unable to upgrade your plan."
                );
                return;
            }

            // Update the navbar's plan badge before showing the success message.
            await refreshUser();
            onSuccess(result.data.message);
        } catch {
            setServerError("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            className="modal-overlay"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !submitting
                ) {
                    onClose();
                }
            }}
        >
            <div
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="upgrade-title"
            >
                <div className="modal-header">
                    <h2 id="upgrade-title">Upgrade to Paid</h2>

                    <button
                        className="modal-close"
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        disabled={submitting}
                    >
                        &times;
                    </button>
                </div>

                <p className="modal-summary">
                    DEV@Deakin Paid plan · ₹299 per month
                </p>

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                    noValidate
                >
                    <label>
                        Name on card
                        <input
                            ref={firstField}
                            type="text"
                            name="cardName"
                            value={form.cardName}
                            onChange={handleChange}
                            placeholder="Full name"
                            autoComplete="cc-name"
                        />

                        {errors.cardName && (
                            <span className="field-error">
                                {errors.cardName}
                            </span>
                        )}
                    </label>

                    <label>
                        Card number
                        <input
                            type="text"
                            name="cardNumber"
                            value={form.cardNumber}
                            onChange={handleChange}
                            placeholder="1234 5678 9012 3456"
                            inputMode="numeric"
                            autoComplete="cc-number"
                        />

                        {errors.cardNumber && (
                            <span className="field-error">
                                {errors.cardNumber}
                            </span>
                        )}
                    </label>

                    <div className="modal-row">
                        <label>
                            Expiry date
                            <input
                                type="text"
                                name="expiry"
                                value={form.expiry}
                                onChange={handleChange}
                                placeholder="MM/YY"
                                inputMode="numeric"
                                autoComplete="cc-exp"
                            />

                            {errors.expiry && (
                                <span className="field-error">
                                    {errors.expiry}
                                </span>
                            )}
                        </label>

                        <label>
                            Security code
                            <input
                                type="password"
                                name="cvc"
                                value={form.cvc}
                                onChange={handleChange}
                                placeholder="CVC"
                                inputMode="numeric"
                                autoComplete="cc-csc"
                            />

                            {errors.cvc && (
                                <span className="field-error">
                                    {errors.cvc}
                                </span>
                            )}
                        </label>
                    </div>

                    {serverError && (
                        <p className="form-message error" role="alert">
                            {serverError}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={submitting}
                    >
                        {submitting ? "Processing..." : "Pay ₹299"}
                    </button>
                </form>

                <p className="modal-note">
                    This is a demonstration for the assignment.
                    No money is taken, and card details are not stored.
                </p>
            </div>
        </div>
    );
}

export default UpgradeModal;