import React from 'react';
import { Chip } from '@mui/material';

const StatusBadge = ({ status }) => {
  const getChipProps = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return { label: 'Pending', color: 'warning' };
      case 'completed':
        return { label: 'Completed', color: 'success' };
      case 'late':
        return { label: 'Late', color: 'error' };
      default:
        return { label: status, color: 'default' };
    }
  };

  return <Chip className='mt-3' {...getChipProps(status)} variant="outlined" />;
};

export default StatusBadge;
