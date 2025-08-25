import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Box } from '@mui/material';
import styled from 'styled-components';
import Students from '../assets/students.svg'
import { LightPurpleButton } from '../components/buttonStyles';

const Homepage = () => {
    return (
        <StyledContainer>
            <ContentSection>
                <ContentWrapper>
                    <StyledTitle>
                        Welcome to
                        <br />
                        EduCollaborate
                    </StyledTitle>
                    <StyledText>
                        Optimize training management, course progression, and learner development.
                    </StyledText>
                    <StyledBox>
                        <StyledLink to="/choose">
                            <LightPurpleButton variant="contained" fullWidth>
                                Login
                            </LightPurpleButton>
                        </StyledLink>
                    </StyledBox>
                </ContentWrapper>
            </ContentSection>
            <ImageSection>
                <img src={Students} alt="students" />
            </ImageSection>
            <TriangleShape />
        </StyledContainer>
    );
};

export default Homepage;

const StyledContainer = styled(Container)`
  height: 100vh;
  max-width: 100% !important;
  padding: 0 !important;
  position: relative;
  overflow: hidden;
`;

const ContentSection = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 45%;
  height: 100%;
  background-color: #f3f2f7;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
`;

const ContentWrapper = styled.div`
  width: 80%;
  max-width: 450px;
  padding: 0 20px;
`;

const ImageSection = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  width: 50%;
  height: 100%;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const TriangleShape = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 100vh 45vw 0 0;
  border-color: #f3f2f7 transparent transparent transparent;
  z-index: 1;
`;

const StyledBox = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  margin-top: 32px;
`;

const StyledTitle = styled.h1`
  font-size: 2.5rem;
  color: #252525;
  font-weight: bold;
  line-height: 1.2;
  margin-bottom: 24px;
`;

const StyledText = styled.p`
  color: #666;
  font-size: 1rem;
  margin-top: 20px;
  margin-bottom: 20px;
  line-height: 1.5;
`;

const StyledLink = styled(Link)`
  text-decoration: none;
  width: 100%;
`;
