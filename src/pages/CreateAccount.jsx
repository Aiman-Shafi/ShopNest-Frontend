// src/pages/CustomerRegister.jsx
import React, { useState } from "react";
import { Container, Form, Button, Alert, Spinner } from "react-bootstrap";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function CreateAccount() {
  const { registerCustomer } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if ((form.password || "").length < 6) {
      return setError("Password must be at least 6 characters.");
    }
    setLoading(true);
    try {
      const user = await registerCustomer(form); // saves session via AuthContext
      setSuccess(`Welcome, ${user.name || user.email}!`);
      // Go to customer dashboard
      navigate("/my-account", { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to create account";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>ShopNest | Create Account</title>
      </Helmet>

      <Container className="py-5" style={{ maxWidth: 520 }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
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
            Create Your Account
          </h3>
          <p className="mb-4 text-center" style={{ color: "#555" }}>
            Join ShopNest to start shopping and tracking your orders.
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
          {success && (
            <Alert
              variant="success"
              className="py-2"
              style={{ borderLeft: "4px solid #2e7d32" }}
            >
              {success}
            </Alert>
          )}

          <Form onSubmit={handleSubmit} autoComplete="on">
            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
                placeholder="At least 6 characters"
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Address</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="address"
                value={form.address}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <div className="d-flex justify-content-center">
              <Button
                type="submit"
                disabled={loading}
                style={{
                  backgroundColor: "#7B1FA2",
                  border: "none",
                  minWidth: 160,
                  fontWeight: 700,
                }}
              >
                {loading ? (
                  <>
                    <Spinner size="sm" className="me-2" /> Creating…
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </div>
          </Form>
        </motion.div>
      </Container>
    </>
  );
}
