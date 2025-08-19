// src/pages/Login.jsx
import React, { useEffect, useState } from "react";
import { Container, Form, Button, Alert, Spinner } from "react-bootstrap";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // adjust path if different

export default function Login() {
  const { login, user, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || null;

  // If already logged in, bounce to correct dashboard
  useEffect(() => {
    if (!loading && user) {
      const dest = user.role === "admin" ? "/admin-panel" : "/my-account";
      navigate(dest, { replace: true });
    }
  }, [loading, user, navigate]);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const u = await login(form.email, form.password); // returns user from AuthContext
      const dest =
        redirectTo || (u.role === "admin" ? "/admin-panel" : "/my-account");
      navigate(dest, { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Login failed. Please try again.";
      if (typeof msg === "string" && msg.includes("auth/")) {
        if (
          msg.includes("invalid-credential") ||
          msg.includes("wrong-password")
        ) {
          setError("Invalid email or password.");
        } else if (msg.includes("user-not-found")) {
          setError("No account found with that email.");
        } else {
          setError("Authentication error. Please try again.");
        }
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>ShopNest | Login</title>
      </Helmet>

      <Container className="py-5" style={{ maxWidth: 480 }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: 24,
            boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
          }}
        >
          <h3
            className="mb-3 text-center"
            style={{ color: "#7B1FA2", fontWeight: 700 }}
          >
            Welcome back
          </h3>
          <p className="mb-4 text-center" style={{ color: "#555" }}>
            Sign in with your email and password.
          </p>

          {error && (
            <Alert
              variant="danger"
              className="py-2"
              style={{ borderLeft: "4px solid #d32f2f" }}
            >
              {error}
            </Alert>
          )}

          <Form onSubmit={handleSubmit} autoComplete="on">
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Password</Form.Label>
              <div className="d-flex">
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <Button
                  type="button"
                  variant="outline-secondary"
                  className="ms-2"
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? "Hide" : "Show"}
                </Button>
              </div>
            </Form.Group>

            <div className="d-flex justify-content-center">
              <Button
                type="submit"
                disabled={submitting}
                style={{
                  backgroundColor: "#7B1FA2",
                  border: "none",
                  minWidth: 150,
                  fontWeight: 700,
                }}
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" className="me-2" /> Signing in…
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </div>
          </Form>
        </motion.div>
      </Container>
    </>
  );
}
