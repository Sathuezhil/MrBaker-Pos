import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { FaHome, FaInfoCircle, FaShoppingBag, FaUtensils } from 'react-icons/fa';

const HomeContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #fef7ed 0%, #fef3c7 100%);
  padding: 40px 20px;
`;

const HeroSection = styled.section`
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
  padding: 60px 20px;
`;

const HeroTitle = styled.h1`
  font-size: 3.5rem;
  font-weight: 800;
  color: #d97706;
  margin-bottom: 20px;
  text-transform: uppercase;
  letter-spacing: 2px;
  
  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1.5rem;
  color: #64748b;
  margin-bottom: 40px;
  font-weight: 300;
  
  @media (max-width: 768px) {
    font-size: 1.2rem;
  }
`;

const HeroButtons = styled.div`
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
`;

const Button = styled(Link)`
  padding: 15px 40px;
  font-size: 1.1rem;
  font-weight: 600;
  border-radius: 50px;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s ease;
  
  &:first-child {
    background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
    color: white;
    box-shadow: 0 4px 15px rgba(217, 119, 6, 0.3);
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(217, 119, 6, 0.4);
    }
  }
  
  &:last-child {
    background: white;
    color: #d97706;
    border: 2px solid #d97706;
    
    &:hover {
      background: #d97706;
      color: white;
    }
  }
`;

const FeaturesSection = styled.section`
  max-width: 1200px;
  margin: 80px auto;
  padding: 0 20px;
`;

const SectionTitle = styled.h2`
  font-size: 2.5rem;
  color: #d97706;
  text-align: center;
  margin-bottom: 50px;
  font-weight: 700;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
`;

const FeatureCard = styled.div`
  background: white;
  padding: 40px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 15px rgba(0, 0, 0, 0.15);
  }
`;

const FeatureIcon = styled.div`
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: #d97706;
`;

const FeatureTitle = styled.h3`
  font-size: 1.5rem;
  color: #1f2937;
  margin-bottom: 15px;
  font-weight: 600;
`;

const FeatureDescription = styled.p`
  font-size: 1rem;
  color: #64748b;
  line-height: 1.6;
`;

function Home() {
  return (
    <HomeContainer>
      <HeroSection>
        <HeroTitle>Welcome to Mr. Baker's</HeroTitle>
        <HeroSubtitle>
          Fresh Baked Goods Delivered Daily
        </HeroSubtitle>
        <HeroButtons>
          <Button to="/products">
            <FaShoppingBag /> Shop Now
          </Button>
          <Button to="/about">
            <FaInfoCircle /> Learn More
          </Button>
        </HeroButtons>
      </HeroSection>

      <FeaturesSection>
        <SectionTitle>Why Choose Us?</SectionTitle>
        <FeaturesGrid>
          <FeatureCard>
            <FeatureIcon>
              <FaUtensils />
            </FeatureIcon>
            <FeatureTitle>Fresh Daily</FeatureTitle>
            <FeatureDescription>
              All our products are baked fresh daily using premium ingredients and traditional recipes.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>
              <FaHome />
            </FeatureIcon>
            <FeatureTitle>Home Style</FeatureTitle>
            <FeatureDescription>
              Experience the warmth of home with our homemade quality baked goods and treats.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>
              <FaShoppingBag />
            </FeatureIcon>
            <FeatureTitle>Wide Selection</FeatureTitle>
            <FeatureDescription>
              Choose from a variety of breads, pastries, cakes, and beverages to satisfy every craving.
            </FeatureDescription>
          </FeatureCard>
        </FeaturesGrid>
      </FeaturesSection>
    </HomeContainer>
  );
}

export default Home;

