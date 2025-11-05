
import { Box } from '@mui/material';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { useMsal } from '@azure/msal-react';
import { loginRequest } from '../../../Auth/Config/authConfig';
import { useUser } from '../../../Contexts/UserContext';
import CustomTypography from '../../Common/Typography';
import CustomButton from '../../Common/Button';

const useAzureLogin = import.meta.env.VITE_USE_AZURE_LOGIN === 'true'; //mock login
export default function LoginPage(): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const { instance } = useMsal();
  const { setUser } = useUser();
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState<boolean>(false);
  const handleLogin = async (): Promise<void> => {
    setLoading(true);
    try {
      if (useAzureLogin) {
        // real login（MSAL）
        await instance.loginRedirect({
          ...loginRequest,
          redirectStartPage: location?.state?.from?.pathname ?? '/dashboard',
        });
      } else {
        // mock login（No Azure） 
        const mockUser = {
          id: 'mock-id',
          azureId: 'mock-azure-id',
          givenName: 'Test',
          familyName: 'User',
          email: 'test@example.com',
          permissions: ['view:file', 'download:file', 'delete:file'],
          groups: [],
          roles: [],
          studies: [],
          sites: [],
          scopes: [],
        };
        setUser(mockUser);
        localStorage.setItem('user', JSON.stringify(mockUser));
        enqueueSnackbar('Mock login successful!', { variant: 'success' });
        navigate('/dashboard');
      }
    } catch (err) {
      enqueueSnackbar('Could not login, please try again', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      width="100vw"
      height="100vh"
    >
      <CustomTypography variant="h1" style={{ marginBottom: '100px' }}>
        Application Title
      </CustomTypography>
      <CustomButton
        variant="bold"
        size="medium"
        loading={loading}
        label={useAzureLogin ? 'Login with CCIA' : 'Login (Mock)'}
        onClick={handleLogin}
      />
    </Box>
  );
}