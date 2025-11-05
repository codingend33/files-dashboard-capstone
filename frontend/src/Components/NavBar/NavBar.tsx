import { useMsal } from '@azure/msal-react';
import { AppBar, Box, styled, SxProps, Theme } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loginRequest } from '../../Auth/Config/authConfig';
import { useUser } from '../../Contexts/UserContext';
import { CustomAvatar } from '../Common/Avatar';
import { CustomTabs } from '../Common/Tabs';
import { NAVBAR_HEIGHT } from '../../Constants/Common/Dimensions.constants';
import MyIcon from '../Icons/Logo';
import CustomTypography from '../Common/Typography';
import { Bell, Calendar } from 'lucide-react';

const NavBarWrapper = styled(AppBar)(({ theme }) => ({
  position: 'sticky',
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-start',
  width: '100vw',
  height: NAVBAR_HEIGHT,
  boxShadow: 'none',
  padding: '0 30px',
  backgroundColor: theme.colours.core.offBlack200,
}));

const Right: SxProps<Theme> = {
  display: 'flex',
  gap: '30px',
  alignItems: 'center',
  marginLeft: 'auto',
  height: NAVBAR_HEIGHT,
};

export default function NavBar(): JSX.Element {
  const location = useLocation();
  const { instance } = useMsal();
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState<boolean>(false);

  const handleLogin = async (): Promise<void> => {
    setLoading(true);
    try {
      await instance.loginRedirect({
        ...loginRequest,
        redirectStartPage: location?.state?.from?.pathname ?? '/dashboard',
      });
    } catch {
      enqueueSnackbar('Could not login, please try again', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = (): void => {
    instance.logoutRedirect({
      onRedirectNavigate: (url) => {
        navigate(url);
      },
    });
  };

  const [activeTab, setActiveTab] = useState<string>('filetracker');
  const handleTabChange = (event: React.SyntheticEvent, newValue: string): void => {
    setActiveTab(newValue);
    console.log('Welcome to', newValue, 'page');
  };


  return (
    <NavBarWrapper>
      <MyIcon />
      <CustomTabs
        value={activeTab}
        onChange={handleTabChange}
        variant="navigation"
        mode='dark'
        size='large'
        tabs={[
          {
            label: 'Curation',
            value: 'curation',
          },
          {
            label: 'Clinical',
            value: 'clinical',
          },
          {
            label: 'Reports',
            value: 'reports',
          },
          {
            label: 'File Tracker',
            value: 'filetracker',
          },
        ]}
      />

      <Box sx={Right}>
        <Calendar />
        <CustomTypography variant="bodyRegular" color={'white'}>
          Meetings
        </CustomTypography>
        <Box display="flex" alignItems="center" gap={3}>
          <Bell />
          <CustomAvatar user={currentUser} size="medium" />
        </Box>
      </Box>

      {location.pathname.includes('Dashboard') && (

        <CustomTabs
          value={'HOME'} // TODO - Specify custom view
          onChange={(): void => {/* TODO - Handle change view */ }}
          variant="navigation"
          indicatorLocation='top'
          size="large"
          mode="dark"
          tabs={[ // TODO - Replace with custom tabs
            {
              label: 'Home',
              value: 'home',
            },
          ]}
        />
      )}
      {/* {currentUser ? (
        <Box
          display="flex"
          flexDirection="row"
          alignItems="center"
          margin="0 32px 0 auto"
          gap="16px"
        >
          <CustomButton variant="warning" label="Logout" size="small" onClick={handleLogout} />
          <CustomAvatar user={currentUser} size="medium" />
        </Box>
      ) : (
        <CustomButton
          variant="bold"
          label="Login"
          size="small"
          loading={loading}
          onClick={handleLogin}
          sx={{
            margin: '0 32px 0 auto',
          }}
        />
      )} */}
    </NavBarWrapper>
  );
}