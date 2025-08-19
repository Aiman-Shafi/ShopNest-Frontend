import React, { useState } from "react";
import { Container, Row, Col, Button, Modal, Form } from "react-bootstrap";
import { Helmet } from "react-helmet-async";

const Profile = () => {
  // Initial user data
  const [user, setUser] = useState({
    name: "John Doe",
    phone: "01712345678",
    address: "Dhaka, Bangladesh",
  });

  // Modal control
  const [showModal, setShowModal] = useState(false);

  // Temporary state for modal form
  const [formData, setFormData] = useState(user);

  // Handle open/close
  const handleOpen = () => {
    setFormData(user); // Load existing data into modal
    setShowModal(true);
  };
  const handleClose = () => setShowModal(false);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Save updated info
  const handleSave = () => {
    setUser(formData);
    setShowModal(false);
  };

  return (
    <>
      <Helmet>
        <title>ShopNest | Profile</title>
        <link rel="icon" type="image/png" href="/favicon.png" />
      </Helmet>
      <Container className="py-5" style={{ minHeight: "80vh" }}>
        <Row className="justify-content-center text-center">
          <Col md={6}>
            {/* Profile Icon */}
            <div
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                backgroundColor: "#007bff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: "48px",
                margin: "0 auto 20px",
                fontWeight: "bold",
              }}
            >
              {user.name.charAt(0)}
            </div>

            {/* User Info */}
            <h3>{user.name}</h3>
            <p>📞 {user.phone}</p>
            <p>📍 {user.address}</p>

            {/* Update Button */}
            <Button variant="primary" onClick={handleOpen}>
              Update Profile
            </Button>
          </Col>
        </Row>

        {/* Update Modal */}
        <Modal show={showModal} onHide={handleClose} centered>
          <Modal.Header closeButton>
            <Modal.Title>Update Profile</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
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

export default Profile;
