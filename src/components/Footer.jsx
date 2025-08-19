import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer style={{ backgroundColor: '#7B1FA2', color: 'white', padding: '20px 0' }}>
      <Container>
        <Row className="align-items-center">
          {/* Shop Info */}
          <Col md={4} className="text-center text-md-start mb-3 mb-md-0">
            <h5 style={{ fontWeight: 'bold' }}>Contact Us</h5>
            <p style={{ margin: 0 }}>Phone: +880 1234-567890</p>
            <p style={{ margin: 0 }}>Email: <a href="mailto:shopnestsupport@gmail.com" style={{ textDecoration: 'none', color: 'inherit' }}>shopnestsupport@gmail.com</a></p>
            <p style={{ margin: 0 }}>Address: 123, Dhaka, Bangladesh</p>
          </Col>

          {/* Payment Partner */}
          <Col md={4} className="text-center mb-3 mb-md-0">
            <h6>Payment Partner</h6>
            <img
              src="https://securepay.sslcommerz.com/public/image/SSLCommerz-Pay-With-logo-All-Size-01.png"
              alt="Payment Partner"
              style={{ maxWidth: '400px', height: 'auto' }}
            />
          </Col>

          {/* Copyright */}
          <Col md={4} className="text-center text-md-end">
            <small>© {new Date().getFullYear()} ShopNest. All Rights Reserved.</small>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
