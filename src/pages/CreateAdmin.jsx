// src/pages/AdminRegister.jsx
import React, { useState } from "react";
import { Container, Form, Button, Alert, Spinner } from "react-bootstrap";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Prefer env; fallback to localhost
const API_BASE = "http://localhost:5000";

export default function AdminRegister() {
  const navigate = useNavigate();
  const { adoptSession } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    address: "",
    inviteCode: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if ((form.password || "").length < 6) {
      return setError("Password must be at least 6 characters.");
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/api/admin/register`, form, {
        headers: { "Content-Type": "application/json" },
      });

      const token = res.data?.token;
      const user = res.data?.user;

      if (!token || !user) {
        throw new Error("Server did not return token/user");
      }

      // Keep the new admin logged in using AuthContext session keys
      adoptSession(token, user);

      setSuccess(`Admin created successfully: ${user.email}`);
      // Send them to the admin dashboard
      navigate("/admin-panel", { replace: true });
    } catch (err) {
      console.error(
        "Admin Register Error:",
        err?.response?.data || err.message
      );
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to create admin account";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const isDisabled =
    loading ||
    !form.name ||
    !form.email ||
    !form.phone ||
    !form.password ||
    !form.address ||
    !form.inviteCode;

  return (
    <>
      <Helmet>
        <title>ShopNest | Admin Register</title>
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
            Create Admin Account
          </h3>
          <p className="mb-4 text-center" style={{ color: "#555" }}>
            This page is restricted. A valid admin invite code is required.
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
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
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
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />
            </Form.Group>

            <Form.Group className="mb-3">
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

            <Form.Group className="mb-4">
              <Form.Label>Admin Invite Code</Form.Label>
              <Form.Control
                type="password"
                name="inviteCode"
                placeholder="Enter the admin invite code"
                value={form.inviteCode}
                onChange={handleChange}
                required
                autoComplete="one-time-code"
              />
            </Form.Group>

            <div className="d-flex justify-content-center">
              <Button
                type="submit"
                disabled={isDisabled}
                style={{
                  backgroundColor: "#4CAF50",
                  border: "none",
                  minWidth: 160,
                  fontWeight: 700,
                }}
              >
                {loading ? (
                  <>
                    <Spinner size="sm" className="me-2" /> Creating...
                  </>
                ) : (
                  "Create Admin"
                )}
              </Button>
            </div>
          </Form>
        </motion.div>
      </Container>
    </>
  );
}
