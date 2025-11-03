import React from 'react';
import styled from 'styled-components';
import { FaHeart, FaAward, FaUsers, FaLeaf } from 'react-icons/fa';

const AboutContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #fef7ed 0%, #fef3c7 100%);
  padding: 40px 20px;
`;

const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const HeroSection = styled.section`
  text-align: center;
  padding: 60px 20px;
`;

const Title = styled.h1`
  font-size: 3rem;
  font-weight: 800;
  color: #d97706;
  margin-bottom: 20px;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.3rem;
  color: #64748b;
  max-width: 800px;
  margin: 0 auto 40px;
  line-height: 1.8;
`;

const StorySection = styled.section`
  background: white;
  padding: 60px 40px;
  border-radius: 20px;
  margin: 40px 0;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  
  @media (max-width: 768px) {
    padding: 40px 20px;
  }
`;

const SectionTitle = styled.h2`
  font-size: 2.5rem;
  color: #d97706;
  margin-bottom: 30px;
  text-align: center;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const TextContent = styled.div`
  font-size: 1.1rem;
  color: #334155;
  line-height: 1.8;
  max-width: 900px;
  margin: 0 auto;
  text-align: center;
  
  p {
    margin-bottom: 20px;
  }
`;

const ValuesSection = styled.section`
  margin: 60px 0;
`;

const ValuesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
  margin-top: 40px;
`;

const ValueCard = styled.div`
  background: white;
  padding: 30px;
  border-radius: 15px;
  text-align: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 15px rgba(0, 0, 0, 0.15);
  }
`;

const ValueIcon = styled.div`
  width: 70px;
  height: 70px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: #d97706;
`;

const ValueTitle = styled.h3`
  font-size: 1.3rem;
  color: #1f2937;
  margin-bottom: 15px;
  font-weight: 600;
`;

const ValueDescription = styled.p`
  font-size: 1rem;
  color: #64748b;
  line-height: 1.6;
`;

function About() {
  return (
    <AboutContainer>
      <ContentWrapper>
        <HeroSection>
          <Title>About Mr. Baker's</Title>
          <Subtitle>
            Crafted with Love, Baked with Passion
          </Subtitle>
        </HeroSection>

        <StorySection>
          <SectionTitle>Our Story</SectionTitle>
          <TextContent>
            <p>
              Welcome to Mr. Baker's, where every bite tells a story of tradition, quality, and dedication. 
              Founded with a simple vision to bring the warmth of homemade baked goods to every table, we've 
              been serving the community with passion and excellence.
            </p>
            <p>
              Our journey began in a small kitchen, where the aroma of fresh bread and pastries filled the air. 
              Today, we've grown into a beloved bakery, but our core values remain unchanged: using only the finest 
              ingredients, following time-honored recipes, and baking everything fresh daily.
            </p>
            <p>
              Every croissant, muffin, and loaf of bread is crafted with the same care and attention our founder 
              put into those first batches. We believe that food made with love tastes better, and we're proud to 
              share that love with our customers every day.
            </p>
          </TextContent>
        </StorySection>

        <ValuesSection>
          <SectionTitle>Our Values</SectionTitle>
          <ValuesGrid>
            <ValueCard>
              <ValueIcon>
                <FaLeaf />
              </ValueIcon>
              <ValueTitle>Natural Ingredients</ValueTitle>
              <ValueDescription>
                We use only natural, high-quality ingredients in all our products
              </ValueDescription>
            </ValueCard>

            <ValueCard>
              <ValueIcon>
                <FaHeart />
              </ValueIcon>
              <ValueTitle>Made with Love</ValueTitle>
              <ValueDescription>
                Every product is crafted with care and passion by our skilled bakers
              </ValueDescription>
            </ValueCard>

            <ValueCard>
              <ValueIcon>
                <FaAward />
              </ValueIcon>
              <ValueTitle>Premium Quality</ValueTitle>
              <ValueDescription>
                We maintain the highest standards in every product we serve
              </ValueDescription>
            </ValueCard>

            <ValueCard>
              <ValueIcon>
                <FaUsers />
              </ValueIcon>
              <ValueTitle>Community First</ValueTitle>
              <ValueDescription>
                We're proud to be part of our local community and support it
              </ValueDescription>
            </ValueCard>
          </ValuesGrid>
        </ValuesSection>
      </ContentWrapper>
    </AboutContainer>
  );
}

export default About;

