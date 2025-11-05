import React from 'react';
import logo from './Logo.png';
export default function MyIcon() {
  return (
    <img
      src={logo}
      alt="Logo"
      style={{ width: 24, height: 24, objectFit: 'contain', marginLeft: '10px',marginRight: '50px' }}
    />
  );
}
