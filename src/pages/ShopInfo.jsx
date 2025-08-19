import React, { useState } from "react";
import { Container, Row, Col, Button, Modal, Form } from "react-bootstrap";
import { Helmet } from "react-helmet-async";

const ShopInfo = () => {
  // Initial shop data
  const [shop, setShop] = useState({
    name: "ShopNest",
    phone: "01712345678",
    address: "Dhaka, Bangladesh",
    email: "support@shopnest.com",
  });

  // Modal control
  const [showModal, setShowModal] = useState(false);

  // Temporary form data for editing
  const [formData, setFormData] = useState(shop);

  // Open modal
  const handleOpen = () => {
    setFormData(shop);
    setShowModal(true);
  };

  // Close modal
  const handleClose = () => setShowModal(false);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Save changes
  const handleSave = () => {
    setShop(formData);
    setShowModal(false);
  };

  return (
    <>
      <Helmet>
        <title>ShopNest | Shop Info</title>
        <link rel="icon" type="image/png" href="/favicon.png" />
      </Helmet>

      <Container className="py-5" style={{ minHeight: "80vh" }}>
        <Row className="justify-content-center text-center">
          <Col md={6}>
            {/* Shop Icon */}
            <div
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                backgroundColor: "#28a745",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: "36px",
                margin: "0 auto 20px",
                fontWeight: "bold",
              }}
            >
              {shop.name.charAt(0)}
            </div>

            {/* Shop Info */}
            <h3>{shop.name}</h3>
            <p>📞 {shop.phone}</p>
            <p>📍 {shop.address}</p>
            <p>✉️ {shop.email}</p>

            {/* Update Button */}
            <Button variant="primary" onClick={handleOpen}>
              Update Shop Info
            </Button>
          </Col>
        </Row>

        {/* Update Modal */}
        <Modal show={showModal} onHide={handleClose} centered>
          <Modal.Header closeButton>
            <Modal.Title>Update Shop Info</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Shop Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Phone Number</Form.Label>
                <Form.Control
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Support Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>
              Close
            </Button>
            <Button variant="success" onClick={handleSave}>
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </>
  );
};

export default ShopInfo;
