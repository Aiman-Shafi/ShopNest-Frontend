import React, { useMemo, useState } from "react";
import { Card, Button, Badge, Image, Spinner } from "react-bootstrap";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCartPlus } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";

function formatMoney(n) {
  const v = Number(n || 0);
  return v.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
function normalizeId(p) {
  return p?._id?.$oid || p?._id || "";
}

export default function ProductCard({ product, onAdd, adding }) {
  const id = normalizeId(product);
  const outOfStock = Number(product.quantity || 0) <= 0;

  const thumb = useMemo(() => {
    if (!product.image)
      return "https://via.placeholder.com/600x400?text=No+Image";
    return product.image;
  }, [product.image]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
    >
      <Card
        className="shadow-sm border-0 h-100"
        style={{ borderRadius: 14, overflow: "hidden" }}
      >
        <Link
          to={`/product/${id}`}
          className="text-decoration-none"
          style={{ color: "inherit" }}
        >
          <div style={{ position: "relative", background: "#f9f9fb" }}>
            <Image
              src={thumb}
              alt={product.name}
              style={{ width: "100%", height: 210, objectFit: "cover" }}
              onError={(e) =>
                (e.currentTarget.src =
                  "https://via.placeholder.com/600x400?text=Image")
              }
              loading="lazy"
            />
            {outOfStock && (
              <Badge
                bg="secondary"
                style={{ position: "absolute", top: 10, left: 10 }}
              >
                Out of stock
              </Badge>
            )}
            {!!product.category && (
              <Badge
                bg="light"
                text="dark"
                style={{ position: "absolute", top: 10, right: 10 }}
              >
                {product.category}
              </Badge>
            )}
          </div>
        </Link>

        <Card.Body className="d-flex flex-column">
          <Card.Title className="mb-1" style={{ fontWeight: 800 }}>
            <Link
              to={`/product/${id}`}
              className="text-reset text-decoration-none"
            >
              {product.name}
            </Link>
          </Card.Title>
          <Card.Text className="mb-3 text-muted" style={{ minHeight: 42 }}>
            {product.description || "—"}
          </Card.Text>

          <div className="d-flex align-items-end justify-content-between mt-auto">
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#7B1FA2" }}>
                ${formatMoney(product.price)}
              </div>
              {product.buyPrice != null && (
                <div className="text-muted small">
                  Cost ${formatMoney(product.buyPrice)}
                </div>
              )}
            </div>

            <div>
              <Button
                onClick={() => onAdd(product)}
                disabled={outOfStock || adding}
                style={{
                  backgroundColor: "#7B1FA2",
                  border: "none",
                  minWidth: 130,
                  fontWeight: 700,
                }}
              >
                {adding ? (
                  <>
                    <Spinner size="sm" className="me-2" /> Adding…
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faCartPlus} className="me-2" />
                    Add to Cart
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>
    </motion.div>
  );
}
