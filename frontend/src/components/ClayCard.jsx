import React from 'react';
import { Box, Skeleton } from '@mui/material';
import { CLAY } from '../theme/theme';

/**
 * ClayCard — Reusable Claymorphism card component
 *
 * @param {object} props
 * @param {'raised'|'pressed'|'flat'} props.variant
 * @param {boolean} props.loading
 * @param {boolean} props.goldBorder
 * @param {string|number} props.borderRadius
 * @param {object} props.sx
 */
const ClayCard = ({
  children,
  variant = 'raised',
  loading = false,
  goldBorder = false,
  borderRadius = 0,
  hover = true,
  sx = {},
  onClick,
  ...rest
}) => {
  const getShadow = () => {
    switch (variant) {
      case 'pressed':
        return CLAY.shadowInset;
      case 'flat':
        return 'none';
      case 'raised':
      default:
        return CLAY.shadowCard;
    }
  };

  const hoverStyles = hover && variant === 'raised' ? {
    '&:hover': {
      boxShadow: CLAY.shadowMedium,
      transform: 'translateY(-2px)',
    },
  } : {};

  if (loading) {
    return (
      <Box
        sx={{
          borderRadius,
          overflow: 'hidden',
          boxShadow: getShadow(),
          ...sx,
        }}
      >
        <Skeleton variant="rectangular" width="100%" height={sx.minHeight || 120} />
      </Box>
    );
  }

  return (
    <Box
      onClick={onClick}
      sx={{
        background: 'var(--clay-ivory)',
        borderRadius,
        boxShadow: getShadow(),
        border: goldBorder
          ? `1.5px solid ${CLAY.gold}`
          : `1px solid rgba(212,175,55,0.12)`,
        transition: 'box-shadow 0.25s ease, transform 0.25s ease',
        cursor: onClick ? 'pointer' : 'default',
        ...hoverStyles,
        ...sx,
      }}
      {...rest}
    >
      {children}
    </Box>
  );
};

export default ClayCard;
