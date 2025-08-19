import React from "react";
import { Container, Button } from "react-bootstrap";
import { useParams, Link, useLocation } from "react-router-dom";

function fmt(n) {
  const v = Number(n || 0);
  return v.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function OrderSuccess() {
  const { id } = useParams();
  const total = useLocation()?.state?.total;

  return (
    <Container className="py-5 text-center">
      <h3 style={{ fontWeight: 800, color: "#2e7d32" }}>Order Placed!</h3>
      <p className="mb-1 text-muted">Your order ID:</p>
      <div className="mb-3" style={{ fontFamily: "monospace", fontSize: 18 }}>
        {id}
      </div>
      {total != null && (
        <p className="mb-4">
          Order total: <strong>${fmt(total)}</strong>
        </p>
      )}
      <div className="d-flex justify-content-center gap-2">
        <Button as={Link} to="/products" variant="primary">
          Continue Shopping
        </Button>
        <Button as={Link} to="/my-account" variant="outline-secondary">
          My Account
        </Button>
      </div>
    </Container>
  );
}
