import React from 'react';
import styled from 'styled-components';
import UserNavbar from '../components/UserNavbar';
import { Outlet } from 'react-router-dom';

const LayoutContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const MainContent = styled.main`
  flex: 1;
`;

function UserLayout() {
  return (
    <LayoutContainer>
      <UserNavbar />
      <MainContent>
        <Outlet />
      </MainContent>
    </LayoutContainer>
  );
}

export default UserLayout;

