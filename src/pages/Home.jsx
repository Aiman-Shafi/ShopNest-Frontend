import { Container, Row, Col, Carousel } from "react-bootstrap";

import { Helmet } from "react-helmet-async";
import ProductFeed from "./ProductFeed";

const carouselImages = [
  "https://i.ibb.co.com/gbxJNgM9/Create-a-vibrant-modern-e-commerce-carousel-banner-showcasing-a-variety-of-products-including-trendy.jpg",
  "https://i.ibb.co.com/bjk3HVS4/Design-a-sleek-e-commerce-carousel-image-featuring-a-stylish-collection-of-modern-sneakers-and-casua.jpg",
  "https://i.ibb.co.com/LXQs3w79/Create-a-warm-and-inviting-e-commerce-carousel-banner-displaying-a-variety-of-home-and-kitchen-appli.jpg",
];

const Home = () => {
  return (
    <>
      <Helmet>
        <title>ShopNest | Home</title>
        <link rel="icon" type="image/png" href="/favicon.png" />
      </Helmet>

      <div style={{ backgroundColor: "#f5f3fa", minHeight: "100vh" }}>
        <Container className="py-4">
          {/* Carousel */}
          <Row className="mb-5">
            <Col>
              <Carousel interval={10000}>
                {carouselImages.map((img, idx) => (
                  <Carousel.Item key={idx}>
                    <img
                      className="d-block w-100"
                      src={img}
                      alt={`Slide ${idx + 1}`}
                      style={{ borderRadius: "10px" }}
                    />
                  </Carousel.Item>
                ))}
              </Carousel>
            </Col>
          </Row>

          <ProductFeed />
        </Container>
      </div>
    </>
  );
};

export default Home;
