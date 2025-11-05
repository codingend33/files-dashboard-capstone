import { PublicClientApplication } from '@azure/msal-browser';
import { MsalConsumer, MsalProvider } from '@azure/msal-react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { SnackbarProvider } from 'notistack';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import 'simplebar-react/dist/simplebar.min.css';
import App from './App';
import { msalConfig } from './Auth/Config/authConfig';
import SnackbarItem from './Components/Common/SnackbarItem';
import SnackBarError from './Components/Icons/SnackBarError';
import SnackBarSuccess from './Components/Icons/SnackBarSuccess';
import SnackBarWarning from './Components/Icons/SnackBarWarning';
import LoadingPage from './Components/Pages/Loading/LoadingPage';
import LoginPage from './Components/Pages/Login/LoginPage';
import { BaseSDKProvider } from './Contexts/BaseSDKContext';
import { UserProvider } from './Contexts/UserContext';
import { zccTheme } from './Themes/zccTheme';
import FileTrackerPage from './Components/Pages/Dashboard/FileTracker';

const msalInstance = new PublicClientApplication(msalConfig);

const router = createBrowserRouter([
  {
    path: '/',
    element: <LoginPage />,
  },
  {
    path: '/dashboard',
    element: (
      <FileTrackerPage />
    ),
  },
  {
    path: '/design',
    element: (
      <App />
    ),
  },
]);

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <CssBaseline />
    <ThemeProvider theme={zccTheme}>
      <MsalProvider instance={msalInstance}>
        <MsalConsumer>
          {(val): JSX.Element => (
            val.inProgress === 'startup' ? (
              <LoadingPage />
            ) : (
              <BaseSDKProvider>
                <UserProvider>
                  <SnackbarProvider
                    maxSnack={3}
                    autoHideDuration={2000}
                    iconVariant={{
                      success: <SnackBarSuccess />,
                      warning: <SnackBarWarning />,
                      error: <SnackBarError />,
                    }}
                    Components={{
                      success: SnackbarItem,
                      warning: SnackbarItem,
                      error: SnackbarItem,
                    }}
                  >
                    <RouterProvider router={router} />
                  </SnackbarProvider>
                </UserProvider>
              </BaseSDKProvider>
            )
          )}
        </MsalConsumer>
      </MsalProvider>
    </ThemeProvider>
  </React.StrictMode>,
);