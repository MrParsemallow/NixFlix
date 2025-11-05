"use client";
import { useNavigate } from "react-router-dom";
import * as apiService from "../services/apiServices";
import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import "../styles/Login.css";

function LoginPage() {
    const [isSignUp, setIsSignUp] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        agreeToTerms: false,
    });
    useEffect(() => {
        const token = localStorage.getItem("token");

        if (token) {
            navigate("/Profiles");
        }
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            if (isSignUp) {
                if (formData.password.length < 6) {
                    setIsLoading(false);
                    throw new Error("Password must be at least 6 characters");
                }
                if (formData.confirmPassword !== formData.password) {
                    setIsLoading(false);
                    throw new Error("Passwords do not match");
                }
                await apiService.createUser(
                    formData.email,
                    formData.password,
                    formData.firstName,
                    formData.lastName
                );
                navigate(`/login`);
            }

            const data = await apiService.login(formData.email, formData.password);
            localStorage.setItem("token", data.token);
            setIsLoading(false);
            navigate(`/Profiles`);
        } catch (error) {
            setError(error.message);
            setIsLoading(false);
            console.error("Login error:", error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const switchMode = () => {
        setIsSignUp(!isSignUp);
        setFormData({
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            confirmPassword: "",
            agreeToTerms: false,
        });
    };

    const handleSocialLogin = async () => {
        return new Promise((resolve, reject) => {
            const client = window.google.accounts.oauth2.initTokenClient({
                client_id:
                    "988751026811-eb1cutsc0bpvtg9aug6ng2f5ei50jiku.apps.googleusercontent.com",
                scope: "profile email",
                callback: async (response) => {
                    try {
                        const data = await apiService.regSocial(response);
                        localStorage.setItem("token", data.token);
                        navigate(`/Profiles`);
                        if (!data.token) throw new Error("Failed to fetch user info");
                    } catch (error) {
                        console.error("Error during social login:", error);
                        reject(error);
                    }
                },
            });

            client.requestAccessToken();
        });
    };

    return (
        <div className="auth-page">
            {/* Header */}
            <header className="auth-header" role="banner">
                <h1>NIXFLIX</h1>
            </header>

            <div className="auth-container">
                {/* Heading */}
                <div className="auth-main-heading">
                    <h2 id="authTitle">{isSignUp ? "Welcome to Nixflix" : "Welcome Back"}</h2>
                </div>

                {/* Error */}
                {error && (
                    <div
                        className="error-message"
                        role="alert"
                        aria-live="assertive"
                        style={{ color: "red" }}
                    >
                        {error}
                    </div>
                )}

                {/* Auth Card */}
                <div className="auth-card">
                    {/* Social Buttons */}
                    <div className="social-buttons">
                        <button
                            className="social-button google"
                            onClick={() => handleSocialLogin("Google")}
                            aria-label="Continue with Google"
                        >
                            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                                {/* Google Logo Paths */}
                            </svg>
                            {isSignUp ? "Register" : "Continue"} with Google
                        </button>


                    </div>

                    <div className="divider">
            <span>
              Or {isSignUp ? "register" : "sign in"} with email
            </span>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} aria-labelledby="authTitle">
                        {isSignUp && (
                            <div className="name-fields">
                                <div className="form-group">
                                    <label htmlFor="firstName">First Name</label>
                                    <input
                                        id="firstName"
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleInputChange}
                                        placeholder="John"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="lastName">Last Name</label>
                                    <input
                                        id="lastName"
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleInputChange}
                                        placeholder="Doe"
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                placeholder="your@email.com"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div className="input-icon">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="yourPassword"
                                    required
                                />
                                <button
                                    type="button"
                                    className="icon-button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        {isSignUp && (
                            <div className="form-group">
                                <label htmlFor="confirmPassword">Confirm Password</label>
                                <div className="input-icon">
                                    <input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleInputChange}
                                        placeholder="yourPassword"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="icon-button"
                                        onClick={() =>
                                            setShowConfirmPassword(!showConfirmPassword)
                                        }
                                        aria-label={
                                            showConfirmPassword
                                                ? "Hide confirm password"
                                                : "Show confirm password"
                                        }
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={20} />
                                        ) : (
                                            <Eye size={20} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="submit-button"
                            disabled={isLoading}
                            aria-busy={isLoading}
                        >
                            {isLoading ? (
                                <span className="loading" aria-live="polite">
                  <span className="loading-spinner" aria-hidden="true"></span>
                                    {isSignUp ? "Creating Account..." : "Signing In..."}
                </span>
                            ) : isSignUp ? (
                                "Create Account"
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        {isSignUp ? (
                            <p>
                                Already have an account?{" "}
                                <button onClick={switchMode}>Sign In</button>
                            </p>
                        ) : (
                            <p>
                                New to Nixflix?{" "}
                                <button onClick={switchMode}>Sign up now</button>
                            </p>
                        )}
                    </div>

                    {isSignUp && (
                        <div className="terms">
                            <p>
                                By creating an account, you agree to our{" "}
                                <a href="#" onClick={(e) => e.preventDefault()}>
                                    Terms of Service
                                </a>{" "}
                                and{" "}
                                <a href="#" onClick={(e) => e.preventDefault()}>
                                    Privacy Policy
                                </a>
                                .
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <footer className="page-footer" role="contentinfo">
                    <p>&copy; 2024 Nixflix. All rights reserved.</p>
                </footer>
            </div>
        </div>
    );
}

export default LoginPage;
